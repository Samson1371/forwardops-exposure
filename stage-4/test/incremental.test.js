'use strict';

// Stage 4: the shortcuts that keep late scans, imports and bursts of writes fast (AC-4.22)
// give the same results as the plain way of working them out (AC-4.12, AC-4.14, AC-1.38).

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { App } = require('../src/app');
const { makePlanner } = require('../src/policy');
const { Timeline } = require('../src/timeline');
const { Journal } = require('../src/journal');
const { FloatLiteral, canonical } = require('../src/validate');
const { preparingAhead } = require('../src/server');

const T = { feed: 'feed-t', scanner: 'scan-t', ops: 'ops-t' };
const PACKAGES = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5'];
const VERSIONS = [1, 2, 3, 4, 5, 6, 7, 8].map((major) => `${major}.0.0`);
const DEPLOYMENTS = ['d1', 'd2', 'd3'];

function randomFrom(seed) {
  let s = seed >>> 0;
  const random = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  const pick = (list) => list[Math.floor(random() * list.length)];
  return { random, int, pick };
}

function service() {
  const app = new App({ planner: makePlanner('baseline'), journal: { append() {}, rewrite() {} } });
  let key = 0;
  const call = (method, pathname, token, body) => {
    key += 1;
    return app.handle({
      method,
      pathname,
      query: new URLSearchParams(),
      headers: { authorization: `Bearer ${token}`, 'idempotency-key': `i-${key}` },
      rawBody: body === undefined ? '' : JSON.stringify(body),
    });
  };
  const reset = call('POST', '/_test/reset', T.ops, {
    teams: [{ team_id: 't1', token: 'team-t' }],
    deployments: DEPLOYMENTS.map((id) => ({
      deployment_id: id, team_id: 't1', criticality: 3, windows: [0],
    })),
    feed_token: T.feed,
    scanner_token: T.scanner,
    ops_token: T.ops,
  });
  assert.equal(reset.status, 204);
  return { app, call };
}

/**
 * A random history of one world: releases that require each other (so a scan can change the
 * packages others come in through), scans of the day and up to 14 days late, advisories,
 * amendments and withdrawals. Returns the late scans' sequence numbers per deployment.
 */
function randomHistory(seed, { app, call }) {
  const r = randomFrom(seed);
  for (const name of PACKAGES) {
    for (const version of VERSIONS) {
      const requires = PACKAGES.filter((other) => other !== name && r.random() < 0.3).map((other) => ({
        package: other,
        range: { introduced: r.random() < 0.5 ? null : '2.0.0', fixed: r.random() < 0.6 ? null : '7.0.0' },
      }));
      call('POST', '/releases', T.feed, {
        ecosystem: 'wren', package: name, version, day: 0, requires,
      });
    }
  }
  const ranges = () => [{ introduced: r.random() < 0.5 ? null : r.pick(VERSIONS.slice(0, 4)), fixed: r.random() < 0.2 ? null : r.pick(VERSIONS.slice(3)) }];
  const scanBody = (day) => ({
    day,
    packages: PACKAGES.filter(() => r.random() < 0.7).map((name) => ({ ecosystem: 'wren', package: name, version: r.pick(VERSIONS) })),
  });
  const lateSeqs = new Map(DEPLOYMENTS.map((id) => [id, []]));
  const live = [];
  let advisories = 0;
  for (let day = 1; day <= 40; day += 1) {
    for (let i = r.int(0, 3); i > 0; i -= 1) {
      call('POST', `/deployments/${r.pick(DEPLOYMENTS)}/scans`, T.scanner, scanBody(day));
    }
    if (r.random() < 0.4 || advisories < 3) {
      advisories += 1;
      const id = `A${advisories}`;
      const res = call('POST', '/advisories', T.feed, {
        advisory_id: id, ecosystem: 'wren', package: r.pick(PACKAGES), ranges: ranges(), severity: r.int(0, 100), likelihood: r.int(0, 1000), day,
      });
      if (res.status === 201) live.push(id);
    }
    if (live.length > 0 && r.random() < 0.4) {
      const body = r.random() < 0.5 ? { day, severity: r.int(0, 100), ranges: ranges() } : { day, severity: r.int(0, 100) };
      call('POST', `/advisories/${r.pick(live)}/amendments`, T.feed, body);
    }
    if (live.length > 2 && r.random() < 0.08) {
      call('POST', `/advisories/${live.splice(r.int(0, live.length - 1), 1)[0]}/withdrawal`, T.feed, { day });
    }
    for (let i = r.int(0, 3); i > 0; i -= 1) {
      const dep = r.pick(DEPLOYMENTS);
      const scanDay = Math.max(0, day - r.int(1, 14));
      // Late only when dated before the highest accepted day, which may still be below `day`.
      const late = scanDay < app.state.highestDay;
      const res = call('POST', `/deployments/${dep}/scans`, T.scanner, scanBody(scanDay));
      if (res.status === 200 && late) lateSeqs.get(dep).push(app.state.seq);
    }
  }
  return lateSeqs;
}

/**
 * A deployment's records worked out the plain way: every moment with a sequence number below
 * `before`, in (day, seq) order, every scan checking every advisory of every package it runs
 * and every exposure it no longer runs.
 */
function plainRecords(state, dep, before = Infinity) {
  const moments = dep.scans.filter((scan) => scan.seq < before).map((scan) => ({ day: scan.day, seq: scan.seq, scan }));
  for (const key of dep.ran) {
    for (const advisory of state.allAdvisoriesFor(key)) {
      for (const revision of advisory.revisions) {
        if (revision.seq < before) moments.push({ day: revision.day, seq: revision.seq, advisory });
      }
      if (advisory.withdrawn && advisory.withdrawn.seq < before) moments.push({ ...advisory.withdrawn, advisory });
    }
  }
  moments.sort((a, b) => (a.day - b.day) || (a.seq - b.seq));
  const timeline = new Timeline(dep.deployment_id);
  for (const moment of moments) {
    if (moment.scan) {
      timeline.scan = moment.scan;
      for (const key of moment.scan.packages.keys()) {
        for (const advisory of state.allAdvisoriesFor(key)) timeline.check(advisory, moment.day, moment.seq);
      }
      for (const record of [...timeline.held.values()]) {
        if (!moment.scan.packages.has(record.key)) timeline.check(record.advisory, moment.day, moment.seq);
      }
    } else if (timeline.scan) {
      timeline.check(moment.advisory, moment.day, moment.seq);
    }
  }
  return timeline;
}

const shape = (records) => records.map((record) => [record.advisory_id, record.opened_day, record.closed_day,
  record.changes.map((change) => [change.day, change.version, change.via.join(',')])]);

test('late scans give the records a rebuild from every moment gives, now and for every known day (AC-4.12, AC-4.14)', () => {
  let lateScans = 0;
  for (let seed = 1; seed <= 40; seed += 1) {
    const svc = service();
    const lateSeqs = randomHistory(seed, svc);
    const { state } = svc.app;
    for (const dep of state.deployments.values()) {
      const plain = plainRecords(state, dep);
      assert.deepEqual(shape(dep.timeline.records), shape(plain.records), `seed ${seed} ${dep.deployment_id}`);
      assert.deepEqual([...dep.exposures.keys()], [...plain.held.keys()], `seed ${seed} ${dep.deployment_id} held`);
      // A read of what was known at a cutoff sees the records of before the first late scan
      // at or after it.
      const late = lateSeqs.get(dep.deployment_id);
      lateScans += late.length;
      for (const { seq: cutoff } of state.raises) {
        const first = late.find((seq) => seq >= cutoff);
        const expected = first === undefined ? dep.timeline.records : plainRecords(state, dep, first).records;
        assert.deepEqual(shape(state.recordsFor(dep, { cutoff, now: false })), shape(expected),
          `seed ${seed} ${dep.deployment_id} cutoff ${cutoff}`);
      }
    }
  }
  assert.ok(lateScans > 100, `only ${lateScans} late scans`);
});

test('a deployment keeps the records of one late scan per rise of the highest day (AC-4.14)', () => {
  const svc = service();
  randomHistory(7, svc);
  const { state } = svc.app;
  const rises = state.raises.map((raise) => raise.seq);
  for (const dep of state.deployments.values()) {
    const between = dep.archives.map((kept) => rises.filter((seq) => seq <= kept.seq).length);
    assert.equal(new Set(between).size, between.length, `${dep.deployment_id} keeps two archives between the same rises`);
  }
});

/** canonical as it was first written: every array and object worked out piece by piece. */
function plainCanonical(value) {
  if (value instanceof FloatLiteral) return `f${value.source}`;
  if (Array.isArray(value)) return `[${value.map(plainCanonical).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${plainCanonical(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

test('canonical text is the same with keys already in order, out of order, numeric or missing (AC-1.38)', () => {
  const r = randomFrom(99);
  const atoms = [null, true, false, 0, -0, 2.5, -7, 1e21, NaN, '', 'a', 'é', '"q"', ' ', undefined,
    new FloatLiteral(1, '1.0'), new FloatLiteral(25, '2.5e1')];
  const keys = ['a', 'b', 'B', '10', '9', 'z', 'é', '', 'aa'];
  const value = (depth) => {
    const kind = r.random();
    if (depth > 3 || kind < 0.4) return r.pick(atoms);
    if (kind < 0.65) return Array.from({ length: r.int(0, 4) }, () => value(depth + 1));
    const chosen = keys.filter(() => r.random() < 0.4);
    if (r.random() < 0.5) chosen.reverse();
    return Object.fromEntries(chosen.map((key) => [key, value(depth + 1)]));
  };
  for (let i = 0; i < 20000; i += 1) {
    const v = value(0);
    assert.equal(canonical(v), plainCanonical(v));
  }
  const sparse = [1, 2, 3];
  delete sparse[1];
  for (const v of [sparse, { d: new Date(0) }, new Map([[1, 2]]), { a: [{ b: 1, a: 2 }] }]) {
    assert.equal(canonical(v), plainCanonical(v));
  }
});

test('an import writes the journal from the texts it already has, as a rewrite of the entries would (AC-1.38)', () => {
  const dirs = [0, 1].map(() => fs.mkdtempSync(path.join(os.tmpdir(), 'exposure-rewrite-')));
  const entries = [{ t: 'reset', b: '{"x":1}' }, { t: 'm', p: 'releases', b: '{"day":0}', u: [1, 2] }];
  const [plain, given] = dirs.map((dir) => {
    const journal = new Journal(dir);
    journal.open();
    return journal;
  });
  plain.rewrite(entries);
  given.rewrite(entries, entries.map((entry) => JSON.stringify(entry)));
  plain.close();
  given.close();
  const [a, b] = dirs.map((dir) => fs.readFileSync(path.join(dir, fs.readdirSync(dir)[0]), 'utf8'));
  assert.equal(a, b);
  assert.deepEqual(new Journal(dirs[1]).readAll(), entries);
  for (const dir of dirs) fs.rmSync(dir, { recursive: true, force: true });
});

const turns = (n) => new Promise((resolve) => {
  const next = (left) => (left === 0 ? resolve() : setImmediate(() => next(left - 1)));
  next(n);
});

/** An app whose planner counts preparation steps; `releases` stands for its release stamp. */
function countingApp() {
  const counted = { steps: 0, releases: 0 };
  // Never done within a test, but bounded, so a step that ignores a request cannot run on forever.
  const job = { step: () => { counted.steps += 1; return counted.steps < 10000; } };
  const app = {
    state: { allReleasesStamp: () => `${counted.releases}` },
    planner: { prepare: () => job },
  };
  return { app, counted };
}

test('preparing ahead waits while a request is in flight and while releases keep coming (AC-4.22)', async () => {
  const { app, counted } = countingApp();
  const ahead = preparingAhead(app);
  ahead.changed();
  // A new release stamp: nothing is readied until releases have settled.
  await turns(5);
  assert.equal(counted.steps, 0);
  await new Promise((resolve) => setTimeout(resolve, 80));
  await turns(5);
  assert.ok(counted.steps > 0, 'readies once releases settle');
  ahead.requestStarted();
  await turns(2);
  const atRequest = counted.steps;
  await turns(10);
  assert.equal(counted.steps, atRequest, 'no step while a request is in flight');
  ahead.changed();
  ahead.requestEnded();
  await turns(10);
  assert.ok(counted.steps > atRequest, 'readies again once nothing is in flight');
  ahead.requestStarted();
  counted.releases += 1;
  ahead.changed();
  ahead.requestEnded();
  await turns(2);
  const atRelease = counted.steps;
  await turns(10);
  assert.equal(counted.steps, atRelease, 'no step until the new release settles');
  await new Promise((resolve) => setTimeout(resolve, 80));
  ahead.requestStarted();
  ahead.requestEnded();
  await turns(5);
  assert.ok(counted.steps > atRelease);
  // Stop the endless counting job.
  ahead.requestStarted();
  await turns(2);
});
