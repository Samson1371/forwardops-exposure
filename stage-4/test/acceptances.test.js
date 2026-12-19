'use strict';

// Stage 4: accepted risk (AC-4.15, AC-4.16), plans under it (AC-4.17, AC-4.18, AC-4.21),
// stage-3 documents (AC-4.19) and concurrent requests (AC-4.24).

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  TOKENS: T, resetBody, startReset, startService,
} = require('./helpers');

const plain = (packages) => Object.entries(packages).map(([pkg, version]) => ({ package: pkg, version }));

/**
 * libz and zlib at 1.0.0, 2.0.0, 3.0.0; d3 (team t2, every day a window) runs both at 1.0.0
 * from day 1. A1 on libz (< 2.0.0) is severe: fix-by on day 8; A2 on zlib (< 2.0.0) is mild.
 */
async function world(svc) {
  for (const pkg of ['libz', 'zlib']) {
    for (const v of ['1.0.0', '2.0.0', '3.0.0']) await svc.post('/releases', T.feed, { package: pkg, version: v, day: 0 });
  }
  await svc.post('/deployments/d3/scans', T.scanner, { day: 1, packages: plain({ libz: '1.0.0', zlib: '1.0.0' }) });
  for (const [id, pkg, severity] of [['A1', 'libz', 95], ['A2', 'zlib', 20]]) {
    await svc.post('/advisories', T.feed, {
      advisory_id: id, package: pkg, ranges: [{ introduced: null, fixed: '2.0.0' }], severity, likelihood: 10, day: 1,
    });
  }
}

const accept = (svc, body, token = T.ops, key) => svc.post('/acceptances', token, body, key);
const byAdvisory = async (svc, query = '') => Object.fromEntries((await svc.get(`/exposures${query}`, T.ops)).body.exposures
  .map((e) => [e.advisory_id, [e.accepted_until, e.overdue]]));

test('an acceptance validates its body, its caller and the exposure (AC-4.15, A25)', async () => {
  const svc = await startReset();
  try {
    await world(svc);
    const good = {
      deployment_id: 'd3', advisory_id: 'A1', until: 30, day: 2,
    };
    for (const body of [
      { ...good, until: 1 },
      { ...good, until: 'x' },
      { ...good, from: 2 },
      { deployment_id: 'd3', advisory_id: 'A1', day: 2 },
      { ...good, deployment_id: 'bad id!' },
      { ...good, advisory_id: '' },
    ]) {
      const res = await accept(svc, body);
      assert.deepEqual([res.status, res.body.error.code], [422, 'validation_failed'], JSON.stringify(body));
    }
    assert.equal((await accept(svc, good, T.feed)).status, 403);
    assert.equal((await accept(svc, good, T.scanner)).status, 403);
    assert.equal((await accept(svc, good, T.t1)).body.error.code, 'not_found');
    assert.equal((await accept(svc, { ...good, deployment_id: 'd9' })).body.error.code, 'not_found');
    // 404 before 409; stale_time before both.
    assert.equal((await accept(svc, { ...good, deployment_id: 'd9', advisory_id: 'A9' })).body.error.code, 'not_found');
    assert.equal((await accept(svc, { ...good, advisory_id: 'A9' })).body.error.code, 'not_exposed');
    assert.equal((await accept(svc, { ...good, deployment_id: 'd1' })).body.error.code, 'not_exposed');
    assert.equal((await accept(svc, { ...good, day: 0, until: 1 })).body.error.code, 'stale_time');
    const made = await accept(svc, good, T.t2);
    assert.deepEqual([made.status, made.body], [201, {
      acceptance: {
        deployment_id: 'd3', advisory_id: 'A1', from: 2, until: 30,
      },
    }]);
    // until may equal day.
    assert.equal((await accept(svc, { ...good, advisory_id: 'A2', until: 2 })).status, 201);
    // A withdrawn advisory exposes nothing, so it cannot be accepted.
    await svc.post('/advisories/A2/withdrawal', T.feed, { day: 3 });
    assert.equal((await accept(svc, { ...good, advisory_id: 'A2', day: 3 })).body.error.code, 'not_exposed');
  } finally { await svc.stop(); }
});

test('an accepted exposure carries accepted_until, is not overdue and weighs nothing (AC-4.16)', async () => {
  const svc = await startReset();
  try {
    await world(svc);
    await svc.post('/releases', T.feed, { package: 'clock', version: '1.0.0', day: 10 });
    assert.deepEqual(await byAdvisory(svc), { A1: [null, true], A2: [null, false] });
    const overdueRisk = 5 * 95 * 5 + 5 * 20;
    assert.deepEqual((await svc.get('/summary', T.ops)).body, {
      day: 10, open_exposures: 2, overdue: 1, exploited_open: 0, risk: overdueRisk,
    });
    await accept(svc, {
      deployment_id: 'd3', advisory_id: 'A1', until: 14, day: 10,
    });
    await accept(svc, {
      deployment_id: 'd3', advisory_id: 'A1', until: 12, day: 10,
    });
    assert.deepEqual(await byAdvisory(svc), { A1: [14, false], A2: [null, false] });
    assert.deepEqual((await svc.get('/summary', T.ops)).body, {
      day: 10, open_exposures: 2, overdue: 0, exploited_open: 0, risk: 5 * 20,
    });
    // The days before the acceptance are as they were.
    assert.deepEqual(await byAdvisory(svc, '?as_of=9'), { A1: [null, true], A2: [null, false] });
    // After until, overdue and weighed again; a newer acceptance covers its own days.
    await svc.post('/releases', T.feed, { package: 'clock', version: '2.0.0', day: 15 });
    assert.deepEqual(await byAdvisory(svc), { A1: [null, true], A2: [null, false] });
    assert.deepEqual(await byAdvisory(svc, '?as_of=13'), { A1: [14, false], A2: [null, false] });
    assert.equal((await svc.get('/summary?as_of=13', T.ops)).body.risk, 5 * 20);
    // A29: the acceptance belongs to the pair and covers an exposure that opens again.
    await accept(svc, {
      deployment_id: 'd3', advisory_id: 'A1', until: 40, day: 15,
    });
    await svc.post('/deployments/d3/scans', T.scanner, { day: 16, packages: plain({ libz: '2.0.0', zlib: '1.0.0' }) });
    await svc.post('/deployments/d3/scans', T.scanner, { day: 17, packages: plain({ libz: '1.0.0', zlib: '1.0.0' }) });
    const reopened = (await svc.get('/exposures', T.ops)).body.exposures.find((e) => e.advisory_id === 'A1');
    assert.deepEqual([reopened.opened_day, reopened.accepted_until, reopened.overdue], [17, 40, false]);
    // Team reads show it too.
    const team = (await svc.get('/exposures', T.t2)).body.exposures.find((e) => e.advisory_id === 'A1');
    assert.equal(team.accepted_until, 40);
  } finally { await svc.stop(); }
});

test('rule 4 does not count accepted exposures; the starting policy leaves them off (AC-4.18, AC-4.21)', async () => {
  for (const policy of ['baseline', 'weighted']) {
    const svc = await startService({ policy });
    try {
      await svc.request('POST', '/_test/reset', { body: resetBody() });
      await world(svc);
      await accept(svc, {
        deployment_id: 'd3', advisory_id: 'A1', until: 9, day: 2,
      });
      const plan = (await svc.post('/plans', T.ops, { day: 2, slots: 5 })).body.plan;
      const moved = plan.upgrades.map((u) => [u.deployment_id, u.package]);
      // zlib must be planned (rule 4); the starting policy leaves accepted libz alone.
      assert.ok(moved.some(([d, p]) => d === 'd3' && p === 'zlib'), `${policy}: ${JSON.stringify(moved)}`);
      if (policy === 'baseline') assert.deepEqual(moved, [['d3', 'zlib']]);
      // Once the acceptance has ended, libz is owed again.
      const later = (await svc.post('/plans', T.ops, { day: 10, slots: 5 })).body.plan;
      assert.ok(later.upgrades.some((u) => u.package === 'libz'), `${policy}: ${JSON.stringify(later.upgrades)}`);
    } finally { await svc.stop(); }
  }
});

test('plans follow amendments and withdrawals and assume no upgrade was made (AC-4.17, AC-4.18)', async () => {
  for (const policy of ['baseline', 'weighted']) {
    const svc = await startService({ policy });
    try {
      await svc.request('POST', '/_test/reset', { body: resetBody() });
      await world(svc);
      await svc.post('/advisories/A1/amendments', T.feed, { day: 2, ranges: [{ introduced: null, fixed: '3.0.0' }] });
      await svc.post('/advisories/A2/withdrawal', T.feed, { day: 2 });
      const first = (await svc.post('/plans', T.ops, { day: 2, slots: 5 })).body.plan;
      assert.deepEqual(first.upgrades, [{
        deployment_id: 'd3', ecosystem: 'plain', package: 'libz', version: '3.0.0',
      }], policy);
      // The team did not carry it out and no scan reported a change: nothing moved.
      const dep = (await svc.get('/deployments/d3', T.ops)).body.deployment;
      assert.deepEqual(dep.packages.map((p) => p.version), ['1.0.0', '1.0.0']);
      assert.deepEqual((await svc.get('/exposures', T.ops)).body.exposures.map((e) => e.advisory_id), ['A1']);
      const second = (await svc.post('/plans', T.ops, { day: 3, slots: 5 })).body.plan;
      assert.deepEqual(second.upgrades, first.upgrades, policy);
    } finally { await svc.stop(); }
  }
});

test('the same acceptance sent concurrently under one key takes effect once (AC-4.24, AC-4.5)', async () => {
  const svc = await startReset();
  try {
    await world(svc);
    const body = {
      deployment_id: 'd3', advisory_id: 'A2', until: 20, day: 2,
    };
    const answers = await Promise.all(Array.from({ length: 20 }, () => accept(svc, body, T.ops, 'same-key')));
    for (const answer of answers) assert.deepEqual(answer, answers[0]);
    assert.equal(answers[0].status, 201);
    const entries = (await svc.get('/_test/export', T.ops)).body.entries.filter((e) => e.p === '/acceptances');
    assert.equal(entries.length, 1);
    // Reads alongside writes answer consistently.
    const mixed = await Promise.all([
      ...Array.from({ length: 10 }, (_, i) => svc.post('/deployments/d1/scans', T.scanner, { day: 2, packages: plain({ libz: i % 2 ? '1.0.0' : '2.0.0' }) })),
      ...Array.from({ length: 10 }, () => svc.get('/exposures?as_of=1&known=2', T.ops)),
    ]);
    assert.ok(mixed.every((res) => res.status === 200));
    const reused = await accept(svc, { ...body, until: 21 }, T.ops, 'same-key');
    assert.equal(reused.body.error.code, 'idempotency_key_reuse');
  } finally { await svc.stop(); }
});

// Recorded from the stage-3 service (stage-3/ at tag stage-3-pass): requests with their exact
// response text, its export at day 5, and some of its reads.
const STAGE_THREE = require('./fixtures/stage3-session.json');

function rawPost(svc, request) {
  return fetch(`${svc.base}${request.path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${request.token}`, 'Idempotency-Key': request.key, 'Content-Type': 'application/json' },
    body: JSON.stringify(request.body),
  }).then(async (res) => ({ status: res.status, text: await res.text() }));
}

const withAcceptedUntil = (read) => ({ ...read, exposures: read.exposures.map((e) => ({ ...e, accepted_until: null })) });

test('a stage-3 export imports; its responses repeat byte for byte and the quarter continues (AC-4.19)', async () => {
  const svc = await startService();
  try {
    assert.equal((await svc.request('POST', '/_test/import', { body: STAGE_THREE.export })).status, 204);
    for (const request of STAGE_THREE.requests) {
      assert.deepEqual(await rawPost(svc, request), { status: request.status, text: request.text }, `${request.path} ${request.key}`);
    }
    for (const [path, read] of Object.entries(STAGE_THREE.reads)) {
      const want = read.exposures ? withAcceptedUntil(read) : read;
      assert.deepEqual((await svc.get(path, T.ops)).body, want, path);
    }
    const advisory = (await svc.get('/advisories/A1', T.ops)).body.advisory;
    assert.deepEqual([advisory.amended_day, advisory.withdrawn_day, advisory.exploited_day], [null, null, 3]);
    // Its history is kept: as_of reaches day 0; scans and known start at its last day, 5.
    assert.equal((await svc.get('/exposures?as_of=0', T.ops)).status, 200);
    assert.equal((await svc.get('/summary?as_of=2&known=4', T.ops)).status, 422);
    assert.equal((await svc.get('/summary?as_of=2&known=5', T.ops)).status, 200);
    const scan = (day) => svc.post('/deployments/d2/scans', T.scanner, { day, packages: [] });
    assert.equal((await scan(4)).body.error.code, 'stale_time');
    assert.equal((await svc.post('/releases', T.feed, { package: 'clock', version: '1.0.0', day: 9 })).status, 201);
    assert.equal((await scan(4)).body.error.code, 'stale_time');
    assert.equal((await scan(5)).status, 200);
    assert.equal((await svc.get('/summary?as_of=6&known=4', T.ops)).status, 422);
    // The quarter continues: new stage-4 requests work on the imported state.
    const accepted = await svc.post('/acceptances', T.t2, {
      deployment_id: 'd3', advisory_id: 'A1', until: 20, day: 9,
    });
    assert.equal(accepted.status, 201);
  } finally { await svc.stop(); }
});

test('a stage-3 import survives a restart and a stage-4 export, floors included (AC-4.19, AC-4.20)', async () => {
  const first = await startService();
  let exported;
  try {
    assert.equal((await first.request('POST', '/_test/import', { body: STAGE_THREE.export })).status, 204);
    exported = (await first.get('/_test/export')).body;
    assert.equal(exported.version, 4);
  } finally { await first.stop(); }
  const restarted = await startService({ dir: first.dir });
  const other = await startReset();
  try {
    assert.equal((await other.request('POST', '/_test/import', { body: exported })).status, 204);
    for (const svc of [restarted, other]) {
      for (const request of STAGE_THREE.requests) {
        assert.deepEqual(await rawPost(svc, request), { status: request.status, text: request.text });
      }
      assert.equal((await svc.get('/summary?as_of=1&known=4', T.ops)).status, 422);
      assert.equal((await svc.post('/deployments/d2/scans', T.scanner, { day: 4, packages: [] })).body.error.code, 'stale_time');
    }
    // A document no service produced is refused and changes nothing.
    const before = (await other.get('/_test/export')).body;
    const forged = { ...exported, entries: exported.entries.slice(0, -1) };
    assert.equal((await other.request('POST', '/_test/import', { body: forged })).status, 422);
    assert.deepEqual((await other.get('/_test/export')).body, before);
  } finally { await restarted.stop(); await other.stop(); }
});
