'use strict';

const { insideRange } = require('./versions');

/** Plain character-by-character comparison, never locale-aware. */
function compareStrings(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/**
 * The requirement graph of what a deployment runs (spec stage 3): for every running package,
 * which running packages require it (with the range each asks for), and the top-level
 * packages that reach it (`via`, as sorted package names).
 *
 * @param packages Map key -> {package, release}; `release.requires` is [{key, parsed}]
 */
function requirementGraph(packages) {
  const incoming = new Map();
  const edges = new Map();
  for (const [key, running] of packages) {
    const reached = [];
    for (const requirement of running.release.requires) {
      if (!incoming.has(requirement.key)) incoming.set(requirement.key, []);
      incoming.get(requirement.key).push({ holder: key, range: requirement.parsed });
      if (packages.has(requirement.key)) reached.push(requirement.key);
    }
    edges.set(key, reached);
  }
  const via = new Map();
  for (const key of packages.keys()) via.set(key, new Set());
  for (const top of packages.keys()) {
    if (incoming.has(top) && incoming.get(top).length > 0) continue;
    const name = packages.get(top).package;
    const stack = [top];
    const seen = new Set();
    while (stack.length > 0) {
      const key = stack.pop();
      if (seen.has(key)) continue;
      seen.add(key);
      via.get(key).add(name);
      stack.push(...edges.get(key));
    }
  }
  const sortedVia = new Map();
  for (const [key, names] of via) sortedVia.set(key, [...names].sort(compareStrings));
  return { incoming, via: sortedVia };
}

/**
 * The first requirement that does not hold once `moved` (key -> release) is carried out on a
 * deployment, among those on or of a moved package (spec stage 3, rule 3), or null.
 *
 * @param dep {packages: Map key -> {release}, incoming: Map key -> [{holder, range}]}
 */
function brokenRequirement(dep, moved) {
  for (const [holder, release] of moved) {
    for (const requirement of release.requires) {
      const target = moved.get(requirement.key) || runningRelease(dep, requirement.key);
      if (!target || !insideRange(target.parsed, requirement.parsed)) {
        return { holder, required: requirement.key, range: requirement.parsed };
      }
    }
  }
  for (const [key, release] of moved) {
    for (const { holder, range } of dep.incoming.get(key) || []) {
      if (moved.has(holder)) continue;
      if (!insideRange(release.parsed, range)) return { holder, required: key, range };
    }
  }
  return null;
}

function runningRelease(dep, key) {
  const running = dep.packages.get(key);
  return running ? running.release : null;
}

/**
 * Searches for a set of upgrades of one deployment that moves `key` to one of `targets` and,
 * added to the upgrades already planned for it, leaves every requirement holding (rule 3).
 *
 * Exact: a broken requirement is mended either by moving the required package into the
 * range or by moving the requiring package to any newer release, each package at most once
 * and never one already planned; every valid set is reachable that way. Sets grow one
 * upgrade at a time and `fits` must hold for each, so it has to be monotone (slots).
 *
 * @param options.dep the deployment (packages, incoming)
 * @param options.planned Map key -> release already planned for the deployment
 * @param options.key the package to move; options.targets its acceptable releases
 * @param options.newer (key) -> non-yanked releases newer than the running one, oldest first
 * @param options.fits (chosen: Map) -> whether the plan can take `chosen` as well
 * @param options.rank (key, release) -> number; lower is tried first (optional)
 * @param options.maxSize largest set to consider (default: unlimited)
 * @param options.maxVisits sets to examine before giving up (default: unlimited)
 * @returns {set: Map|null, costLimited, sizeLimited, visitLimited}: why none was found
 */
function searchUpgradeSet(options) {
  const {
    dep, planned, key, targets, newer, fits, rank, maxSize = Infinity, maxVisits = Infinity,
  } = options;
  const seen = new Set();
  const outcome = {
    set: null, costLimited: false, sizeLimited: false, visitLimited: false,
  };
  const chosen = new Map();
  const order = (list) => (rank ? list.slice().sort((a, b) => rank(a[0], a[1]) - rank(b[0], b[1])) : list);

  const free = (name) => dep.packages.has(name) && !planned.has(name) && !chosen.has(name);

  function visit() {
    const signature = setSignature(chosen);
    if (seen.has(signature)) return false;
    if (seen.size >= maxVisits) {
      outcome.visitLimited = true;
      return false;
    }
    seen.add(signature);
    if (!fits(chosen)) {
      outcome.costLimited = true;
      return false;
    }
    const moved = new Map(planned);
    for (const [name, release] of chosen) moved.set(name, release);
    const problem = brokenRequirement(dep, moved);
    if (!problem) {
      outcome.set = new Map(chosen);
      return true;
    }
    if (chosen.size >= maxSize) {
      outcome.sizeLimited = true;
      return false;
    }
    const choices = [];
    if (free(problem.required)) {
      for (const release of newer(problem.required)) {
        if (insideRange(release.parsed, problem.range)) choices.push([problem.required, release]);
      }
    }
    if (free(problem.holder)) {
      for (const release of newer(problem.holder)) choices.push([problem.holder, release]);
    }
    for (const [name, release] of order(choices)) {
      chosen.set(name, release);
      const found = visit();
      chosen.delete(name);
      if (found || outcome.visitLimited) return found;
    }
    return false;
  }

  if (!dep.packages.has(key) || planned.has(key)) return outcome;
  for (const [, release] of order(targets.map((release) => [key, release]))) {
    chosen.set(key, release);
    const found = visit();
    chosen.delete(key);
    if (found || outcome.visitLimited) break;
  }
  return outcome;
}

/**
 * The smallest such set (fewest upgrades), by searching with a growing size limit; `limit`
 * caps the size tried.
 */
function smallestUpgradeSet(options, limit = Infinity) {
  let last = null;
  for (let size = 1; size <= limit; size += 1) {
    last = searchUpgradeSet({ ...options, maxSize: size });
    if (last.set || last.visitLimited || !last.sizeLimited) return last;
  }
  return last;
}

function setSignature(chosen) {
  const parts = [];
  for (const [name, release] of chosen) parts.push(`${name}@${release.text}`);
  return parts.sort().join('\n');
}

module.exports = {
  requirementGraph, brokenRequirement, searchUpgradeSet, smallestUpgradeSet, compareStrings,
};
