'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startService, startReset } = require('./helpers');
// Recorded from the stage-1 service: its requests, their exact response text, and its export.
const SESSION = require('./fixtures/stage1-session.json');

async function rawPost(svc, { path, token, key, body }) {
  const res = await fetch(svc.base + path, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Idempotency-Key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: res.status, text: await res.text() };
}

async function importDocument(svc, doc) {
  return svc.request('POST', '/_test/import', { raw: typeof doc === 'string' ? doc : JSON.stringify(doc) });
}

test('a stage-1 export imports; its completed responses repeat byte for byte', async () => {
  const svc = await startService();
  try {
    assert.equal((await importDocument(svc, SESSION.export)).status, 204);
    for (const request of SESSION.requests) {
      assert.deepEqual(await rawPost(svc, request), { status: request.status, text: request.text },
        `${request.path} ${request.key}`);
    }
    // The quarter continues in stage 2: every package is in plain and records say so.
    const dep = (await svc.get('/deployments/d1', T.ops)).body.deployment;
    assert.deepEqual(dep.packages, [{ ecosystem: 'plain', package: 'libz', version: '1.0.0' }]);
    const exposures = (await svc.get('/exposures?ecosystem=plain', 'team1-new')).body.exposures;
    assert.deepEqual(exposures.map((e) => [e.advisory_id, e.ecosystem, e.exploited]), [['A1', 'plain', true]]);
    assert.equal((await svc.get('/summary', T.ops)).body.day, 3);
    const release = await svc.post('/releases', T.feed, { package: 'libz', version: '1.3.0', day: 3 });
    assert.deepEqual(release.body, { release: { ecosystem: 'plain', package: 'libz', version: '1.3.0', day: 3, requires: [] } });
    // The key reused with another body is still recognised as the stage-1 request's.
    const reused = await svc.post('/releases', T.feed, { package: 'libz', version: '1.4.0', day: 3 }, 'r1');
    assert.equal(reused.body.error.code, 'idempotency_key_reuse');
    assert.equal((await svc.post('/plans', T.ops, { day: 3, slots: 1 })).body.error.code, 'already_planned');
    const next = await svc.post('/plans', T.ops, { day: 4, slots: 1 });
    assert.deepEqual(next.body.plan.upgrades, [{ deployment_id: 'd1', ecosystem: 'plain', package: 'libz', version: '1.3.0' }]);
  } finally { await svc.stop(); }
});

test('a stage-1 import survives a restart and re-exports as a stage-2 document', async () => {
  const first = await startService();
  let exported;
  try {
    assert.equal((await importDocument(first, SESSION.export)).status, 204);
    exported = (await first.get('/_test/export')).body;
  } finally { await first.stop(); }
  const restarted = await startService({ dir: first.dir });
  const other = await startReset();
  try {
    for (const svc of [restarted, other]) {
      if (svc === other) assert.equal((await importDocument(other, exported)).status, 204);
      for (const request of SESSION.requests) {
        assert.deepEqual(await rawPost(svc, request), { status: request.status, text: request.text });
      }
    }
  } finally { await restarted.stop(); await other.stop(); }
});

test('an import the service did not produce is refused and changes nothing', async () => {
  const svc = await startReset();
  try {
    await svc.post('/releases', T.feed, { ecosystem: 'wren', package: 'keep', version: '1.0.0', day: 0 });
    const before = (await svc.get('/_test/export')).body;
    const tampered = JSON.parse(JSON.stringify(SESSION.export));
    tampered.entries[1].b.version = '1.0.1';
    const wrongVersion = { ...SESSION.export, version: 3 };
    const stageTwoAsOne = { ...before, version: 1 };
    for (const doc of [tampered, wrongVersion, stageTwoAsOne, { ...SESSION.export, extra: 1 }, '[]', 'nope']) {
      const res = await importDocument(svc, doc);
      assert.equal(res.status, 422);
      assert.equal(res.body.error.code, 'validation_failed');
    }
    assert.deepEqual((await svc.get('/_test/export')).body, before);
  } finally { await svc.stop(); }
});
