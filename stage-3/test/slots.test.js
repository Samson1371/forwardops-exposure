'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, resetBody, startService } = require('./helpers');

function assertError(res, status, code) {
  assert.equal(res.status, status, JSON.stringify(res.body));
  assert.equal(res.body.error.code, code);
}

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

/** A service whose deployments d1..d4 (team t1) and d5 (team t2) are in their windows every day. */
async function startFleet(policy) {
  const svc = await startService({ policy });
  const deployments = ['d1', 'd2', 'd3', 'd4', 'd5'].map((id, i) => ({
    deployment_id: id, team_id: id === 'd5' ? 't2' : 't1', criticality: 5 - i, windows: EVERY_DAY,
  }));
  const res = await svc.request('POST', '/_test/reset', { body: resetBody({ deployments }) });
  assert.equal(res.status, 204);
  return svc;
}

async function releases(svc, ecosystem, pkg, versions) {
  for (const version of versions) {
    const res = await svc.post('/releases', T.feed, { ecosystem, package: pkg, version, day: 0 });
    assert.equal(res.status, 201, JSON.stringify(res.body));
  }
}

async function scan(svc, depId, packages, day = 0) {
  const res = await svc.post(`/deployments/${depId}/scans`, T.scanner, { day, packages });
  assert.equal(res.status, 200, JSON.stringify(res.body));
}

async function advisory(svc, id, ecosystem, pkg, ranges, severity, day = 0) {
  const res = await svc.post('/advisories', T.feed, {
    advisory_id: id, ecosystem, package: pkg, ranges, severity, likelihood: 1, day,
  });
  assert.equal(res.status, 201, JSON.stringify(res.body));
}

async function plan(svc, day, slots) {
  const res = await svc.post('/plans', T.ops, { day, slots });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return res.body.plan.upgrades;
}

const byDeployment = (upgrades) => [...upgrades].sort((a, b) => (a.deployment_id < b.deployment_id ? -1 : 1));

for (const policy of ['baseline', 'weighted']) {
  test(`${policy}: upgrades of one shared-slot package to one version take one slot; plain takes one each`, async () => {
    const svc = await startFleet(policy);
    try {
      await releases(svc, 'heron', 'libz', ['1.0', '2.0']);
      await releases(svc, 'plain', 'p', ['1.0.0', '2.0.0']);
      for (const id of ['d1', 'd2', 'd3', 'd4']) {
        await scan(svc, id, [{ ecosystem: 'heron', package: 'libz', version: '1.0.0' }, { package: 'p', version: '1.0.0' }]);
      }
      await advisory(svc, 'H1', 'heron', 'libz', [{ introduced: null, fixed: '2.0' }], 95);
      await advisory(svc, 'P1', 'plain', 'p', [{ introduced: null, fixed: '2.0.0' }], 10);
      const upgrades = await plan(svc, 0, 2);
      const heron = byDeployment(upgrades.filter((u) => u.ecosystem === 'heron'));
      // The plan writes the version as the release was released, not as the scan wrote it.
      assert.deepEqual(heron, ['d1', 'd2', 'd3', 'd4'].map((id) => ({
        deployment_id: id, ecosystem: 'heron', package: 'libz', version: '2.0',
      })));
      const plain = upgrades.filter((u) => u.ecosystem === 'plain');
      assert.equal(plain.length, 1);
      assert.deepEqual(plain[0], { deployment_id: 'd1', ecosystem: 'plain', package: 'p', version: '2.0.0' });
    } finally { await svc.stop(); }
  });

  test(`${policy}: yanked releases are never planned; a scan may still report one`, async () => {
    const svc = await startFleet(policy);
    try {
      await releases(svc, 'wren', 'w', ['1.0.0', '1.1.0', '1.2.0']);
      await scan(svc, 'd1', [{ ecosystem: 'wren', package: 'w', version: '1.0.0' }]);
      await advisory(svc, 'W1', 'wren', 'w', [{ introduced: null, fixed: '1.1.0' }], 95);
      const yank = await svc.post('/yanks', T.feed, { ecosystem: 'wren', package: 'w', version: '1.1.0+meta', day: 0 });
      assert.equal(yank.status, 200);
      assert.deepEqual(yank.body, { yank: { ecosystem: 'wren', package: 'w', version: '1.1.0', day: 0 } });
      await svc.post('/yanks', T.feed, { ecosystem: 'wren', package: 'w', version: '1.2.0', day: 0 });
      assert.deepEqual(await plan(svc, 0, 5), []);
      await releases(svc, 'wren', 'w', ['1.3.0']);
      assert.deepEqual(await plan(svc, 1, 5), [{ deployment_id: 'd1', ecosystem: 'wren', package: 'w', version: '1.3.0' }]);
      await scan(svc, 'd2', [{ ecosystem: 'wren', package: 'w', version: '1.1.0' }], 1);
    } finally { await svc.stop(); }
  });

  test(`${policy}: a frozen deployment gets no upgrade on its frozen days`, async () => {
    const svc = await startFleet(policy);
    try {
      await releases(svc, 'crane', 'c', ['1.0-1', '1.1-1']);
      await scan(svc, 'd1', [{ ecosystem: 'crane', package: 'c', version: '1.0-1' }]);
      await scan(svc, 'd2', [{ ecosystem: 'crane', package: 'c', version: '1.0-1' }]);
      await advisory(svc, 'C1', 'crane', 'c', [{ introduced: null, fixed: '1.1' }], 95);
      const freeze = await svc.post('/freezes', T.t1, { deployment_id: 'd1', from: 1, until: 2, day: 0 });
      assert.equal(freeze.status, 201);
      assert.deepEqual(freeze.body, { freeze: { deployment_id: 'd1', from: 1, until: 2, day: 0 } });
      assert.equal((await svc.post('/freezes', T.ops, { deployment_id: 'd2', from: 1, until: 1, day: 0 })).status, 201);
      assert.deepEqual(await plan(svc, 1, 5), []);
      assert.deepEqual(await plan(svc, 2, 5), [{ deployment_id: 'd2', ecosystem: 'crane', package: 'c', version: '1.1-1' }]);
      // A plan changes nothing that runs, so d2 still runs 1.0-1 until the scanner says otherwise.
      assert.deepEqual(byDeployment(await plan(svc, 3, 5)), ['d1', 'd2'].map((id) => ({
        deployment_id: id, ecosystem: 'crane', package: 'c', version: '1.1-1',
      })));
    } finally { await svc.stop(); }
  });
}

test('baseline: the oldest closing version that keeps the plan within its slots, else passed over', async () => {
  const svc = await startFleet('baseline');
  try {
    await releases(svc, 'heron', 'libz', ['1.0', '1.1', '2.0']);
    for (const id of ['d1', 'd2', 'd3']) await scan(svc, id, [{ ecosystem: 'heron', package: 'libz', version: '1.0' }]);
    await advisory(svc, 'X', 'heron', 'libz', [{ introduced: null, fixed: '1.1' }], 95);
    await scan(svc, 'd2', [{ ecosystem: 'heron', package: 'libz', version: '1.1' }]);
    await advisory(svc, 'Y', 'heron', 'libz', [{ introduced: '1.1', fixed: '2.0' }], 90);
    // d1 (X, 475) takes 1.1 in the only slot; d2 (Y) needs 2.0 and a second slot, so it is
    // passed over; d3 (X) joins 1.1 for free.
    assert.deepEqual(byDeployment(await plan(svc, 0, 1)), [
      { deployment_id: 'd1', ecosystem: 'heron', package: 'libz', version: '1.1' },
      { deployment_id: 'd3', ecosystem: 'heron', package: 'libz', version: '1.1' },
    ]);
  } finally { await svc.stop(); }
});

test('weighted: one slot moves every deployment to the version that closes the most', async () => {
  const svc = await startFleet('weighted');
  try {
    await releases(svc, 'heron', 'libz', ['1.0', '1.1', '2.0']);
    for (const id of ['d1', 'd2', 'd3']) await scan(svc, id, [{ ecosystem: 'heron', package: 'libz', version: '1.0' }]);
    await advisory(svc, 'X', 'heron', 'libz', [{ introduced: null, fixed: '1.1' }], 95);
    await scan(svc, 'd2', [{ ecosystem: 'heron', package: 'libz', version: '1.1' }]);
    await advisory(svc, 'Y', 'heron', 'libz', [{ introduced: '1.1', fixed: '2.0' }], 90);
    assert.deepEqual(byDeployment(await plan(svc, 0, 1)), ['d1', 'd2', 'd3'].map((id) => ({
      deployment_id: id, ecosystem: 'heron', package: 'libz', version: '2.0',
    })));
  } finally { await svc.stop(); }
});

test('weighted: with slots to spare, every closable exposure is planned (rule 4)', async () => {
  const svc = await startFleet('weighted');
  try {
    await releases(svc, 'plain', 'p', ['1.0.0', '1.1.0', '2.0.0']);
    await releases(svc, 'wren', 'w', ['1.0.0', '1.1.0']);
    for (const id of ['d1', 'd2', 'd3', 'd4', 'd5']) {
      await scan(svc, id, [{ package: 'p', version: '1.0.0' }, { ecosystem: 'wren', package: 'w', version: '1.0.0' }]);
    }
    // The only plain fix opens a worse advisory, so it is worth nothing, yet rule 4 needs it.
    await advisory(svc, 'P1', 'plain', 'p', [{ introduced: null, fixed: '1.1.0' }], 5);
    await advisory(svc, 'P2', 'plain', 'p', [{ introduced: '1.1.0', fixed: null }], 99);
    await advisory(svc, 'W1', 'wren', 'w', [{ introduced: null, fixed: '1.1.0' }], 50);
    const upgrades = await plan(svc, 0, 7);
    assert.equal(upgrades.filter((u) => u.ecosystem === 'wren').length, 5);
    assert.equal(upgrades.filter((u) => u.ecosystem === 'plain').length, 5);
    const scarce = await plan(svc, 1, 1);
    assert.deepEqual(scarce.map((u) => u.ecosystem), ['wren', 'wren', 'wren', 'wren', 'wren']);
  } finally { await svc.stop(); }
});

test('yanks: refusals, retries and their order of checks', async () => {
  const svc = await startFleet('weighted');
  try {
    await releases(svc, 'heron', 'libz', ['2.0']);
    const body = { ecosystem: 'heron', package: 'libz', version: '2.0.0', day: 3 };
    assertError(await svc.post('/yanks', T.ops, body), 403, 'forbidden');
    assertError(await svc.request('POST', '/yanks', { token: T.feed, body }), 422, 'validation_failed');
    assertError(await svc.post('/yanks', T.feed, { ...body, version: '2.0-1' }), 422, 'validation_failed');
    assertError(await svc.post('/yanks', T.feed, { ...body, extra: 1 }), 422, 'validation_failed');
    assertError(await svc.post('/yanks', T.feed, { ...body, version: '3.0' }), 409, 'unknown_release');
    assertError(await svc.post('/yanks', T.feed, { ...body, ecosystem: undefined, version: '2.0.0' }), 409, 'unknown_release');
    const first = await svc.post('/yanks', T.feed, body, 'yank-1');
    assert.deepEqual(first.body, { yank: { ecosystem: 'heron', package: 'libz', version: '2.0', day: 3 } });
    assert.deepEqual(await svc.post('/yanks', T.feed, body, 'yank-1'), first);
    assertError(await svc.post('/yanks', T.feed, { ...body, version: '2' }), 409, 'already_yanked');
    assertError(await svc.post('/yanks', T.feed, { ...body, day: 4 }, 'yank-1'), 409, 'idempotency_key_reuse');
    assertError(await svc.post('/yanks', T.feed, { ...body, day: 2 }), 409, 'stale_time');
  } finally { await svc.stop(); }
});

test('freezes: who may freeze what, and the body checks', async () => {
  const svc = await startFleet('weighted');
  try {
    const body = { deployment_id: 'd1', from: 5, until: 6, day: 5 };
    assertError(await svc.post('/freezes', T.feed, body), 403, 'forbidden');
    assertError(await svc.post('/freezes', 'nobody', body), 401, 'unauthenticated');
    assertError(await svc.post('/freezes', T.t2, body), 404, 'not_found');
    assertError(await svc.post('/freezes', T.ops, { ...body, deployment_id: 'nope' }), 404, 'not_found');
    assertError(await svc.post('/freezes', T.t1, { ...body, from: 4 }), 422, 'validation_failed');
    assertError(await svc.post('/freezes', T.t1, { ...body, until: 4 }), 422, 'validation_failed');
    assertError(await svc.post('/freezes', T.t1, { ...body, deployment_id: 'd 1' }), 422, 'validation_failed');
    assertError(await svc.post('/freezes', T.t1, { deployment_id: 'd1', from: 5, day: 5 }), 422, 'validation_failed');
    assertError(await svc.request('POST', '/freezes', { token: T.t1, body }), 422, 'validation_failed');
    const made = await svc.post('/freezes', T.t1, body, 'freeze-1');
    assert.equal(made.status, 201);
    assert.deepEqual(await svc.post('/freezes', T.t1, body, 'freeze-1'), made);
    assert.equal((await svc.post('/freezes', T.t2, { ...body, deployment_id: 'd5' })).status, 201);
    assertError(await svc.post('/freezes', T.ops, { ...body, day: 4, from: 4 }), 409, 'stale_time');
  } finally { await svc.stop(); }
});
