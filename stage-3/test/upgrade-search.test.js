'use strict';

// The rule-4 search against every possible set of upgrades, on small random deployments whose
// releases require one another in any direction (cycles, packages the deployment does not run,
// already planned packages), with slot costs, a slot budget and size limits.

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseVersion, insideRange } = require('../src/versions');
const {
  requirementGraph, brokenRequirement, holdsAdding, searchUpgradeSet, smallestUpgradeSet,
} = require('../src/requirements');

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const version = (n) => parseVersion('plain', `${n}.0.0`);

function makeCase(seed) {
  const random = rng(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const names = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5'];
  const required = [...names, 'zz'];
  const releases = new Map();
  for (const name of names) {
    const list = [1, 2, 3, 4].filter((n) => n === 1 || random() < 0.75).map((n) => ({
      text: `${n}.0.0`, parsed: version(n), yanked: false, requires: [],
    }));
    for (const release of list) {
      const others = required.filter((other) => other !== name && (other !== 'zz' || random() < 0.15));
      for (const other of others) {
        if (random() >= 0.3) continue;
        const lo = random() < 0.4 ? null : pick([1, 2, 3]);
        const hi = random() < 0.4 ? null : pick([2, 3, 4, 5].filter((n) => lo === null || n > lo));
        release.requires.push({
          key: other,
          parsed: { introduced: lo === null ? null : version(lo), fixed: hi === null ? null : version(hi) },
        });
      }
    }
    releases.set(name, list);
  }
  const packages = new Map(names.map((name) => [name, { package: name, release: releases.get(name)[0] }]));
  const dep = { packages, incoming: requirementGraph(packages).incoming };
  const newer = (name) => releases.get(name).slice(1);
  const planned = new Map();
  for (const name of names) {
    if (newer(name).length > 0 && random() < 0.15) planned.set(name, pick(newer(name)));
  }
  const movable = names.filter((name) => !planned.has(name) && newer(name).length > 0);
  if (movable.length === 0) return null;
  const key = pick(movable);
  const targets = newer(key).filter((release, i) => i === 0 || random() < 0.6);
  const costs = new Map();
  const cost = (name, release) => {
    const id = `${name}@${release.text}`;
    if (!costs.has(id)) costs.set(id, random() < 0.3 ? 0 : 1);
    return costs.get(id);
  };
  const budget = random() < 0.3 ? Infinity : Math.floor(random() * 6);
  return {
    dep, releases, newer, planned, key, targets, cost, budget,
  };
}

/** Rule 3, written out: every requirement of or on a moved package holds. */
function holds(c, moved) {
  const now = new Map();
  for (const [name, running] of c.dep.packages) now.set(name, moved.get(name) || running.release);
  for (const [name, release] of now) {
    for (const requirement of release.requires) {
      if (!moved.has(name) && !moved.has(requirement.key)) continue;
      const target = now.get(requirement.key);
      if (!target || !insideRange(target.parsed, requirement.parsed)) return false;
    }
  }
  return true;
}

/** Every valid set, as {set, size, cost}. */
function everyValidSet(c) {
  const free = [...c.dep.packages.keys()].filter((name) => !c.planned.has(name));
  const found = [];
  const chosen = new Map();
  const walk = (i) => {
    if (i === free.length) {
      if (!c.targets.includes(chosen.get(c.key))) return;
      const moved = new Map([...c.planned, ...chosen]);
      if (!holds(c, moved)) return;
      let cost = 0;
      for (const [name, release] of chosen) cost += c.cost(name, release);
      found.push({ set: new Map(chosen), size: chosen.size, cost });
      return;
    }
    walk(i + 1);
    for (const release of c.newer(free[i])) {
      chosen.set(free[i], release);
      walk(i + 1);
      chosen.delete(free[i]);
    }
  };
  walk(0);
  return found;
}

function assertValid(c, set) {
  assert.ok(c.targets.includes(set.get(c.key)), 'moves the package to a target');
  let cost = 0;
  for (const [name, release] of set) {
    assert.ok(!c.planned.has(name), 'never moves a planned package');
    assert.ok(c.newer(name).includes(release), 'moves to a newer release');
    cost += c.cost(name, release);
  }
  assert.ok(cost <= c.budget, 'within the slot budget');
  assert.ok(holds(c, new Map([...c.planned, ...set])), 'requirements hold');
}

test('the rule-4 search finds a set exactly when one exists, and the smallest one', () => {
  let withSet = 0;
  let without = 0;
  for (let seed = 1; seed <= 1500; seed += 1) {
    const c = makeCase(seed);
    if (!c) continue;
    const valid = everyValidSet(c);
    const affordable = valid.filter((v) => v.cost <= c.budget);
    const options = {
      dep: c.dep, planned: c.planned, key: c.key, targets: c.targets, newer: c.newer, cost: c.cost, budget: c.budget,
    };
    const any = searchUpgradeSet(options);
    const smallest = smallestUpgradeSet(options);
    const context = `seed ${seed}`;
    if (affordable.length === 0) {
      without += 1;
      assert.equal(any.set, null, context);
      assert.equal(smallest.set, null, context);
      if (valid.length > 0) assert.ok(any.costLimited && smallest.costLimited, `${context}: slots are why`);
      continue;
    }
    withSet += 1;
    assert.ok(any.set, context);
    assertValid(c, any.set);
    assertValid(c, smallest.set);
    assert.equal(smallest.set.size, Math.min(...affordable.map((v) => v.size)), `${context}: smallest`);
    for (let size = 1; size < smallest.set.size; size += 1) {
      const bounded = searchUpgradeSet({ ...options, maxSize: size });
      assert.equal(bounded.set, null, `${context}: nothing smaller`);
      assert.ok(bounded.sizeLimited, `${context}: size is why`);
    }
  }
  assert.ok(withSet > 200 && without > 200, `both outcomes covered (${withSet} / ${without})`);
});

test('one more upgrade on top of planned upgrades that hold is checked as rule 3 does', () => {
  let checked = 0;
  for (let seed = 1; seed <= 1500; seed += 1) {
    const c = makeCase(seed);
    if (!c || !holds(c, c.planned)) continue;
    for (const name of c.dep.packages.keys()) {
      if (c.planned.has(name)) continue;
      for (const release of c.newer(name)) {
        const moved = new Map([...c.planned, [name, release]]);
        const expected = holds(c, moved);
        const context = `seed ${seed}: ${name} ${release.text}`;
        assert.equal(holdsAdding(c.dep, c.planned, name, release), expected, context);
        assert.equal(brokenRequirement(c.dep, moved) === null, expected, context);
        checked += 1;
      }
    }
  }
  assert.ok(checked > 1000, `enough upgrades checked (${checked})`);
});

/**
 * A deployment where narrowing alone cannot show that no set exists, so the search has to
 * branch: p1, p2 and p3 at 2.0.0 need the others at 3.0.0 or later, at 3.0.0 the others
 * below 3.0.0, so no two can move to the same version and three cannot all move. k at 2.0.0
 * needs all three moved, q at 2.0.0 one or two of them; other requirements are random.
 */
function makePigeonCase(seed) {
  const random = rng(seed);
  const pigeons = ['p1', 'p2', 'p3'];
  const names = ['k', 'q', ...pigeons, 'r'];
  const release = (n, requires = []) => ({
    text: `${n}.0.0`, parsed: version(n), yanked: false, requires,
  });
  const range = (key, lo, hi) => ({
    key, parsed: { introduced: lo === null ? null : version(lo), fixed: hi === null ? null : version(hi) },
  });
  const releases = new Map();
  for (const p of pigeons) {
    const others = pigeons.filter((other) => other !== p);
    releases.set(p, [release(1), release(2, others.map((o) => range(o, 3, null))), release(3, others.map((o) => range(o, null, 3)))]);
  }
  releases.set('k', [release(1), release(2, pigeons.map((p) => range(p, 2, null))), release(3)]);
  const some = pigeons.filter(() => random() < 0.5);
  releases.set('q', [release(1), release(2, (some.length > 0 ? some : ['p1']).map((p) => range(p, 2, null))), release(3)]);
  releases.set('r', [release(1), release(2), release(3)]);
  for (const name of ['k', 'q', 'r']) {
    for (const r of releases.get(name).slice(1)) {
      const other = names[Math.floor(random() * names.length)];
      if (other !== name && random() < 0.4 && !r.requires.some((q) => q.key === other)) r.requires.push(range(other, 1, 3));
    }
  }
  const packages = new Map(names.map((name) => [name, { package: name, release: releases.get(name)[0] }]));
  const costs = new Map();
  return {
    dep: { packages, incoming: requirementGraph(packages).incoming },
    releases,
    newer: (name) => releases.get(name).slice(1),
    cost: (name, r) => {
      const id = `${name}@${r.text}`;
      if (!costs.has(id)) costs.set(id, random() < 0.3 ? 0 : 1);
      return costs.get(id);
    },
  };
}

/**
 * Searches of one plan share each requirement graph, and with it the branches found to have
 * no set whatever the room, between packages, planned upgrades, slot budgets and deployments
 * running the same releases. Each must still find a set exactly when one exists.
 */
test('searches sharing requirement graphs find a set exactly when one exists', () => {
  let withSet = 0;
  let without = 0;
  for (let seed = 1; seed <= 400; seed += 1) {
    const c = seed % 2 ? makeCase(seed) : makePigeonCase(seed);
    if (!c) continue;
    const random = rng(seed * 7919);
    const graphs = new Map();
    for (let round = 0; round < 12; round += 1) {
      // A deployment running the same releases shares the graph of the first.
      const dep = random() < 0.5 ? c.dep : { packages: new Map(c.dep.packages), incoming: c.dep.incoming };
      const names = [...dep.packages.keys()];
      const planned = new Map();
      for (const name of names) {
        if (c.newer(name).length > 0 && random() < 0.2) planned.set(name, c.newer(name)[Math.floor(random() * c.newer(name).length)]);
      }
      const movable = names.filter((name) => !planned.has(name) && c.newer(name).length > 0);
      if (movable.length === 0) continue;
      const key = movable[Math.floor(random() * movable.length)];
      const targets = c.newer(key).filter((release, i) => i === 0 || random() < 0.6);
      const budget = random() < 0.3 ? Infinity : Math.floor(random() * 6);
      const variant = {
        ...c, dep, planned, key, targets, budget,
      };
      const affordable = everyValidSet(variant).filter((v) => v.cost <= budget);
      const found = searchUpgradeSet({
        dep, planned, key, targets, newer: c.newer, cost: c.cost, budget, graphs,
      });
      const context = `seed ${seed}, round ${round}`;
      if (affordable.length === 0) {
        without += 1;
        assert.equal(found.set, null, context);
      } else {
        withSet += 1;
        assert.ok(found.set, context);
        assertValid(variant, found.set);
      }
    }
  }
  assert.ok(withSet > 200 && without > 200, `both outcomes covered (${withSet} / ${without})`);
});
