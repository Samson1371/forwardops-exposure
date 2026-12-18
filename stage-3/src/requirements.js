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

/**
 * Whether every requirement still holds (rule 3) once `key` moves to `release` on top of
 * `planned` (key -> release), on which they all hold already: only those of and on `key` can
 * change, so only they are checked.
 */
function holdsAdding(dep, planned, key, release) {
  for (const requirement of release.requires) {
    const target = planned.get(requirement.key) || runningRelease(dep, requirement.key);
    if (!target || !insideRange(target.parsed, requirement.parsed)) return false;
  }
  for (const { holder, range } of dep.incoming.get(key) || []) {
    if (!planned.has(holder) && !insideRange(release.parsed, range)) return false;
  }
  for (const held of planned.values()) {
    const range = requirementOn(held, key);
    if (range && !insideRange(release.parsed, range)) return false;
  }
  return true;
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

/**
 * Searches for a set of upgrades of one deployment that moves `key` to one of `targets` and,
 * added to the upgrades already planned for it, leaves every requirement holding (rule 3).
 *
 * Exact: a broken requirement is mended either by moving the required package into the
 * range or by moving the requiring package to any newer release, each package at most once
 * and never one already planned; every valid set is reachable that way, and the first one
 * found in that order (choices ordered by `rank`) is returned.
 *
 * Two prunings keep chains of requirements from multiplying the work, and neither drops a
 * valid set. Every branch, the first upgrade included, narrows what each unmoved package
 * could still run (stay, or one of its newer releases): a value goes when a requirement
 * between it and a neighbouring package rules out every value that neighbour has left, until
 * nothing more goes. Such a value is in no valid set, and a package left with no value means
 * the branch has none. As every held package's effect on the others is in those values, what
 * remains of the branch depends on them alone, so a branch that found nothing is remembered
 * by them. One that found nothing however much room it had is a dead end of the requirement
 * graph, kept with the graph for the rest of the plan and every deployment running the same
 * releases; one cut short by slots or set size is kept, with the room it had, only for this
 * search (and those sharing `context`), and a later branch with the same values and no more
 * room is not searched again. With `narrowEach` false only the planned upgrades narrow, which
 * is cheaper per branch for a search bounded by maxVisits, and nothing is remembered.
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
 *   differ only in maxSize and maxVisits (optional); it lives as long as the caller keeps it,
 *   one search by default
 * @param options.narrowEach whether every branch narrows (default true)
 * @returns {set: Map|null, costLimited, sizeLimited, visitLimited}: why none was found, and
 *   `visits`, the sets examined
 */
function searchUpgradeSet(options) {
  const {
    dep, planned, key, targets, newer, rank,
    cost = () => 1, budget = Infinity, maxSize = Infinity, maxVisits = Infinity,
    graphs = new Map(), context = {}, narrowEach = true,
  } = options;
  const outcome = {
    set: null, costLimited: false, sizeLimited: false, visitLimited: false, visits: 0,
  };
  if (!dep.packages.has(key) || planned.has(key)) return outcome;
  if (!context.failures) context.failures = new Map();
  const { failures } = context;
  let graph = graphFor(graphs, dep, newer);
  if (!graph.covers(planned, key, targets)) {
    graph = new RequirementGraph(dep, newer, unlisted(graph, planned, key, targets));
  }
  const node = graph.plannedNode(planned);
  // Kept with the planned upgrades' node, as every search on top of them asks the same.
  if (node.holds === undefined) node.holds = brokenRequirement(dep, planned) === null;
  // The first target the slots allow, in order, is what the search tries first; if it holds
  // on its own it is the answer, and narrowing (not yet done for these planned upgrades)
  // can be skipped.
  if (node.values === undefined && node.holds && maxVisits >= 1) {
    const affordable = (target) => cost(key, target) <= budget;
    const first = firstAffordable(targets, affordable, rank && ((target) => rank(key, target)));
    if (first && holdsAdding(dep, planned, key, first)) {
      outcome.set = new Map([[key, first]]);
      outcome.visits = 1;
      return outcome;
    }
  }
  const base = graph.valuesAt(node);
  if (!base) return outcome;
  const seen = new Map();
  const chosen = new Map();
  const fixed = (name) => planned.has(name) || chosen.has(name);
  let spent = 0;
  const order = (list) => (rank ? byRank(list, ([name, release]) => rank(name, release)) : list);

  const limited = (status) => {
    if (status & COST_LIMITED) outcome.costLimited = true;
    if (status & SIZE_LIMITED) outcome.sizeLimited = true;
    return status;
  };

  /** Tries `name` at `release` on top of a branch whose narrowed values are `values`. */
  const explore = (values, name, release) => {
    const itemCost = cost(name, release);
    // Over budget, the branch ends before it is examined: no need to visit it.
    if (spent + itemCost > budget) return limited(COST_LIMITED);
    chosen.set(name, release);
    spent += itemCost;
    const status = visit(() => {
      if (!narrowEach) return base;
      return values === base ? graph.valuesWithTarget(node, name, release) : graph.fix(values, name, release);
    });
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

  /** The first requirement the chosen upgrades break on top of `planned`, or null. */
  const brokenByChoice = () => {
    // On top of planned upgrades that keep every requirement, one more upgrade can only
    // break its own, which holdsAdding checks without going over the planned ones again.
    if (chosen.size === 1 && node.holds) {
      const [[name, release]] = chosen;
      if (holdsAdding(dep, planned, name, release)) return null;
    }
    const moved = new Map(planned);
    for (const [name, release] of chosen) moved.set(name, release);
    return brokenRequirement(dep, moved);
  };

  function branch(narrowed) {
    const broken = brokenByChoice();
    if (!broken) {
      outcome.set = new Map(chosen);
      return FOUND;
    }
    const values = narrowed();
    if (!values) return 0;
    if (!narrowEach) return mendAll(values, broken);
    const id = graph.signature(values, fixed);
    if (graph.deadEnds.has(id)) return 0;
    const room = { size: maxSize - chosen.size, slots: budget - spent };
    const known = (failures.get(id) || []).find((f) => f.size >= room.size && f.slots >= room.slots);
    if (known) return limited(known.status);
    if (room.size <= 0) return limited(SIZE_LIMITED);
    let status = 0;
    for (const [name, release] of order(graph.mends(values, fixed, broken))) {
      const result = explore(values, name, release);
      if (result & (FOUND | VISIT_LIMITED)) return result;
      status |= result;
    }
    if (status === 0) {
      graph.deadEnds.add(id);
    } else {
      remember(failures, id, {
        size: status & SIZE_LIMITED ? room.size : Infinity,
        slots: status & COST_LIMITED ? room.slots : Infinity,
        status,
      });
    }
    return status;
  }

  /** Mends a branch that was not narrowed itself, so nothing about it can be remembered. */
  function mendAll(values, broken) {
    if (chosen.size >= maxSize) return limited(SIZE_LIMITED);
    let status = 0;
    for (const [name, release] of order(graph.mends(values, fixed, broken))) {
      const result = explore(values, name, release);
      if (result & (FOUND | VISIT_LIMITED)) return result;
      status |= result;
    }
    return status;
  }

  const open = targets.filter((target) => graph.allows(base, key, target));
  for (const release of rank ? byRank(open, (target) => rank(key, target)) : open) {
    const status = explore(base, key, release);
    if (status & (FOUND | VISIT_LIMITED)) break;
  }
  outcome.visits = seen.size;
  return outcome;
}

/** The first of `targets` that `affordable` accepts, by lowest `rankOf` (ties in list order). */
function firstAffordable(targets, affordable, rankOf) {
  let best;
  let bestRank;
  for (const target of targets) {
    if (!affordable(target)) continue;
    if (!rankOf) return target;
    const at = rankOf(target);
    if (best === undefined || at < bestRank) {
      best = target;
      bestRank = at;
    }
  }
  return best;
}

/**
 * The requirement graph for what `dep` runs, from `graphs` (one plan's), shared by every
 * deployment that runs the same releases.
 */
function graphFor(graphs, dep, newer) {
  let graph = graphs.get(dep);
  if (!graph) {
    const running = [...dep.packages].map(([name, { release }]) => `${name}@${release.text}`).sort();
    const id = running.join('\n');
    graph = graphs.get(id);
    if (!graph) {
      graph = new RequirementGraph(dep, newer);
      graphs.set(id, graph);
    }
    graphs.set(dep, graph);
  }
  return graph;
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

/**
 * The choices lowest `rankOf` first, ties in list order, as a stable sort gives them. The
 * first choice usually ends the search, so the rest are sorted only if it does not.
 */
function* byRank(list, rankOf) {
  if (list.length === 0) return;
  const at = list.map(rankOf);
  let first = 0;
  for (let i = 1; i < list.length; i += 1) if (at[i] < at[first]) first = i;
  yield list[first];
  const rest = [];
  for (let i = 0; i < list.length; i += 1) if (i !== first) rest.push(i);
  rest.sort((a, b) => at[a] - at[b]);
  for (const i of rest) yield list[i];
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
    this.ranges = new Array(width);
    this.root = null;
    // Signatures of branches no set can complete, whatever the room: for every search of the plan.
    this.deadEnds = new Set();
    this.coveredLists = new WeakSet();
  }

  /** Whether every release of `planned` and `releases` (of `name`) is among the options. */
  covers(planned, name, releases) {
    for (const release of planned.values()) if (!this.position.has(release)) return false;
    if (!this.index.has(name)) return false;
    // Lists of targets recur (closers are shared), so each is checked once.
    if (this.coveredLists.has(releases)) return true;
    const covered = releases.every((release) => this.position.has(release));
    if (covered) this.coveredLists.add(releases);
    return covered;
  }

  /** For each release of package `p`, the range it requires of `q` (or undefined). */
  needs(p, q) {
    if (!this.ranges[p]) {
      // Every neighbour's at once, in one pass over the releases' requirements.
      const byNeighbour = new Array(this.names.length);
      for (const n of this.neighbors[p]) byNeighbour[n] = new Array(this.options[p].length);
      this.options[p].forEach((release, a) => {
        for (const requirement of release.requires) {
          const q = this.index.get(requirement.key);
          if (q !== undefined && byNeighbour[q]) byNeighbour[q][a] = requirement.parsed;
        }
      });
      this.ranges[p] = byNeighbour;
    }
    return this.ranges[p][q];
  }

  /** A moved release whose requirement names a package the deployment does not run never holds. */
  standsAlone(p, a) {
    return a === 0 || this.options[p][a].requires.every((requirement) => this.index.has(requirement.key));
  }

  /**
   * The narrowed values with `planned` (key -> release) held, as {values, targets, holds};
   * values are null when nothing can hold, and `holds` (whether every requirement holds with
   * the planned upgrades) is left for the search to fill in. Remembered along the order
   * planned upgrades were added, so a plan that grows by one upgrade narrows only for that one.
   */
  plannedNode(planned) {
    if (!this.root) this.root = trieNode(null, null, null);
    let node = this.root;
    for (const [name, release] of planned) {
      let next = node.next.get(release);
      if (!next) {
        next = trieNode(node, name, release);
        node.next.set(release, next);
      }
      node = next;
    }
    return node;
  }

  /** The narrowed values of `node` (from plannedNode), worked out when first asked for. */
  valuesAt(node) {
    if (node.values !== undefined) return node.values;
    // From the nearest node whose values are known, every upgrade added since is held at once
    // and narrowed once: the same values as adding them one by one.
    const added = [];
    let known = node;
    while (known.parent && known.values === undefined) {
      added.unshift(known);
      known = known.parent;
    }
    if (known.values === undefined) {
      const values = this.options.map((options, p) => {
        const bits = new Uint32Array(this.words[p]);
        for (let a = 0; a < options.length; a += 1) {
          if (this.standsAlone(p, a)) bits[a >>> 5] |= 1 << (a & 31);
        }
        return bits;
      });
      known.values = this.narrow(values, this.names.map((name, p) => p), []);
    }
    if (added.length > 0) node.values = known.values && this.fixAll(known.values, added);
    return node.values;
  }

  /** The values of `node` (from plannedNode) with `name` held at `release` as well, remembered. */
  valuesWithTarget(node, name, release) {
    if (!node.targets.has(release)) node.targets.set(release, this.fix(this.valuesAt(node), name, release));
    return node.targets.get(release);
  }

  /** Whether `values` still let `name` run `release`. */
  allows(values, name, release) {
    return has(values[this.index.get(name)], this.position.get(release));
  }

  /** `values` with `name` held at `release`, narrowed again; null when nothing can hold. */
  fix(values, name, release) {
    return this.fixAll(values, [{ name, release }]);
  }

  /** `values` with each of `held` ({name, release}) held, narrowed again; null when nothing can hold. */
  fixAll(values, held) {
    const next = values.slice();
    const changed = [];
    for (const { name, release } of held) {
      const p = this.index.get(name);
      const a = this.position.get(release);
      if (!has(values[p], a)) return null;
      next[p] = new Uint32Array(this.words[p]);
      next[p][a >>> 5] = 1 << (a & 31);
      changed.push(p);
    }
    return this.narrow(next, changed, changed);
  }

  /**
   * Drops every value with no compatible value left in some neighbour, until none changes.
   * `everyArc` packages are checked against all their neighbours; otherwise a package is
   * checked only against the neighbours whose values went down (`changed`, then any that
   * shrink here), as only those can take a value's support away.
   */
  narrow(values, everyArc, changed) {
    const width = this.names.length;
    const queued = new Uint8Array(width);
    const checkAll = new Uint8Array(width);
    const shrunk = new Array(width);
    const queue = [];
    const enqueue = (p) => {
      if (!queued[p]) {
        queued[p] = 1;
        queue.push(p);
      }
    };
    const wentDown = (p) => {
      for (const r of this.neighbors[p]) {
        if (!checkAll[r]) {
          if (!shrunk[r]) shrunk[r] = [p];
          else if (!shrunk[r].includes(p)) shrunk[r].push(p);
        }
        enqueue(r);
      }
    };
    for (const p of everyArc) {
      checkAll[p] = 1;
      enqueue(p);
    }
    for (const p of changed) wentDown(p);
    for (let head = 0; head < queue.length; head += 1) {
      const p = queue[head];
      queued[p] = 0;
      const arcs = checkAll[p] ? this.neighbors[p] : shrunk[p];
      checkAll[p] = 0;
      shrunk[p] = undefined;
      if (!arcs || arcs.length === 0) continue;
      const current = values[p];
      let kept = null;
      for (let a = 0; a < this.options[p].length; a += 1) {
        if (!has(current, a) || this.supported(values, p, a, arcs)) continue;
        if (!kept) kept = current.slice();
        kept[a >>> 5] &= ~(1 << (a & 31));
      }
      if (!kept) continue;
      let left = 0;
      for (const word of kept) left |= word;
      if (left === 0) return null;
      values[p] = kept;
      wentDown(p);
    }
    return values;
  }

  /**
   * Whether each of the neighbours `arcs` of `p` still has a value compatible with release `a`
   * of `p`: one where the requirements between the two releases hold, or neither moves.
   */
  supported(values, p, a, arcs) {
    const supports = this.supports[p];
    const row = a * this.names.length;
    for (const q of arcs) {
      const domain = values[q];
      const last = supports[row + q];
      if (last >= 0 && has(domain, last)) continue;
      let found = -1;
      const onQ = this.needs(p, q)[a];
      const onP = this.needs(q, p);
      const release = this.options[p][a].parsed;
      const others = this.options[q];
      for (let b = 0; b < others.length && found < 0; b += 1) {
        if (!has(domain, b)) continue;
        const holdsOnQ = !onQ || insideRange(others[b].parsed, onQ);
        if ((a === 0 && b === 0) || (holdsOnQ && (!onP[b] || insideRange(release, onP[b])))) found = b;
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

/** A node of the planned-upgrades trie: `release` of `name` added below `parent`. */
function trieNode(parent, name, release) {
  return {
    parent, name, release, values: undefined, next: new Map(), targets: new Map(), holds: undefined,
  };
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
  requirementGraph, brokenRequirement, holdsAdding, searchUpgradeSet, smallestUpgradeSet, compareStrings,
};
