'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startReset } = require('./helpers');

test('same key and body replays the first response, without a second effect (AC-1.37)', async () => {
  const svc = await startReset();
  try {
    const body = { package: 'p', version: '1.0.0', day: 2 };
    const first = await svc.post('/releases', T.feed, body, 'key-1');
    assert.equal(first.status, 201);
    // Key order and whitespace do not matter: equal parsed JSON is the same body.
    const raw = '{ "day": 2, "version": "1.0.0", "package": "p" }';
    const again = await svc.request('POST', '/releases', { token: T.feed, key: 'key-1', raw });
    assert.deepEqual(again, first);
    // A fresh key shows the release exists exactly once.
    assert.equal((await svc.post('/releases', T.feed, body)).body.error.code, 'already_released');

    // Refusals replay too.
    const refused = await svc.post('/releases', T.feed, body, 'key-2');
    assert.equal(refused.status, 409);
    assert.deepEqual(await svc.post('/releases', T.feed, body, 'key-2'), refused);

    // Different body or path with a used key.
    assert.equal((await svc.post('/releases', T.feed, { ...body, version: '1.0.1' }, 'key-1')).body.error.code, 'idempotency_key_reuse');
    assert.equal((await svc.post('/advisories', T.feed, {
      advisory_id: 'A', package: 'p', ranges: [{ introduced: null, fixed: null }], severity: 1, likelihood: 1, day: 2,
    }, 'key-1')).body.error.code, 'idempotency_key_reuse');

    // Recognised before stale_time.
    await svc.post('/releases', T.feed, { package: 'p', version: '3.0.0', day: 9 });
    assert.deepEqual(await svc.post('/releases', T.feed, body, 'key-1'), first);
    // Keys are per caller: the scanner may use the same key string.
    const scan = await svc.post('/deployments/d1/scans', T.scanner, { day: 9, packages: [] }, 'key-1');
    assert.equal(scan.status, 200);
  } finally { await svc.stop(); }
});

test('keys survive a token change (AC-1.37, AC-1.23)', async () => {
  const svc = await startReset();
  try {
    const body = { day: 1, slots: 0 };
    const first = await svc.post('/plans', T.ops, body, 'plan-key');
    await svc.post('/tokens', T.ops, { role: 'feed', token: 'feed-2', day: 1 });
    const release = await svc.post('/releases', T.feed, { package: 'p', version: '1.0.0', day: 1 }, 'rel-key');
    assert.equal(release.status, 401);
    const before = await svc.post('/releases', 'feed-2', { package: 'p', version: '1.0.0', day: 1 }, 'rel-key');
    assert.equal(before.status, 201);
    await svc.post('/tokens', T.ops, { role: 'feed', token: 'feed-3', day: 1 });
    assert.deepEqual(await svc.post('/releases', 'feed-3', { package: 'p', version: '1.0.0', day: 1 }, 'rel-key'), before);
    assert.deepEqual(await svc.post('/plans', T.ops, body, 'plan-key'), first);
  } finally { await svc.stop(); }
});

test('50 concurrent requests with one key have exactly one effect (AC-1.6)', async () => {
  const svc = await startReset();
  try {
    const body = { package: 'conc', version: '1.0.0', day: 1 };
    const results = await Promise.all(Array.from({ length: 50 }, () => svc.post('/releases', T.feed, body, 'same')));
    for (const r of results) assert.deepEqual(r, results[0]);
    assert.equal(results[0].status, 201);

    // 50 distinct concurrent releases all land; concurrent plans for one day: exactly one 201.
    const many = await Promise.all(Array.from({ length: 50 }, (_, i) => svc.post('/releases', T.feed, { package: 'conc', version: `2.${i}.0`, day: 1 })));
    assert.ok(many.every((r) => r.status === 201));
    const plans = await Promise.all(Array.from({ length: 20 }, () => svc.post('/plans', T.ops, { day: 1, slots: 1 })));
    assert.equal(plans.filter((r) => r.status === 201).length, 1);
    assert.equal(plans.filter((r) => r.status === 409).length, 19);
  } finally { await svc.stop(); }
});
