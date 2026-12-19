'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startService, resetBody } = require('./helpers');

// Independent helpers so the checks do not reuse the service's own code. Versions here are
// MAJOR.MINOR.PATCH in every ecosystem used.
const parse = (s) => s.split('.').map(Number);
const cmp = (a, b) => {
  const x = parse(a); const y = parse(b);
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
};
const inside = (v, r) => v !== undefined && (r.introduced === null || cmp(v, r.introduced) >= 0)
  && (r.fixed === null || cmp(v, r.fixed) < 0);
const need = (pkg, introduced, fixed) => ({ package: pkg, range: { introduced, fixed } });

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** The spec's example: libz with two clients that each pin it. */
async function clientsExample(svc) {
  const rel = (pkg, version, requires = []) => svc.post('/releases', T.feed, {
    ecosystem: 'wren', package: pkg, version, day: 0, requires,
  });
  await rel('libz', '1.0.0');
  await rel('libz', '1.1.0');
  await rel('libz', '2.0.0');
  await rel('api', '1.0.0', [need('libz', null, '1.1.0')]);
  await rel('worker', '1.0.0', [need('libz', null, '1.1.0')]);
  await rel('api', '2.0.0', [need('libz', '1.1.0', null)]);
  await rel('worker', '2.0.0', [need('libz', '1.1.0', '2.0.0')]);
  await svc.post('/deployments/d3/scans', T.scanner, {
    day: 0,
    packages: ['libz', 'api', 'worker'].map((pkg) => ({ ecosystem: 'wren', package: pkg, version: '1.0.0' })),
  });
  await svc.post('/advisories', T.feed, {
    advisory_id: 'A1', ecosystem: 'wren', package: 'libz', ranges: [{ introduced: null, fixed: '1.1.0' }],
    severity: 90, likelihood: 500, day: 0,
  });
}

for (const policy of ['weighted', 'baseline']) {
  test(`${policy}: a fix that needs its clients moved takes them together, or waits (spec example)`, async () => {
    const svc = await startService({ policy });
    try {
      await svc.request('POST', '/_test/reset', { body: resetBody() });
      await clientsExample(svc);
      const two = await svc.post('/plans', T.ops, { day: 0, slots: 2 });
      assert.deepEqual(two.body.plan.upgrades, []);
      const three = await svc.post('/plans', T.ops, { day: 1, slots: 3 });
      const moved = Object.fromEntries(three.body.plan.upgrades.map((u) => [u.package, u.version]));
      assert.deepEqual(moved, { libz: '1.1.0', api: '2.0.0', worker: '2.0.0' });
      assert.ok(three.body.plan.upgrades.every((u) => u.deployment_id === 'd3' && u.ecosystem === 'wren'));
    } finally { await svc.stop(); }
  });
}

/**
 * A random small world in `wren` (shared slots) and `plain`: packages p0..p4, where a release
 * may require older-numbered packages of its ecosystem, and three deployments.
 */
function makeWorld(seed) {
  const random = rng(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const ecosystems = { p0: 'wren', p1: 'wren', p2: 'wren', p3: 'plain', p4: 'plain' };
  const versions = ['1.0.0', '1.1.0', '1.2.0', '2.0.0'];
  const releases = {};
  for (const pkg of Object.keys(ecosystems)) {
    releases[pkg] = versions.filter((v, i) => i === 0 || random() < 0.8).map((version) => {
      const peers = Object.keys(ecosystems).filter((p) => p < pkg && ecosystems[p] === ecosystems[pkg]);
      const requires = peers.filter(() => random() < 0.5).map((p) => {
        const lo = random() < 0.5 ? null : pick(versions.slice(0, 3));
        const hiChoices = versions.filter((v) => lo === null || cmp(v, lo) > 0);
        const hi = random() < 0.4 ? null : pick(hiChoices);
        return need(p, lo, hi);
      });
      return { version, requires };
    });
  }
  const yanked = {};
  for (const pkg of Object.keys(releases)) {
    const later = releases[pkg].slice(1);
    if (later.length > 0 && random() < 0.2) yanked[pkg] = pick(later).version;
  }
  const deployments = ['d1', 'd2', 'd3'].map((id) => ({
    id,
    running: Object.fromEntries(Object.keys(ecosystems).filter(() => random() < 0.8)
      .map((pkg) => [pkg, releases[pkg][0].version])),
  }));
  const advisories = Object.keys(ecosystems).filter(() => random() < 0.7).map((pkg, n) => ({
    id: `A${n}`, pkg, range: { introduced: null, fixed: pick(['1.1.0', '1.2.0', '2.0.0']) },
  }));
  return {
    ecosystems, releases, yanked, deployments, advisories, slots: Math.floor(random() * 5),
  };
}

async function loadWorld(svc, world) {
  await svc.request('POST', '/_test/reset', { body: resetBody() });
  for (const [pkg, list] of Object.entries(world.releases)) {
    for (const { version, requires } of list) {
      const res = await svc.post('/releases', T.feed, {
        ecosystem: world.ecosystems[pkg], package: pkg, version, day: 0, requires,
      });
      assert.equal(res.status, 201);
    }
  }
  for (const [pkg, version] of Object.entries(world.yanked)) {
    await svc.post('/yanks', T.feed, { ecosystem: world.ecosystems[pkg], package: pkg, version, day: 0 });
  }
  for (const dep of world.deployments) {
    const packages = Object.entries(dep.running)
      .map(([pkg, version]) => ({ ecosystem: world.ecosystems[pkg], package: pkg, version }));
    assert.equal((await svc.post(`/deployments/${dep.id}/scans`, T.scanner, { day: 0, packages })).status, 200);
  }
  for (const a of world.advisories) {
    await svc.post('/advisories', T.feed, {
      advisory_id: a.id, ecosystem: world.ecosystems[a.pkg], package: a.pkg, ranges: [a.range],
      severity: 80, likelihood: 100, day: 0,
    });
  }
}

const requiresOf = (world, pkg, version) => world.releases[pkg].find((r) => r.version === version).requires;

/** Rule 3 for one deployment's upgrades (pkg -> version): every requirement on or of a moved package holds. */
function holds(world, running, moved) {
  const now = { ...running, ...moved };
  for (const [pkg, version] of Object.entries(now)) {
    for (const r of requiresOf(world, pkg, version)) {
      if ((pkg in moved || r.package in moved) && !inside(now[r.package], r.range)) return false;
    }
  }
  return true;
}

function slotCost(world, upgrades) {
  const shared = new Set();
  let plainCount = 0;
  for (const u of upgrades) {
    if (world.ecosystems[u.package] === 'plain') plainCount += 1;
    else shared.add(`${u.package}@${u.version}`);
  }
  return shared.size + plainCount;
}

/** Every set of upgrades of `dep` on packages not yet planned for it: pkg -> version. */
function* upgradeSets(world, dep, planned) {
  const choices = Object.keys(dep.running).filter((pkg) => !(pkg in planned)).map((pkg) => [pkg,
    world.releases[pkg].map((r) => r.version)
      .filter((v) => cmp(v, dep.running[pkg]) > 0 && v !== world.yanked[pkg])]);
  function* walk(i, chosen) {
    if (i === choices.length) {
      yield chosen;
      return;
    }
    const [pkg, versions] = choices[i];
    yield* walk(i + 1, chosen);
    for (const v of versions) yield* walk(i + 1, { ...chosen, [pkg]: v });
  }
  yield* walk(0, {});
}

/** Checks a plan for day 0 (every deployment but d2 in a window) against rules 3 and 4. */
function checkPlan(world, upgrades, slots) {
  assert.ok(slotCost(world, upgrades) <= slots, 'within slots');
  const planned = {};
  for (const u of upgrades) {
    assert.notEqual(u.deployment_id, 'd2', 'd2 has no window on day 0');
    const dep = world.deployments.find((d) => d.id === u.deployment_id);
    assert.ok(u.package in dep.running, 'runs the package');
    assert.ok(cmp(u.version, dep.running[u.package]) > 0, 'newer');
    assert.notEqual(u.version, world.yanked[u.package], 'not yanked');
    planned[dep.id] = planned[dep.id] || {};
    assert.ok(!(u.package in planned[dep.id]), 'one upgrade per deployment and package');
    planned[dep.id][u.package] = u.version;
  }
  for (const dep of world.deployments) {
    assert.ok(holds(world, dep.running, planned[dep.id] || {}), `requirements hold on ${dep.id}`);
  }
  if (slotCost(world, upgrades) === slots) return;
  for (const dep of world.deployments.filter((d) => d.id !== 'd2')) {
    const mine = planned[dep.id] || {};
    for (const a of world.advisories) {
      const v = dep.running[a.pkg];
      if (v === undefined || !inside(v, a.range) || a.pkg in mine) continue;
      for (const set of upgradeSets(world, dep, mine)) {
        if (!(a.pkg in set) || inside(set[a.pkg], a.range)) continue;
        const extra = Object.entries(set).map(([pkg, version]) => ({ deployment_id: dep.id, package: pkg, version }));
        if (slotCost(world, [...upgrades, ...extra]) > slots) continue;
        assert.ok(!holds(world, dep.running, { ...mine, ...set }),
          `slots left while ${JSON.stringify(set)} on ${dep.id} would close ${a.id}`);
      }
    }
  }
}

for (const policy of ['weighted', 'baseline']) {
  test(`${policy}: random worlds with requirements keep rules 3 and 4 exactly`, async () => {
    const svc = await startService({ policy });
    try {
      for (let seed = 1; seed <= 60; seed += 1) {
        const world = makeWorld(seed * 7919 + (policy === 'weighted' ? 0 : 13));
        await loadWorld(svc, world);
        const res = await svc.post('/plans', T.ops, { day: 0, slots: world.slots });
        assert.equal(res.status, 201);
        checkPlan(world, res.body.plan.upgrades, world.slots);
      }
    } finally { await svc.stop(); }
  });
}
