'use strict';

// Dense requirements at the stated limits: 300 deployments running 30 packages each, every
// package with 100 releases, every newer release requiring 10 of the other packages within a
// window of W versions, and 600 advisories. Narrow windows leave few sets that keep every
// requirement (spec stage 3, rule 3); wide ones leave many, each moving most of a deployment.
// Every plan must answer within 1 s (spec section 2) with every requirement holding.

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startService, resetBody } = require('./helpers');
const { warmUp } = require('../src/warmup');

const DEPLOYMENTS = 300;
const PACKAGES = Array.from({ length: 30 }, (_, i) => `p${String(i).padStart(2, '0')}`);
const VERSIONS = 100;
const REQUIRED = 10;
const ADVISORIES = 600;

const version = (j) => `${j + 1}.0.0`;
const major = (text) => Number(text.split('.')[0]);

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** Loads the dense world for window `width`; returns what each release requires and what runs. */
async function loadDense(svc, width, seed) {
  const random = rng(seed);
  const deployments = Array.from({ length: DEPLOYMENTS }, (_, d) => ({
    deployment_id: `n${String(d).padStart(3, '0')}`, team_id: d % 2 ? 't1' : 't2',
    criticality: 1 + (d % 5), windows: [0, 1, 2, 3, 4, 5, 6],
  }));
  assert.equal((await svc.request('POST', '/_test/reset', { body: resetBody({ deployments }) })).status, 204);
  const requires = new Map();
  for (const pkg of PACKAGES) {
    for (let j = 0; j < VERSIONS; j += 1) {
      const others = PACKAGES.filter((other) => other !== pkg).sort(() => random() - 0.5).slice(0, REQUIRED);
      const needs = j === 0 ? [] : others.map((other) => {
        const low = Math.floor(random() * (VERSIONS - width));
        return { package: other, range: { introduced: version(low), fixed: version(low + width) } };
      });
      requires.set(`${pkg}@${version(j)}`, needs);
      const res = await svc.post('/releases', T.feed, { ecosystem: 'wren', package: pkg, version: version(j), day: 0, requires: needs });
      assert.equal(res.status, 201);
    }
  }
  const running = new Map();
  for (const { deployment_id: id } of deployments) {
    const packages = PACKAGES.map((pkg) => ({ ecosystem: 'wren', package: pkg, version: version(Math.floor(random() * (VERSIONS / 2))) }));
    running.set(id, new Map(packages.map((p) => [p.package, p.version])));
    assert.equal((await svc.post(`/deployments/${id}/scans`, T.scanner, { day: 0, packages })).status, 200);
  }
  for (let a = 0; a < ADVISORIES; a += 1) {
    const res = await svc.post('/advisories', T.feed, {
      advisory_id: `N${a}`, ecosystem: 'wren', package: PACKAGES[a % PACKAGES.length],
      ranges: [{ introduced: null, fixed: version(1 + Math.floor(random() * (VERSIONS - 2))) }],
      severity: 40 + (a % 60), likelihood: 500, day: 0,
    });
    assert.equal(res.status, 201);
  }
  return { requires, running };
}

/** Rule 3 on every deployment of the plan: every requirement of or on a moved package holds. */
function assertRequirementsHold(upgrades, { requires, running }, context) {
  const after = new Map();
  for (const u of upgrades) {
    if (!after.has(u.deployment_id)) after.set(u.deployment_id, { versions: new Map(running.get(u.deployment_id)), moved: new Set() });
    after.get(u.deployment_id).versions.set(u.package, u.version);
    after.get(u.deployment_id).moved.add(u.package);
  }
  for (const [id, { versions, moved }] of after) {
    for (const [holder, held] of versions) {
      for (const { package: required, range } of requires.get(`${holder}@${held}`)) {
        if (!moved.has(holder) && !moved.has(required)) continue;
        const v = major(versions.get(required));
        const holds = v >= major(range.introduced) && v < major(range.fixed);
        assert.ok(holds, `${context}: ${id}: ${holder} ${held} requires ${required} in ${range.introduced}..${range.fixed}, runs ${versions.get(required)}`);
      }
    }
  }
}

async function planEachSlots(svc, loaded, label, { timed, roomy = false }) {
  for (const [day, slots] of [1000, 30, 5].entries()) {
    const started = process.hrtime.bigint();
    const res = await svc.post('/plans', T.ops, { day, slots });
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    const context = `${label}, ${slots} slots`;
    assert.equal(res.status, 201, context);
    if (timed) assert.ok(ms < 1000, `${context}: ${ms} ms`);
    const { upgrades } = res.body.plan;
    assertRequirementsHold(upgrades, loaded, context);
    const used = new Set(upgrades.map((u) => `${u.package}@${u.version}`)).size;
    assert.ok(used <= slots, `${context}: ${used} slots used`);
    // Wide windows leave sets for most deployments, so a roomy plan moves many packages.
    if (roomy && slots === 1000) assert.ok(upgrades.length > 1000, `${context}: ${upgrades.length} upgrades`);
  }
}

// As the service does at startup, so the first plan is not the first run of the planner code.
warmUp('weighted');
warmUp('baseline');

for (const width of [5, 20, 50]) {
  test(`dense requirements within ${width} versions: the default policy plans within 1 s`, async () => {
    const svc = await startService({ policy: 'weighted' });
    try {
      const loaded = await loadDense(svc, width, width);
      await planEachSlots(svc, loaded, `weighted, W=${width}`, { timed: true, roomy: width === 50 });
    } finally { await svc.stop(); }
  });
}

// The baseline is held to the exact fewest-upgrade sets of the starting policy, not to the
// time limit on these inputs: its plans must still keep every requirement.
test('dense requirements within 5 versions: the baseline plans keep every requirement', async () => {
  const svc = await startService({ policy: 'baseline' });
  try {
    const loaded = await loadDense(svc, 5, 5);
    await planEachSlots(svc, loaded, 'baseline, W=5', { timed: false });
  } finally { await svc.stop(); }
});
