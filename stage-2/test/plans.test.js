'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startService } = require('./helpers');

// Independent helpers so the checks do not reuse the service's own code.
const parse = (s) => s.split('.').map(Number);
const cmp = (a, b) => {
  const x = parse(a); const y = parse(b);
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
};
const inside = (v, r) => (r.introduced === null || cmp(v, r.introduced) >= 0) && (r.fixed === null || cmp(v, r.fixed) < 0);
const covered = (v, adv) => adv.ranges.some((r) => inside(v, r));

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** Checks a plan against §1 rules 3 and 4 using only data read back from the API. */
async function checkPlan(svc, plan, slots, world) {
  const day = plan.day;
  const deployments = {};
  for (const id of world.deploymentIds) deployments[id] = (await svc.get(`/deployments/${id}`, T.ops)).body.deployment;
  const exposures = [];
  let after = null;
  for (;;) {
    const page = (await svc.get(`/exposures?limit=500${after ? `&after=${after}` : ''}`, T.ops)).body;
    exposures.push(...page.exposures);
    if (!page.has_more) break;
    const last = page.exposures[page.exposures.length - 1];
    after = `${last.deployment_id}/${last.advisory_id}`;
  }
  assert.ok(plan.upgrades.length <= slots, 'at most slots upgrades');
  const seen = new Set();
  for (const u of plan.upgrades) {
    const dep = deployments[u.deployment_id];
    assert.ok(dep, `unknown deployment ${u.deployment_id}`);
    assert.ok(dep.windows.includes(day % 7), 'window includes the plan day');
    const running = dep.packages.find((p) => p.package === u.package);
    assert.ok(running, 'package is run by the deployment');
    assert.ok(world.releases[u.package].includes(u.version), 'version is released');
    assert.ok(cmp(u.version, running.version) > 0, 'version is newer');
    const key = `${u.deployment_id}/${u.package}`;
    assert.ok(!seen.has(key), 'one upgrade per deployment and package');
    seen.add(key);
  }
  if (plan.upgrades.length < slots) {
    for (const e of exposures) {
      const dep = deployments[e.deployment_id];
      if (!dep.windows.includes(day % 7) || seen.has(`${e.deployment_id}/${e.package}`)) continue;
      const adv = world.advisories[e.advisory_id];
      const closer = world.releases[e.package].find((v) => cmp(v, e.version) > 0 && !covered(v, adv));
      assert.equal(closer, undefined, `plan not full: ${e.deployment_id} ${e.package} -> ${closer} closes ${e.advisory_id}`);
    }
  }
}

/** Plays a random fleet for some days, checking every plan; returns the plans. */
async function playRandomWorld(policy, seed) {
  const random = rng(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const svc = await startService({ policy });
  try {
    const deploymentIds = Array.from({ length: 12 }, (_, i) => `dep-${String(i).padStart(2, '0')}`);
    const reset = {
      teams: [{ team_id: 'tm', token: T.t1 }],
      deployments: deploymentIds.map((id) => ({
        deployment_id: id, team_id: 'tm', criticality: 1 + Math.floor(random() * 5),
        windows: [...new Set([Math.floor(random() * 7), Math.floor(random() * 7)])],
      })),
      feed_token: T.feed, scanner_token: T.scanner, ops_token: T.ops,
    };
    assert.equal((await svc.request('POST', '/_test/reset', { body: reset })).status, 204);
    const world = { deploymentIds, releases: {}, advisories: {} };
    const packages = ['alpha', 'beta', 'gamma', 'delta'];
    for (const pkg of packages) {
      world.releases[pkg] = [];
      for (let minor = 0; minor < 6; minor += 1) {
        const version = `1.${minor}.0`;
        world.releases[pkg].push(version);
        await svc.post('/releases', T.feed, { package: pkg, version, day: 0 });
      }
    }
    for (const id of deploymentIds) {
      const packagesRun = packages.filter(() => random() < 0.7)
        .map((pkg) => ({ package: pkg, version: pick(world.releases[pkg].slice(0, 3)) }));
      await svc.post(`/deployments/${id}/scans`, T.scanner, { day: 0, packages: packagesRun });
    }
    const plans = [];
    let advisoryCount = 0;
    for (let day = 1; day <= 14; day += 1) {
      if (random() < 0.8) {
        advisoryCount += 1;
        const pkg = pick(packages);
        const lo = Math.floor(random() * 4);
        const ranges = [{ introduced: random() < 0.3 ? null : `1.${lo}.0`, fixed: `1.${lo + 1 + Math.floor(random() * 2)}.0` }];
        if (random() < 0.3) ranges.push({ introduced: '1.5.0', fixed: null });
        const adv = { advisory_id: `ADV-${advisoryCount}`, package: pkg, ranges, severity: Math.floor(random() * 101), likelihood: Math.floor(random() * 1001), day };
        world.advisories[adv.advisory_id] = adv;
        assert.equal((await svc.post('/advisories', T.feed, adv)).status, 201);
        if (random() < 0.3) await svc.post(`/advisories/${adv.advisory_id}/exploited`, T.feed, { day });
      }
      const slots = Math.floor(random() * 6);
      const res = await svc.post('/plans', T.ops, { day, slots });
      assert.equal(res.status, 201);
      assert.deepEqual([res.body.plan.day, res.body.plan.slots], [day, slots]);
      await checkPlan(svc, res.body.plan, slots, world);
      plans.push(res.body.plan);
      // The teams carry the plan out and the scanner reports it.
      const byDep = {};
      for (const u of res.body.plan.upgrades) (byDep[u.deployment_id] ||= []).push(u);
      for (const [id, ups] of Object.entries(byDep)) {
        const dep = (await svc.get(`/deployments/${id}`, T.ops)).body.deployment;
        const next = dep.packages.map((p) => {
          const u = ups.find((x) => x.package === p.package);
          return u ? { package: p.package, version: u.version } : p;
        });
        await svc.post(`/deployments/${id}/scans`, T.scanner, { day, packages: next });
      }
    }
    return plans;
  } finally { await svc.stop(); }
}

for (const policy of ['weighted', 'baseline']) {
  test(`${policy} policy plans are legal and full on random fleets (AC-1.3, AC-1.4, AC-1.39)`, async () => {
    for (const seed of [1, 2, 3, 4]) await playRandomWorld(policy, seed);
  });
}

test('one plan per day; plans change nothing that runs (AC-1.33)', async () => {
  const svc = await startService();
  try {
    await svc.request('POST', '/_test/reset', {
      body: {
        teams: [{ team_id: 't', token: T.t1 }],
        deployments: [{ deployment_id: 'd', team_id: 't', criticality: 2, windows: [0, 1, 2, 3, 4, 5, 6] }],
        feed_token: T.feed, scanner_token: T.scanner, ops_token: T.ops,
      },
    });
    for (const version of ['1.0.0', '1.1.0', '2.0.0']) await svc.post('/releases', T.feed, { package: 'p', version, day: 0 });
    await svc.post('/deployments/d/scans', T.scanner, { day: 0, packages: [{ package: 'p', version: '1.0.0' }] });
    await svc.post('/advisories', T.feed, { advisory_id: 'A', package: 'p', ranges: [{ introduced: null, fixed: '1.1.0' }], severity: 50, likelihood: 10, day: 0 });
    for (const bad of [{ day: 1, slots: -1 }, { day: 1, slots: 1001 }, { day: 1 }, { day: 1, slots: 2, x: 1 }]) {
      assert.equal((await svc.post('/plans', T.ops, bad)).status, 422);
    }
    const zero = await svc.post('/plans', T.ops, { day: 1, slots: 0 });
    assert.deepEqual(zero.body, { plan: { day: 1, slots: 0, upgrades: [] } });
    const again = await svc.post('/plans', T.ops, { day: 1, slots: 3 });
    assert.equal(again.status, 409);
    assert.equal(again.body.error.code, 'already_planned');
    const plan = await svc.post('/plans', T.ops, { day: 2, slots: 3 });
    assert.equal(plan.status, 201);
    assert.equal(plan.body.plan.upgrades.length, 1);
    const dep = (await svc.get('/deployments/d', T.ops)).body.deployment;
    assert.deepEqual(dep.packages, [{ ecosystem: 'plain', package: 'p', version: '1.0.0' }]);
  } finally { await svc.stop(); }
});

test('baseline picks the oldest closing version; weighted closes more per slot (AC-1.39)', async () => {
  const setup = async (policy) => {
    const svc = await startService({ policy });
    await svc.request('POST', '/_test/reset', {
      body: {
        teams: [{ team_id: 't', token: T.t1 }],
        deployments: [
          { deployment_id: 'a', team_id: 't', criticality: 1, windows: [0, 1, 2, 3, 4, 5, 6] },
          { deployment_id: 'b', team_id: 't', criticality: 1, windows: [0, 1, 2, 3, 4, 5, 6] },
        ],
        feed_token: T.feed, scanner_token: T.scanner, ops_token: T.ops,
      },
    });
    for (const version of ['1.0.0', '1.1.0', '1.2.0', '1.3.0']) await svc.post('/releases', T.feed, { package: 'p', version, day: 0 });
    for (const version of ['1.0.0', '2.0.0']) await svc.post('/releases', T.feed, { package: 'q', version, day: 0 });
    await svc.post('/deployments/a/scans', T.scanner, { day: 0, packages: [{ package: 'p', version: '1.0.0' }] });
    await svc.post('/deployments/b/scans', T.scanner, { day: 0, packages: [{ package: 'q', version: '1.0.0' }] });
    // On a: two advisories each fixed in a different version; 1.3.0 closes both.
    await svc.post('/advisories', T.feed, { advisory_id: 'P1', package: 'p', ranges: [{ introduced: null, fixed: '1.1.0' }], severity: 60, likelihood: 0, day: 0 });
    await svc.post('/advisories', T.feed, { advisory_id: 'P2', package: 'p', ranges: [{ introduced: null, fixed: '1.3.0' }], severity: 50, likelihood: 0, day: 0 });
    // On b: one advisory of severity 70.
    await svc.post('/advisories', T.feed, { advisory_id: 'Q1', package: 'q', ranges: [{ introduced: null, fixed: '2.0.0' }], severity: 70, likelihood: 0, day: 0 });
    return svc;
  };
  const base = await setup('baseline');
  try {
    const plan = (await base.post('/plans', T.ops, { day: 1, slots: 1 })).body.plan;
    // Highest single weight is Q1 (70).
    assert.deepEqual(plan.upgrades, [{ deployment_id: 'b', ecosystem: 'plain', package: 'q', version: '2.0.0' }]);
    const two = (await base.post('/plans', T.ops, { day: 2, slots: 2 })).body.plan;
    assert.deepEqual(two.upgrades, [
      { deployment_id: 'b', ecosystem: 'plain', package: 'q', version: '2.0.0' },
      { deployment_id: 'a', ecosystem: 'plain', package: 'p', version: '1.1.0' },
    ]);
  } finally { await base.stop(); }
  const mine = await setup('weighted');
  try {
    const plan = (await mine.post('/plans', T.ops, { day: 1, slots: 1 })).body.plan;
    // Upgrading a to 1.3.0 removes 60 + 50 = 110 at once.
    assert.deepEqual(plan.upgrades, [{ deployment_id: 'a', ecosystem: 'plain', package: 'p', version: '1.3.0' }]);
  } finally { await mine.stop(); }
});
