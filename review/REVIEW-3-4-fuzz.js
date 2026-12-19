'use strict';

// Reviewer fuzz, stage 3 attempt 4: the stay-or-move search (findUpgradeSet, fewestUpgradeSet)
// and searchUpgradeSet/smallestUpgradeSet against brute force over every set, with one
// requirement-graph map shared by many searches (different planned upgrades, targets, costs,
// budgets) and carried to "the next plan" with forNextPlan, as policy.js keeps it.
// Usage: node review/REVIEW-3-4-fuzz.js stage-3/src [cases]

const path = require('path');
const src = path.resolve(process.argv[2] || 'stage-3/src');
const CASES = Number(process.argv[3] || 3000);
const { parseVersion } = require(path.join(src, 'versions'));
const R = require(path.join(src, 'requirements'));

function rng(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
const ver = (n) => parseVersion('plain', `${n}.0.0`);

function world(seed) {
  const random = rng(seed);
  const n = 4 + Math.floor(random() * 4);
  const names = Array.from({ length: n }, (_, i) => `q${i}`);
  const all = [...names, 'ghost'];
  const releases = new Map();
  for (const name of names) {
    const count = 1 + Math.floor(random() * 5);
    const list = [];
    for (let v = 1; v <= count; v += 1) {
      const requires = [];
      for (const other of all) {
        if (other === name || random() > (other === 'ghost' ? 0.05 : 0.3)) continue;
        const lo = random() < 0.4 ? null : 1 + Math.floor(random() * 4);
        const hiRaw = random() < 0.4 ? null : 2 + Math.floor(random() * 5);
        const hi = hiRaw !== null && lo !== null && hiRaw <= lo ? lo + 1 : hiRaw;
        requires.push({ key: other, parsed: { introduced: lo === null ? null : ver(lo), fixed: hi === null ? null : ver(hi) } });
      }
      list.push({ text: `${v}.0.0`, parsed: ver(v), yanked: false, requires });
    }
    releases.set(name, list);
  }
  const packages = new Map(names.map((name) => [name, { package: name, ecosystem: 'plain', release: releases.get(name)[0] }]));
  const dep = { packages, incoming: R.requirementGraph(packages).incoming };
  const newer = (name) => releases.get(name).slice(1);
  return { random, names, releases, dep, newer };
}

// Every set: each free package stays or moves to one newer release; key must move into targets.
function brute(w, planned, key, targets, cost, budget) {
  const free = w.names.filter((name) => !planned.has(name));
  let best = null;
  let anyValid = false;
  const choice = new Map();
  const walk = (i, size, slots) => {
    if (i === free.length) {
      if (!choice.has(key)) return;
      const moved = new Map([...planned, ...choice]);
      if (R.brokenRequirement(w.dep, moved) !== null) return;
      anyValid = true;
      if (slots > budget) return;
      if (best === null || size < best) best = size;
      return;
    }
    const name = free[i];
    if (name !== key) walk(i + 1, size, slots);
    for (const release of w.newer(name)) {
      if (name === key && !targets.includes(release)) continue;
      choice.set(name, release);
      walk(i + 1, size + 1, slots + cost(name, release));
      choice.delete(name);
    }
  };
  walk(0, 0, 0);
  return { best, anyValid };
}

function check(found, expect, label, w, planned, cost, budget, wantFewest) {
  if (expect.best === null) {
    if (found.set) throw new Error(`${label}: found a set where none fits`);
    if (expect.anyValid && !found.costLimited) throw new Error(`${label}: slots are why, but costLimited is false`);
    return;
  }
  if (!found.set) throw new Error(`${label}: no set, but one of size ${expect.best} exists`);
  const moved = new Map([...planned, ...found.set]);
  if (R.brokenRequirement(w.dep, moved) !== null) throw new Error(`${label}: set breaks rule 3`);
  let slots = 0;
  for (const [name, release] of found.set) {
    if (planned.has(name)) throw new Error(`${label}: set moves a planned package`);
    slots += cost(name, release);
  }
  if (slots > budget) throw new Error(`${label}: set over budget`);
  if (wantFewest && found.set.size !== expect.best) throw new Error(`${label}: size ${found.set.size}, fewest ${expect.best}`);
}

let searches = 0;
let withSet = 0;
for (let seed = 1; seed <= CASES; seed += 1) {
  const w = world(seed);
  const { random } = w;
  const graphs = new Map(); // shared by every search of this world, as one deployment's plans share them
  for (let plan = 0; plan < 3; plan += 1) {
    if (plan > 0) for (const [id, graph] of graphs) if (typeof id === 'string') graph.forNextPlan();
    for (let s = 0; s < 6; s += 1) {
      // Planned upgrades that hold together.
      const planned = new Map();
      for (const name of w.names) {
        if (w.newer(name).length === 0 || random() > 0.2) continue;
        const pick = w.newer(name)[Math.floor(random() * w.newer(name).length)];
        const trial = new Map([...planned, [name, pick]]);
        if (R.brokenRequirement(w.dep, trial) === null) planned.set(name, pick);
      }
      const movable = w.names.filter((name) => !planned.has(name) && w.newer(name).length > 0);
      if (movable.length === 0) continue;
      const key = movable[Math.floor(random() * movable.length)];
      const targets = w.newer(key).filter(() => random() < 0.7);
      if (targets.length === 0) targets.push(w.newer(key)[w.newer(key).length - 1]);
      const costs = new Map();
      const cost = (name, release) => {
        const id = `${name}@${release.text}`;
        if (!costs.has(id)) costs.set(id, random() < 0.3 ? 0 : 1);
        return costs.get(id);
      };
      const budget = Math.floor(random() * 5);
      const rank = random() < 0.5 ? undefined : (name, release) => -Number(release.text[0]);
      const options = {
        dep: w.dep, planned, key, targets, newer: w.newer, cost, budget, graphs, rank,
        leastCost: (name, allows) => (w.newer(name).some((r) => allows(r) && cost(name, r) === 0) ? 0 : 1),
        mostCost: 1,
      };
      const expect = brute(w, planned, key, targets, cost, budget);
      if (expect.best !== null) withSet += 1;
      const label = `seed ${seed} plan ${plan} search ${s}`;
      check(R.findUpgradeSet(options), expect, `${label} find`, w, planned, cost, budget, false);
      check(R.fewestUpgradeSet(options), expect, `${label} fewest`, w, planned, cost, budget, true);
      check(R.searchUpgradeSet(options), expect, `${label} search`, w, planned, cost, budget, false);
      check(R.smallestUpgradeSet(options), expect, `${label} smallest`, w, planned, cost, budget, true);
      check(R.searchUpgradeSet({ ...options, narrowNear: true, nearFirst: true }), expect, `${label} near`, w, planned, cost, budget, false);
      searches += 1;
    }
  }
}
console.log(`ok: ${searches} searches x 5 engines against brute force, ${withSet} with a set, graphs shared and kept across plans`);
