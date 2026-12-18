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

/** How a branch of the search ended, as bits: FOUND, or why it found nothing. */
const FOUND = 1;
const COST_LIMITED = 2;
const SIZE_LIMITED = 4;
const VISIT_LIMITED = 8;

// Branches with fewer upgrades than this are not narrowed: most searches end within them, and
// narrowing a dense deployment costs more than it saves there.
const NARROW_FROM = 3;

/**
 * Searches for a set of upgrades of one deployment that moves `key` to one of `targets` and,
 * added to the upgrades already planned for it, leaves every requirement holding (rule 3).
 *
 * Exact: a broken requirement is mended either by moving the required package into the
 * range or by moving the requiring package to any newer release, each package at most once
 * and never one already planned; every valid set is reachable that way, and the first one
 * found in that order (choices ordered by `rank`) is returned.
 *
 * A release with a requirement that no reachable version can meet is never tried. Beyond
 * that, two prunings keep chains of requirements from multiplying the work, and neither drops
 * a valid set. A branch of at least NARROW_FROM upgrades narrows what each unmoved package
 * could still run (stay, or one of its newer releases): starting next to the packages it
 * holds, a value goes when a requirement between it and a neighbouring package rules out
 * every value that neighbour has left, until nothing more goes. Such a value is in no valid
 * set, and a package left with no value means the branch has none. As every held package's
 * effect on the others is in those values, what remains of the branch depends on them alone,
 * so a branch that found nothing is remembered by them, with the slots and set size it had
 * left, and a later branch with the same values and no more room is not searched again.
 *
 * @param options.dep the deployment (packages, incoming)
 * @param options.planned Map key -> release already planned for the deployment
 * @param options.key the package to move; options.targets its acceptable releases
 * @param options.newer (key) -> non-yanked releases newer than the running one, oldest first
 * @param options.cost (key, release) -> slots the upgrade adds (>= 0); default 1
 * @param options.budget slots the set may take in all (default: unlimited)
 * @param options.rank (key, release) -> number; lower is tried first (optional)
 * @param options.maxSize largest set to consider (default: unlimited)
 * @param options.maxVisits sets to examine before giving up (default: unlimited)
 * @param options.graphs Map deployment -> its requirement graph, to share between searches
 *   while releases and `newer` stay the same, such as those of one plan (optional)
 * @param options.context the failed branches remembered, to share between searches that
 *   differ only in maxSize and maxVisits (optional)
 * @returns {set: Map|null, costLimited, sizeLimited, visitLimited}: why none was found, and
 *   `visits`, the sets examined
 */
function searchUpgradeSet(options) {
  const {
    dep, planned, key, targets, newer, rank,
    cost = () => 1, budget = Infinity, maxSize = Infinity, maxVisits = Infinity,
    graphs = new Map(), context = {},
  } = options;
  const outcome = {
    set: null, costLimited: false, sizeLimited: false, visitLimited: false, visits: 0,
  };
  if (!dep.packages.has(key) || planned.has(key)) return outcome;
  if (!context.failures) context.failures = new Map();
  const { failures } = context;
  let graph = null;
  const base = () => {
    if (!graphs.has(dep)) graphs.set(dep, new RequirementGraph(dep, newer));
    graph = graphs.get(dep);
    if (!graph.covers(planned, key, targets)) {
      graph = new RequirementGraph(dep, newer, unlisted(graph, planned, key, targets));
    }
    return graph.valuesWith(planned);
  };
  const seen = new Map();
  const chosen = new Map();
  const fixed = (name) => planned.has(name) || chosen.has(name);
  let spent = 0;
  const order = (list) => (rank ? list.slice().sort((a, b) => rank(a[0], a[1]) - rank(b[0], b[1])) : list);
  const satisfiable = new Map();
  const canHold = (requirement) => {
    let answer = satisfiable.get(requirement);
    if (answer === undefined) {
      answer = canEverHold(dep, planned, newer, requirement);
      satisfiable.set(requirement, answer);
    }
    return answer;
  };
  const possible = (release) => release.requires.every(canHold);

  const limited = (status) => {
    if (status & COST_LIMITED) outcome.costLimited = true;
    if (status & SIZE_LIMITED) outcome.sizeLimited = true;
    return status;
  };

  /** Tries `name` at `release` on top of a branch whose narrowed values `within` gives. */
  const explore = (within, name, release) => {
    chosen.set(name, release);
    const itemCost = cost(name, release);
    spent += itemCost;
    const status = visit(once(() => {
      const values = within();
      return values && graph.fix(values, name, release);
    }));
    spent -= itemCost;
    chosen.delete(name);
    return status;
  };

  function visit(narrowed) {
    const signature = setSignature(chosen);
    if (seen.has(signature)) return seen.get(signature);
    if (seen.size >= maxVisits) {
      outcome.visitLimited = true;
      return VISIT_LIMITED;
    }
    seen.set(signature, 0);
    const status = branch(narrowed);
    seen.set(signature, status);
    return status;
  }

  function branch(narrowed) {
    if (spent > budget) return limited(COST_LIMITED);
    const moved = new Map(planned);
    for (const [name, release] of chosen) moved.set(name, release);
    const broken = brokenRequirement(dep, moved);
    if (!broken) {
      outcome.set = new Map(chosen);
      return FOUND;
    }
    if (chosen.size < NARROW_FROM) return firstMends(narrowed, broken);
    const values = narrowed();
    if (!values) return 0;
    const room = { size: maxSize - chosen.size, slots: budget - spent };
    const id = graph.signature(values, fixed);
    const known = (failures.get(id) || []).find((f) => f.size >= room.size && f.slots >= room.slots);
    if (known) return limited(known.status);
    if (room.size <= 0) return limited(SIZE_LIMITED);
    let status = 0;
    for (const [name, release] of order(graph.mends(values, fixed, broken))) {
      const result = explore(() => values, name, release);
      if (result & (FOUND | VISIT_LIMITED)) return result;
      status |= result;
    }
    remember(failures, id, {
      size: status & SIZE_LIMITED ? room.size : Infinity,
      slots: status & COST_LIMITED ? room.slots : Infinity,
      status,
    });
    return status;
  }

  /** Mends on a short branch, ruling out releases with a requirement nothing could meet. */
  function firstMends(narrowed, broken) {
    if (chosen.size >= maxSize) return limited(SIZE_LIMITED);
    const choices = [];
    if (dep.packages.has(broken.required) && !fixed(broken.required)) {
      for (const release of newer(broken.required)) {
        if (insideRange(release.parsed, broken.range) && possible(release)) {
          choices.push([broken.required, release]);
        }
      }
    }
    if (!fixed(broken.holder)) {
      for (const release of newer(broken.holder)) {
        if (possible(release)) choices.push([broken.holder, release]);
      }
    }
    let status = 0;
    for (const [name, release] of order(choices)) {
      const result = explore(narrowed, name, release);
      if (result & (FOUND | VISIT_LIMITED)) return result;
      status |= result;
    }
    return status;
  }

  const start = once(base);
  for (const [, release] of order(targets.filter(possible).map((target) => [key, target]))) {
    const status = explore(start, key, release);
    if (status & (FOUND | VISIT_LIMITED)) break;
  }
  outcome.visits = seen.size;
  return outcome;
}

/**
 * Whether a requirement can hold on the deployment in some set of upgrades: the package it
 * names is planned inside the range, or runs (unplanned) at or can move to a version inside it.
 */
function canEverHold(dep, planned, newer, requirement) {
  const held = planned.get(requirement.key);
  if (held) return insideRange(held.parsed, requirement.parsed);
  const running = dep.packages.get(requirement.key);
  if (!running) return false;
  if (insideRange(running.release.parsed, requirement.parsed)) return true;
  return newer(requirement.key).some((release) => insideRange(release.parsed, requirement.parsed));
}

/** `compute()`, worked out on the first call only. */
function once(compute) {
  let done = false;
  let value;
  return () => {
    if (!done) {
      value = compute();
      done = true;
    }
    return value;
  };
}

/** Planned releases and targets that are not running or newer, by package. */
function unlisted(graph, planned, key, targets) {
  const extra = new Map();
  const add = (name, release) => {
    if (!graph.position.has(release)) extra.set(name, [...(extra.get(name) || []), release]);
  };
  for (const [name, release] of planned) add(name, release);
  for (const release of targets) add(key, release);
  return extra;
}

function remember(failures, id, failure) {
  if (!failures.has(id)) failures.set(id, []);
  failures.get(id).push(failure);
}

/**
 * A deployment's choices as a constraint problem: every running package either stays (its
 * running release) or moves to one of its newer releases, and a planned or chosen package
 * has its one release. Two packages constrain each other when a release of either requires
 * the other; a requirement is checked whenever either package moves (rule 3). Valid while the
 * deployment's packages and `newer` do not change.
 */
class RequirementGraph {
  /** @param extra Map name -> releases to consider besides the running and newer ones */
  constructor(dep, newer, extra = new Map()) {
    this.dep = dep;
    this.names = [...dep.packages.keys()];
    this.index = new Map(this.names.map((name, i) => [name, i]));
    this.options = this.names.map((name) => [
      dep.packages.get(name).release, ...newer(name), ...(extra.get(name) || []),
    ]);
    this.position = new Map();
    for (const options of this.options) options.forEach((release, at) => this.position.set(release, at));
    this.words = this.options.map((options) => Math.ceil(options.length / 32));
    const linked = this.names.map(() => new Set());
    this.options.forEach((options, p) => {
      for (const release of options) {
        for (const requirement of release.requires) {
          const q = this.index.get(requirement.key);
          if (q === undefined) continue;
          linked[p].add(q);
          linked[q].add(p);
        }
      }
    });
    this.neighbors = linked.map((set) => [...set]);
    // Per package and release, per other package: the release that last kept it compatible.
    const width = this.names.length;
    this.supports = this.options.map((options) => new Int16Array(options.length * width).fill(-1));
    this.narrowed = new Map();
  }

  /** Whether every release of `planned` and `releases` (of `name`) is among the options. */
  covers(planned, name, releases) {
    for (const release of planned.values()) if (!this.position.has(release)) return false;
    return releases.every((release) => this.position.has(release)) && this.index.has(name);
  }

  /** Whether release `a` of package `p` and release `b` of `q` keep the requirements between them. */
  compatible(p, a, q, b) {
    if (a === 0 && b === 0) return true;
    const first = this.options[p][a];
    const second = this.options[q][b];
    const onQ = requirementOn(first, this.names[q]);
    if (onQ && !insideRange(second.parsed, onQ)) return false;
    const onP = requirementOn(second, this.names[p]);
    return !onP || insideRange(first.parsed, onP);
  }

  /** A moved release whose requirement names a package the deployment does not run never holds. */
  standsAlone(p, a) {
    return a === 0 || this.options[p][a].requires.every((requirement) => this.index.has(requirement.key));
  }

  /** The narrowed values with `planned` (key -> release) held; null when nothing can hold. */
  valuesWith(planned) {
    const id = setSignature(planned);
    if (!this.narrowed.has(id)) {
      let values = this.options.map((options, p) => {
        const bits = new Uint32Array(this.words[p]);
        for (let a = 0; a < options.length; a += 1) {
          if (this.standsAlone(p, a)) bits[a >>> 5] |= 1 << (a & 31);
        }
        return bits;
      });
      for (const [name, release] of planned) values = values && this.fix(values, name, release);
      this.narrowed.set(id, values);
    }
    return this.narrowed.get(id);
  }

  /** `values` with `name` held at `release`, narrowed again; null when nothing can hold. */
  fix(values, name, release) {
    const p = this.index.get(name);
    const a = this.position.get(release);
    if (!has(values[p], a)) return null;
    const next = values.slice();
    next[p] = new Uint32Array(this.words[p]);
    next[p][a >>> 5] = 1 << (a & 31);
    return this.narrow(next, [...this.neighbors[p], p]);
  }

  /** Drops every value with no compatible value left in some neighbour, until none changes. */
  narrow(values, start) {
    const queue = start.slice();
    const queued = new Set(queue);
    for (let head = 0; head < queue.length; head += 1) {
      const p = queue[head];
      queued.delete(p);
      const current = values[p];
      let kept = null;
      for (let a = 0; a < this.options[p].length; a += 1) {
        if (!has(current, a) || this.supported(values, p, a)) continue;
        if (!kept) kept = current.slice();
        kept[a >>> 5] &= ~(1 << (a & 31));
      }
      if (!kept) continue;
      if (kept.every((word) => word === 0)) return null;
      values[p] = kept;
      for (const r of this.neighbors[p]) {
        if (!queued.has(r)) {
          queued.add(r);
          queue.push(r);
        }
      }
    }
    return values;
  }

  /** Whether every neighbour of `p` still has a value compatible with release `a` of `p`. */
  supported(values, p, a) {
    const supports = this.supports[p];
    const row = a * this.names.length;
    for (const q of this.neighbors[p]) {
      const domain = values[q];
      const last = supports[row + q];
      if (last >= 0 && has(domain, last)) continue;
      let found = -1;
      for (let b = 0; b < this.options[q].length && found < 0; b += 1) {
        if (has(domain, b) && this.compatible(p, a, q, b)) found = b;
      }
      if (found < 0) return false;
      supports[row + q] = found;
    }
    return true;
  }

  /** Which branch this is, for the part of the problem still open: the unmoved packages' values. */
  signature(values, fixed) {
    const parts = [];
    this.names.forEach((name, p) => {
      if (!fixed(name)) parts.push(`${p}:${values[p].join('.')}`);
    });
    return parts.join(' ');
  }

  /** The upgrades that could mend `broken`, among the values still allowed. */
  mends(values, fixed, broken) {
    const choices = [];
    const moves = (name, accept) => {
      const p = this.index.get(name);
      if (p === undefined || fixed(name)) return;
      for (let a = 1; a < this.options[p].length; a += 1) {
        const release = this.options[p][a];
        if (has(values[p], a) && accept(release)) choices.push([name, release]);
      }
    };
    moves(broken.required, (release) => insideRange(release.parsed, broken.range));
    moves(broken.holder, () => true);
    return choices;
  }
}

function has(bits, at) {
  return ((bits[at >>> 5] >>> (at & 31)) & 1) === 1;
}

const requirementsByKey = new WeakMap();

/** The range `release` requires of package `key`, or undefined. */
function requirementOn(release, key) {
  let byKey = requirementsByKey.get(release);
  if (!byKey) {
    byKey = new Map(release.requires.map((requirement) => [requirement.key, requirement.parsed]));
    requirementsByKey.set(release, byKey);
  }
  return byKey.get(key);
}

/**
 * The smallest such set (fewest upgrades), by searching with a growing size limit; `limit`
 * caps the size tried and `options.maxVisits` the sets examined over all sizes.
 */
function smallestUpgradeSet(options, limit = Infinity) {
  let visits = 0;
  let last = null;
  const maxVisits = options.maxVisits === undefined ? Infinity : options.maxVisits;
  const context = {};
  for (let size = 1; size <= limit; size += 1) {
    last = searchUpgradeSet({
      ...options, maxSize: size, maxVisits: maxVisits - visits, context,
    });
    visits += last.visits;
    if (last.set || last.visitLimited || !last.sizeLimited) break;
  }
  last.visits = visits;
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
