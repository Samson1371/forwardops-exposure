'use strict';

const { compareVersions, insideRange } = require('./versions');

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
 * What a search's chosen upgrades break on top of planned upgrades that keep every
 * requirement: brokenRequirement(dep, planned and then `chosen`), worked out a level at a time.
 * A search adds one upgrade per level of its path, and only requirements of or on that
 * upgrade's package can change, so each level keeps what its parent level found broken but
 * for those, and checks those again. The first broken requirement is the one
 * brokenRequirement would report: of a planned upgrade (planned order, then the release's
 * order), then of a chosen one (path order, then the release's), then of a package that does
 * not move on a chosen one (path order, then the package's incoming order).
 */
class Breaks {
  constructor(dep, planned) {
    this.dep = dep;
    this.planned = planned;
    this.onPackage = plannedRequirements(planned);
    // The current path, by depth: {name, release, byKey (its requirements' places)}; and what
    // each level of it found broken.
    this.path = [];
    this.levels = [];
  }

  /**
   * The first broken requirement once `chosen` (key -> release) is carried out, or null.
   * `name` at `release` is the upgrade just added to `chosen`, one level below the last asked.
   */
  after(chosen, name, release) {
    const { dep, planned, path } = this;
    const depth = chosen.size - 1;
    path[depth] = { name, release, byKey: requirementPlaces(release) };
    const list = [];
    for (const broken of depth > 0 ? this.levels[depth - 1] : NO_ENTRIES) {
      if (broken.holder !== name && broken.required !== name) list.push(broken);
    }
    for (const { order, holder, requirement } of this.onPackage.get(name) || NO_ENTRIES) {
      if (!insideRange(release.parsed, requirement.parsed)) list.push(brokenAt(0, order, 0, holder, name, requirement.parsed));
    }
    for (let i = 0; i < depth; i += 1) {
      const { name: holder, release: held, byKey } = path[i];
      const at = byKey.get(name);
      if (at !== undefined && !insideRange(release.parsed, held.requires[at].parsed)) {
        list.push(brokenAt(1, i, at, holder, name, held.requires[at].parsed));
      }
    }
    release.requires.forEach((requirement, at) => {
      const target = chosen.get(requirement.key) || planned.get(requirement.key) || runningRelease(dep, requirement.key);
      if (!target || !insideRange(target.parsed, requirement.parsed)) {
        list.push(brokenAt(1, depth, at, name, requirement.key, requirement.parsed));
      }
    });
    (dep.incoming.get(name) || NO_ENTRIES).forEach(({ holder, range }, at) => {
      if (chosen.has(holder) || planned.has(holder) || insideRange(release.parsed, range)) return;
      list.push(brokenAt(2, depth, at, holder, name, range));
    });
    this.levels[depth] = list;
    let first = null;
    for (const broken of list) if (first === null || reportedBefore(broken, first)) first = broken;
    return first;
  }
}

/** A broken requirement {holder, required, range}, ranked by (group, major, minor). */
function brokenAt(group, major, minor, holder, required, range) {
  return {
    group, major, minor, holder, required, range,
  };
}

function reportedBefore(a, b) {
  return (a.group - b.group || a.major - b.major || a.minor - b.minor) < 0;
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

/**
 * The requirements of `planned` (key -> release) by the package they are on, as
 * [{order, holder, requirement}] in planned order and then each release's order; `order`
 * ranks them that way. A search on top of `planned` reads it at every branch.
 */
function plannedRequirements(planned) {
  const onPackage = new Map();
  let order = 0;
  for (const [holder, release] of planned) {
    for (const requirement of release.requires) {
      if (!onPackage.has(requirement.key)) onPackage.set(requirement.key, []);
      onPackage.get(requirement.key).push({ order, holder, requirement });
      order += 1;
    }
  }
  return onPackage;
}

const NO_ENTRIES = [];

function runningRelease(dep, key) {
  const running = dep.packages.get(key);
  return running ? running.release : null;
}

// Targets found over the budget, one at a time, before the search checks them all at once.
const TARGETS_BEFORE_BUDGET_CHECK = 4;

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
 * @param options.leastCost (key, allows) -> no more than the slots any upgrade of `key` to a
 *   release that `allows(release)` accepts would add (default: 0, or 1 with the default cost)
 * @param options.mostCost no less than the slots any one upgrade adds (default: unlimited)
 * @param options.budget slots the set may take in all (default: unlimited)
 * @param options.rank (key, release) -> number; lower is tried first (optional)
 * @param options.maxSize largest set to consider (default: unlimited)
 * @param options.maxVisits sets to examine before giving up (default: unlimited)
 * @param options.maxNarrowings branches to narrow before giving up, reported as visitLimited
 *   (default: unlimited)
 * @param options.graphs Map deployment -> its requirement graph, to share between searches
 *   while releases and `newer` stay the same, such as those of one plan (optional)
 * @param options.catalogue a Catalogue of every package's releases, to share what requirements
 *   allow between deployments while releases stay the same (optional)
 * @param options.context the failed branches remembered, to share between searches that
 *   differ only in maxSize and maxVisits (optional); it lives as long as the caller keeps it,
 *   one search by default
 * @param options.narrowEach whether every branch narrows (default true)
 * @param options.narrowNear whether a branch narrows only next to the package it holds (see
 *   fixNear) rather than all the way (default false)
 * @param options.nearFirst whether, with narrowNear, the key's own branches do as well rather
 *   than narrowing all the way, which can set a target aside for later searches (default false)
 * @returns {set: Map|null, costLimited, sizeLimited, visitLimited}: why none was found,
 *   `visits`, the sets examined, `narrowings`, the branches narrowed, and `atLeast`, no
 *   more upgrades than any set has
 */
function searchUpgradeSet(options) {
  const {
    dep, planned, key, targets, newer, rank,
    cost = () => 1, leastCost = options.cost ? () => 0 : () => 1, mostCost = Infinity,
    budget = Infinity, maxSize = Infinity, maxVisits = Infinity, maxNarrowings = Infinity,
    graphs = new Map(), catalogue = null, context = {}, narrowEach = true, narrowNear = false,
    nearFirst = false,
  } = options;
  const outcome = {
    set: null, costLimited: false, sizeLimited: false, visitLimited: false, visits: 0, atLeast: 1, narrowings: 0,
  };
  if (!dep.packages.has(key) || planned.has(key)) return outcome;
  if (!context.failures) context.failures = new Map();
  const { failures } = context;
  let graph = graphFor(graphs, dep, newer, catalogue);
  let node = graph.plannedNode(planned);
  if (!graph.covers(planned, key, targets, node)) {
    graph = new RequirementGraph(dep, newer, unlisted(graph, planned, key, targets), catalogue);
    node = graph.plannedNode(planned);
  }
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
  const base = graph.settle(node);
  if (!base) return outcome;
  const seen = new Map();
  let visits = 0;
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
    const status = visit(values, name, release);
    spent -= itemCost;
    chosen.delete(name);
    return status;
  };

  function visit(values, name, release) {
    // The key alone, at one of the targets, is a set no other branch reaches, and a set is
    // reached again only after some branch ended without one: until then nothing is looked
    // up, and only the sets of branches that end without one are remembered.
    const remembers = chosen.size > 1;
    let signature = remembers && seen.size > 0 ? graph.choiceSignature(chosen) : null;
    if (signature !== null && seen.has(signature)) return seen.get(signature);
    if (visits >= maxVisits) {
      outcome.visitLimited = true;
      return VISIT_LIMITED;
    }
    visits += 1;
    const status = branch(values, name, release);
    if (remembers && !(status & FOUND)) seen.set(signature === null ? graph.choiceSignature(chosen) : signature, status);
    return status;
  }

  let breaks = null;
  /**
   * The first requirement the chosen upgrades break on top of `planned`, or null; `name` at
   * `release` is the upgrade chosen last.
   */
  const brokenByChoice = (name, release) => {
    // On top of planned upgrades that keep every requirement, only those of and on the
    // chosen ones can break.
    if (node.holds) {
      if (!breaks) breaks = new Breaks(dep, planned);
      return breaks.after(chosen, name, release);
    }
    const moved = new Map(planned);
    for (const [name, release] of chosen) moved.set(name, release);
    return brokenRequirement(dep, moved);
  };

  /** The branch that holds `name` at `release` (just chosen) on top of `parent`'s values. */
  function branch(parent, name, release) {
    const broken = brokenByChoice(name, release);
    if (!broken) {
      outcome.set = new Map(chosen);
      return FOUND;
    }
    if (!narrowEach) return mendAll(base, broken);
    const room = { size: maxSize - chosen.size, slots: budget - spent };
    // Room for every package to move leaves nothing for the bounds below to cut.
    const roomForAll = room.size >= graph.names.length && room.slots >= graph.names.length * mostCost;
    // What the upgrade rules out at once already bounds the set, before any narrowing.
    const least = roomForAll ? null : graph.movesForcedBy(parent, name, release, fixed, leastCost, room.slots);
    const tooFew = least && ((least.moves > room.size ? SIZE_LIMITED : 0) | (least.slots > room.slots ? COST_LIMITED : 0));
    if (tooFew) return limited(tooFew);
    if (outcome.narrowings >= maxNarrowings) {
      outcome.visitLimited = true;
      return VISIT_LIMITED;
    }
    outcome.narrowings += 1;
    const values = parent === base && !(narrowNear && nearFirst)
      ? graph.valuesWithTarget(node, name, release)
      : graph[narrowNear ? 'fixNear' : 'fix'](parent, name, release);
    if (!values) return 0;
    // Which branch this is, worked out only to look up or remember: along the path to a set
    // nothing is remembered yet, and most searches take no other.
    let id = null;
    const idOf = () => id || (id = graph.signature(values, fixed));
    if (graph.deadEnds.size > 0 || failures.size > 0) {
      if (graph.deadEnds.has(idOf())) return 0;
      const known = (failures.get(idOf()) || []).find((f) => f.size >= room.size && f.slots >= room.slots);
      if (known) return limited(known.status);
    }
    if (room.size <= 0) return limited(SIZE_LIMITED);
    // Every unmoved package whose running release no longer fits must move in any set that
    // completes this branch, so the set needs at least that many more upgrades and slots.
    const forced = roomForAll ? null : graph.forcedMoves(values, fixed, leastCost);
    const short = forced && ((forced.moves > room.size ? SIZE_LIMITED : 0) | (forced.slots > room.slots ? COST_LIMITED : 0));
    if (short) {
      remember(failures, idOf(), {
        size: short & SIZE_LIMITED ? room.size : Infinity,
        slots: short & COST_LIMITED ? room.slots : Infinity,
        status: short,
      });
      return limited(short);
    }
    let status = 0;
    for (const [name, release] of order(graph.mends(values, fixed, broken))) {
      const result = explore(values, name, release);
      if (result & (FOUND | VISIT_LIMITED)) return result;
      status |= result;
    }
    if (status === 0) {
      graph.deadEnds.add(idOf());
    } else {
      remember(failures, idOf(), {
        size: status & SIZE_LIMITED ? room.size : Infinity,
        slots: status & COST_LIMITED ? room.slots : Infinity,
        status,
      });
    }
    return status;
  }

  /**
   * No set within the budget has fewer upgrades than this: the target, and every package its
   * narrowed values force to move as well, for the target that forces the fewest (Infinity
   * when none can hold). What a target rules out at once is a floor on that, read without
   * narrowing, so a target is narrowed only while its floor could still lower the answer,
   * and not at all when the slots of its floor are already over the budget.
   */
  function smallestPossible(open) {
    const heldOrKey = (name) => name === key || planned.has(name);
    const floors = [];
    for (const release of open) {
      const floor = graph.movesForcedBy(base, key, release, heldOrKey, leastCost, budget - cost(key, release));
      if (cost(key, release) + floor.slots <= budget) floors.push({ release, moves: floor.moves });
    }
    floors.sort((a, b) => a.moves - b.moves);
    let least = Infinity;
    for (const { release, moves } of floors) {
      if (1 + moves >= least) break;
      const values = graph.valuesWithTarget(node, key, release);
      if (values) least = Math.min(least, 1 + graph.forcedMoves(values, heldOrKey, () => 0).moves);
    }
    return least;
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
  // Only a search limited in size has a use for the bound, and it costs a narrowing per target.
  if (narrowEach && maxSize !== Infinity) outcome.atLeast = smallestPossible(open);
  /**
   * Whether every target is over the budget, read at once from the values with the key
   * moved to any of them: whichever target a set holds, the packages whose running release
   * those values rule out move as well. The slots those force are kept with the planned
   * upgrades' node, as other exposures of the package often have the same targets.
   */
  const everyTargetOverBudget = () => {
    const id = `${key}\n${open.join('\n')}`;
    let slots = node.forcedSlots.get(id);
    if (slots === undefined) {
      const moved = graph.restrictTo(base, key, open);
      slots = moved ? graph.forcedMoves(moved, (name) => name === key || planned.has(name), leastCost).slots : Infinity;
      node.forcedSlots.set(id, slots);
    }
    return Math.min(...open.map((target) => cost(key, target))) + slots > budget;
  };
  let overBudgetSoFar = 0;
  let budgetChecked = false;
  const narrowingsBefore = outcome.narrowings;
  for (const release of rank ? byRank(open, (target) => rank(key, target)) : open) {
    const status = explore(base, key, release);
    if (status & (FOUND | VISIT_LIMITED)) break;
    // Targets found over the budget one narrowing after another: the rest are likely to be
    // too, and one narrowing can show it for all of them. Searches that settle targets
    // without narrowing (from what earlier searches found) are not worth the narrowing.
    if (narrowEach && status === COST_LIMITED && budget !== Infinity) overBudgetSoFar += 1;
    if (!budgetChecked && overBudgetSoFar >= TARGETS_BEFORE_BUDGET_CHECK
      && outcome.narrowings - narrowingsBefore >= TARGETS_BEFORE_BUDGET_CHECK) {
      budgetChecked = true;
      if (everyTargetOverBudget()) break;
    }
  }
  outcome.visits = visits;
  return outcome;
}

/**
 * A test of whether moving only `key` to a release keeps every requirement holding (rule 3),
 * as brokenRequirement finds it, read from the deployment's requirement graph in `graphs`
 * (made if missing; see searchUpgradeSet for the options).
 */
function allowedAlone({
  dep, newer, graphs = new Map(), catalogue = null,
}, key) {
  const graph = graphFor(graphs, dep, newer, catalogue);
  const generic = (release) => brokenRequirement(dep, new Map([[key, release]])) === null;
  if (!graph.index.has(key)) return generic;
  const p = graph.index.get(key);
  const { position } = graph.packages[p];
  const allowed = graph.aloneMask(p);
  const running = graph.running[p];
  return (release) => {
    const a = position.get(release);
    return a === undefined || a === running ? generic(release) : has(allowed, a);
  };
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
function graphFor(graphs, dep, newer, catalogue) {
  let graph = graphs.get(dep);
  if (!graph) {
    graph = sharedGraph(graphs, dep, newer, catalogue);
    graphs.set(dep, graph);
  }
  return graph;
}

/** The graph in `graphs` of the releases `dep` runs, made if missing. */
function sharedGraph(graphs, dep, newer, catalogue) {
  const id = graphId(dep);
  let graph = graphs.get(id);
  if (!graph) {
    graph = new RequirementGraph(dep, newer, new Map(), catalogue);
    graphs.set(id, graph);
  }
  return graph;
}

// A scan gives a deployment a new map of what it runs, never changing the old one, so the
// id of a map stays the same.
const graphIds = new WeakMap();

/** What deployments sharing one requirement graph have the same of: the releases they run. */
function graphId(dep) {
  let id = graphIds.get(dep.packages);
  if (id === undefined) {
    id = [...dep.packages].map(([name, { release }]) => `${name}@${release.text}`).sort().join('\n');
    graphIds.set(dep.packages, id);
  }
  return id;
}

/**
 * Works out ahead what the searches and rule-3 tests on `dep` read first (see
 * searchUpgradeSet for the options): its requirement graph in `graphs`, the graph's values
 * with no upgrade planned, and per package the single upgrades its requirements allow.
 */
function prepareGraph({
  dep, newer, graphs, catalogue,
}) {
  // By the releases it runs only: what the deployment ran before may have a graph as well.
  const graph = sharedGraph(graphs, dep, newer, catalogue);
  graph.unplannedValues();
  graph.names.forEach((name, p) => graph.singleUpgrades(p));
}

/**
 * The releases `newer(key)` lists that rule 3 allows as single upgrades of the deployment,
 * newest first, read from its requirement graph in `graphs` (see searchUpgradeSet).
 */
function singleUpgrades({
  dep, newer, graphs = new Map(), catalogue = null,
}, key) {
  const graph = graphFor(graphs, dep, newer, catalogue);
  if (!graph.index.has(key)) {
    const allowed = allowedAlone({ dep, newer, graphs, catalogue }, key);
    return newer(key).filter(allowed).reverse();
  }
  return graph.singleUpgrades(graph.index.get(key));
}

/** Planned releases and targets that are not running or newer, by package. */
function unlisted(graph, planned, key, targets) {
  const extra = new Map();
  const add = (name, release) => {
    if (!graph.lists(name, release)) extra.set(name, [...(extra.get(name) || []), release]);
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
 * Every release of each package, oldest first, and what each release's requirements allow of
 * another package's releases, as bits over that package's releases. A requirement's range
 * takes a run of consecutive releases, so it is found by two binary searches. Shared by every
 * deployment's graph in one plan (the releases do not change within it), so a release's
 * compatibility with a package is worked out once, not once per deployment.
 */
class Catalogue {
  /** @param releasesOf (key) -> the package's releases, oldest first */
  constructor(releasesOf) {
    this.releasesOf = releasesOf;
    this.packages = new Map();
    this.spans = new Map();
    this.tables = new Map();
  }

  /**
   * {id, key, releases, position, words} of package `key`, and `needs`: for each release, the
   * ids of the packages it requires, and `linked`: those of any of its releases.
   */
  package(key) {
    let entry = this.packages.get(key);
    if (!entry) {
      const releases = this.releasesOf(key);
      entry = {
        id: this.packages.size,
        key,
        releases,
        position: new Map(releases.map((release, at) => [release, at])),
        words: Math.ceil(releases.length / 32),
        needs: null,
        linked: null,
      };
      this.packages.set(key, entry);
      entry.needs = releases.map((release) => release.requires.map((requirement) => this.package(requirement.key).id));
      entry.linked = [...new Set(entry.needs.flat())];
    }
    return entry;
  }

  /**
   * The releases of package `target` (an entry from package()) that `release` requires, as
   * [from, to) positions, or null if it requires nothing of it.
   */
  span(release, target) {
    let row = this.spans.get(release);
    if (!row) {
      row = [];
      this.spans.set(release, row);
    }
    let found = row[target.id];
    if (found === undefined) {
      const range = requirementOn(release, target.key);
      const { releases } = target;
      found = range ? [
        range.introduced === null ? 0 : firstAtLeast(releases, range.introduced),
        range.fixed === null ? releases.length : firstAtLeast(releases, range.fixed),
      ] : null;
      row[target.id] = found;
    }
    return found;
  }

  /**
   * For each release of package `p`, the releases of package `q` (entries from package())
   * compatible with it: inside its requirement on `q`, if any, and each requiring (if at all)
   * a range of `p` that holds it. Worked out once per pair of packages, in one array for the
   * innermost loop of narrowing: release `a`'s entry starts at `a * stride` as
   * [from, to, ...words], the bits' words from `from` up to (not including) `to`, outside
   * which every word is zero.
   */
  table(p, q) {
    let byTarget = this.tables.get(p);
    if (!byTarget) {
      byTarget = [];
      this.tables.set(p, byTarget);
    }
    let found = byTarget[q.id];
    if (!found) {
      found = this.buildTable(p, q);
      byTarget[q.id] = found;
    }
    return found;
  }

  buildTable(p, q) {
    const { words } = q;
    const stride = 2 + words;
    // Which releases of `q` take each release of `p`: those requiring nothing of `p` take
    // every one, the others the run their requirement on `p` names.
    const takeAll = new Int32Array(words);
    const taking = new Int32Array(p.releases.length * words);
    q.releases.forEach((release, b) => {
      const bit = 1 << (b & 31);
      const span = this.span(release, p);
      if (!span) takeAll[b >>> 5] |= bit;
      else for (let a = span[0]; a < span[1]; a += 1) taking[a * words + (b >>> 5)] |= bit;
    });
    const data = new Int32Array(p.releases.length * stride);
    const row = new Int32Array(words);
    p.releases.forEach((release, a) => {
      const [first, end] = this.span(release, q) || [0, q.releases.length];
      let from = -1;
      let to = 0;
      for (let w = 0; w < words; w += 1) {
        const low = first - (w << 5);
        const high = end - (w << 5);
        row[w] = 0;
        if (high <= 0 || low >= 32) continue;
        const inside = (high >= 32 ? -1 : (1 << high) - 1) & (low <= 0 ? -1 : -1 << low);
        row[w] = (takeAll[w] | taking[a * words + w]) & inside;
        if (row[w] === 0) continue;
        if (from < 0) from = w;
        to = w + 1;
      }
      const base = a * stride;
      data[base] = Math.max(from, 0);
      data[base + 1] = Math.max(to, data[base]);
      for (let w = data[base]; w < data[base + 1]; w += 1) data[base + 2 + w - data[base]] = row[w];
    });
    return { data, stride, after: null };
  }

  /**
   * From the table of `p` towards `q` (from table()): for each release `b` of `p`, the
   * releases of `q` compatible with some release of `p` from `b` on, as `q.words` words
   * starting at `b * q.words`. Worked out once per table.
   */
  compatibleFrom(table, p, q) {
    if (!table.after) {
      const words = q.words;
      const after = new Int32Array((p.releases.length + 1) * words);
      for (let b = p.releases.length - 1; b >= 0; b -= 1) {
        const at = b * words;
        after.copyWithin(at, at + words, at + 2 * words);
        const base = b * table.stride;
        const end = table.data[base + 1];
        for (let w = table.data[base], k = base + 2; w < end; w += 1, k += 1) after[at + w] |= table.data[k];
      }
      table.after = after;
    }
    return table.after;
  }
}

/** Position of the first of `releases` (oldest first) not older than `version`. */
function firstAtLeast(releases, version) {
  let lo = 0;
  let hi = releases.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (compareVersions(releases[mid].parsed, version) < 0) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** A catalogue of just `options` (name -> releases), for a graph searched on its own. */
function catalogueOf(options) {
  return new Catalogue((name) => [...(options.get(name) || [])].sort((a, b) => compareVersions(a.parsed, b.parsed)));
}

/**
 * A deployment's choices as a constraint problem: every running package either stays (its
 * running release) or moves to one of its newer releases, and a planned or chosen package
 * has its one release. Two packages constrain each other when a release of either requires
 * the other; a requirement is checked whenever either package moves (rule 3). Values are bits
 * over each package's releases in the catalogue. Valid while the deployment's packages and
 * `newer` do not change.
 */
class RequirementGraph {
  /**
   * @param extra Map name -> releases to consider besides the running and newer ones
   * @param catalogue every package's releases (default: just this graph's options)
   */
  constructor(dep, newer, extra = new Map(), catalogue = null) {
    this.dep = dep;
    this.names = [...dep.packages.keys()];
    this.index = new Map(this.names.map((name, i) => [name, i]));
    // The deployment's options per package, in the order the search tries them: running,
    // then newer oldest first, then any extra.
    this.options = this.names.map((name) => [
      dep.packages.get(name).release, ...newer(name), ...(extra.get(name) || []),
    ]);
    this.catalogue = catalogue || catalogueOf(new Map(this.names.map((name, p) => [name, this.options[p]])));
    this.packages = this.names.map((name) => this.catalogue.package(name));
    this.at = this.options.map((options, p) => options.map((release) => this.packages[p].position.get(release)));
    this.running = this.at.map((positions) => positions[0]);
    this.listed = this.at.map((positions, p) => {
      const bits = new Int32Array(this.packages[p].words);
      for (const a of positions) bits[a >>> 5] |= 1 << (a & 31);
      return bits;
    });
    this.tables = this.names.map(() => []);
    this.alone = new Array(this.names.length);
    this.singles = new Array(this.names.length);
    this.initial = null;
    this.initialStart = null;
    // By catalogue id, the package's place here (or -1 when the deployment does not run it).
    this.local = new Int32Array(this.catalogue.packages.size).fill(-1);
    this.packages.forEach((entry, p) => { this.local[entry.id] = p; });
    // Linked when any release of either requires the other: a pair whose releases among the
    // options do not constrain each other only costs a check that always passes.
    const linked = this.names.map(() => new Set());
    this.packages.forEach((entry, p) => {
      for (const id of entry.linked) {
        const q = id < this.local.length ? this.local[id] : -1;
        if (q < 0) continue;
        linked[p].add(q);
        linked[q].add(p);
      }
    });
    this.neighbors = linked.map((set) => [...set]);
    this.root = null;
    this.unplanned = undefined;
    // Signatures of branches no set can complete, whatever the room: for every search of the plan.
    this.deadEnds = new Set();
    // The same for the stay-or-move search, kept from plan to plan as well: it has no limit on
    // its work, so a branch it skips for being known changes nothing it answers.
    this.stuck = new Set();
    this.coveredLists = new WeakSet();
  }

  /** Whether every release of `planned` and `releases` (of `name`) is among the options. */
  covers(planned, name, releases, node = null) {
    // The planned upgrades of a node (see plannedNode) are checked once.
    if (!node || !node.listed) {
      for (const [key, release] of planned) if (!this.lists(key, release)) return false;
      if (node) node.listed = true;
    }
    if (!this.index.has(name)) return false;
    // Lists of targets recur (closers are shared), so each is checked once.
    if (this.coveredLists.has(releases)) return true;
    const covered = releases.every((release) => this.lists(name, release));
    if (covered) this.coveredLists.add(releases);
    return covered;
  }

  /**
   * This graph for another plan of the same releases. What one plan's searches learn goes:
   * it saves a later search work, and where that search has a limit on its work, saving some
   * could change what it answers, so a plan would depend on the plans before it. The values
   * with none planned (worked out before any search) and the tables stay.
   */
  forNextPlan() {
    this.root = null;
    this.deadEnds = new Set();
    return this;
  }

  /** Whether `release` of `name` is among the options. */
  lists(name, release) {
    const p = this.index.get(name);
    if (p === undefined) return false;
    const a = this.packages[p].position.get(release);
    return a !== undefined && has(this.listed[p], a);
  }

  /** A moved release whose requirement names a package the deployment does not run never holds. */
  standsAlone(p, i) {
    return i === 0 || this.requiresOnlyRun(p, this.at[p][i]);
  }

  /** Whether release `a` (a catalogue position) of `p` requires only packages the deployment runs. */
  requiresOnlyRun(p, a) {
    for (const id of this.packages[p].needs[a]) if (id >= this.local.length || this.local[id] < 0) return false;
    return true;
  }

  /**
   * The releases (catalogue positions) `p` can move to with every other package staying:
   * those requiring only packages the deployment runs and compatible with each one's running
   * release, one row of compatible releases per neighbour. Worked out once per package.
   */
  /** The newer releases of package `p` that rule 3 allows as single upgrades, newest first. */
  singleUpgrades(p) {
    if (!this.singles[p]) {
      const allowed = this.aloneMask(p);
      const list = [];
      for (let i = this.options[p].length - 1; i >= 1; i -= 1) {
        const a = this.at[p][i];
        if (a !== this.running[p] && has(allowed, a)) list.push(this.options[p][i]);
      }
      this.singles[p] = list;
    }
    return this.singles[p];
  }

  aloneMask(p) {
    if (!this.alone[p]) {
      const { releases, words, linked } = this.packages[p];
      const bits = new Int32Array(words);
      if (linked.every((id) => id < this.local.length && this.local[id] >= 0)) {
        bits.fill(-1);
        if (releases.length & 31) bits[words - 1] = (1 << (releases.length & 31)) - 1;
      } else {
        releases.forEach((release, a) => {
          if (this.requiresOnlyRun(p, a)) bits[a >>> 5] |= 1 << (a & 31);
        });
      }
      for (const q of this.neighbors[p]) {
        const { data, stride } = this.table(q, p);
        const base = this.running[q] * stride;
        const from = data[base];
        const to = data[base + 1];
        for (let w = 0; w < bits.length; w += 1) bits[w] &= w >= from && w < to ? data[base + 2 + w - from] : 0;
      }
      this.alone[p] = bits;
    }
    return this.alone[p];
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
    if (known.values === undefined) known.values = this.unplannedValues();
    if (added.length > 0) node.values = known.values && this.fixAll(known.values, added);
    return node.values;
  }

  /** The narrowed values with no upgrade planned, worked out once for every plan. */
  unplannedValues() {
    if (this.unplanned === undefined) {
      const values = this.options.map((options, p) => {
        const bits = new Int32Array(this.packages[p].words);
        options.forEach((release, i) => {
          const a = this.at[p][i];
          if (this.standsAlone(p, i)) bits[a >>> 5] |= 1 << (a & 31);
        });
        return bits;
      });
      // Before narrowing, a package's values are usually its running release and every
      // release from some point on, which revise reads off at once (see reviseFrom).
      this.initial = values.slice();
      this.initialStart = values.map((bits, p) => suffixStart(bits, this.running[p], this.packages[p].releases.length));
      this.unplanned = this.narrow(values, this.names.map((name, p) => p), []);
    }
    return this.unplanned;
  }

  /**
   * The values of `node` (from plannedNode) with `name` held at `release` as well, remembered.
   * A release that cannot be held is in no valid set on top of the node's planned upgrades,
   * so it is set aside to leave the node's values (see settle).
   */
  valuesWithTarget(node, name, release) {
    if (!node.targets.has(release)) {
      const values = this.valuesAt(node);
      const held = values && this.fix(values, name, release);
      node.targets.set(release, held);
      if (!held && values) node.ruledOut.push({ name, release });
    }
    return node.targets.get(release);
  }

  /**
   * The values of `node` without the releases set aside as in no valid set, narrowed again
   * all at once: that may rule out others before any search has to try them.
   */
  settle(node) {
    const values = this.valuesAt(node);
    if (!values || node.ruledOut.length === 0) return values;
    const next = values.slice();
    const changed = new Set();
    for (const { name, release } of node.ruledOut) {
      const p = this.index.get(name);
      const a = this.packages[p].position.get(release);
      if (!has(next[p], a)) continue;
      if (next[p] === values[p]) next[p] = values[p].slice();
      next[p][a >>> 5] &= ~(1 << (a & 31));
      if (empty(next[p])) {
        node.values = null;
        return null;
      }
      changed.add(p);
    }
    node.ruledOut = [];
    node.values = changed.size === 0 ? values : this.narrow(next, [], [...changed], values);
    return node.values;
  }

  /** Whether `values` still let `name` run `release`. */
  allows(values, name, release) {
    const p = this.index.get(name);
    return has(values[p], this.packages[p].position.get(release));
  }

  /** `values` with `name` held at `release`, narrowed again; null when nothing can hold. */
  fix(values, name, release) {
    return this.fixAll(values, [{ name, release }]);
  }

  /**
   * `values` with `name` held at `release`, narrowed only next to it: each neighbour keeps
   * the values compatible with that release, and no further. Null when a neighbour has none
   * left. Values it misses are left for the search to find in no set, which a search that
   * mends one requirement at a time usually does sooner than narrowing all the way would.
   */
  fixNear(values, name, release) {
    const p = this.index.get(name);
    const a = this.packages[p].position.get(release);
    if (!has(values[p], a)) return null;
    const next = values.slice();
    next[p] = new Int32Array(this.packages[p].words);
    next[p][a >>> 5] = 1 << (a & 31);
    const held = [p];
    for (const q of this.neighbors[p]) {
      const kept = this.revise(next, q, held);
      if (!kept) return null;
      next[q] = kept;
    }
    return next;
  }

  /** `values` with each of `held` ({name, release}) held, narrowed again; null when nothing can hold. */
  fixAll(values, held) {
    const next = values.slice();
    const changed = [];
    for (const { name, release } of held) {
      const p = this.index.get(name);
      const a = this.packages[p].position.get(release);
      if (!has(values[p], a)) return null;
      next[p] = new Int32Array(this.packages[p].words);
      next[p][a >>> 5] = 1 << (a & 31);
      changed.push(p);
    }
    return this.narrow(next, changed, changed, values);
  }

  /**
   * Drops every value with no compatible value left in some neighbour, until none changes.
   * `everyArc` packages are checked against all their neighbours; otherwise a package is
   * checked only against the neighbours whose values went down (`changed`, then any that
   * shrink here), as only those can take a value's support away. `before`, when given, are
   * narrowed values these were made from by taking values away: every value then had
   * support, so a neighbour that has lost nothing since cannot take it away.
   */
  narrow(values, everyArc, changed, before = null) {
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
      const kept = this.revise(values, p, arcs, before);
      if (kept === values[p]) continue;
      if (!kept) return null;
      values[p] = kept;
      wentDown(p);
    }
    return values;
  }

  /**
   * The values of `p` that each of the neighbours `arcs` still has a compatible value for:
   * one where the requirements between the two releases hold, or neither moves. The same
   * array when none goes, null when none is left.
   */
  revise(values, p, arcs, before = null) {
    let current = values[p];
    for (const q of arcs) {
      const domain = values[q];
      // A neighbour that lost nothing since `before` still supports every value it did.
      if (before && before[q] === domain) continue;
      // Compatibility goes both ways, so against a held package (one value) the values of
      // `p` that stay are its row of compatible releases: no need to check each.
      let kept;
      if (domain === this.initial[q] && this.initialStart[q] >= 0) {
        kept = this.reviseFrom(current, p, q, domain, this.initialStart[q]);
      } else if (single(domain)) {
        kept = this.reviseBySingle(current, p, q, onlyPosition(domain));
      } else {
        kept = this.reviseByValue(current, p, q, domain);
      }
      if (kept === current) continue;
      if (!kept) return null;
      current = kept;
    }
    return current;
  }

  /** The values of `current` (of `p`) that some value of `domain` (of `q`) supports. */
  reviseByValue(current, p, q, domain) {
    const { data, stride } = this.table(p, q);
    const keepRunning = has(domain, this.running[q]);
    const runningP = this.running[p];
    let kept = current;
    for (let w = 0; w < current.length; w += 1) {
      let word = current[w];
      while (word !== 0) {
        const bit = word & -word;
        word ^= bit;
        const a = (w << 5) | (31 - Math.clz32(bit));
        if (a === runningP && keepRunning) continue;
        const base = a * stride;
        const end = data[base + 1];
        let x = data[base];
        for (let k = base + 2; x < end; x += 1, k += 1) if ((data[k] & domain[x]) !== 0) break;
        if (x < end) continue;
        if (kept === current) kept = current.slice();
        kept[w] &= ~bit;
      }
    }
    return kept === current || !empty(kept) ? kept : null;
  }

  /**
   * reviseByValue when `domain` is `q`'s releases from `start` on, and maybe its running
   * one (as before any narrowing): what they support is read off at once.
   */
  reviseFrom(current, p, q, domain, start) {
    const table = this.table(q, p);
    const after = this.catalogue.compatibleFrom(table, this.packages[q], this.packages[p]);
    const supported = after.slice(start * current.length, (start + 1) * current.length);
    const runningQ = this.running[q];
    if (has(domain, runningQ)) {
      const base = runningQ * table.stride;
      const end = table.data[base + 1];
      for (let w = table.data[base], k = base + 2; w < end; w += 1, k += 1) supported[w] |= table.data[k];
      const runningP = this.running[p];
      supported[runningP >>> 5] |= 1 << (runningP & 31);
    }
    return keepSupported(current, supported);
  }

  /**
   * reviseByValue when `q` has only release `b` left: `current` kept to `b`'s row, and its
   * running release when `b` is `q`'s running one. Nothing is made unless something goes.
   */
  reviseBySingle(current, p, q, b) {
    const { data, stride } = this.table(q, p);
    const base = b * stride;
    const from = data[base];
    const to = data[base + 1];
    const runningP = b === this.running[q] ? this.running[p] : -1;
    let kept = current;
    for (let w = 0; w < current.length; w += 1) {
      let allowed = w >= from && w < to ? data[base + 2 + w - from] : 0;
      if (runningP >= 0 && w === runningP >>> 5) allowed |= 1 << (runningP & 31);
      const word = current[w] & allowed;
      if (word === current[w]) continue;
      if (kept === current) kept = current.slice();
      kept[w] = word;
    }
    return kept === current || !empty(kept) ? kept : null;
  }

  /** The compatibility table of package `p` towards package `q` (places here), kept. */
  table(p, q) {
    let table = this.tables[p][q];
    if (!table) {
      table = this.catalogue.table(this.packages[p], this.packages[q]);
      this.tables[p][q] = table;
    }
    return table;
  }

  /**
   * The upgrades any set completing a branch with these values must still add: of every
   * package not `fixed` whose running release is ruled out, as {moves, slots}, the slots
   * counted with `leastCost` (see searchUpgradeSet).
   */
  forcedMoves(values, fixed, leastCost) {
    let moves = 0;
    let slots = 0;
    this.names.forEach((name, p) => {
      if (fixed(name) || has(values[p], this.running[p])) return;
      moves += 1;
      slots += leastCost(name, (release) => this.allows(values, name, release));
    });
    return { moves, slots };
  }

  /**
   * No more than forcedMoves once `name` is held at `release` on top of `values`, read
   * without narrowing: the packages not `fixed` whose running release `values` already
   * rules out or that release is incompatible with, as {moves, slots}. Slots are counted
   * only until they pass `slotsLimit`, which is all a caller comparing them to it needs.
   */
  movesForcedBy(values, name, release, fixed, leastCost, slotsLimit = Infinity) {
    const p = this.index.get(name);
    const a = this.packages[p].position.get(release);
    const out = runningRuledOut(values, this.running).slice();
    // Against a moved release, staying compatible takes the running release being in its row.
    if (a !== this.running[p]) {
      for (const q of this.neighbors[p]) {
        const { data, stride } = this.table(p, q);
        const r = this.running[q];
        const base = a * stride;
        const w = r >>> 5;
        if (w < data[base] || w >= data[base + 1] || (data[base + 2 + w - data[base]] & (1 << (r & 31))) === 0) out[q] = 1;
      }
    }
    let moves = 0;
    let slots = 0;
    for (let q = 0; q < out.length; q += 1) {
      const other = this.names[q];
      if (!out[q] || fixed(other)) continue;
      moves += 1;
      if (slots <= slotsLimit) slots += leastCost(other, (candidate) => this.allows(values, other, candidate));
    }
    return { moves, slots };
  }

  /** `values` with `name` moved to one of `releases`, narrowed; null when none can hold. */
  restrictTo(values, name, releases) {
    const p = this.index.get(name);
    const bits = new Int32Array(this.packages[p].words);
    for (const release of releases) {
      const a = this.packages[p].position.get(release);
      if (a !== undefined && a !== this.running[p] && has(values[p], a)) bits[a >>> 5] |= 1 << (a & 31);
    }
    if (empty(bits)) return null;
    const next = values.slice();
    next[p] = bits;
    return this.narrow(next, [p], [p], values);
  }

  /** `values` with package `q` (a place here) moving, narrowed; null when it cannot. */
  withoutRunning(values, q) {
    const next = values.slice();
    next[q] = values[q].slice();
    const r = this.running[q];
    next[q][r >>> 5] &= ~(1 << (r & 31));
    if (empty(next[q])) return null;
    return this.narrow(next, [], [q], values);
  }

  /** The release of package `p` (a place here) at catalogue position `at`. */
  releaseAt(p, at) {
    return this.packages[p].releases[at];
  }

  /**
   * Of the `free` packages that may stay or move: the one whose running release is
   * incompatible with the most releases other packages could move to (`clashing`, -1 when
   * none is with any), and `more`, how many of them have to move besides the packages that
   * already must: whichever release a moving package takes, those whose running release
   * clashes with it move too, so at least the fewest such for the package where that is most.
   */
  clashes(values, free) {
    const count = this.names.length;
    const against = new Array(count);
    let clashing = -1;
    let most = 0;
    for (let q = 0; q < count; q += 1) {
      if (!free[q] || !has(values[q], this.running[q]) || single(values[q])) continue;
      const r = this.running[q];
      let total = 0;
      for (const f of this.neighbors[q]) {
        const { data, stride } = this.table(q, f);
        const base = r * stride;
        const from = data[base];
        const to = data[base + 1];
        const domain = values[f];
        const runningF = this.running[f];
        const moving = free[f] && !has(domain, runningF);
        for (let w = 0; w < domain.length; w += 1) {
          let word = domain[w] & ~(w >= from && w < to ? data[base + 2 + w - from] : 0);
          if (w === runningF >>> 5) word &= ~(1 << (runningF & 31));
          while (word !== 0) {
            const bit = word & -word;
            word ^= bit;
            total += 1;
            if (moving) {
              if (!against[f]) against[f] = new Int32Array(domain.length << 5);
              against[f][(w << 5) | (31 - Math.clz32(bit))] += 1;
            }
          }
        }
      }
      if (total > most) {
        most = total;
        clashing = q;
      }
    }
    let more = 0;
    against.forEach((counts, f) => {
      let least = Infinity;
      forEachBit(values[f], (at) => {
        least = Math.min(least, counts[at]);
      });
      more = Math.max(more, least);
    });
    return { clashing, more };
  }

  /** The `free` package that has to move with the fewest releases left, more than one; -1 when none. */
  fewestToMove(values, free) {
    let found = -1;
    let fewest = Infinity;
    for (let q = 0; q < this.names.length; q += 1) {
      if (!free[q] || has(values[q], this.running[q]) || single(values[q])) continue;
      const count = popCount(values[q]);
      if (count < fewest) {
        fewest = count;
        found = q;
      }
    }
    return found;
  }

  /** Which branch this is, for the part of the problem still open: the unmoved packages' values. */
  signature(values, fixed) {
    let text = '';
    // Each package's text has the same length every time, so its place and text read back
    // unambiguously without a separator.
    this.names.forEach((name, p) => {
      if (!fixed(name)) text += String.fromCharCode(p) + textOf(values[p]);
    });
    return text;
  }

  /** Which upgrades `chosen` (name -> release, all of this graph's packages) are, in any order. */
  choiceSignature(chosen) {
    // Every package takes the same place, an unmoved one too (as 0), so no two differ only in order.
    const codes = new Int32Array(this.names.length);
    for (const [name, release] of chosen) {
      const p = this.index.get(name);
      codes[p] = 1 + this.packages[p].position.get(release);
    }
    return textOfWords(codes);
  }

  /** The upgrades that could mend `broken`, among the values still allowed. */
  mends(values, fixed, broken) {
    const choices = [];
    const moves = (name, accept) => {
      const p = this.index.get(name);
      if (p === undefined || fixed(name)) return;
      for (let i = 1; i < this.options[p].length; i += 1) {
        const release = this.options[p][i];
        if (has(values[p], this.at[p][i]) && accept(release)) choices.push([name, release]);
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
    parent, name, release, values: undefined, next: new Map(), targets: new Map(), holds: undefined, ruledOut: [],
    forcedSlots: new Map(), listed: false,
  };
}

// A package's values never change once narrowed (narrowing makes new ones), so each one's
// text is worked out once.
const texts = new WeakMap();

// Likewise, which packages' running releases a graph's values rule out, by the values.
const ruledOut = new WeakMap();

/** Per package of `values`, 1 when its running release (`running`, by package) is ruled out. */
function runningRuledOut(values, running) {
  let out = ruledOut.get(values);
  if (out === undefined) {
    out = new Uint8Array(values.length);
    for (let q = 0; q < values.length; q += 1) if (!has(values[q], running[q])) out[q] = 1;
    ruledOut.set(values, out);
  }
  return out;
}

function textOf(bits) {
  let text = texts.get(bits);
  if (text === undefined) {
    text = textOfWords(bits);
    texts.set(bits, text);
  }
  return text;
}

/** 32-bit words as two UTF-16 code units each: short, and no two lists of a length alike. */
function textOfWords(words) {
  return String.fromCharCode.apply(null, new Uint16Array(words.buffer, words.byteOffset, words.length * 2));
}

/** `current` without the values `supported` lacks: the same array when none goes, null when none is left. */
function keepSupported(current, supported) {
  let changed = false;
  for (let w = 0; w < current.length; w += 1) if ((current[w] & ~supported[w]) !== 0) changed = true;
  if (!changed) return current;
  const kept = current.map((word, w) => word & supported[w]);
  return empty(kept) ? null : kept;
}

/**
 * The first of `bits` (leaving out position `skip`) when they run without a gap from it to
 * the last of `length` positions, or -1 when they do not (or are empty).
 */
function suffixStart(bits, skip, length) {
  const others = bits.slice();
  others[skip >>> 5] &= ~(1 << (skip & 31));
  let first = 0;
  while (first < others.length && others[first] === 0) first += 1;
  if (first === others.length) return -1;
  const low = others[first] & -others[first];
  const start = (first << 5) | (31 - Math.clz32(low));
  for (let w = first; w < others.length; w += 1) {
    const from = Math.max(start - (w << 5), 0);
    const to = Math.min(length - (w << 5), 32);
    // The bits from `from` up to (not including) `to` of this word, others clear.
    const upper = to >= 32 ? -1 : (1 << to) - 1;
    const expected = from >= 32 ? 0 : upper & (-1 << from);
    if (others[w] !== (w === skip >>> 5 ? expected & ~(1 << (skip & 31)) : expected)) return -1;
  }
  return start;
}

/** Whether exactly one bit is set. */
function forEachBit(bits, visit) {
  for (let w = 0; w < bits.length; w += 1) {
    let word = bits[w];
    while (word !== 0) {
      const bit = word & -word;
      word ^= bit;
      visit((w << 5) | (31 - Math.clz32(bit)));
    }
  }
}

function firstBit(bits) {
  for (let w = 0; w < bits.length; w += 1) {
    if (bits[w] !== 0) return (w << 5) | (31 - Math.clz32(bits[w] & -bits[w]));
  }
  return -1;
}

function popCount(bits) {
  let count = 0;
  for (let word of bits) {
    while (word !== 0) {
      word &= word - 1;
      count += 1;
    }
  }
  return count;
}

function single(bits) {
  let seen = false;
  for (const word of bits) {
    if (word === 0) continue;
    if (seen || (word & (word - 1)) !== 0) return false;
    seen = true;
  }
  return seen;
}

/** The one position in `bits`, which hold exactly one. */
function onlyPosition(bits) {
  for (let w = 0; w < bits.length; w += 1) if (bits[w] !== 0) return (w << 5) | (31 - Math.clz32(bits[w]));
  return -1;
}

function empty(bits) {
  for (const word of bits) if (word !== 0) return false;
  return true;
}

function has(bits, at) {
  return ((bits[at >>> 5] >>> (at & 31)) & 1) === 1;
}

const placesByRelease = new WeakMap();

/** Map package key -> where in `release.requires` the requirement on it is. */
function requirementPlaces(release) {
  let byKey = placesByRelease.get(release);
  if (!byKey) {
    byKey = new Map(release.requires.map((requirement, at) => [requirement.key, at]));
    placesByRelease.set(release, byKey);
  }
  return byKey;
}

/** The range `release` requires of package `key`, or undefined. */
function requirementOn(release, key) {
  const at = requirementPlaces(release).get(key);
  return at === undefined ? undefined : release.requires[at].parsed;
}

/**
 * The smallest such set (fewest upgrades), by searching with a growing size limit; `limit`
 * caps the size tried, and `options.maxVisits` and `options.maxNarrowings` the sets
 * examined and branches narrowed over all sizes.
 */
function smallestUpgradeSet(options, limit = Infinity) {
  let visits = 0;
  let narrowings = 0;
  let last = null;
  const maxVisits = options.maxVisits === undefined ? Infinity : options.maxVisits;
  const maxNarrowings = options.maxNarrowings === undefined ? Infinity : options.maxNarrowings;
  const context = {};
  // Sizes below what any set needs are skipped: they can only come back size-limited.
  for (let size = 1; size <= limit; size = Math.max(size + 1, last.atLeast)) {
    last = searchUpgradeSet({
      ...options, maxSize: size, maxVisits: maxVisits - visits, maxNarrowings: maxNarrowings - narrowings, context,
    });
    visits += last.visits;
    narrowings += last.narrowings;
    if (last.set || last.visitLimited || !last.sizeLimited) break;
  }
  last.visits = visits;
  last.narrowings = narrowings;
  return last;
}

/**
 * The exact search of searchUpgradeSet (same options and outcome) made another way, which
 * keeps branching small when sets need many upgrades or the slots are tight: it decides for
 * one package at a time whether it stays or moves, leaving which release a moving package
 * takes open until no other package's choice depends on it, then picks those releases.
 *
 * Every branch is narrowed (see searchUpgradeSet), so a package whose running release is
 * gone has to move and counts towards the set's size, and its cheapest release left towards
 * its slots. A release that would take more slots than the budget leaves over is dropped,
 * narrowing again. A package whose running release clashes with no release another package
 * could still take never has to move (moving it can only cost more), so only one whose
 * running release does clash is branched on, the one with the most such clashes, staying
 * first. When none is left, the packages that move pick their releases one at a time, the
 * package with fewest left first, in `rank` order. Branches that found nothing are
 * remembered by their narrowed values, as in searchUpgradeSet.
 */
class StayOrMove {
  constructor(options) {
    const {
      dep, planned, key, targets, newer, rank,
      cost = () => 1, budget = Infinity, graphs = new Map(), catalogue = null,
    } = options;
    this.key = key;
    this.cost = cost;
    this.budget = budget;
    this.rank = rank;
    this.planned = planned;
    this.outcome = {
      set: null, costLimited: false, sizeLimited: false, visitLimited: false, visits: 0, atLeast: 1,
    };
    this.start = null;
    if (!dep.packages.has(key) || planned.has(key)) return;
    let graph = graphFor(graphs, dep, newer, catalogue);
    if (!graph.covers(planned, key, targets)) {
      graph = new RequirementGraph(dep, newer, unlisted(graph, planned, key, targets), catalogue);
    }
    this.graph = graph;
    this.free = graph.names.map((name) => !planned.has(name));
    this.prices = graph.names.map(() => null);
    this.failures = new Map();
    const base = graph.settle(graph.plannedNode(planned));
    this.start = base && graph.restrictTo(base, key, targets);
    if (this.start) this.outcome.atLeast = Math.max(1, this.floor(this.start).moves);
  }

  /** One search allowing at most `size` upgrades; the status bits of searchUpgradeSet. */
  run(size) {
    this.outcome.costLimited = false;
    this.outcome.sizeLimited = false;
    return this.start ? this.search(this.start, size) : 0;
  }

  limited(status) {
    if (status & COST_LIMITED) this.outcome.costLimited = true;
    if (status & SIZE_LIMITED) this.outcome.sizeLimited = true;
    return status;
  }

  /** Slots upgrading package `q` (a place in the graph) to the release at `at` takes. */
  price(q, at) {
    if (!this.prices[q]) this.prices[q] = new Float64Array(this.graph.packages[q].releases.length).fill(NaN);
    if (Number.isNaN(this.prices[q][at])) this.prices[q][at] = this.cost(this.graph.names[q], this.graph.releaseAt(q, at));
    return this.prices[q][at];
  }

  /** The fewest slots any of `q`'s values other than its running release takes. */
  cheapest(values, q) {
    let least = Infinity;
    forEachBit(values[q], (at) => {
      if (at !== this.graph.running[q]) least = Math.min(least, this.price(q, at));
    });
    return least;
  }

  /** The upgrades and slots the packages that have to move take at least. */
  floor(values) {
    let moves = 0;
    let slots = 0;
    const { running } = this.graph;
    this.free.forEach((free, q) => {
      if (!free || has(values[q], running[q])) return;
      moves += 1;
      slots += this.cheapest(values, q);
    });
    return { moves, slots };
  }

  /**
   * `values` without the releases that take more slots than `slack` over what their package
   * takes at least (nothing, for one that may stay), narrowed; null when nothing can hold.
   */
  affordable(values, slack) {
    const { running } = this.graph;
    let next = null;
    const changed = [];
    this.free.forEach((free, q) => {
      if (!free) return;
      const least = has(values[q], running[q]) ? 0 : this.cheapest(values, q);
      forEachBit(values[q], (at) => {
        if (at === running[q] || this.price(q, at) - least <= slack) return;
        if (!next) next = values.slice();
        if (next[q] === values[q]) {
          next[q] = values[q].slice();
          changed.push(q);
        }
        next[q][at >>> 5] &= ~(1 << (at & 31));
      });
    });
    if (!next) return values;
    if (changed.some((q) => empty(next[q]))) return null;
    return this.graph.narrow(next, [], changed, values);
  }

  search(given, size) {
    this.outcome.visits += 1;
    let values = given;
    let least = this.floor(values);
    // Releases the budget cannot take go, which may force more packages to move.
    let priced = false;
    while (this.budget !== Infinity && least.slots <= this.budget) {
      const kept = this.affordable(values, this.budget - least.slots);
      if (!kept) return this.limited(COST_LIMITED);
      if (kept === values) break;
      priced = true;
      values = kept;
      least = this.floor(values);
    }
    const short = (least.moves > size ? SIZE_LIMITED : 0) | (least.slots > this.budget ? COST_LIMITED : 0);
    if (short) return this.limited(short);
    const { graph } = this;
    const id = graph.signature(values, (name) => this.planned.has(name));
    if (graph.stuck.has(id)) return 0;
    const known = (this.failures.get(id) || []).find((failure) => failure.size >= size);
    if (known) return this.limited(known.status);
    let status = this.branch(values, size, least.moves);
    if (status & FOUND) return status;
    // Nothing found where the budget took releases away says nothing about more slots.
    if (status === 0 && priced) status = this.limited(COST_LIMITED);
    if (status === 0) graph.stuck.add(id);
    else remember(this.failures, id, { size: status & SIZE_LIMITED ? size : Infinity, status });
    return status;
  }

  branch(values, size, moves) {
    const { graph } = this;
    const { clashing, more } = graph.clashes(values, this.free);
    if (moves + more > size) return this.limited(SIZE_LIMITED);
    if (clashing >= 0) {
      const stays = graph.fixAll(values, [{ name: graph.names[clashing], release: graph.options[clashing][0] }]);
      let status = stays ? this.search(stays, size) : 0;
      if (status & FOUND) return status;
      const moved = graph.withoutRunning(values, clashing);
      if (moved) status |= this.search(moved, size);
      return status;
    }
    const q = graph.fewestToMove(values, this.free);
    if (q < 0) {
      this.outcome.set = this.setOf(values);
      return FOUND;
    }
    let status = 0;
    for (const at of this.order(q, values[q])) {
      const held = graph.fixAll(values, [{ name: graph.names[q], release: graph.releaseAt(q, at) }]);
      if (!held) continue;
      status |= this.search(held, size);
      if (status & FOUND) return status;
    }
    return status;
  }

  /** The positions in `bits` of package `q`, lowest rank first (ties oldest first). */
  order(q, bits) {
    const positions = [];
    forEachBit(bits, (at) => positions.push(at));
    if (!this.rank) return positions;
    const name = this.graph.names[q];
    const ranks = new Map(positions.map((at) => [at, this.rank(name, this.graph.releaseAt(q, at))]));
    return positions.sort((a, b) => ranks.get(a) - ranks.get(b));
  }

  /** The set the narrowed `values` hold: every free package without its running release. */
  setOf(values) {
    const { graph } = this;
    const set = new Map();
    graph.names.forEach((name, q) => {
      if (this.free[q] && !has(values[q], graph.running[q])) set.set(name, graph.releaseAt(q, firstBit(values[q])));
    });
    return new Map([[this.key, set.get(this.key)], ...[...set].filter(([name]) => name !== this.key)]);
  }
}

/** searchUpgradeSet (not bounded in size or visits) by StayOrMove. */
function findUpgradeSet(options) {
  const search = new StayOrMove(options);
  search.run(Infinity);
  return search.outcome;
}

/** smallestUpgradeSet (not bounded in visits) by StayOrMove, with a growing size limit. */
function fewestUpgradeSet(options, limit = Infinity) {
  const search = new StayOrMove(options);
  // A set needs at least atLeast upgrades: with fewer allowed, the size is why none is found.
  if (search.start && search.outcome.atLeast > limit) search.outcome.sizeLimited = true;
  for (let size = search.outcome.atLeast; size <= limit; size += 1) {
    if (search.run(size) & FOUND || !search.outcome.sizeLimited) break;
  }
  return search.outcome;
}

module.exports = {
  Catalogue,
  allowedAlone, singleUpgrades, graphId, prepareGraph,
  requirementGraph, brokenRequirement, holdsAdding, searchUpgradeSet, smallestUpgradeSet, compareStrings,
  findUpgradeSet, fewestUpgradeSet,
};
