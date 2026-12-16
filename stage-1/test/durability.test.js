'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { TOKENS: T, startService, startReset } = require('./helpers');

async function buildHistory(svc) {
  await svc.post('/releases', T.feed, { package: 'p', version: '1.0.0', day: 0 });
  await svc.post('/releases', T.feed, { package: 'p', version: '2.0.0', day: 0 });
  await svc.post('/deployments/d1/scans', T.scanner, { day: 1, packages: [{ package: 'p', version: '1.0.0' }] });
  await svc.post('/advisories', T.feed, {
    advisory_id: 'A', package: 'p', ranges: [{ introduced: null, fixed: '2.0.0' }], severity: 95, likelihood: 5, day: 2,
  });
  await svc.post('/advisories/A/exploited', T.feed, { day: 3 });
  await svc.post('/tokens', T.ops, { team_id: 't1', token: 'team1-b', day: 3 });
  await svc.post('/deployments/d1/changes', T.ops, { day: 3, criticality: 4 });
  const plan = await svc.post('/plans', T.ops, { day: 3, slots: 2 }, 'plan-k');
  const refused = await svc.post('/releases', T.feed, { package: 'p', version: '9.0.0', day: 1 }, 'stale-k');
  return { plan, refused };
}

async function snapshot(svc) {
  return {
    summary: (await svc.get('/summary', T.ops)).body,
    exposures: (await svc.get('/exposures', T.ops)).body,
    deployment: (await svc.get('/deployments/d1', T.ops)).body,
    advisory: (await svc.get('/advisories/A', T.ops)).body,
  };
}

async function assertSameService(svc, before, history) {
  assert.deepEqual(await snapshot(svc), before);
  assert.deepEqual(await svc.post('/plans', T.ops, { day: 3, slots: 2 }, 'plan-k'), history.plan);
  assert.deepEqual(await svc.post('/releases', T.feed, { package: 'p', version: '9.0.0', day: 1 }, 'stale-k'), history.refused);
  assert.equal((await svc.get('/deployments/d1', T.t1)).status, 401);
  assert.equal((await svc.get('/deployments/d1', 'team1-b')).status, 200);
  assert.equal((await svc.post('/tokens', T.ops, { team_id: 't1', token: T.t1, day: 3 })).body.error.code, 'token_taken');
  assert.equal((await svc.post('/releases', T.feed, { package: 'p', version: '3.0.0', day: 2 })).body.error.code, 'stale_time');
}

test('state survives a restart without shutdown (AC-1.11)', async () => {
  const svc = await startReset();
  const history = await buildHistory(svc);
  const before = await snapshot(svc);
  await svc.stop();
  // A crash mid-write leaves a torn last line that was never acknowledged.
  fs.appendFileSync(path.join(svc.dir, 'journal.ndjson'), '{"t":"m","c":"feed"');
  const restarted = await startService({ dir: svc.dir, policy: 'baseline' });
  try {
    await assertSameService(restarted, before, history);
  } finally { await restarted.stop(); }
});

test('export and import restore the service; foreign documents are refused (AC-1.38)', async () => {
  const svc = await startReset();
  const history = await buildHistory(svc);
  const before = await snapshot(svc);
  const exported = (await svc.get('/_test/export')).body;
  await svc.stop();

  const other = await startReset();
  try {
    await other.post('/releases', T.feed, { package: 'z', version: '1.0.0', day: 50 });
    const otherBefore = await snapshot(other);
    const edited = JSON.parse(JSON.stringify(exported));
    edited.entries[1].b.version = '1.0.1';
    const foreign = [
      edited, { ...exported, checksum: 'x' }, { entries: [] }, [], { ...exported, extra: 1 },
    ];
    for (const doc of foreign) {
      const res = await other.request('POST', '/_test/import', { body: doc });
      assert.equal(res.status, 422);
      assert.equal(res.body.error.code, 'validation_failed');
    }
    assert.equal((await other.request('POST', '/_test/import', { raw: '{nope' })).status, 422);
    assert.deepEqual(await snapshot(other), otherBefore, 'a refused import changes nothing');

    assert.equal((await other.request('POST', '/_test/import', { body: exported })).status, 204);
    await assertSameService(other, before, history);
    await other.stop();
    const restarted = await startService({ dir: other.dir });
    try {
      assert.deepEqual(await snapshot(restarted), before, 'import survives restart');
    } finally { await restarted.stop(); }
  } catch (err) {
    await other.stop().catch(() => {});
    throw err;
  }
});
