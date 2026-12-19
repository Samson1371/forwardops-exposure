'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startReset } = require('./helpers');

async function release(svc, pkg, versions, day = 0) {
  for (const version of versions) {
    const res = await svc.post('/releases', T.feed, { package: pkg, version, day });
    assert.equal(res.status, 201);
  }
}

async function advisory(svc, id, pkg, ranges, severity, day, likelihood = 0) {
  const res = await svc.post('/advisories', T.feed, { advisory_id: id, package: pkg, ranges, severity, likelihood, day });
  assert.equal(res.status, 201, JSON.stringify(res.body));
}

async function scan(svc, dep, packages, day) {
  const list = Object.entries(packages).map(([pkg, version]) => ({ package: pkg, version }));
  const res = await svc.post(`/deployments/${dep}/scans`, T.scanner, { day, packages: list });
  assert.equal(res.status, 200, JSON.stringify(res.body));
}

async function exposuresOf(svc, dep) {
  const res = await svc.get(`/exposures?deployment_id=${dep}`, T.ops);
  assert.equal(res.status, 200);
  return res.body.exposures;
}

test('exposure opens by scan and by publication, with fix_by by severity (AC-1.2, AC-1.25, AC-1.31)', async () => {
  const svc = await startReset();
  try {
    await release(svc, 'libz', ['1.0.0', '1.1.0', '1.2.0', '2.0.0']);
    await scan(svc, 'd1', { libz: '1.0.0' }, 1);
    await advisory(svc, 'A90', 'libz', [{ introduced: '1.0.0', fixed: '1.2.0' }], 90, 2);
    await advisory(svc, 'A70', 'libz', [{ introduced: null, fixed: '1.1.0' }], 70, 2);
    await advisory(svc, 'A40', 'libz', [{ introduced: '0.5.0', fixed: '1.0.1' }], 40, 2);
    await advisory(svc, 'A39', 'libz', [{ introduced: '1.0.0', fixed: null }], 39, 2);
    await advisory(svc, 'AX', 'libz', [{ introduced: '1.1.0', fixed: null }], 99, 2);
    const list = await exposuresOf(svc, 'd1');
    assert.deepEqual(list.map((e) => [e.advisory_id, e.opened_day, e.fix_by]),
      [['A39', 2, 182], ['A40', 2, 92], ['A70', 2, 32], ['A90', 2, 9]]);
    assert.deepEqual(list[0], {
      deployment_id: 'd1', advisory_id: 'A39', ecosystem: 'plain', package: 'libz', version: '1.0.0',
      via: ['libz'], opened_day: 2, fix_by: 182, exploited: false, overdue: false, accepted_until: null,
    });
    // A scan into a range opens with the scan day.
    await scan(svc, 'd2', { libz: '1.1.0' }, 3);
    assert.deepEqual((await exposuresOf(svc, 'd2')).map((e) => [e.advisory_id, e.opened_day]),
      [['A39', 3], ['A90', 3], ['AX', 3]]);
  } finally { await svc.stop(); }
});

test('version change inside a range continues; closing then reopening is new (AC-1.2, AC-1.5)', async () => {
  const svc = await startReset();
  try {
    await release(svc, 'libz', ['1.0.0', '1.1.0', '1.2.0']);
    await advisory(svc, 'A1', 'libz', [{ introduced: '1.0.0', fixed: '1.2.0' }], 75, 0);
    await scan(svc, 'd1', { libz: '1.0.0' }, 4);
    let [e] = await exposuresOf(svc, 'd1');
    assert.deepEqual([e.opened_day, e.fix_by, e.version], [4, 34, '1.0.0']);
    await svc.post('/deployments/d1/changes', T.ops, { day: 5, criticality: 1, windows: [6] });
    await svc.post('/advisories/A1/exploited', T.feed, { day: 6 });
    await scan(svc, 'd1', { libz: '1.1.0' }, 7);
    [e] = await exposuresOf(svc, 'd1');
    assert.deepEqual([e.opened_day, e.fix_by, e.version, e.exploited], [4, 34, '1.1.0', true]);
    await scan(svc, 'd1', { libz: '1.2.0' }, 8);
    assert.deepEqual(await exposuresOf(svc, 'd1'), []);
    await scan(svc, 'd1', { libz: '1.0.0' }, 10);
    [e] = await exposuresOf(svc, 'd1');
    assert.deepEqual([e.opened_day, e.fix_by], [10, 40]);
    // Removing the package closes it too.
    await scan(svc, 'd1', {}, 11);
    assert.deepEqual(await exposuresOf(svc, 'd1'), []);
  } finally { await svc.stop(); }
});

test('listing: order, paging with after/limit/has_more, teams, A9 order (AC-1.32)', async () => {
  const svc = await startReset();
  try {
    await release(svc, 'libz', ['1.0.0']);
    for (const id of ['B', 'A', 'a', 'C:1', 'A.2']) {
      await advisory(svc, id, 'libz', [{ introduced: null, fixed: null }], 50, 0);
    }
    for (const dep of ['d3', 'd1', 'd2']) await scan(svc, dep, { libz: '1.0.0' }, 1);
    const all = (await svc.get('/exposures', T.ops)).body;
    assert.equal(all.has_more, false);
    const pairs = all.exposures.map((e) => `${e.deployment_id}/${e.advisory_id}`);
    const sorted = [...pairs].sort((x, y) => {
      const [dx, ax] = x.split('/'); const [dy, ay] = y.split('/');
      if (dx !== dy) return dx < dy ? -1 : 1;
      return ax < ay ? -1 : 1;
    });
    assert.deepEqual(pairs, sorted);
    assert.equal(pairs.length, 15);
    assert.deepEqual(pairs.slice(0, 5), ['d1/A', 'd1/A.2', 'd1/B', 'd1/C:1', 'd1/a']);

    const collected = [];
    let after = null;
    for (;;) {
      const q = `/exposures?limit=4${after ? `&after=${encodeURIComponent(after)}` : ''}`;
      const page = (await svc.get(q, T.ops)).body;
      collected.push(...page.exposures.map((e) => `${e.deployment_id}/${e.advisory_id}`));
      if (!page.has_more) break;
      after = collected[collected.length - 1];
    }
    assert.deepEqual(collected, pairs);
    const exact = (await svc.get('/exposures?limit=15', T.ops)).body;
    assert.equal(exact.has_more, false);
    assert.equal((await svc.get('/exposures?limit=14', T.ops)).body.has_more, true);
    // after need not exist.
    const fromMissing = (await svc.get('/exposures?after=d1/Z', T.ops)).body.exposures;
    assert.equal(`${fromMissing[0].deployment_id}/${fromMissing[0].advisory_id}`, 'd1/a');

    const team = (await svc.get('/exposures', T.t1)).body.exposures;
    assert.ok(team.every((e) => e.deployment_id !== 'd3'));
    assert.equal(team.length, 10);
    const only = (await svc.get('/exposures?deployment_id=d2', T.t1)).body.exposures;
    assert.ok(only.length === 5 && only.every((e) => e.deployment_id === 'd2'));

    for (const q of ['limit=0', 'limit=501', 'limit=abc', 'limit=1.5', 'after=d1', 'after=d1/A/B', 'after=/A', 'after=d 1/A']) {
      const res = await svc.get(`/exposures?${q}`, T.ops);
      assert.equal(res.status, 422, q);
      assert.equal(res.body.error.code, 'validation_failed');
    }
    // A9: invalid limit/after first, then an unknown deployment_id.
    assert.equal((await svc.get('/exposures?deployment_id=nope&limit=0', T.ops)).status, 422);
    assert.equal((await svc.get('/exposures?deployment_id=nope', T.ops)).status, 404);
    assert.equal((await svc.get('/exposures?deployment_id=bad%20id', T.ops)).status, 404);
  } finally { await svc.stop(); }
});

test('summary, weights, overdue and exploited (AC-1.34, AC-1.35)', async () => {
  const svc = await startReset();
  try {
    await release(svc, 'libz', ['1.0.0']);
    await scan(svc, 'd1', { libz: '1.0.0' }, 0);
    await scan(svc, 'd3', { libz: '1.0.0' }, 0);
    await advisory(svc, 'H', 'libz', [{ introduced: null, fixed: null }], 95, 0);
    await advisory(svc, 'L', 'libz', [{ introduced: null, fixed: null }], 10, 0);
    let s = (await svc.get('/summary', T.ops)).body;
    // d1 criticality 3, d3 criticality 5.
    assert.deepEqual(s, { day: 0, open_exposures: 4, overdue: 0, exploited_open: 0, risk: (3 + 5) * (95 + 10) });
    await svc.post('/advisories/H/exploited', T.feed, { day: 3 });
    s = (await svc.get('/summary', T.ops)).body;
    assert.deepEqual(s, { day: 3, open_exposures: 4, overdue: 0, exploited_open: 2, risk: (3 + 5) * (950 + 10) });
    // Day 8 is past H's fix_by (7); change d1's criticality on day 8.
    await svc.post('/deployments/d1/changes', T.ops, { day: 8, criticality: 1 });
    s = (await svc.get('/summary', T.ops)).body;
    assert.deepEqual(s, { day: 8, open_exposures: 4, overdue: 2, exploited_open: 2, risk: (1 + 5) * (950 * 5 + 10) });
    const [h] = (await svc.get('/exposures?deployment_id=d1', T.ops)).body.exposures;
    assert.deepEqual([h.advisory_id, h.fix_by, h.overdue, h.exploited], ['H', 7, true, true]);
  } finally { await svc.stop(); }
});
