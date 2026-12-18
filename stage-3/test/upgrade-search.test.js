'use strict';

// The rule-4 search against every possible set of upgrades, on small random deployments whose
// releases require one another in any direction (cycles, packages the deployment does not run,
// already planned packages), with slot costs, a slot budget and size limits.

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseVersion, insideRange } = require('../src/versions');
const { requirementGraph, searchUpgradeSet, smallestUpgradeSet } = require('../src/requirements');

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
