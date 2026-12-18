'use strict';

// Chains of requirements at the stated limit of 30 packages per deployment: deployment d3 runs
// k and a1..aN at 1.0.0; an advisory covers k < 2.0.0, k 2.0.0 requires a1 >= 2.0.0, and each
// newer a_i requires a_{i+1}. How the chain ends decides whether a closing set exists. An
// exact search that tries every version along the chain takes 2^N steps; each plan must still
// answer within 1 s (spec section 2).

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startService, resetBody } = require('./helpers');

const atLeast = (pkg, version) => ({ package: pkg, range: { introduced: version, fixed: null } });
const below = (pkg, version) => ({ package: pkg, range: { introduced: null, fixed: version } });
const PAIR = [atLeast('b', '2.0.0'), atLeast('c', '2.0.0')];

/**
 * Chain shapes, each with N + 1 (+ b and c) = 30 packages.
 * `next(i, version)` is what a_i's newer `version` requires, or `end` for a_N.
 */
const SHAPES = {
  'ends on a package not run': { n: 29, next: (i, v, last) => (last ? [atLeast('zz', '1.0.0')] : [atLeast(`a${i + 1}`, '2.0.0')]) },
  'ends against the fix of k': { n: 29, next: (i, v, last) => (last ? [below('k', '2.0.0')] : [atLeast(`a${i + 1}`, '2.0.0')]) },
  'ends on two upgrades that exclude each other': {
    n: 27, pair: true, next: (i, v, last) => (last ? PAIR : [atLeast(`a${i + 1}`, '2.0.0')]),
  },
  'steps up its ranges and ends on the excluding pair': {
    n: 27, pair: true, next: (i, v, last) => (last ? PAIR : [atLeast(`a${i + 1}`, v)]),
  },
  closes: { n: 29, closes: true, next: (i, v, last) => (last ? [] : [atLeast(`a${i + 1}`, '2.0.0')]) },
  // One slot short of the chain: no set fits, and the search has to show it.
  'closes, one slot short': {
    n: 29, slots: 29, next: (i, v, last) => (last ? [] : [atLeast(`a${i + 1}`, '2.0.0')]),
  },
};

async function loadChain(svc, shape) {
  await svc.request('POST', '/_test/reset', { body: resetBody() });
  const rel = async (pkg, version, requires = []) => {
    const res = await svc.post('/releases', T.feed, { ecosystem: 'wren', package: pkg, version, day: 0, requires });
    assert.equal(res.status, 201);
  };
  const running = ['k'];
  await rel('k', '1.0.0');
  await rel('k', '2.0.0', [atLeast('a1', '2.0.0')]);
  for (let i = 1; i <= shape.n; i += 1) {
    running.push(`a${i}`);
    await rel(`a${i}`, '1.0.0');
    for (const v of ['2.0.0', '3.0.0']) await rel(`a${i}`, v, shape.next(i, v, i === shape.n));
  }
  if (shape.pair) {
    running.push('b', 'c');
    await rel('b', '1.0.0');
    await rel('b', '2.0.0', [below('c', '2.0.0')]);
    await rel('c', '1.0.0');
    await rel('c', '2.0.0', [below('b', '2.0.0')]);
  }
  assert.equal(running.length, 30);
  const packages = running.map((pkg) => ({ ecosystem: 'wren', package: pkg, version: '1.0.0' }));
  assert.equal((await svc.post('/deployments/d3/scans', T.scanner, { day: 0, packages })).status, 200);
  assert.equal((await svc.post('/advisories', T.feed, {
    advisory_id: 'A1', ecosystem: 'wren', package: 'k', ranges: [{ introduced: null, fixed: '2.0.0' }],
    severity: 90, likelihood: 500, day: 0,
  })).status, 201);
}

async function timedPlan(svc, slots) {
  const started = process.hrtime.bigint();
  const res = await svc.post('/plans', T.ops, { day: 0, slots });
  const ms = Number(process.hrtime.bigint() - started) / 1e6;
  assert.equal(res.status, 201);
  return { upgrades: res.body.plan.upgrades, ms };
}

for (const policy of ['weighted', 'baseline']) {
  test(`${policy}: requirement chains over 30 packages are planned within 1 s`, async () => {
    const svc = await startService({ policy });
    try {
      for (const [name, shape] of Object.entries(SHAPES)) {
        await loadChain(svc, shape);
        const { upgrades, ms } = await timedPlan(svc, shape.slots || 30);
        assert.ok(ms < 1000, `${name}: ${ms} ms`);
        if (shape.closes) {
          assert.equal(upgrades.length, 30, `${name}: k and the whole chain move`);
          assert.ok(upgrades.every((u) => u.deployment_id === 'd3' && u.version === '2.0.0'));
        } else {
          assert.deepEqual(upgrades, [], `${name}: no set closes A1 within the slots`);
        }
      }
    } finally { await svc.stop(); }
  });
}
