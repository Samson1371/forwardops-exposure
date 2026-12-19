'use strict';

// A planner keeps what requirements allow, and each deployment's requirement graph, from one
// plan of a state to the next while no release is added or yanked, and can work them out
// ahead of a plan (prepare). Whatever happens between plans, and however much was readied
// ahead, its plans must be the ones a planner with nothing kept makes.

const test = require('node:test');
const assert = require('node:assert/strict');
const { App } = require('../src/app');
const { makePlanner } = require('../src/policy');
const { TOKENS: T, resetBody, startService } = require('./helpers');

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const PACKAGES = ['w0', 'w1', 'w2', 'w3', 'w4', 'w5'];
const DEPLOYMENTS = Array.from({ length: 12 }, (_, i) => `d${i + 1}`);

function makeWorld(seed) {
  const random = rng(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const app = new App({ planner: makePlanner('weighted'), journal: { append() {}, rewrite() {} } });
  let key = 0;
  const call = (pathname, token, body) => {
    key += 1;
    const response = app.handle({
      method: 'POST',
      pathname,
      query: new URLSearchParams(),
      headers: token ? { authorization: `Bearer ${token}`, 'idempotency-key': `reuse-${key}` } : {},
      rawBody: JSON.stringify(body),
    });
    assert.ok(response.status < 300, `${pathname}: ${response.status} ${JSON.stringify(response.body)}`);
  };
  call('/_test/reset', null, resetBody({
    deployments: DEPLOYMENTS.map((id, i) => ({
      deployment_id: id, team_id: i % 2 ? 't1' : 't2', criticality: 1 + (i % 5), windows: [0, 1, 2, 3, 4, 5, 6],
    })),
  }));
  const latest = new Map(PACKAGES.map((name) => [name, 0]));
  const requires = () => PACKAGES.filter(() => random() < 0.4).map((other) => {
    const lo = 1 + Math.floor(random() * 6);
    return {
      package: other,
      range: { introduced: random() < 0.2 ? null : `${lo}.0.0`, fixed: random() < 0.2 ? null : `${lo + 1 + Math.floor(random() * 4)}.0.0` },
    };
  });
  const release = (name) => {
    latest.set(name, latest.get(name) + 1);
    const version = latest.get(name);
    call('/releases', T.feed, {
      ecosystem: 'wren', package: name, version: `${version}.0.0`, day: 0,
      requires: version === 1 ? [] : requires().filter((r) => r.package !== name),
    });
  };
  const scan = (id) => call(`/deployments/${id}/scans`, T.scanner, {
    day: 0,
    packages: PACKAGES.map((name) => ({
      ecosystem: 'wren', package: name, version: `${1 + Math.floor(random() * Math.min(4, latest.get(name)))}.0.0`,
    })),
  });
  let advisories = 0;
  const advise = () => {
    advisories += 1;
    const name = pick(PACKAGES);
    call('/advisories', T.feed, {
      advisory_id: `A${advisories}`, ecosystem: 'wren', package: name,
      ranges: [{ introduced: null, fixed: `${2 + Math.floor(random() * latest.get(name))}.0.0` }],
      severity: 40 + Math.floor(random() * 60), likelihood: 500, day: 0,
    });
  };
  const yanked = new Set();
  const yank = () => {
    const name = pick(PACKAGES);
    const version = `${2 + Math.floor(random() * (latest.get(name) - 1))}.0.0`;
    if (yanked.has(`${name}@${version}`)) return;
    yanked.add(`${name}@${version}`);
    call('/yanks', T.feed, {
      ecosystem: 'wren', package: name, version, day: 0,
    });
  };
  for (const name of PACKAGES) for (let n = 0; n < 6; n += 1) release(name);
  for (const id of DEPLOYMENTS) scan(id);
  for (let a = 0; a < 10; a += 1) advise();
  // Something that may change what a plan keeps, or nothing at all.
  const change = () => [() => release(pick(PACKAGES)), yank, () => scan(pick(DEPLOYMENTS)), advise, () => {}][
    Math.floor(random() * 5)]();
  return { app, change, random };
}

for (const policy of ['weighted', 'baseline']) {
  test(`${policy}: plans made after earlier plans of the same state, or work readied ahead, are the plans made afresh`, () => {
    for (let seed = 1; seed <= 6; seed += 1) {
      const { app, change, random } = makeWorld(seed);
      const keeping = makePlanner(policy);
      for (let round = 0; round < 12; round += 1) {
        for (const slots of [1000, 1 + Math.floor(random() * 6)]) {
          const job = keeping.prepare(app.state);
          const steps = Math.floor(random() * (DEPLOYMENTS.length + 2));
          for (let step = 0; step < steps && job.step(); step += 1);
          const day = round;
          const kept = keeping.plan(app.state, day, slots);
          const fresh = makePlanner(policy).plan(app.state, day, slots);
          assert.deepEqual(kept, fresh, `seed ${seed}, round ${round}, slots ${slots}`);
        }
        change();
      }
    }
  });
}

test('the service readies plan work while it waits for requests, and its plans are the same', async () => {
  const svc = await startService();
  try {
    await svc.request('POST', '/_test/reset', { body: resetBody() });
    const random = rng(11);
    for (const name of PACKAGES) {
      for (let n = 1; n <= 6; n += 1) {
        const requires = n === 1 ? [] : PACKAGES.filter((other) => other !== name && random() < 0.4).map((other) => ({
          package: other, range: { introduced: `${1 + Math.floor(random() * 3)}.0.0`, fixed: null },
        }));
        await svc.post('/releases', T.feed, {
          ecosystem: 'wren', package: name, version: `${n}.0.0`, day: 0, requires,
        });
      }
    }
    for (const id of ['d1', 'd2', 'd3']) {
      await svc.post(`/deployments/${id}/scans`, T.scanner, {
        day: 0, packages: PACKAGES.map((name) => ({ ecosystem: 'wren', package: name, version: `${1 + Math.floor(random() * 2)}.0.0` })),
      });
    }
    for (const [i, name] of PACKAGES.entries()) {
      await svc.post('/advisories', T.feed, {
        advisory_id: `A${i}`, ecosystem: 'wren', package: name, ranges: [{ introduced: null, fixed: '4.0.0' }],
        severity: 50 + i, likelihood: 500, day: 0,
      });
    }
    // Idle well past the wait for releases to settle: every deployment is ready by then.
    await new Promise((resolve) => { setTimeout(resolve, 400); });
    assert.equal(svc.app.planner.prepare(svc.app.state).step(), false, 'nothing left to ready');
    const fresh = makePlanner('weighted').plan(svc.app.state, 0, 4);
    const res = await svc.post('/plans', T.ops, { day: 0, slots: 4 });
    assert.equal(res.status, 201);
    assert.ok(res.body.plan.upgrades.length > 0, 'the plan moves something');
    assert.deepEqual(res.body.plan.upgrades, JSON.parse(JSON.stringify(fresh)));
  } finally { await svc.stop(); }
});

/** Loads a small world over HTTP: releases with requirements, scans and advisories. */
async function loadWorld(svc, seed) {
  assert.equal((await svc.request('POST', '/_test/reset', { body: resetBody() })).status, 204);
  const random = rng(seed);
  for (const name of PACKAGES) {
    for (let n = 1; n <= 6; n += 1) {
      const requires = n === 1 ? [] : PACKAGES.filter((other) => other !== name && random() < 0.4).map((other) => ({
        package: other, range: { introduced: `${1 + Math.floor(random() * 3)}.0.0`, fixed: null },
      }));
      assert.equal((await svc.post('/releases', T.feed, {
        ecosystem: 'wren', package: name, version: `${n}.0.0`, day: 0, requires,
      })).status, 201);
    }
  }
  for (const id of ['d1', 'd2', 'd3']) {
    await svc.post(`/deployments/${id}/scans`, T.scanner, {
      day: 0, packages: PACKAGES.map((name) => ({ ecosystem: 'wren', package: name, version: `${1 + Math.floor(random() * 2)}.0.0` })),
    });
  }
  for (const [i, name] of PACKAGES.entries()) {
    await svc.post('/advisories', T.feed, {
      advisory_id: `A${i}`, ecosystem: 'wren', package: name, ranges: [{ introduced: null, fixed: `${3 + Math.floor(random() * 3)}.0.0` }],
      severity: 50 + i, likelihood: 500, day: 0,
    });
  }
}

/** Plans `day` on the service and checks it is the plan a planner with nothing kept makes. */
async function assertPlansAfresh(svc, policy, day, slots, context) {
  await new Promise((resolve) => { setTimeout(resolve, 400); });
  const fresh = makePlanner(policy).plan(svc.app.state, day, slots);
  const res = await svc.post('/plans', T.ops, { day, slots });
  assert.equal(res.status, 201, context);
  assert.deepEqual(res.body.plan.upgrades, JSON.parse(JSON.stringify(fresh)), context);
  return res.body.plan.upgrades;
}

for (const policy of ['weighted', 'baseline']) {
  test(`${policy}: after a restart, an import or a reset, plans are the plans made afresh`, async () => {
    const first = await startService({ policy });
    let restarted = null;
    let importing = null;
    try {
      await loadWorld(first, 21);
      await assertPlansAfresh(first, policy, 0, 4, 'before any restart');
      const exported = (await first.get('/_test/export')).body;
      await first.stop();

      restarted = await startService({ dir: first.dir, policy });
      const afterRestart = await assertPlansAfresh(restarted, policy, 1, 3, 'after a restart');
      assert.ok(afterRestart.length > 0, 'the plan after a restart moves something');

      // A service that has planned on other data keeps nothing of it once it imports.
      importing = await startService({ policy });
      await loadWorld(importing, 22);
      await assertPlansAfresh(importing, policy, 0, 1000, 'other data');
      assert.equal((await importing.request('POST', '/_test/import', { body: exported })).status, 204);
      const afterImport = await assertPlansAfresh(importing, policy, 1, 3, 'after an import');
      assert.deepEqual(afterImport, afterRestart, 'the same state plans the same after a restart or an import');

      // Reset and the same data loaded again: the same plans as the first time.
      await loadWorld(restarted, 21);
      await assertPlansAfresh(restarted, policy, 0, 4, 'after a reset');
      await assertPlansAfresh(restarted, policy, 1, 1000, 'after a reset, more slots');
    } finally {
      if (restarted) await restarted.stop();
      if (importing) await importing.stop();
    }
  });
}
