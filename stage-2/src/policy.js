'use strict';

const { compareStrings, inWindows, firstIndexNewerThan, fixByOffset } = require('./state');
const { insideAnyRange } = require('./versions');

const POLICIES = ['weighted', 'baseline'];

// An unfixed exposure keeps costing beyond the next window when slots are scarce, so the
// weighted policy values each fix over the wait for the next window plus this many days.
const LOOKAHEAD_DAYS = 14;
// Share of the exploitation multiplier (x10) counted in advance for an advisory that is not
// exploited yet, scaled by its likelihood (per mille).
const UNEXPLOITED_LIKELIHOOD_WEIGHT = 3;

/**
 * For one package: its released versions, its advisories, and which versions each advisory
 * covers. Releases and advisories only ever grow, so their counts identify the content.
 */
function packageMatrix(state, pkg, cache) {
  const versions = state.releasedVersions(pkg);
  const advisories = state.advisoriesFor(pkg);
  const stamp = `${versions.length}:${advisories.length}`;
  const cached = cache.get(pkg);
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
  cache.set(pkg, matrix);
  return matrix;
}

function eligibleDeployments(state, day) {
  return state.sortedDeploymentIds
    .map((id) => state.deployments.get(id))
    .filter((dep) => dep.exposures.size > 0 && inWindows(dep.windows, day));
}

/** The §14 starting policy. */
function baselinePlan(state, day, slots, cache) {
  const candidates = [];
  for (const dep of eligibleDeployments(state, day)) {
    for (const exposure of dep.exposures.values()) {
      const matrix = packageMatrix(state, exposure.package, cache);
      const column = matrix.covers[matrix.indexOf.get(exposure.advisory_id)];
      const start = firstIndexNewerThan(matrix.versions, dep.packages.get(exposure.package).parsed);
      for (let i = start; i < matrix.versions.length; i += 1) {
        if (!column[i]) {
          candidates.push({
            value: state.weight(dep, exposure, day),
            deploymentId: dep.deployment_id,
            tieBreak: exposure.advisory_id,
            pkg: exposure.package,
            version: matrix.versions[i].text,
          });
          break;
        }
      }
    }
  }
  return takeInOrder(candidates, slots);
}

/** Days until the deployment's next window after `day` (1 to 7). */
function daysToNextWindow(windows, day) {
  let best = 7;
  for (const w of windows) {
    const gap = ((w - (day % 7)) + 7) % 7;
    if (gap > 0 && gap < best) best = gap;
  }
  return best;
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
 * Improved policy: one candidate per (deployment, package), upgraded to the version that
 * removes the most expected weight net of any exposure the new version would open, valued
 * over the days until the deployment's next window plus LOOKAHEAD_DAYS, so deployments with
 * rare windows and exposures nearing fix-by rank higher. Candidates are taken by value.
 */
function weightedPlan(state, day, slots, cache) {
  const candidates = [];
  for (const dep of eligibleDeployments(state, day)) {
    const horizon = daysToNextWindow(dep.windows, day) + LOOKAHEAD_DAYS;
    const byPackage = new Map();
    for (const exposure of dep.exposures.values()) {
      if (!byPackage.has(exposure.package)) byPackage.set(exposure.package, []);
      byPackage.get(exposure.package).push(exposure);
    }
    for (const [pkg, exposures] of byPackage) {
      const best = bestUpgrade(state, dep, pkg, exposures, day, horizon, cache);
      if (best) candidates.push(best);
    }
  }
  return takeInOrder(candidates, slots);
}

function bestUpgrade(state, dep, pkg, exposures, day, horizon, cache) {
  const matrix = packageMatrix(state, pkg, cache);
  const start = firstIndexNewerThan(matrix.versions, dep.packages.get(pkg).parsed);
  if (start >= matrix.versions.length) return null;

  const open = exposures.map((exposure) => ({
    column: matrix.covers[matrix.indexOf.get(exposure.advisory_id)],
    cost: delayCost(dep.criticality, state.advisories.get(exposure.advisory_id),
      exposure.fix_by, day, horizon),
  }));
  const openIds = new Set(exposures.map((e) => e.advisory_id));
  const others = matrix.advisories
    .map((advisory, i) => ({ advisory, column: matrix.covers[i] }))
    .filter(({ advisory }) => !openIds.has(advisory.advisory_id))
    .map(({ advisory, column }) => ({
      column,
      cost: delayCost(dep.criticality, advisory, day + fixByOffset(advisory.severity), day, horizon),
    }));

  let best = null;
  let lastSegment = -1;
  // Newest first: within a segment every version has the same effect, so keep the newest.
  for (let i = matrix.versions.length - 1; i >= start; i -= 1) {
    if (matrix.segment[i] === lastSegment) continue;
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
    const value = closes - opens;
    if (best === null || value > best.value) {
      best = { value, deploymentId: dep.deployment_id, tieBreak: pkg, pkg, version: matrix.versions[i].text };
    }
  }
  return best;
}

/** Highest value first, then lower deployment id, then the tie-break key; one per (deployment, package). */
function takeInOrder(candidates, slots) {
  candidates.sort((a, b) => (b.value - a.value)
    || compareStrings(a.deploymentId, b.deploymentId)
    || compareStrings(a.tieBreak, b.tieBreak));
  const taken = new Set();
  const upgrades = [];
  for (const c of candidates) {
    if (upgrades.length >= slots) break;
    const key = `${c.deploymentId}\u0000${c.pkg}`;
    if (taken.has(key)) continue;
    taken.add(key);
    upgrades.push({ deployment_id: c.deploymentId, package: c.pkg, version: c.version });
  }
  return upgrades;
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
