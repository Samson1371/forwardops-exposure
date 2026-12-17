'use strict';

const { compareStrings, firstIndexNewerThan, fixByOffset } = require('./state');
const { compareVersions } = require('./versions');

const POLICIES = ['weighted', 'baseline'];

// An unfixed exposure keeps costing beyond the next plannable day when slots are scarce, so
// the weighted policy values each fix over the wait for that day plus this many days.
const LOOKAHEAD_DAYS = 14;
// Share of the exploitation multiplier (x10) counted in advance for an advisory that is not
// exploited yet, scaled by its likelihood (per mille).
const UNEXPLOITED_LIKELIHOOD_WEIGHT = 3;
// How far ahead to look for a deployment's next plannable day (windows and freezes).
const PLANNABLE_SEARCH_DAYS = 60;

// --- which versions each advisory covers ----------------------------------------------------

/** Index of the first entry in an ascending {parsed} list that is not older than `version`. */
function firstIndexNotOlderThan(list, version) {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (compareVersions(list[mid].parsed, version) < 0) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * The versions an advisory covers, as sorted, disjoint [lo, hi) index intervals of the
 * package's ascending release list: a range covers a contiguous run of versions.
 */
function coveredIntervals(versions, ranges) {
  const found = [];
  for (const range of ranges) {
    const lo = range.introduced === null ? 0 : firstIndexNotOlderThan(versions, range.introduced);
    const hi = range.fixed === null ? versions.length : firstIndexNotOlderThan(versions, range.fixed);
    if (lo < hi) found.push([lo, hi]);
  }
  found.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [lo, hi] of found) {
    const last = merged[merged.length - 1];
    if (last && lo <= last[1]) last[1] = Math.max(last[1], hi);
    else merged.push([lo, hi]);
  }
  return merged;
}

/**
 * For one package: its released versions (with yank flags), its advisories, the versions
 * each advisory covers (as intervals and as a lookup column), and segments of consecutive
 * versions covered by exactly the same advisories. Releases, yanks and advisories only ever
 * grow, so their counts identify the content.
 */
function packageMatrix(state, key, cache) {
  const versions = state.releasedVersions(key);
  const advisories = state.advisoriesFor(key);
  const stamp = `${state.releaseStamp(key)}:${advisories.length}`;
  const cached = cache.get(key);
  if (cached && cached.stamp === stamp) return cached;

  const intervals = advisories.map((advisory) => coveredIntervals(versions, advisory.parsedRanges));
  const covers = intervals.map((list) => {
    const column = new Uint8Array(versions.length);
    for (const [lo, hi] of list) column.fill(1, lo, hi);
    return column;
  });
  // Coverage changes only where some advisory's interval starts or ends.
  const changes = new Uint8Array(versions.length + 1);
  for (const list of intervals) {
    for (const [lo, hi] of list) { changes[lo] = 1; changes[hi] = 1; }
  }
  const segment = new Uint32Array(versions.length);
  for (let i = 1; i < versions.length; i += 1) segment[i] = segment[i - 1] + changes[i];
  const indexOf = new Map(advisories.map((a, i) => [a.advisory_id, i]));
  const matrix = { stamp, versions, advisories, intervals, covers, segment, indexOf };
  cache.set(key, matrix);
  return matrix;
}

function eligibleDeployments(state, day) {
  return state.sortedDeploymentIds
    .map((id) => state.deployments.get(id))
    .filter((dep) => dep.exposures.size > 0 && state.isPlannable(dep, day));
}

/** Upgrades of a `plain` package take a slot each; others share one per package and version. */
function sharesSlots(ecosystem) {
  return ecosystem !== 'plain';
}

/** Keeps a plan's upgrades and the slots they take (spec stage 2, "Plans"). */
class PlanBuilder {
  constructor(slots) {
    this.slots = slots;
    this.used = 0;
    this.groupsByKey = new Map();
    this.pairs = new Set();
    this.upgrades = [];
  }

  /** Version indexes of package `key` already on the plan. */
  plannedIndexes(key) {
    return this.groupsByKey.get(key) || new Set();
  }

  /** Slots that upgrading package `key` to version index `index` would add: 0 or 1. */
  cost(ecosystem, key, index) {
    return sharesSlots(ecosystem) && this.plannedIndexes(key).has(index) ? 0 : 1;
  }

  has(depId, key) {
    return this.pairs.has(`${depId}\u0000${key}`);
  }

  add(dep, running, key, index, versionText) {
    this.used += this.cost(running.ecosystem, key, index);
    if (!this.groupsByKey.has(key)) this.groupsByKey.set(key, new Set());
    this.groupsByKey.get(key).add(index);
    this.pairs.add(`${dep.deployment_id}\u0000${key}`);
    this.upgrades.push({
      deployment_id: dep.deployment_id,
      ecosystem: running.ecosystem,
      package: running.package,
      version: versionText,
    });
  }
}

// --- the starting policy ------------------------------------------------------------------

/** The oldest release at or after `start` that `column` does not cover and is not yanked. */
function firstCloser(matrix, column, start) {
  for (let i = start; i < matrix.versions.length; i += 1) {
    if (!column[i] && !matrix.versions[i].yanked) return i;
  }
  return -1;
}

/**
 * The oldest closing version that keeps the plan within its slots: the oldest closer while a
 * slot is free, otherwise the oldest closer already on the plan (it costs no slot).
 */
function baselineTarget(plan, running, key, matrix, column, start) {
  if (plan.used < plan.slots) return firstCloser(matrix, column, start);
  if (!sharesSlots(running.ecosystem)) return -1;
  let best = -1;
  for (const index of plan.plannedIndexes(key)) {
    if (index >= start && !column[index] && (best === -1 || index < best)) best = index;
  }
  return best;
}

/**
 * The starting policy of stage 2: open exposures ranked by weight; each moves its deployment
 * and package to the oldest closing version that keeps the plan within `slots`, or is passed
 * over. Yanked releases and frozen deployments are never planned.
 */
function baselinePlan(state, day, slots, cache) {
  const listed = [];
  for (const dep of eligibleDeployments(state, day)) {
    for (const exposure of dep.exposures.values()) {
      const matrix = packageMatrix(state, exposure.key, cache);
      const column = matrix.covers[matrix.indexOf.get(exposure.advisory_id)];
      const running = dep.packages.get(exposure.key);
      const start = firstIndexNewerThan(matrix.versions, running.parsed);
      if (firstCloser(matrix, column, start) !== -1) {
        listed.push({ weight: state.weight(dep, exposure, day), dep, exposure, running, matrix, column, start });
      }
    }
  }
  listed.sort((a, b) => (b.weight - a.weight)
    || compareStrings(a.dep.deployment_id, b.dep.deployment_id)
    || compareStrings(a.exposure.advisory_id, b.exposure.advisory_id));

  const plan = new PlanBuilder(slots);
  for (const { dep, exposure, running, matrix, column, start } of listed) {
    if (plan.has(dep.deployment_id, exposure.key)) continue;
    const index = baselineTarget(plan, running, exposure.key, matrix, column, start);
    if (index !== -1) plan.add(dep, running, exposure.key, index, matrix.versions[index].text);
  }
  return plan.upgrades;
}

// --- the weighted policy ------------------------------------------------------------------

/** Days from `day` to the deployment's next plannable day (windows, freezes). */
function daysToNextPlannable(state, dep, day) {
  for (let gap = 1; gap <= PLANNABLE_SEARCH_DAYS; gap += 1) {
    if (state.isPlannable(dep, day + gap)) return gap;
  }
  return PLANNABLE_SEARCH_DAYS;
}

/**
 * Expected weight of an exposure summed over `horizon` days from `day`, including the x5
 * once it passes fix-by. Not-yet-exploited advisories count part of the x10 by likelihood.
 */
function delayCost(criticality, advisory, fixBy, day, horizon) {
  let total = 0;
  const exploitedMultiplier = 10;
  const unexploitedMultiplier = 1 + UNEXPLOITED_LIKELIHOOD_WEIGHT * (advisory.likelihood / 1000);
  for (let t = day; t < day + horizon; t += 1) {
    let w = criticality * advisory.severity;
    w *= advisory.exploited_day !== null && advisory.exploited_day <= t
      ? exploitedMultiplier : unexploitedMultiplier;
    if (t > fixBy) w *= 5;
    total += w;
  }
  return total;
}

/**
 * The upgrades open to one deployment and package: for each set of versions that cover the
 * same advisories, its newest non-yanked release, valued as the expected weight of the open
 * exposures it closes less that of the advisories it would newly expose. Only versions that
 * close an open exposure count. Values come from per-interval differences, so the work is
 * linear in the releases plus the advisories' intervals.
 */
function upgradeOptions(state, dep, key, exposures, day, horizon, cache) {
  const matrix = packageMatrix(state, key, cache);
  const running = dep.packages.get(key);
  const start = firstIndexNewerThan(matrix.versions, running.parsed);
  const n = matrix.versions.length;
  const delta = new Float64Array(n + 1);
  const openCovering = new Int32Array(n + 1);
  let closesAll = 0;
  const openIds = new Set();
  for (const exposure of exposures) {
    const at = matrix.indexOf.get(exposure.advisory_id);
    const cost = delayCost(dep.criticality, matrix.advisories[at], exposure.fix_by, day, horizon);
    openIds.add(exposure.advisory_id);
    closesAll += cost;
    for (const [lo, hi] of matrix.intervals[at]) {
      delta[lo] -= cost; delta[hi] += cost;
      openCovering[lo] += 1; openCovering[hi] -= 1;
    }
  }
  matrix.advisories.forEach((advisory, at) => {
    if (openIds.has(advisory.advisory_id) || matrix.intervals[at].length === 0) return;
    const cost = delayCost(dep.criticality, advisory, day + fixByOffset(advisory.severity), day, horizon);
    for (const [lo, hi] of matrix.intervals[at]) { delta[lo] -= cost; delta[hi] += cost; }
  });
  const value = new Float64Array(n);
  const covering = new Int32Array(n);
  let runningValue = closesAll;
  let runningCovering = 0;
  for (let i = 0; i < n; i += 1) {
    runningValue += delta[i];
    runningCovering += openCovering[i];
    value[i] = runningValue;
    covering[i] = runningCovering;
  }

  const options = [];
  let lastSegment = -1;
  // Newest first: within a segment every version has the same effect, so keep the newest.
  for (let i = n - 1; i >= start; i -= 1) {
    if (matrix.versions[i].yanked || matrix.segment[i] === lastSegment) continue;
    lastSegment = matrix.segment[i];
    if (covering[i] < exposures.length) options.push({ index: i, value: value[i] });
  }
  return { matrix, running, options };
}

/** Every deployment and package a plan for `day` may upgrade to close an open exposure. */
function collectPairs(state, day, cache) {
  const pairs = [];
  for (const dep of eligibleDeployments(state, day)) {
    const horizon = daysToNextPlannable(state, dep, day) + LOOKAHEAD_DAYS;
    const byPackage = new Map();
    for (const exposure of dep.exposures.values()) {
      if (!byPackage.has(exposure.key)) byPackage.set(exposure.key, []);
      byPackage.get(exposure.key).push(exposure);
    }
    for (const [key, exposures] of byPackage) {
      const found = upgradeOptions(state, dep, key, exposures, day, horizon, cache);
      if (found.options.length > 0) pairs.push({ dep, key, ...found, assigned: false });
    }
  }
  return pairs;
}

/**
 * Candidate slots: an upgrade of one package to one version. For packages that share slots,
 * every deployment that can move to that version is a member; a `plain` deployment and
 * package is a candidate of its own, at its best version.
 */
function buildGroups(pairs) {
  const groups = new Map();
  const join = (id, pair, option) => {
    if (!groups.has(id)) {
      groups.set(id, {
        id, key: pair.key, index: option.index, shared: sharesSlots(pair.running.ecosystem), members: [], taken: false,
      });
    }
    groups.get(id).members.push({ pair, value: option.value });
  };
  pairs.forEach((pair, n) => {
    if (sharesSlots(pair.running.ecosystem)) {
      for (const option of pair.options) join(`${pair.key}#${option.index}`, pair, option);
    } else {
      const best = pair.options.reduce((a, b) => (b.value > a.value ? b : a));
      join(`plain#${n}`, pair, best);
    }
  });
  return [...groups.values()];
}

/** What taking a group would add now: its unassigned members' summed value, and their count. */
function groupGain(group, positiveOnly) {
  let value = 0;
  let count = 0;
  for (const member of group.members) {
    if (member.pair.assigned || (positiveOnly && member.value <= 0)) continue;
    value += member.value;
    count += 1;
  }
  return { value, count };
}

/** Higher gain first; ties by package, then version index, then id, so plans are deterministic. */
function before(a, b) {
  if (a.value !== b.value) return a.value > b.value;
  return (compareStrings(a.group.key, b.group.key) || (a.group.index - b.group.index)
    || compareStrings(a.group.id, b.group.id)) < 0;
}

/** A binary heap of {value, group} with the entry `before` all others on top. */
class GroupHeap {
  constructor(entries) {
    this.items = [];
    for (const entry of entries) this.push(entry);
  }

  get size() {
    return this.items.length;
  }

  push(entry) {
    const items = this.items;
    items.push(entry);
    let i = items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!before(items[i], items[parent])) break;
      [items[i], items[parent]] = [items[parent], items[i]];
      i = parent;
    }
  }

  pop() {
    const items = this.items;
    const top = items[0];
    const last = items.pop();
    if (items.length > 0) {
      items[0] = last;
      let i = 0;
      for (;;) {
        const left = 2 * i + 1;
        const right = left + 1;
        let first = i;
        if (left < items.length && before(items[left], items[first])) first = left;
        if (right < items.length && before(items[right], items[first])) first = right;
        if (first === i) break;
        [items[i], items[first]] = [items[first], items[i]];
        i = first;
      }
    }
    return top;
  }
}

/**
 * Takes groups while slots remain, best gain first. A group's gain only changes as its
 * members are planned elsewhere, so a popped entry is checked against its current gain and
 * re-queued when that has changed (lazy greedy). `positiveOnly`: count and plan only the
 * members whose upgrade is worth making.
 */
function takeGroups(groups, plan, positiveOnly) {
  const qualifies = (gain) => gain.count > 0 && (!positiveOnly || gain.value > 0);
  const heap = new GroupHeap(groups.filter((g) => !g.taken)
    .map((group) => ({ group, ...groupGain(group, positiveOnly) }))
    .filter(qualifies));
  while (plan.used < plan.slots && heap.size > 0) {
    const entry = heap.pop();
    const gain = groupGain(entry.group, positiveOnly);
    if (!qualifies(gain)) continue;
    if (gain.value !== entry.value) {
      heap.push({ group: entry.group, ...gain });
      continue;
    }
    takeGroup(entry.group, plan, positiveOnly);
  }
}

function takeGroup(group, plan, positiveOnly) {
  group.taken = true;
  for (const member of group.members) {
    if (member.pair.assigned || (positiveOnly && member.value <= 0)) continue;
    assign(member.pair, group, plan);
  }
}

function assign(pair, group, plan) {
  pair.assigned = true;
  plan.add(pair.dep, pair.running, pair.key, group.index, pair.matrix.versions[group.index].text);
}

/**
 * Unplanned deployments join a version already on the plan, which costs no slot, at the
 * best such version for them. `positiveOnly`: only when that upgrade is worth making.
 */
function joinTakenGroups(groups, plan, positiveOnly) {
  const choice = new Map();
  for (const group of groups) {
    if (!group.taken || !group.shared) continue;
    for (const member of group.members) {
      if (member.pair.assigned || (positiveOnly && member.value <= 0)) continue;
      const current = choice.get(member.pair);
      if (!current || member.value > current.value) choice.set(member.pair, { group, value: member.value });
    }
  }
  for (const [pair, { group }] of choice) assign(pair, group, plan);
}

/**
 * Improved policy. Values each deployment's possible upgrades of a package over the days
 * until it can next be planned plus LOOKAHEAD_DAYS, then fills the slots with the upgrades
 * worth the most per slot, where one slot moves every deployment of a shared-slot package to
 * the same version. Deployments then join versions already planned for free. While slots
 * remain, every other deployment and package with a closable exposure is planned too (§1
 * rule 4), joining planned versions first.
 */
function weightedPlan(state, day, slots, cache) {
  const pairs = collectPairs(state, day, cache);
  const groups = buildGroups(pairs);
  const plan = new PlanBuilder(slots);
  takeGroups(groups, plan, true);
  joinTakenGroups(groups, plan, true);
  if (plan.used < plan.slots) {
    joinTakenGroups(groups, plan, false);
    takeGroups(groups, plan, false);
  }
  joinTakenGroups(groups, plan, true);
  return plan.upgrades;
}

function makePlanner(policyName) {
  if (!POLICIES.includes(policyName)) {
    throw new Error(`unknown plan policy "${policyName}"; expected one of ${POLICIES.join(', ')}`);
  }
  // One cache per State object, so a reset or import never sees another state's matrices.
  const caches = new WeakMap();
  const plan = policyName === 'baseline' ? baselinePlan : weightedPlan;
  return {
    name: policyName,
    plan(state, day, slots) {
      if (!caches.has(state)) caches.set(state, new Map());
      return plan(state, day, slots, caches.get(state));
    },
  };
}

module.exports = { makePlanner, POLICIES };
