'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS, resetBody, startService, startReset } = require('./helpers');

const T = TOKENS;

function assertError(res, status, code) {
  assert.equal(res.status, status, JSON.stringify(res.body));
  assert.equal(res.body.error.code, code);
  assert.equal(typeof res.body.error.message, 'string');
}

test('health answers without a token (AC-1.17)', async () => {
  const svc = await startService();
  try {
    assert.equal((await svc.get('/health')).status, 200);
  } finally { await svc.stop(); }
});

test('reset validates its body and changes nothing when invalid (AC-1.20)', async () => {
  const svc = await startReset();
  try {
    const bad = [
      { ...resetBody(), extra: 1 },
      resetBody({ ops_token: T.feed }),
      resetBody({ teams: [{ team_id: 't1', token: T.t1 }] }),
      resetBody({ deployments: [{ deployment_id: 'd1', team_id: 't1', criticality: 6, windows: [0] }] }),
      resetBody({ deployments: [{ deployment_id: 'd1', team_id: 't1', criticality: 1, windows: [] }] }),
      resetBody({ deployments: [{ deployment_id: 'd1', team_id: 't1', criticality: 1, windows: [1, 1] }] }),
      resetBody({ deployments: [{ deployment_id: 'd1', team_id: 't1', criticality: 1, windows: [7] }] }),
      resetBody({ deployments: [{ deployment_id: 'd 1', team_id: 't1', criticality: 1, windows: [0] }] }),
      resetBody({ deployments: [{ deployment_id: 'd1', team_id: 't1', criticality: 1, windows: [0], x: 1 }] }),
      resetBody({ teams: [{ team_id: 't1', token: '' }] }),
      resetBody({ feed_token: 5 }),
    ];
    for (const body of bad) {
      assertError(await svc.request('POST', '/_test/reset', { body }), 422, 'validation_failed');
    }
    assertError(await svc.request('POST', '/_test/reset', { raw: '{oops' }), 422, 'validation_failed');
    // The earlier reset is still in force.
    assert.equal((await svc.get('/deployments/d1', T.ops)).status, 200);
    await svc.post('/releases', T.feed, { package: 'libz', version: '1.0.0', day: 5 });
    assert.equal((await svc.request('POST', '/_test/reset', { body: resetBody() })).status, 204);
    assert.equal((await svc.get('/summary', T.ops)).body.day, 0);
    const again = await svc.post('/releases', T.feed, { package: 'libz', version: '1.0.0', day: 0 });
    assert.equal(again.status, 201, 'releases are gone after reset');
  } finally { await svc.stop(); }
});

test('authentication and permissions (AC-1.21)', async () => {
  const svc = await startReset();
  try {
    assertError(await svc.get('/summary'), 401, 'unauthenticated');
    assertError(await svc.get('/summary', 'nobody'), 401, 'unauthenticated');
    assertError(await svc.request('GET', '/summary', { headers: { Authorization: T.ops } }), 401, 'unauthenticated');
    assert.equal((await svc.get('/summary', T.ops)).status, 200);
    const forbidden = [
      ['GET', '/summary', T.feed], ['GET', '/summary', T.t1], ['GET', '/advisories/A1', T.t1],
      ['GET', '/exposures', T.scanner], ['GET', '/deployments/d1', T.feed],
      ['POST', '/releases', T.ops], ['POST', '/advisories', T.scanner],
      ['POST', '/deployments/d1/scans', T.feed], ['POST', '/deployments/d1/changes', T.t1],
      ['POST', '/tokens', T.feed], ['POST', '/plans', T.scanner], ['POST', '/advisories/A1/exploited', T.ops],
    ];
    for (const [method, p, token] of forbidden) {
      const body = method === 'POST' ? { day: 0 } : undefined;
      assertError(await svc.request(method, p, { token, key: 'k', body }), 403, 'forbidden');
    }
  } finally { await svc.stop(); }
});

test('releases, versions and duplicates (AC-1.14, AC-1.24)', async () => {
  const svc = await startReset();
  try {
    const ok = await svc.post('/releases', T.feed, { package: 'libz', version: '1.10.0', day: 0 });
    assert.equal(ok.status, 201);
    assert.deepEqual(ok.body, { release: { ecosystem: 'plain', package: 'libz', version: '1.10.0', day: 0, requires: [] } });
    assertError(await svc.post('/releases', T.feed, { package: 'libz', version: '1.10.0', day: 1 }), 409, 'already_released');
    for (const version of ['1.0', '01.0.0', '1.0.0.0', 'v1.0.0', ' 1.0.0', '1.0.0-rc', '1234567890.0.0', '-1.0.0', 100]) {
      assertError(await svc.post('/releases', T.feed, { package: 'libz', version, day: 1 }), 422, 'validation_failed');
    }
    for (const pkg of ['LibZ', '-libz', '', 'a'.repeat(65), 'lib_z']) {
      assertError(await svc.post('/releases', T.feed, { package: pkg, version: '1.0.0', day: 1 }), 422, 'validation_failed');
    }
    assert.equal((await svc.post('/releases', T.feed, { package: 'a'.repeat(64), version: '0.0.0', day: 1 })).status, 201);
    assert.equal((await svc.post('/releases', T.feed, { package: 'libz', version: '999999999.0.0', day: 1 })).status, 201);
  } finally { await svc.stop(); }
});

test('day validation and stale_time (AC-1.12)', async () => {
  const svc = await startReset();
  try {
    for (const day of [-1, 1.5, '3', true, null, 2.0]) {
      const raw = `{"package":"libz","version":"1.0.0","day":${day === 2.0 ? '2.0' : JSON.stringify(day)}}`;
      const res = await svc.request('POST', '/releases', { token: T.feed, key: `day-${String(day)}`, raw });
      assertError(res, 422, 'validation_failed');
    }
    assertError(await svc.post('/releases', T.feed, { package: 'libz', version: '1.0.0' }), 422, 'validation_failed');
    assert.equal((await svc.post('/releases', T.feed, { package: 'libz', version: '1.0.0', day: 5 })).status, 201);
    assertError(await svc.post('/releases', T.feed, { package: 'libz', version: '1.1.0', day: 4 }), 409, 'stale_time');
    assert.equal((await svc.post('/releases', T.feed, { package: 'libz', version: '1.1.0', day: 5 })).status, 201);
    // A refusal does not raise the highest day.
    assertError(await svc.post('/releases', T.feed, { package: 'libz', version: '1.1.0', day: 9 }), 409, 'already_released');
    assert.equal((await svc.get('/summary', T.ops)).body.day, 5);
  } finally { await svc.stop(); }
});

test('advisories: publish, read, exploited, validation (AC-1.15, AC-1.25..1.27)', async () => {
  const svc = await startReset();
  try {
    const body = {
      advisory_id: 'A1', package: 'libz', ranges: [{ introduced: '1.0.0', fixed: '1.2.0' }],
      severity: 75, likelihood: 120, day: 3,
    };
    const res = await svc.post('/advisories', T.feed, body);
    assert.equal(res.status, 201);
    const expected = {
      advisory_id: 'A1', ecosystem: 'plain', package: 'libz', ranges: [{ introduced: '1.0.0', fixed: '1.2.0' }],
      severity: 75, likelihood: 120, published_day: 3, exploited_day: null, amended_day: null, withdrawn_day: null,
    };
    assert.deepEqual(res.body, { advisory: expected });
    assertError(await svc.post('/advisories', T.feed, body), 409, 'already_exists');
    assert.deepEqual((await svc.get('/advisories/A1', T.ops)).body, { advisory: expected });
    assertError(await svc.get('/advisories/NOPE', T.ops), 404, 'not_found');

    const badRanges = [
      [], Array(11).fill({ introduced: null, fixed: null }), [{ introduced: '1.2.0', fixed: '1.2.0' }],
      [{ introduced: '2.0.0', fixed: '1.0.0' }], [{ introduced: null }], [{ introduced: null, fixed: null, x: 1 }],
      [{ introduced: 'x', fixed: null }], 'all',
    ];
    for (const ranges of badRanges) {
      assertError(await svc.post('/advisories', T.feed, { ...body, advisory_id: 'B', ranges }), 422, 'validation_failed');
    }
    for (const [field, value] of [['severity', 101], ['severity', -1], ['likelihood', 1001], ['advisory_id', 'a/b'], ['extra', 1]]) {
      assertError(await svc.post('/advisories', T.feed, { ...body, advisory_id: 'B', [field]: value }), 422, 'validation_failed');
    }
    const open = await svc.post('/advisories', T.feed, { ...body, advisory_id: 'B', ranges: [{ introduced: null, fixed: null }] });
    assert.equal(open.status, 201);

    assertError(await svc.post('/advisories/NOPE/exploited', T.feed, { day: 4 }), 404, 'not_found');
    const ex = await svc.post('/advisories/A1/exploited', T.feed, { day: 4 });
    assert.equal(ex.status, 200);
    assert.deepEqual(ex.body, { advisory: { ...expected, exploited_day: 4 } });
    assertError(await svc.post('/advisories/A1/exploited', T.feed, { day: 4 }), 409, 'already_exploited');
    assertError(await svc.post('/advisories/A1/exploited', T.feed, { day: 4, x: 1 }), 422, 'validation_failed');
  } finally { await svc.stop(); }
});

test('scans, deployment record and changes (AC-1.1, AC-1.28..1.30)', async () => {
  const svc = await startReset();
  try {
    const before = await svc.get('/deployments/d1', T.ops);
    assert.deepEqual(before.body, {
      deployment: { deployment_id: 'd1', team_id: 't1', criticality: 3, windows: [0, 3], packages: [], last_scan_day: null },
    });
    await svc.post('/releases', T.feed, { package: 'zlib', version: '1.0.0', day: 1 });
    await svc.post('/releases', T.feed, { package: 'abc', version: '2.0.0', day: 1 });
    assertError(await svc.post('/deployments/nope/scans', T.scanner, { day: 2, packages: [] }), 404, 'not_found');
    assertError(await svc.post('/deployments/d1/scans', T.scanner, { day: 2, packages: [{ package: 'zlib', version: '9.0.0' }] }), 409, 'unknown_release');
    assertError(await svc.post('/deployments/d1/scans', T.scanner, {
      day: 2, packages: [{ package: 'zlib', version: '1.0.0' }, { package: 'zlib', version: '1.0.0' }],
    }), 422, 'validation_failed');
    assertError(await svc.post('/deployments/d1/scans', T.scanner, { day: 2, packages: [{ package: 'zlib', version: '1.0.0', x: 1 }] }), 422, 'validation_failed');
    const scan = await svc.post('/deployments/d1/scans', T.scanner, {
      day: 2, packages: [{ package: 'zlib', version: '1.0.0' }, { package: 'abc', version: '2.0.0' }],
    });
    assert.equal(scan.status, 200);
    assert.deepEqual(scan.body.deployment.packages, [
      { ecosystem: 'plain', package: 'abc', version: '2.0.0' },
      { ecosystem: 'plain', package: 'zlib', version: '1.0.0' },
    ]);
    assert.equal(scan.body.deployment.last_scan_day, 2);

    // Releases, advisories, changes and plans never change what runs.
    await svc.post('/releases', T.feed, { package: 'zlib', version: '1.1.0', day: 3 });
    await svc.post('/plans', T.ops, { day: 3, slots: 5 });
    assertError(await svc.post('/deployments/d1/changes', T.ops, { day: 3 }), 422, 'validation_failed');
    assertError(await svc.post('/deployments/d1/changes', T.ops, { day: 3, criticality: 0 }), 422, 'validation_failed');
    assertError(await svc.post('/deployments/nope/changes', T.ops, { day: 3, criticality: 1 }), 404, 'not_found');
    const change = await svc.post('/deployments/d1/changes', T.ops, { day: 3, criticality: 5, windows: [1, 4] });
    assert.equal(change.status, 200);
    assert.equal(change.body.deployment.criticality, 5);
    assert.deepEqual(change.body.deployment.windows, [1, 4]);
    assert.deepEqual(change.body.deployment.packages, scan.body.deployment.packages);

    const empty = await svc.post('/deployments/d1/scans', T.scanner, { day: 4, packages: [] });
    assert.deepEqual(empty.body.deployment.packages, []);
    assert.equal(empty.body.deployment.last_scan_day, 4);
  } finally { await svc.stop(); }
});

test('teams see only their own deployments, as 404 (AC-1.22)', async () => {
  const svc = await startReset();
  try {
    assert.equal((await svc.get('/deployments/d1', T.t1)).status, 200);
    assertError(await svc.get('/deployments/d3', T.t1), 404, 'not_found');
    assertError(await svc.get('/deployments/nope', T.t1), 404, 'not_found');
    assertError(await svc.get('/exposures?deployment_id=d3', T.t1), 404, 'not_found');
    assert.equal((await svc.get('/deployments/d3', T.t2)).status, 200);
  } finally { await svc.stop(); }
});

test('new tokens replace the old one and keep the caller (AC-1.23)', async () => {
  const svc = await startReset();
  try {
    const team = await svc.post('/tokens', T.ops, { team_id: 't1', token: 'team1-new', day: 2 });
    assert.equal(team.status, 200);
    assert.deepEqual(team.body, { token: { team_id: 't1', day: 2 } });
    assertError(await svc.get('/deployments/d1', T.t1), 401, 'unauthenticated');
    assert.equal((await svc.get('/deployments/d1', 'team1-new')).status, 200);

    const feed = await svc.post('/tokens', T.ops, { role: 'feed', token: 'feed-new', day: 2 });
    assert.deepEqual(feed.body, { token: { role: 'feed', day: 2 } });
    assertError(await svc.post('/releases', T.feed, { package: 'p', version: '1.0.0', day: 2 }), 401, 'unauthenticated');
    assert.equal((await svc.post('/releases', 'feed-new', { package: 'p', version: '1.0.0', day: 2 })).status, 201);

    for (const token of [T.t1, T.ops, T.scanner, 'feed-new', T.t2]) {
      assertError(await svc.post('/tokens', T.ops, { role: 'scanner', token, day: 2 }), 409, 'token_taken');
    }
    assertError(await svc.post('/tokens', T.ops, { team_id: 'nope', token: 'zz', day: 2 }), 404, 'not_found');
    const invalid = [
      { token: 'zz', day: 2 }, { team_id: 't1', role: 'feed', token: 'zz', day: 2 },
      { role: 'ops', token: 'zz', day: 2 }, { role: 'team', token: 'zz', day: 2 },
      { team_id: 't1', token: '', day: 2 }, { team_id: 't1', token: 'zz', day: 2, x: 1 },
    ];
    for (const body of invalid) assertError(await svc.post('/tokens', T.ops, body), 422, 'validation_failed');
  } finally { await svc.stop(); }
});

test('check order: token, permission, path, body, key, stale, state (AC-1.19, AC-1.36)', async () => {
  const svc = await startReset();
  try {
    const r = (p, opts) => svc.request('POST', p, opts);
    // Unknown path id beats a bad body.
    assertError(await r('/deployments/nope/scans', { token: T.scanner, key: 'k', raw: 'not json' }), 404, 'not_found');
    // Permission beats unknown path id.
    assertError(await r('/deployments/nope/scans', { token: T.feed, key: 'k', raw: 'x' }), 403, 'forbidden');
    // Missing / empty / long Idempotency-Key is 422.
    const body = { package: 'p', version: '1.0.0', day: 0 };
    assertError(await r('/releases', { token: T.feed, body }), 422, 'validation_failed');
    assertError(await r('/releases', { token: T.feed, key: '', body }), 422, 'validation_failed');
    assertError(await r('/releases', { token: T.feed, key: 'x'.repeat(201), body }), 422, 'validation_failed');
    assert.equal((await r('/releases', { token: T.feed, key: 'x'.repeat(200), body })).status, 201);
    // stale_time before state errors.
    await svc.post('/releases', T.feed, { package: 'p', version: '2.0.0', day: 6 });
    assertError(await svc.post('/releases', T.feed, { package: 'p', version: '2.0.0', day: 5 }), 409, 'stale_time');
    assertError(await svc.post('/tokens', T.ops, { team_id: 'nope', token: T.ops, day: 5 }), 409, 'stale_time');
    assertError(await svc.post('/tokens', T.ops, { team_id: 'nope', token: T.ops, day: 6 }), 404, 'not_found');
    // Malformed bodies.
    for (const raw of ['[]', 'null', '"x"', '', '{"package":']) {
      assertError(await r('/releases', { token: T.feed, key: `m${raw}`, raw }), 422, 'validation_failed');
    }
    assertError(await svc.get('/no/such/route', T.ops), 404, 'not_found');
  } finally { await svc.stop(); }
});
