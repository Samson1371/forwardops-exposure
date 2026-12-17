'use strict';

const { compareStrings, firstIndexNewerThan, fixByOffset } = require('./state');
const { insideAnyRange } = require('./versions');

const POLICIES = ['weighted', 'baseline'];

// An unfixed exposure keeps costing beyond the next plannable day when slots are scarce, so
// the weighted policy values each fix over the wait for that day plus this many days.
const LOOKAHEAD_DAYS = 14;
// Share of the exploitation multiplier (x10) counted in advance for an advisory that is not
// exploited yet, scaled by its likelihood (per mille).
const UNEXPLOITED_LIKELIHOOD_WEIGHT = 3;
// How far ahead to look for a deployment's next plannable day (windows and freezes).
const PLANNABLE_SEARCH_DAYS = 60;

/**
 * For one package: its released versions (with yank flags), its advisories, and which
 * versions each advisory covers. Releases, yanks and advisories only ever grow, so their
 * counts identify the content.
 */
function packageMatrix(state, key, cache) {
  const versions = state.releasedVersions(key);
  const advisories = state.advisoriesFor(key);
  const stamp = `${state.releaseStamp(key)}:${advisories.length}`;
  const cached = cache.get(key);
  if (cached && cached.stamp === stamp) return cached;

  const covers = advisories.map((advisory) => {
    const column = new Uint8Array(versions.length);
    versions.forEach((v, i) => { column[i] = insideAnyRange(v.parsed, advisory.parsedRanges) ? 1 : 0; });
    return column;
  });
  // Consecutive versions covered by exactly the same advisories share a segment id.
  const segment = new Uint32Array(versions.length);
  for (let i = 1; i < versions.length; i += 1) {
    const differs = covers.some((column) => column[i] !== column[i - 1]);
    segment[i] = segment[i - 1] + (differs ? 1 : 0);
  }
  const indexOf = new Map(advisories.map((a, i) => [a.advisory_id, i]));
  const matrix = { stamp, versions, advisories, covers, segment, indexOf };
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
    this.groups = new Set();
    this.pairs = new Set();
    this.upgrades = [];
  }

  /** Slots that upgrading package `key` to version index `index` would add: 0 or 1. */
  cost(ecosystem, key, index) {
    return sharesSlots(ecosystem) && this.groups.has(`${key}#${index}`) ? 0 : 1;
  }

  fits(ecosystem, key, index) {
    return this.used + this.cost(ecosystem, key, index) <= this.slots;
  }

  has(depId, key) {
    return this.pairs.has(`${depId}\u0000${key}`);
  }

  add(dep, running, key, index, versionText) {
    this.used += this.cost(running.ecosystem, key, index);
    this.groups.add(`${key}#${index}`);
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
      const closers = [];
      for (let i = firstIndexNewerThan(matrix.versions, running.parsed); i < matrix.versions.length; i += 1) {
        if (!column[i] && !matrix.versions[i].yanked) closers.push(i);
      }
      if (closers.length > 0) {
        listed.push({ weight: state.weight(dep, exposure, day), dep, exposure, running, matrix, closers });
      }
    }
  }
  listed.sort((a, b) => (b.weight - a.weight)
    || compareStrings(a.dep.deployment_id, b.dep.deployment_id)
    || compareStrings(a.exposure.advisory_id, b.exposure.advisory_id));

  const plan = new PlanBuilder(slots);
  for (const { dep, exposure, running, matrix, closers } of listed) {
    if (plan.has(dep.deployment_id, exposure.key)) continue;
    const index = closers.find((i) => plan.fits(running.ecosystem, exposure.key, i));
    if (index !== undefined) plan.add(dep, running, exposure.key, index, matrix.versions[index].text);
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
 * same advisories, its newest non-yanked release, valued as the expected weight it removes
 * net of the exposures it would open. Only versions that close an open exposure count.
 */
function upgradeOptions(state, dep, key, exposures, day, horizon, cache) {
  const matrix = packageMatrix(state, key, cache);
  const running = dep.packages.get(key);
  const start = firstIndexNewerThan(matrix.versions, running.parsed);
  const open = exposures.map((exposure) => ({
    column: matrix.covers[matrix.indexOf.get(exposure.advisory_id)],
    cost: delayCost(dep.criticality, state.advisories.get(exposure.advisory_id),
      exposure.fix_by, day, horizon),
  }));
  const openIds = new Set(exposures.map((e) => e.advisory_id));
  const others = [];
  matrix.advisories.forEach((advisory, i) => {
    if (openIds.has(advisory.advisory_id)) return;
    others.push({
      column: matrix.covers[i],
      cost: delayCost(dep.criticality, advisory, day + fixByOffset(advisory.severity), day, horizon),
    });
  });

  const options = [];
  let lastSegment = -1;
  // Newest first: within a segment every version has the same effect, so keep the newest.
  for (let i = matrix.versions.length - 1; i >= start; i -= 1) {
    if (matrix.versions[i].yanked || matrix.segment[i] === lastSegment) continue;
    lastSegment = matrix.segment[i];
    let closes = 0;
    let closesAny = false;
    for (const { column, cost } of open) {
      if (!column[i]) { closes += cost; closesAny = true; }
    }
    if (!closesAny) continue;
    let opens = 0;
    for (const { column, cost } of others) {
      if (column[i]) opens += cost;
    }
    options.push({ index: i, value: closes - opens });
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
      groups.set(id, { id, key: pair.key, index: option.index, members: [], taken: false });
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

/** What taking a group would add now: its unassigned members, and their summed value. */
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

function compareGroups(a, b) {
  return compareStrings(a.key, b.key) || (a.index - b.index) || compareStrings(a.id, b.id);
}

/** The untaken group whose members would add the most value now, or null. */
function bestGroup(groups, positiveOnly) {
  let best = null;
  let bestGain = null;
  for (const group of groups) {
    if (group.taken) continue;
    const gain = groupGain(group, positiveOnly);
    if (gain.count === 0 || (positiveOnly && gain.value <= 0)) continue;
    if (best === null || gain.value > bestGain.value
        || (gain.value === bestGain.value && compareGroups(group, best) < 0)) {
      best = group;
      bestGain = gain;
    }
  }
  return best;
}

/** Takes the group worth the most per slot, again and again, while slots remain. */
function takePositiveGroups(groups, plan) {
  while (plan.used < plan.slots) {
    const best = bestGroup(groups, true);
    if (best === null) return;
    takeGroup(best, plan, true);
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
 * Unassigned deployments join a version already on the plan, which costs no slot, at the
 * best such version for them. `positiveOnly`: only when that upgrade is worth making.
 */
function joinTakenGroups(groups, plan, positiveOnly) {
  const choice = new Map();
  for (const group of groups) {
    if (!group.taken || !sharesSlots(group.members[0].pair.running.ecosystem)) continue;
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
 * rule 4), preferring free joins.
 */
function weightedPlan(state, day, slots, cache) {
  const pairs = collectPairs(state, day, cache);
  const groups = buildGroups(pairs);
  const plan = new PlanBuilder(slots);
  takePositiveGroups(groups, plan);
  joinTakenGroups(groups, plan, true);
  while (plan.used < plan.slots) {
    joinTakenGroups(groups, plan, false);
    const best = bestGroup(groups, false);
    if (best === null) break;
    takeGroup(best, plan, false);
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
