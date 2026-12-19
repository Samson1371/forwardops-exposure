'use strict';

// Stage 4: amendments, withdrawals, late exploit flags (AC-4.1..4.6) and exposures by moment
// with rule 5 following the severity of the day read (AC-4.7..4.10).

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startReset, startService } = require('./helpers');

const libz = (version) => [{ package: 'libz', version }];

/** libz 1.0.0..3.0.0 released; d1 runs libz 1.0.0 from day 1; A1 covers < 2.0.0, severity 80. */
async function world(svc) {
  for (const v of ['1.0.0', '1.5.0', '2.0.0', '3.0.0']) {
    assert.equal((await svc.post('/releases', T.feed, { package: 'libz', version: v, day: 0 })).status, 201);
  }
  assert.equal((await svc.post('/deployments/d1/scans', T.scanner, { day: 1, packages: libz('1.0.0') })).status, 200);
  const published = await svc.post('/advisories', T.feed, {
    advisory_id: 'A1', package: 'libz', ranges: [{ introduced: null, fixed: '2.0.0' }], severity: 80, likelihood: 100, day: 2,
  });
  assert.equal(published.status, 201);
  return published.body.advisory;
}

const exposures = async (svc, query = '') => (await svc.get(`/exposures${query}`, T.ops)).body.exposures;
const brief = (list) => list.map((e) => [e.deployment_id, e.advisory_id, e.version, e.opened_day, e.fix_by, e.overdue]);

test('an amendment validates its body, its advisory and its caller (AC-4.1, AC-1.21)', async () => {
  const svc = await startReset();
  try {
    await world(svc);
    const amend = (body, token = T.feed, id = 'A1') => svc.post(`/advisories/${id}/amendments`, token, body);
    for (const body of [
      { day: 3 },
      { day: 3, severity: 50, likelihood: 3 },
      { day: 3, severity: 101 },
      { day: 3, severity: -1 },
      { day: 3, severity: 'high' },
      { day: 3, ranges: [] },
      { day: 3, ranges: [{ introduced: null, fixed: 'not.a.version!' }] },
      { day: 3, ranges: [{ introduced: '2.0.0', fixed: '1.0.0' }] },
      { day: 3, ranges: Array.from({ length: 11 }, () => ({ introduced: null, fixed: '2.0.0' })) },
      { severity: 50 },
    ]) {
      const res = await amend(body);
      assert.equal(res.status, 422, JSON.stringify(body));
      assert.equal(res.body.error.code, 'validation_failed');
    }
    assert.equal((await svc.request('POST', '/advisories/A1/amendments', {
      token: T.feed, key: 'float', raw: '{"day": 3, "severity": 50.0}',
    })).status, 422);
    assert.equal((await amend({ day: 3, severity: 50 }, T.scanner)).status, 403);
    assert.equal((await amend({ day: 3, severity: 50 }, T.ops)).status, 403);
    assert.equal((await amend({ day: 3, severity: 50 }, T.feed, 'NOPE')).status, 404);
    assert.equal((await amend({ day: 1, severity: 50 })).body.error.code, 'stale_time');
    // Nothing above changed the advisory.
    const record = (await svc.get('/advisories/A1', T.ops)).body.advisory;
    assert.deepEqual([record.severity, record.amended_day], [80, null]);
  } finally { await svc.stop(); }
});

test('an amendment changes only the values given, from its moment on (AC-4.1, AC-4.4, AC-4.7)', async () => {
  const svc = await startReset();
  try {
    const first = await world(svc);
    assert.deepEqual([first.amended_day, first.withdrawn_day], [null, null]);
    const severity = await svc.post('/advisories/A1/amendments', T.feed, { day: 4, severity: 95 });
    assert.equal(severity.status, 200);
    assert.deepEqual(severity.body.advisory, {
      ...first, severity: 95, amended_day: 4,
    });
    const ranges = await svc.post('/advisories/A1/amendments', T.feed, {
      day: 6, ranges: [{ introduced: null, fixed: '1.0.0' }],
    });
    assert.deepEqual(ranges.body.advisory, {
      ...first, severity: 95, ranges: [{ introduced: null, fixed: '1.0.0' }], amended_day: 6,
    });
    assert.deepEqual((await svc.get('/advisories/A1', T.ops)).body, ranges.body);
    // 1.0.0 is no longer covered: the exposure closed on day 6; the past keeps it.
    assert.deepEqual(await exposures(svc), []);
    assert.deepEqual(brief(await exposures(svc, '?as_of=5')), [['d1', 'A1', '1.0.0', 2, 9, false]]);
    // A31: an amendment to the values it already has is still accepted.
    const same = await svc.post('/advisories/A1/amendments', T.feed, { day: 7, severity: 95 });
    assert.deepEqual([same.status, same.body.advisory.amended_day], [200, 7]);
    // Ranges that cover 1.0.0 again open a new exposure on that day.
    await svc.post('/advisories/A1/amendments', T.feed, { day: 8, ranges: [{ introduced: '1.0.0', fixed: '3.0.0' }] });
    assert.deepEqual(brief(await exposures(svc)), [['d1', 'A1', '1.0.0', 8, 15, false]]);
  } finally { await svc.stop(); }
});

test('fix_by follows the severity of the day read; overdue and weights too (AC-4.9)', async () => {
  const svc = await startReset();
  try {
    await world(svc);
    // Opened day 2 at severity 80: fix_by 32. From day 5 severity 95: fix_by 9, overdue after.
    await svc.post('/advisories/A1/amendments', T.feed, { day: 5, severity: 95 });
    await svc.post('/releases', T.feed, { package: 'other', version: '1.0.0', day: 12 });
    assert.deepEqual(brief(await exposures(svc, '?as_of=4')), [['d1', 'A1', '1.0.0', 2, 32, false]]);
    assert.deepEqual(brief(await exposures(svc, '?as_of=9')), [['d1', 'A1', '1.0.0', 2, 9, false]]);
    assert.deepEqual(brief(await exposures(svc)), [['d1', 'A1', '1.0.0', 2, 9, true]]);
    const summary = (await svc.get('/summary', T.ops)).body;
    assert.deepEqual(summary, { day: 12, open_exposures: 1, overdue: 1, exploited_open: 0, risk: 3 * 95 * 5 });
    const before = (await svc.get('/summary?as_of=4', T.ops)).body;
    assert.deepEqual(before, { day: 4, open_exposures: 1, overdue: 0, exploited_open: 0, risk: 3 * 80 });
  } finally { await svc.stop(); }
});

test('a withdrawal closes every exposure for good; a withdrawn advisory is final (AC-4.2, AC-4.3, A25)', async () => {
  const svc = await startReset();
  try {
    await world(svc);
    await svc.post('/deployments/d3/scans', T.scanner, { day: 2, packages: libz('1.5.0') });
    assert.equal((await exposures(svc)).length, 2);
    for (const body of [{}, { day: 3, since: 1 }, { day: 'x' }]) {
      assert.equal((await svc.post('/advisories/A1/withdrawal', T.feed, body)).status, 422, JSON.stringify(body));
    }
    assert.equal((await svc.post('/advisories/A1/withdrawal', T.ops, { day: 3 })).status, 403);
    assert.equal((await svc.post('/advisories/NOPE/withdrawal', T.feed, { day: 3 })).status, 404);
    const gone = await svc.post('/advisories/A1/withdrawal', T.feed, { day: 4 });
    assert.equal(gone.status, 200);
    assert.deepEqual([gone.body.advisory.withdrawn_day, gone.body.advisory.amended_day], [4, null]);
    assert.deepEqual(await exposures(svc), []);
    assert.equal((await exposures(svc, '?as_of=3')).length, 2);
    // A later scan into its ranges opens nothing.
    await svc.post('/deployments/d2/scans', T.scanner, { day: 5, packages: libz('1.0.0') });
    assert.deepEqual(await exposures(svc), []);
    // Amending, withdrawing or flagging it again: 409 withdrawn, nothing changes.
    for (const [path, body] of [['amendments', { day: 5, severity: 10 }], ['withdrawal', { day: 5 }], ['exploited', { day: 5 }]]) {
      const res = await svc.post(`/advisories/A1/${path}`, T.feed, body);
      assert.deepEqual([res.status, res.body.error.code], [409, 'withdrawn'], path);
    }
    const record = (await svc.get('/advisories/A1', T.ops)).body.advisory;
    assert.deepEqual([record.severity, record.withdrawn_day, record.exploited_day], [80, 4, null]);
    // stale_time comes first.
    assert.equal((await svc.post('/advisories/A1/exploited', T.feed, { day: 1 })).body.error.code, 'stale_time');
  } finally { await svc.stop(); }
});

test('withdrawn comes before already_exploited, which comes before before_publication (A25)', async () => {
  const svc = await startReset();
  try {
    await world(svc);
    await svc.post('/advisories/A1/exploited', T.feed, { day: 3 });
    const again = await svc.post('/advisories/A1/exploited', T.feed, { day: 3, since: 0 });
    assert.equal(again.body.error.code, 'already_exploited');
    await svc.post('/advisories/A1/withdrawal', T.feed, { day: 3 });
    assert.equal((await svc.post('/advisories/A1/exploited', T.feed, { day: 3, since: 0 })).body.error.code, 'withdrawn');
  } finally { await svc.stop(); }
});

test('since: validated, not before publication, and exploited from that day on (AC-4.6, A26)', async () => {
  const svc = await startReset();
  try {
    await world(svc);
    await svc.post('/releases', T.feed, { package: 'other', version: '1.0.0', day: 9 });
    for (const raw of ['-1', '10', '1.5', '2.0', 'true', 'null', '"3"', '[3]']) {
      const res = await svc.request('POST', '/advisories/A1/exploited', {
        token: T.feed, key: `since-${raw}`, raw: `{"day": 9, "since": ${raw}}`,
      });
      assert.deepEqual([res.status, res.body.error.code], [422, 'validation_failed'], raw);
    }
    const early = await svc.post('/advisories/A1/exploited', T.feed, { day: 9, since: 1 });
    assert.deepEqual([early.status, early.body.error.code], [409, 'before_publication']);
    const flagged = await svc.post('/advisories/A1/exploited', T.feed, { day: 9, since: 4 });
    assert.deepEqual([flagged.status, flagged.body.advisory.exploited_day], [200, 4]);
    // Reading the past shows it exploited from day 4, as known now (AC-4.10).
    const flags = async (day) => (await exposures(svc, `?as_of=${day}`)).map((e) => e.exploited);
    assert.deepEqual(await flags(3), [false]);
    assert.deepEqual(await flags(4), [true]);
    assert.equal((await svc.get('/summary?as_of=4', T.ops)).body.risk, 3 * 80 * 10);
    // Without since, the flag's day.
    await svc.post('/advisories', T.feed, {
      advisory_id: 'A2', package: 'libz', ranges: [{ introduced: null, fixed: null }], severity: 10, likelihood: 1, day: 9,
    });
    assert.equal((await svc.post('/advisories/A2/exploited', T.feed, { day: 9 })).body.advisory.exploited_day, 9);
    // since equal to publication day is allowed.
    await svc.post('/advisories', T.feed, {
      advisory_id: 'A3', package: 'libz', ranges: [{ introduced: null, fixed: null }], severity: 10, likelihood: 1, day: 9,
    });
    assert.equal((await svc.post('/advisories/A3/exploited', T.feed, { day: 9, since: 9 })).status, 200);
  } finally { await svc.stop(); }
});

test('an exposure that stops and holds again is a new one; same-day moments by acceptance order (AC-4.8)', async () => {
  const svc = await startReset();
  try {
    await world(svc);
    await svc.post('/advisories/A1/amendments', T.feed, { day: 3, ranges: [{ introduced: '3.0.0', fixed: null }] });
    await svc.post('/advisories/A1/amendments', T.feed, { day: 3, ranges: [{ introduced: null, fixed: '2.0.0' }] });
    // Closed then opened again within day 3: the exposure read at day 3's end opened then.
    assert.deepEqual(brief(await exposures(svc, '?as_of=3')), [['d1', 'A1', '1.0.0', 3, 33, false]]);
    assert.deepEqual(brief(await exposures(svc, '?as_of=2')), [['d1', 'A1', '1.0.0', 2, 32, false]]);
  } finally { await svc.stop(); }
});

test('amendments, withdrawals and flags with since survive a restart and repeat by key (AC-4.5, AC-4.23)', async () => {
  const svc = await startReset();
  let dir;
  const reads = ['/exposures?as_of=3', '/exposures', '/summary?as_of=5', '/advisories/A1', '/advisories/A2'];
  const before = {};
  try {
    dir = svc.dir;
    await world(svc);
    await svc.post('/advisories', T.feed, {
      advisory_id: 'A2', package: 'libz', ranges: [{ introduced: null, fixed: null }], severity: 30, likelihood: 1, day: 2,
    });
    const amended = await svc.post('/advisories/A1/amendments', T.feed, { day: 4, severity: 20 }, 'amend-1');
    assert.deepEqual(await svc.post('/advisories/A1/amendments', T.feed, { day: 4, severity: 20 }, 'amend-1'), amended);
    const reuse = await svc.post('/advisories/A1/amendments', T.feed, { day: 4, severity: 21 }, 'amend-1');
    assert.deepEqual([reuse.status, reuse.body.error.code], [409, 'idempotency_key_reuse']);
    await svc.post('/advisories/A2/exploited', T.feed, { day: 5, since: 3 }, 'flag-1');
    await svc.post('/advisories/A2/withdrawal', T.feed, { day: 5 }, 'gone-1');
    for (const path of reads) before[path] = (await svc.get(path, T.ops)).body;
  } finally { await svc.stop(); }
  const restarted = await startService({ dir });
  try {
    for (const path of reads) assert.deepEqual((await restarted.get(path, T.ops)).body, before[path], path);
    const again = await restarted.post('/advisories/A1/amendments', T.feed, { day: 4, severity: 20 }, 'amend-1');
    assert.deepEqual([again.status, again.body.advisory.severity, again.body.advisory.amended_day], [200, 20, 4]);
    const flag = await restarted.post('/advisories/A2/exploited', T.feed, { day: 5, since: 3 }, 'flag-1');
    assert.deepEqual([flag.status, flag.body.advisory.exploited_day, flag.body.advisory.withdrawn_day], [200, 3, null]);
  } finally { await restarted.stop(); }
});
