'use strict';

// Chains of requirements at the stated limit of 30 packages per deployment: deployment d3 runs
// k and a1..aN at 1.0.0; an advisory covers k < 2.0.0, k 2.0.0 requires a1 >= 2.0.0, and each
// newer a_i requires a_{i+1}. How the chain ends decides whether a closing set exists. An
// exact search that tries every version along the chain takes 2^N steps; each plan must still
// answer within 1 s (spec section 2).

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  TOKENS: T, startService, resetBody, tempDir,
} = require('./helpers');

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

async function timedPlan(svc, slots, day = 0) {
  const started = process.hrtime.bigint();
  const res = await svc.post('/plans', T.ops, { day, slots });
  const ms = Number(process.hrtime.bigint() - started) / 1e6;
  assert.equal(res.status, 201);
  return { upgrades: res.body.plan.upgrades, ms };
}

/**
 * Fleets at the stated limits: up to 300 deployments of 30 packages each, every package with
 * up to 99 newer releases (3,000 releases in all) and one advisory per package (30), so every
 * (deployment, package) is listed. k, a1, a2, ... form a chain: each newer release requires
 * the next package at >= 2.0.0. The chain ends on a package no deployment runs, on nothing
 * (the rest of the chain closes it), or on b >= 2.0.0 and c >= 2.0.0, whose newer releases
 * exclude each other; filler packages x1.. complete the 30. With `distinct`, the filler runs
 * a version that differs per deployment, so no two deployments run the same releases. With
 * `advisories`, only that many packages from the start of the chain have one: closing any
 * then takes the rest of the chain, more slots than the tightest plans have.
 */
const FLEETS = {
  'one deployment, 99 newer releases each, chain ends on a package not run': {
    deployments: 1, newer: 99, chain: 29, end: 'missing',
  },
  '300 deployments, 99 newer releases each, chain ends on a package not run': {
    deployments: 300, newer: 99, chain: 29, end: 'missing',
  },
  '300 deployments, 99 newer releases each, chain ends on the excluding pair': {
    deployments: 300, newer: 99, chain: 27, end: 'pair',
  },
  '300 deployments running different releases, chain ends on the excluding pair': {
    deployments: 300, newer: 10, chain: 24, end: 'pair', distinct: true,
  },
  '300 deployments, 99 newer releases each, chains that close': {
    deployments: 300, newer: 99, chain: 29, end: 'closes', slots: [1000, 30, 5, 4, 2],
  },
  '300 deployments, 99 newer releases each, chains that close, 5 advisories': {
    deployments: 300, newer: 99, chain: 29, end: 'closes', advisories: 5, slots: [1000, 30, 5, 4, 2],
  },
};

/**
 * The fewest slots a closing set takes: a chain package and every one after it move, all to
 * one release each, which every deployment shares; the last package with an advisory has the
 * shortest rest of the chain.
 */
function leastClosingSlots(fleet) {
  const chainLength = fleet.chain + 1;
  return chainLength - (Math.min(fleet.advisories || chainLength, chainLength) - 1);
}

const major = (version) => Number(version.split('.')[0]);

/** The fleet's packages, in order, with what each newer release requires. */
function fleetPackages(fleet) {
  const chain = ['k', ...Array.from({ length: fleet.chain }, (_, i) => `a${i + 1}`)];
  const pair = fleet.end === 'pair' ? ['b', 'c'] : [];
  const filler = Array.from({ length: 30 - chain.length - pair.length }, (_, i) => `x${i + 1}`);
  const ends = { missing: [atLeast('zz', '1.0.0')], closes: [], pair: PAIR };
  const requires = new Map(chain.map((pkg, at) => [pkg, at + 1 < chain.length ? [atLeast(chain[at + 1], '2.0.0')] : ends[fleet.end]]));
  requires.set('b', [below('c', '2.0.0')]);
  requires.set('c', [below('b', '2.0.0')]);
  return [...chain, ...pair, ...filler].map((pkg) => ({ pkg, requires: requires.get(pkg) || [], filler: pkg[0] === 'x' }));
}

/** What deployment `d` runs of `pkg`: 1.0.0, or with `distinct` a per-deployment filler version. */
function fleetVersion(fleet, d, pkg) {
  if (!fleet.distinct || !pkg.filler) return '1.0.0';
  const digit = Math.floor(d / 10 ** (Number(pkg.pkg.slice(1)) - 1)) % 10;
  return `${1 + digit}.0.0`;
}

async function loadFleet(svc, fleet) {
  const packages = fleetPackages(fleet);
  const deployments = Array.from({ length: fleet.deployments }, (_, d) => ({
    deployment_id: `f${String(d).padStart(3, '0')}`, team_id: d % 2 ? 't1' : 't2',
    criticality: 1 + (d % 5), windows: [0, 1, 2, 3, 4, 5, 6],
  }));
  await svc.request('POST', '/_test/reset', { body: resetBody({ deployments }) });
  for (const { pkg, requires } of packages) {
    for (let j = 1; j <= 1 + fleet.newer; j += 1) {
      const res = await svc.post('/releases', T.feed, {
        ecosystem: 'wren', package: pkg, version: `${j}.0.0`, day: 0, requires: j === 1 ? [] : requires,
      });
      assert.equal(res.status, 201);
    }
  }
  const running = new Map();
  for (const [d, { deployment_id: id }] of deployments.entries()) {
    const scanned = packages.map((p) => ({ ecosystem: 'wren', package: p.pkg, version: fleetVersion(fleet, d, p) }));
    running.set(id, new Map(scanned.map((s) => [s.package, s.version])));
    assert.equal((await svc.post(`/deployments/${id}/scans`, T.scanner, { day: 0, packages: scanned })).status, 200);
  }
  for (const [at, { pkg, filler }] of packages.entries()) {
    if (fleet.advisories !== undefined && at >= fleet.advisories) break;
    // The filler's fix is one no release reaches: listed, never closable.
    assert.equal((await svc.post('/advisories', T.feed, {
      advisory_id: `F${at}`, ecosystem: 'wren', package: pkg, ranges: [{ introduced: null, fixed: filler ? '999.0.0' : '2.0.0' }],
      severity: 40 + at, likelihood: 500, day: 0,
    })).status, 201);
  }
  return { packages, running };
}

/** Rule 3 on every deployment of the plan: every requirement of or on a moved package holds. */
function assertRequirementsHold(upgrades, { packages, running }) {
  const requires = new Map(packages.map((p) => [p.pkg, p.requires]));
  const after = new Map();
  for (const u of upgrades) {
    if (!after.has(u.deployment_id)) after.set(u.deployment_id, { versions: new Map(running.get(u.deployment_id)), moved: new Set() });
    after.get(u.deployment_id).versions.set(u.package, u.version);
    after.get(u.deployment_id).moved.add(u.package);
  }
  for (const [id, { versions, moved }] of after) {
    for (const [holder, version] of versions) {
      if (major(version) === 1) continue;
      for (const { package: required, range } of requires.get(holder)) {
        if (!moved.has(holder) && !moved.has(required)) continue;
        const v = versions.get(required);
        const holds = v !== undefined && (range.introduced === null || major(v) >= major(range.introduced))
          && (range.fixed === null || major(v) < major(range.fixed));
        assert.ok(holds, `${id}: ${holder} ${version} requires ${required}, which runs ${v}`);
      }
    }
  }
}

// Each fleet is loaded once: the second policy plans on the same data after a restart.
for (const [name, fleet] of Object.entries(FLEETS)) {
  test(`${name}: both policies plan within 1 s`, async () => {
    const dir = tempDir();
    let loaded;
    for (const [round, policy] of ['weighted', 'baseline'].entries()) {
      const svc = await startService({ dir, policy });
      try {
        if (!loaded) loaded = await loadFleet(svc, fleet);
        const slotSizes = fleet.slots || [1000, 30, 5];
        for (const [at, slots] of slotSizes.entries()) {
          const { upgrades, ms } = await timedPlan(svc, slots, round * slotSizes.length + at);
          const context = `${policy}, ${slots} slots`;
          assert.ok(ms < 1000, `${context}: ${ms} ms`);
          assertRequirementsHold(upgrades, loaded);
          if (fleet.end === 'missing') assert.deepEqual(upgrades, [], `${context}: no set exists`);
          else if (fleet.end === 'closes' && slots < leastClosingSlots(fleet)) {
            assert.deepEqual(upgrades, [], `${context}: no closing set fits`);
          } else assert.ok(upgrades.length > 0, `${context}: sets exist`);
          if (fleet.end === 'pair') {
            assert.ok(upgrades.every((u) => u.package === 'b' || u.package === 'c'), `${context}: only b or c can move`);
          }
        }
      } finally { await svc.stop(); }
    }
  });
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
