'use strict';

// Stage 4: late scans (AC-4.11, AC-4.12) and reading what was known (AC-4.13, AC-4.14).

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startReset, startService } = require('./helpers');

const libz = (version) => [{ package: 'libz', version }];
const rows = (res) => res.body.exposures.map((e) => [e.deployment_id, e.advisory_id, e.version, e.opened_day, e.exploited]);

/** libz 1.0.0, 1.5.0, 2.0.0; A1 covers < 2.0.0 (severity 50) from day 0; the day moves to `day`. */
async function world(svc, day) {
  for (const v of ['1.0.0', '1.5.0', '2.0.0']) await svc.post('/releases', T.feed, { package: 'libz', version: v, day: 0 });
  await svc.post('/advisories', T.feed, {
    advisory_id: 'A1', package: 'libz', ranges: [{ introduced: null, fixed: '2.0.0' }], severity: 50, likelihood: 10, day: 0,
  });
  await svc.post('/releases', T.feed, { package: 'clock', version: '1.0.0', day });
}

const scan = (svc, dep, day, version) => svc.post(`/deployments/${dep}/scans`, T.scanner, {
  day, packages: version === null ? [] : libz(version),
});

test('a scan may be up to 14 days late; other requests keep the day rule (AC-4.11)', async () => {
  const svc = await startReset();
  try {
    await world(svc, 20);
    const tooLate = await scan(svc, 'd1', 5, '1.0.0');
    assert.deepEqual([tooLate.status, tooLate.body.error.code], [409, 'stale_time']);
    assert.equal((await svc.get('/deployments/d1', T.ops)).body.deployment.last_scan_day, null);
    assert.equal((await scan(svc, 'd1', 6, '1.0.0')).status, 200);
    // The highest accepted day is still 20: other requests dated before it are stale.
    const release = await svc.post('/releases', T.feed, { package: 'clock', version: '2.0.0', day: 19 });
    assert.equal(release.body.error.code, 'stale_time');
    assert.equal((await svc.get('/summary', T.ops)).body.day, 20);
    for (const [path, body] of [
      ['/advisories', {
        advisory_id: 'A9', package: 'libz', ranges: [{ introduced: null, fixed: null }], severity: 1, likelihood: 1, day: 19,
      }],
      ['/deployments/d1/changes', { day: 19, criticality: 1 }],
      ['/plans', { day: 19, slots: 1 }],
      ['/acceptances', { deployment_id: 'd1', advisory_id: 'A1', until: 30, day: 19 }],
      ['/advisories/A1/amendments', { day: 19, severity: 1 }],
    ]) {
      const token = path.startsWith('/advisories') ? T.feed : T.ops;
      assert.equal((await svc.post(path, token, body)).body.error.code, 'stale_time', path);
    }
  } finally { await svc.stop(); }
});

test('a late scan rewrites the days it covers, only until the next scan (AC-4.12, AC-4.10)', async () => {
  const svc = await startReset();
  try {
    await world(svc, 0);
    await scan(svc, 'd1', 2, '1.0.0');
    await scan(svc, 'd1', 10, '2.0.0');
    await svc.post('/releases', T.feed, { package: 'clock', version: '2.0.0', day: 12 });
    assert.deepEqual(rows(await svc.get('/exposures?as_of=7', T.ops)), [['d1', 'A1', '1.0.0', 2, false]]);
    // Reported late: from day 5 d1 ran 1.5.0, until the day-10 scan.
    assert.equal((await scan(svc, 'd1', 5, '1.5.0')).status, 200);
    assert.deepEqual(rows(await svc.get('/exposures?as_of=4', T.ops)), [['d1', 'A1', '1.0.0', 2, false]]);
    assert.deepEqual(rows(await svc.get('/exposures?as_of=7', T.ops)), [['d1', 'A1', '1.5.0', 2, false]]);
    assert.deepEqual(rows(await svc.get('/exposures?as_of=10', T.ops)), []);
    const dep = (await svc.get('/deployments/d1', T.ops)).body.deployment;
    assert.deepEqual([dep.last_scan_day, dep.packages.map((p) => p.version)], [10, ['2.0.0']]);
    const then = (await svc.get('/deployments/d1?as_of=7', T.ops)).body.deployment;
    assert.deepEqual([then.last_scan_day, then.packages.map((p) => p.version)], [5, ['1.5.0']]);
    // A late scan that leaves the package opens a gap: a later exposure is a new one.
    await scan(svc, 'd2', 3, '1.0.0');
    await scan(svc, 'd2', 9, '1.0.0');
    await scan(svc, 'd2', 6, null);
    assert.deepEqual(rows(await svc.get('/exposures?as_of=5&deployment_id=d2', T.ops)), [['d2', 'A1', '1.0.0', 3, false]]);
    assert.deepEqual(rows(await svc.get('/exposures?as_of=7&deployment_id=d2', T.ops)), []);
    assert.deepEqual(rows(await svc.get('/exposures?deployment_id=d2', T.ops)), [['d2', 'A1', '1.0.0', 9, false]]);
    const summary = (await svc.get('/summary', T.ops)).body;
    assert.deepEqual([summary.open_exposures, summary.risk], [1, 2 * 50]);
  } finally { await svc.stop(); }
});

test('a late scan meets advisory moments in day order (AC-4.7, AC-4.8)', async () => {
  const svc = await startReset();
  try {
    await world(svc, 0);
    await scan(svc, 'd1', 1, '2.0.0');
    await svc.post('/advisories', T.feed, {
      advisory_id: 'A2', package: 'libz', ranges: [{ introduced: '1.5.0', fixed: null }], severity: 95, likelihood: 10, day: 4,
    });
    await svc.post('/advisories/A2/amendments', T.feed, { day: 8, ranges: [{ introduced: '2.0.0', fixed: null }] });
    await svc.post('/advisories/A1/withdrawal', T.feed, { day: 9 });
    await svc.post('/releases', T.feed, { package: 'clock', version: '2.0.0', day: 12 });
    // Reported late: d1 ran 1.5.0 from day 3. A1 then opens on day 3 and closes with its
    // withdrawal on day 9; A2 opens at its publication on day 4 and closes on day 8, when its
    // amended ranges no longer cover 1.5.0.
    await scan(svc, 'd1', 3, '1.5.0');
    const at = async (day) => rows(await svc.get(`/exposures?as_of=${day}`, T.ops));
    assert.deepEqual(await at(2), []);
    assert.deepEqual(await at(3), [['d1', 'A1', '1.5.0', 3, false]]);
    assert.deepEqual(await at(5), [['d1', 'A1', '1.5.0', 3, false], ['d1', 'A2', '1.5.0', 4, false]]);
    assert.deepEqual(await at(8), [['d1', 'A1', '1.5.0', 3, false]]);
    assert.deepEqual(await at(9), []);
    assert.deepEqual(await at(12), []);
    // A scan now (in moment order last) runs 2.0.0 again: A2's current ranges cover it.
    await scan(svc, 'd1', 12, '2.0.0');
    assert.deepEqual(await at(12), [['d1', 'A2', '2.0.0', 12, false]]);
  } finally { await svc.stop(); }
});

test('known is validated after as_of (AC-4.13)', async () => {
  const svc = await startReset();
  try {
    await world(svc, 10);
    for (const query of ['known=5', 'as_of=5&known=4', 'as_of=5&known=11', 'as_of=5&known=', 'as_of=5&known=x',
      'as_of=5&known=6.0', 'as_of=5&known=-1']) {
      for (const path of ['/exposures', '/summary']) {
        const res = await svc.get(`${path}?${query}`, T.ops);
        assert.deepEqual([res.status, res.body.error.code], [422, 'validation_failed'], `${path}?${query}`);
      }
    }
    assert.match((await svc.get('/summary?as_of=11&known=4', T.ops)).body.error.message, /as_of/);
    for (const query of ['as_of=5&known=5', 'as_of=5&known=10', 'as_of=0&known=0']) {
      assert.equal((await svc.get(`/exposures?${query}`, T.ops)).status, 200, query);
    }
    // A30: known on a deployment read is an unknown parameter.
    assert.equal((await svc.get('/deployments/d1?as_of=5&known=1', T.ops)).status, 200);
  } finally { await svc.stop(); }
});

test('known shows a day as the service knew it then, and never changes after (AC-4.14)', async () => {
  const svc = await startReset();
  try {
    await world(svc, 0);
    await scan(svc, 'd1', 2, '1.0.0');
    await svc.post('/releases', T.feed, { package: 'clock', version: '2.0.0', day: 6 });
    const read = async (asOf, known) => {
      const query = `as_of=${asOf}${known === undefined ? '' : `&known=${known}`}`;
      return [rows(await svc.get(`/exposures?${query}`, T.ops)), (await svc.get(`/summary?${query}`, T.ops)).body];
    };
    const knownOn5 = await read(4, 5);
    assert.deepEqual(knownOn5[0], [['d1', 'A1', '1.0.0', 2, false]]);
    // Learned on day 8: d1 left libz on day 3, and A1 was exploited from day 1.
    await svc.post('/releases', T.feed, { package: 'clock', version: '3.0.0', day: 8 });
    await scan(svc, 'd1', 3, null);
    await svc.post('/advisories/A1/exploited', T.feed, { day: 8, since: 1 });
    assert.deepEqual((await read(4))[0], []);
    assert.deepEqual((await read(2))[0], [['d1', 'A1', '1.0.0', 2, true]]);
    // As known at the end of days 5..7, day 4 still shows the exposure, not exploited.
    for (const known of [4, 5, 7]) assert.deepEqual(await read(4, known), knownOn5, `known ${known}`);
    assert.deepEqual(await read(4, 8), await read(4));
    assert.deepEqual((await read(2, 7))[1], {
      day: 2, open_exposures: 1, overdue: 0, exploited_open: 0, risk: 3 * 50,
    });
    assert.deepEqual((await read(2, 8))[1].exploited_open, 1);
    // A late scan dated on or before `known` but accepted after it is still left out.
    await svc.post('/releases', T.feed, { package: 'clock', version: '4.0.0', day: 9 });
    await scan(svc, 'd2', 4, '1.5.0');
    assert.deepEqual(rows(await svc.get('/exposures?as_of=5&known=7&deployment_id=d2', T.ops)), []);
    assert.deepEqual(rows(await svc.get('/exposures?as_of=5&known=9&deployment_id=d2', T.ops)),
      [['d2', 'A1', '1.5.0', 4, true]]);
  } finally { await svc.stop(); }
});

test('known reads keep their answers through a restart and an export and import (AC-4.20, AC-4.23)', async () => {
  const svc = await startReset();
  const queries = [];
  for (let asOf = 0; asOf <= 12; asOf += 3) {
    for (const known of [asOf, asOf + 1, 12]) if (known <= 12) queries.push(`as_of=${asOf}&known=${known}`);
  }
  const answers = {};
  let exported;
  try {
    await world(svc, 0);
    for (let day = 1; day <= 12; day += 1) {
      await svc.post('/releases', T.feed, { package: 'clock', version: `${day + 1}.0.0`, day });
      await scan(svc, day % 2 ? 'd1' : 'd2', day, day % 3 ? '1.0.0' : '1.5.0');
      if (day > 4) await scan(svc, 'd3', day - 4, day % 4 ? '1.5.0' : null);
    }
    await svc.post('/advisories/A1/exploited', T.feed, { day: 12, since: 3 });
    await svc.post('/acceptances', T.ops, {
      deployment_id: 'd2', advisory_id: 'A1', until: 20, day: 12,
    });
    for (const q of queries) {
      answers[q] = [(await svc.get(`/exposures?${q}`, T.ops)).body, (await svc.get(`/summary?${q}`, T.ops)).body];
    }
    exported = (await svc.get('/_test/export', T.ops)).body;
  } finally { await svc.stop(); }
  const restarted = await startService({ dir: svc.dir });
  const imported = await startReset();
  try {
    assert.equal((await imported.request('POST', '/_test/import', { body: exported })).status, 204);
    for (const other of [restarted, imported]) {
      for (const q of queries) {
        const got = [(await other.get(`/exposures?${q}`, T.ops)).body, (await other.get(`/summary?${q}`, T.ops)).body];
        assert.deepEqual(got, answers[q], q);
      }
    }
  } finally { await restarted.stop(); await imported.stop(); }
});

test('a late scan of a deployment answers well within 1 s at 180 days of history (AC-4.22)', async () => {
  const svc = await startReset();
  try {
    await world(svc, 0);
    for (let day = 1; day <= 180; day += 1) {
      await svc.post('/releases', T.feed, { package: 'clock', version: `${day + 1}.0.0`, day });
      await scan(svc, 'd1', day, day % 2 ? '1.0.0' : '1.5.0');
    }
    const started = process.hrtime.bigint();
    assert.equal((await scan(svc, 'd1', 166, '2.0.0')).status, 200);
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    assert.ok(ms < 250, `late scan took ${ms} ms`);
    assert.deepEqual(rows(await svc.get('/exposures?as_of=166', T.ops)), []);
    assert.deepEqual(rows(await svc.get('/exposures?as_of=165&known=170', T.ops)), [['d1', 'A1', '1.0.0', 1, false]]);
  } finally { await svc.stop(); }
});
