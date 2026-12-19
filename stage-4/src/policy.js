'use strict';

const {
  compareStrings, firstIndexNewerThan, fixByOffset, packageKey,
} = require('./state');
const { compareVersions } = require('./versions');
const {
  Catalogue, allowedAlone, singleUpgrades, brokenRequirement, holdsAdding, searchUpgradeSet, smallestUpgradeSet,
  findUpgradeSet, fewestUpgradeSet, graphId, prepareGraph,
} = require('./requirements');

const POLICIES = ['weighted', 'baseline'];

// An unfixed exposure keeps costing beyond the next plannable day when slots are scarce, so
// the weighted policy values each fix over the wait for that day plus this many days.
const LOOKAHEAD_DAYS = 14;
// Share of the exploitation multiplier (x10) counted in advance for an advisory that is not
// exploited yet, scaled by its likelihood (per mille).
const UNEXPLOITED_LIKELIHOOD_WEIGHT = 3;
// How far ahead to look for a deployment's next plannable day (windows and freezes).
const PLANNABLE_SEARCH_DAYS = 60;
// Largest set of upgrades of one deployment the weighted policy weighs as a candidate, and
// how many sets it examines to find one. Rule 4 is still met exactly by the final search,
// which has no such limits.
const CANDIDATE_SET_SIZE = 4;
const CANDIDATE_SET_VISITS = 100;
// Sets the weighted policy examines for candidates over a whole plan, so a plan stays within
// its time limit however tangled the requirements are.
const CANDIDATE_VISIT_BUDGET = 5000;
// An exact set search first mends broken requirements (searchUpgradeSet), which usually settles
// it, for up to this many branches: narrowing each only next to the package it holds, which is
// cheap along the long paths of sets with many upgrades, then narrowing all the way, which
// cuts more where sets are hard to find. Last it decides which packages stay (findUpgradeSet),
// which keeps the work small when sets need many upgrades or slots are tight.
const QUICK_NARROWINGS = 64;
// Where a state's cache keeps what requirements allow between plans (see keptRequirements),
// and the work readied ahead of plans (see Preparation).
const KEPT_REQUIREMENTS = Symbol('kept requirements');
const PREPARATION = Symbol('preparation');
// Ranks a slot already on the plan before any value difference when searching for a set.
const NEW_SLOT_RANK = 1e15;

const NO_UPGRADES = new Map();

// A planned upgrade that no scan has reported since was either not made (a team may fail to)
// or made and reported late (a scan may be up to 14 days late): planning it again is worth
// only this share of a fresh upgrade, for this many days after it was planned. These four
// constants were chosen on world_4 seeds 101-103 and checked on 101-110 (OBJ-4.1).
const UNCONFIRMED_VALUE_SHARE = 0.2;
const UNCONFIRMED_DAYS = 14;
// A team whose latest plan of the last TEAM_IDLE_DAYS days upgraded at least
// TEAM_IDLE_EVIDENCE of its deployments, none reported since, is likely unable to make
// upgrades for now: its deployments' upgrades are valued as unconfirmed ones.
const TEAM_IDLE_DAYS = 4;
const TEAM_IDLE_EVIDENCE = 2;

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
  const stamp = `${state.releaseStamp(key)}:${state.coverageStamp(key)}`;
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
  const position = new Map(versions.map((release, i) => [release, i]));
  const matrix = {
    stamp, versions, advisories, intervals, covers, segment, indexOf, position,
  };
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

/** Ranks open exposures for the starting policy: highest weight, then deployment, advisory. */
function byWeight(a, b) {
  return (b.weight - a.weight)
    || compareStrings(a.dep.deployment_id, b.dep.deployment_id)
    || compareStrings(a.exposure.advisory_id, b.exposure.advisory_id);
}

/**
 * Keeps a plan's upgrades, the slots they take (spec stage 2, "Plans") and each
 * deployment's planned upgrades, which rule 3 checks together (spec stage 3).
 */
class PlanBuilder {
  constructor(slots) {
    this.slots = slots;
    this.used = 0;
    this.plannedByKey = new Map();
    this.byDeployment = new Map();
    this.upgrades = [];
  }

  /** How many versions of `key` the plan moves deployments to. */
  plannedVersions(key) {
    const planned = this.plannedByKey.get(key);
    return planned === undefined ? 0 : planned.size;
  }

  isPlanned(key, release) {
    const planned = this.plannedByKey.get(key);
    return planned !== undefined && planned.has(release);
  }

  /**
   * No more than the slots any upgrade of `key` to a release `allows` accepts would add: 0
   * only when one of them shares a slot already on the plan.
   */
  leastCost(ecosystem, key, allows) {
    if (!sharesSlots(ecosystem)) return 1;
    for (const release of this.plannedByKey.get(key) || []) if (allows(release)) return 0;
    return 1;
  }

  /** Slots an upgrade of `key` to `release` would add: 0 or 1. */
  itemCost(ecosystem, key, release) {
    return sharesSlots(ecosystem) && this.isPlanned(key, release) ? 0 : 1;
  }

  /** Slots a set of upgrades (key -> release) of one deployment would add. */
  setCost(dep, set) {
    let cost = 0;
    for (const [key, release] of set) cost += this.itemCost(dep.packages.get(key).ecosystem, key, release);
    return cost;
  }

  fits(dep, set) {
    return this.used + this.setCost(dep, set) <= this.slots;
  }

  /** The upgrades already planned for a deployment, key -> release. */
  plannedFor(depId) {
    return this.byDeployment.get(depId) || NO_UPGRADES;
  }

  has(depId, key) {
    return this.plannedFor(depId).has(key);
  }

  /**
   * Whether rule 3 lets `set` join the deployment's planned upgrades: no package upgraded
   * twice, and every requirement on or of a moved package holding. Slots are checked apart.
   */
  allows(dep, set) {
    const planned = this.plannedFor(dep.deployment_id);
    for (const key of set.keys()) if (planned.has(key)) return false;
    if (set.size === 1) {
      const [[key, release]] = set;
      return holdsAdding(dep, planned, key, release);
    }
    const moved = new Map(planned);
    for (const [key, release] of set) moved.set(key, release);
    return brokenRequirement(dep, moved) === null;
  }

  addSet(dep, set) {
    for (const [key, release] of set) this.add(dep, key, release);
  }

  add(dep, key, release) {
    const running = dep.packages.get(key);
    this.used += this.itemCost(running.ecosystem, key, release);
    if (!this.plannedByKey.has(key)) this.plannedByKey.set(key, new Set());
    this.plannedByKey.get(key).add(release);
    if (!this.byDeployment.has(dep.deployment_id)) this.byDeployment.set(dep.deployment_id, new Map());
    this.byDeployment.get(dep.deployment_id).set(key, release);
    this.upgrades.push({
      deployment_id: dep.deployment_id,
      ecosystem: running.ecosystem,
      package: running.package,
      version: release.text,
    });
  }
}

/**
 * What every plan of a state works out first, whatever its day and slots, worked out ahead of
 * it: each deployment's requirement graph, the graph's values with nothing planned, and the
 * single upgrades its requirements allow. All of it depends only on the releases and what
 * each deployment runs, and plans keep it while those stay the same (see Planning), so a plan
 * made after answers the same, only sooner.
 */
class Preparation {
  constructor(state, cache) {
    this.state = state;
    this.cache = cache;
    this.stamp = null;
    // What deployments ran when readied: a scan gives a deployment new packages.
    this.ready = new WeakSet();
  }

  /** Readies one more deployment; false once every deployment is ready. */
  step() {
    const kept = keptRequirements(this.state, this.cache);
    if (kept.stamp !== this.stamp) {
      this.stamp = kept.stamp;
      this.ready = new WeakSet();
    }
    for (const id of this.state.sortedDeploymentIds) {
      const dep = this.state.deployments.get(id);
      if (dep.packages.size === 0 || this.ready.has(dep.packages)) continue;
      this.ready.add(dep.packages);
      const newer = (key) => {
        const { versions } = packageMatrix(this.state, key, this.cache);
        return newerReleases(versions, firstIndexNewerThan(versions, dep.packages.get(key).parsed));
      };
      prepareGraph({
        dep, newer, graphs: kept.graphs, catalogue: kept.catalogue,
      });
      return true;
    }
    return false;
  }
}

/**
 * What each release's requirements allow of other packages (the catalogue), and requirement
 * graphs for the rule-4 search, one per set of running releases: both depend only on the
 * releases and yanks, so they are kept in a state's cache while those stay the same.
 */
function keptRequirements(state, cache) {
  const stamp = state.allReleasesStamp();
  let kept = cache.get(KEPT_REQUIREMENTS);
  if (kept === undefined || kept.stamp !== stamp) {
    kept = { stamp, catalogue: new Catalogue((key) => packageMatrix(state, key, cache).versions), graphs: new Map() };
    cache.set(KEPT_REQUIREMENTS, kept);
  }
  return kept;
}

/** The releases of `versions` (oldest first) from `start` on that are not yanked. */
function newerReleases(versions, start) {
  return versions.slice(start).filter((release) => !release.yanked);
}

/** What one plan computation reads repeatedly, worked out once. */
class Planning {
  constructor(state, day, cache) {
    this.state = state;
    this.day = day;
    this.cache = cache;
    this.newerCache = new Map();
    this.startCache = new Map();
    this.valueCache = new Map();
    this.exposureGroups = new Map();
    this.allCloserCache = new Map();
    this.sharedValues = new Map();
    this.horizons = new Map();
    // The kept catalogue and graphs (see keptRequirements), the graphs only of releases some
    // deployment still runs, each made ready for another plan.
    const kept = keptRequirements(state, cache);
    this.catalogue = kept.catalogue;
    this.graphs = new Map();
    const running = new Set();
    for (const dep of state.deployments.values()) if (dep.packages.size > 0) running.add(graphId(dep));
    for (const [id, graph] of kept.graphs) {
      if (typeof id === 'string' && running.has(id)) this.graphs.set(id, graph.forNextPlan());
    }
    kept.graphs = this.graphs;
    // Work that depends only on what a deployment runs, shared by every deployment running
    // the same releases (closers, and whether a single upgrade keeps requirements holding).
    this.fingerprints = new Map();
    this.closerCache = new Map();
    this.shared = new Map();
  }

  /** Text that is the same for deployments running the same versions of the same packages. */
  fingerprint(dep) {
    if (!this.fingerprints.has(dep)) this.fingerprints.set(dep, runningFingerprint(dep));
    return this.fingerprints.get(dep);
  }

  /** Whether upgrading only `key` to `release` keeps every requirement holding (rule 3). */
  singleAllowed(dep, key, release) {
    return this.allowedTest(dep, key)(release);
  }

  /** singleAllowed for one deployment and package, as (release) -> boolean. */
  allowedTest(dep, key) {
    const shared = this.sharedBy(dep, key);
    if (!shared.allowed) {
      shared.allowed = allowedAlone({
        dep, newer: (name) => this.newer(dep, name), graphs: this.graphs, catalogue: this.catalogue,
      }, key);
    }
    return shared.allowed;
  }

  /**
   * For each set of versions of `key` that cover the same advisories, the newest newer
   * release that rule 3 allows as a single upgrade, newest first, as {index, release}.
   */
  singleChoices(dep, key) {
    const shared = this.sharedBy(dep, key);
    if (!shared.choices) {
      const matrix = this.matrix(key);
      const decided = new Set();
      shared.choices = [];
      const allowed = singleUpgrades({
        dep, newer: (name) => this.newer(dep, name), graphs: this.graphs, catalogue: this.catalogue,
      }, key);
      for (const release of allowed) {
        const index = matrix.position.get(release);
        if (decided.has(matrix.segment[index])) continue;
        decided.add(matrix.segment[index]);
        shared.choices.push({ index, release });
      }
    }
    return shared.choices;
  }

  /** What deployments running the same releases share about package `key`. */
  sharedBy(dep, key) {
    let byKey = this.shared.get(dep);
    if (!byKey) {
      const id = this.fingerprint(dep);
      byKey = this.shared.get(id) || new Map();
      this.shared.set(id, byKey);
      this.shared.set(dep, byKey);
    }
    if (!byKey.has(key)) byKey.set(key, { allowed: null, choices: null });
    return byKey.get(key);
  }

  /** A per-deployment, per-package memo of `compute`. */
  static remembered(cache, dep, key, compute) {
    let byKey = cache.get(dep);
    if (!byKey) {
      byKey = new Map();
      cache.set(dep, byKey);
    }
    let found = byKey.get(key);
    if (found === undefined) {
      found = compute();
      byKey.set(key, found);
    }
    return found;
  }

  matrix(key) {
    return packageMatrix(this.state, key, this.cache);
  }

  /** Index of the first release of `key` newer than what the deployment runs. */
  start(dep, key) {
    return Planning.remembered(this.startCache, dep, key,
      () => firstIndexNewerThan(this.matrix(key).versions, dep.packages.get(key).parsed));
  }

  /** Non-yanked releases of `key` newer than what the deployment runs, oldest first. */
  newer(dep, key) {
    return Planning.remembered(this.newerCache, dep, key,
      () => newerReleases(this.matrix(key).versions, this.start(dep, key)));
  }

  /** Releases that would close an open exposure: newer, not yanked, outside its ranges. */
  closers(dep, exposure) {
    const start = this.start(dep, exposure.key);
    const id = `${exposure.key}\n${start}\n${exposure.advisory_id}`;
    if (!this.closerCache.has(id)) {
      // The newer releases, read by place in the matrix (see newer).
      const { versions, covers, indexOf } = this.matrix(exposure.key);
      const column = covers[indexOf.get(exposure.advisory_id)];
      const found = [];
      for (let i = start; i < versions.length; i += 1) if (!versions[i].yanked && !column[i]) found.push(versions[i]);
      this.closerCache.set(id, found);
    }
    return this.closerCache.get(id);
  }

  horizon(dep) {
    if (!this.horizons.has(dep.deployment_id)) {
      this.horizons.set(dep.deployment_id, daysToNextPlannable(this.state, dep, this.day) + LOOKAHEAD_DAYS);
    }
    return this.horizons.get(dep.deployment_id);
  }

  /** The last day of the acceptance covering the plan's day, or null (spec stage 4). */
  acceptedUntil(dep, exposure) {
    return this.state.acceptedUntil(dep.deployment_id, exposure.advisory_id, this.day);
  }

  /** Whether rule 4 counts the exposure: it is not accepted on the plan's day. */
  isOwed(dep, exposure) {
    return this.acceptedUntil(dep, exposure) === null;
  }

  /** The deployment's open exposures by package, worked out once a plan. */
  exposuresByPackage(dep) {
    let byPackage = this.exposureGroups.get(dep);
    if (!byPackage) {
      byPackage = exposuresByPackage(dep);
      this.exposureGroups.set(dep, byPackage);
    }
    return byPackage;
  }

  /** The deployment's open exposures of package `key`. */
  exposuresOf(dep, key) {
    return this.exposuresByPackage(dep).get(key) || [];
  }

  /** {matrix, value, covering} of moving `key` on the deployment (see packageValues). */
  values(dep, key) {
    return Planning.remembered(this.valueCache, dep, key, () => {
      // The values depend on the deployment only through these, so deployments that agree
      // on them share one computation.
      const exposures = this.exposuresOf(dep, key);
      const open = exposures.map((exposure) => {
        const until = this.acceptedUntil(dep, exposure);
        return until === null ? `${exposure.advisory_id}@${exposure.fix_by}` : `${exposure.advisory_id}@${exposure.fix_by}~${until}`;
      }).join('\n');
      const share = this.isTeamIdle(dep) || this.isUnconfirmed(dep, key) ? UNCONFIRMED_VALUE_SHARE : 1;
      const id = `${key}\n${dep.criticality}\n${this.horizon(dep)}\n${share}\n${open}`;
      if (!this.sharedValues.has(id)) {
        this.sharedValues.set(id, scaledValues(packageValues(this, dep, key, exposures), share));
      }
      return this.sharedValues.get(id);
    });
  }

  /**
   * Whether a plan of the last UNCONFIRMED_DAYS days upgraded the deployment's `key` and no
   * scan of the deployment has been dated after that plan: the upgrade may have been made and
   * not reported yet, or the team may not be able to make upgrades for now.
   */
  isUnconfirmed(dep, key) {
    if (!this.unconfirmed) this.unconfirmed = unconfirmedUpgrades(this.state, this.day);
    const keys = this.unconfirmed.get(dep.deployment_id);
    return keys !== undefined && keys.has(key);
  }

  /**
   * Whether the deployment's team seems unable to make upgrades for now: the latest plan of
   * the last TEAM_IDLE_DAYS days that upgraded at least TEAM_IDLE_EVIDENCE of its
   * deployments has none of them scanned since.
   */
  isTeamIdle(dep) {
    if (!this.idleTeams) this.idleTeams = idleTeams(this.state, this.day);
    return this.idleTeams.has(dep.team_id);
  }

  /** Value of moving `key` to `release` on the deployment. */
  valueOf(dep, key, release) {
    const { matrix, value } = this.values(dep, key);
    return value[matrix.position.get(release)];
  }

  /** Value of a set of upgrades of one deployment: the sum over the packages it moves. */
  setValue(dep, set) {
    let total = 0;
    for (const [key, release] of set) total += this.valueOf(dep, key, release);
    return total;
  }
}

// --- the starting policy ------------------------------------------------------------------

/**
 * The starting policy of stage 3: open exposures ranked by weight; a walk moves each
 * deployment and package to the oldest closing version that rule 3 lets join the plan. A walk
 * that adds an upgrade is followed by another; when one adds nothing, the first listed
 * exposure that a set of upgrades of its deployment can close gets such a set with the fewest
 * upgrades, and the walks start again. Stops when no listed exposure can be closed.
 */
function baselinePlan(state, day, slots, cache) {
  if (slots === 0) return [];
  const planning = new Planning(state, day, cache);
  const listed = [];
  for (const dep of eligibleDeployments(state, day)) {
    for (const exposure of dep.exposures.values()) {
      if (!planning.isOwed(dep, exposure)) continue;
      const closers = planning.closers(dep, exposure);
      if (closers.length > 0) {
        listed.push({
          weight: state.weight(dep, exposure, day), dep, exposure, closers,
        });
      }
    }
  }
  listed.sort(byWeight);

  const plan = new PlanBuilder(slots);
  // A listed exposure that found no upgrade can only find one once its deployment has more
  // upgrades planned or its package has more versions planned (slots used only grow), so a
  // walk looks again only at those (`changed`), in the listed order.
  const changed = new Uint8Array(listed.length).fill(1);
  const byDeployment = new Map();
  const byPackage = new Map();
  listed.forEach((item, i) => {
    if (!byDeployment.has(item.dep)) byDeployment.set(item.dep, []);
    byDeployment.get(item.dep).push(i);
    if (!byPackage.has(item.exposure.key)) byPackage.set(item.exposure.key, []);
    byPackage.get(item.exposure.key).push(i);
  });
  const add = (dep, key, release) => {
    const versions = plan.plannedVersions(key);
    plan.add(dep, key, release);
    for (const i of byDeployment.get(dep) || []) changed[i] = 1;
    if (plan.plannedVersions(key) > versions) for (const i of byPackage.get(key) || []) changed[i] = 1;
  };
  const walk = () => {
    let added = false;
    for (let i = 0; i < listed.length; i += 1) {
      if (!changed[i]) continue;
      changed[i] = 0;
      const { dep, exposure, closers } = listed[i];
      if (plan.has(dep.deployment_id, exposure.key)) continue;
      // With nothing planned for the deployment yet, rule 3 for one upgrade depends only on
      // what it runs, which deployments running the same releases share.
      const alone = plan.plannedFor(dep.deployment_id).size === 0;
      const { ecosystem } = dep.packages.get(exposure.key);
      const fits = (closer) => plan.used + plan.itemCost(ecosystem, exposure.key, closer) <= plan.slots;
      let release;
      if (alone) {
        // A package with no newer release allowed on its own has none among the closers.
        const allowed = planning.allowedTest(dep, exposure.key);
        const any = planning.singleChoices(dep, exposure.key).length > 0;
        release = any ? closers.find((closer) => fits(closer) && allowed(closer)) : undefined;
      } else {
        release = closers.find((closer) => fits(closer) && plan.allows(dep, new Map([[exposure.key, closer]])));
      }
      if (release) {
        add(dep, exposure.key, release);
        added = true;
      }
    }
    return added;
  };
  // By deployment, then package.
  const listedOf = new Map();
  for (const { dep, exposure } of listed) {
    if (!listedOf.has(dep)) listedOf.set(dep, new Map());
    const byKey = listedOf.get(dep);
    if (!byKey.has(exposure.key)) byKey.set(exposure.key, []);
    byKey.get(exposure.key).push(exposure);
  }
  /** The releases closing any listed exposure of the item's deployment and package. */
  const closersOfListed = (item) => closersOfAny(planning, item.dep, listedOf.get(item.dep).get(item.exposure.key));
  const hopeless = new Set();
  // A set that did not fit can only fit once its deployment has more upgrades planned or a
  // package it runs has more versions planned (a shared slot may then cost nothing); the
  // slots left only shrink.
  const roomStamp = (dep) => {
    let versions = 0;
    for (const key of dep.packages.keys()) versions += plan.plannedVersions(key);
    return `${plan.plannedFor(dep.deployment_id).size}:${versions}`;
  };
  const addSmallestSet = () => {
    const stamps = new Map();
    const stampOf = (dep) => {
      if (!stamps.has(dep)) stamps.set(dep, roomStamp(dep));
      return stamps.get(dep);
    };
    // The plan does not change during a pass until a set is added, so a search that found
    // nothing finds nothing again for a deployment running the same releases with the same
    // upgrades planned, for the same package and some of the same closers: it looks through
    // part of the same sets.
    const failed = new Map();
    const cases = new Map();
    const caseOf = (dep, key) => {
      if (!cases.has(dep)) cases.set(dep, new Map());
      const byKey = cases.get(dep);
      if (!byKey.has(key)) {
        const planned = [...plan.plannedFor(dep.deployment_id)]
          .map(([name, release]) => `${name}@${release.text}`).sort();
        // The running releases end at the blank line; the package and its planned upgrades follow.
        byKey.set(key, [planning.fingerprint(dep), '', key, ...planned].join('\n'));
      }
      return byKey.get(key);
    };
    const failureFor = (id, closers) => (failed.get(id) || [])
      .find((failure) => closers.every((closer) => failure.closers.has(closer)));
    const fail = (id, closers, found) => {
      if (!failed.has(id)) failed.set(id, []);
      failed.get(id).push({ closers: new Set(closers), found });
    };
    // Before the first exposure of a case is searched, one search for any set closing any of
    // its deployment's listed exposures of the package: when that finds none, none of them
    // has one, and their searches are not needed.
    const probed = new Set();
    for (const item of listed) {
      const { dep, exposure, closers } = item;
      if (hopeless.has(item) || plan.has(dep.deployment_id, exposure.key)) continue;
      if (item.tooBig !== undefined && item.tooBig === stampOf(dep)) continue;
      const id = caseOf(dep, exposure.key);
      const search = () => ({
        dep,
        planned: plan.plannedFor(dep.deployment_id),
        key: exposure.key,
        newer: (key) => planning.newer(dep, key),
        graphs: planning.graphs,
        catalogue: planning.catalogue,
        cost: (key, release) => plan.itemCost(dep.packages.get(key).ecosystem, key, release),
        leastCost: (key, allows) => plan.leastCost(dep.packages.get(key).ecosystem, key, allows),
        mostCost: 1,
        budget: plan.slots - plan.used,
      });
      if (!probed.has(id)) {
        probed.add(id);
        const every = closersOfListed(item);
        if (every.length > closers.length) {
          const any = exactSet({ ...search(), targets: every });
          if (!any.set) fail(id, every, any);
        }
      }
      const known = failureFor(id, closers);
      const found = known ? known.found : exactFewest({ ...search(), targets: closers });
      if (found.set) {
        for (const [key, release] of found.set) add(dep, key, release);
        return true;
      }
      if (!known) fail(id, closers, found);
      // More planned upgrades only add constraints; only freed slots can make a set fit.
      if (!found.costLimited) hopeless.add(item);
      else item.tooBig = stampOf(dep);
    }
    return false;
  };
  while (walk() || addSmallestSet());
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
 * Days up to `acceptedUntil` (when not null) weigh nothing: the risk is accepted then.
 */
function delayCost(criticality, advisory, fixBy, day, horizon, acceptedUntil = null) {
  let total = 0;
  const exploitedMultiplier = 10;
  const unexploitedMultiplier = 1 + UNEXPLOITED_LIKELIHOOD_WEIGHT * (advisory.likelihood / 1000);
  const first = acceptedUntil === null ? day : Math.max(day, acceptedUntil + 1);
  for (let t = first; t < day + horizon; t += 1) {
    let w = criticality * advisory.severity;
    w *= advisory.exploited_day !== null && advisory.exploited_day <= t
      ? exploitedMultiplier : unexploitedMultiplier;
    if (t > fixBy) w *= 5;
    total += w;
  }
  return total;
}

/**
 * The value of moving one deployment's package `key` to each of its releases: the expected
 * weight of the open exposures it closes less that of the advisories it would newly expose,
 * with how many open exposures each release leaves covered. Values come from per-interval
 * differences, so the work is linear in the releases plus the advisories' intervals.
 */
function packageValues(planning, dep, key, exposures) {
  const { day } = planning;
  const horizon = planning.horizon(dep);
  const matrix = planning.matrix(key);
  const n = matrix.versions.length;
  const delta = new Float64Array(n + 1);
  const openCovering = new Int32Array(n + 1);
  let closesAll = 0;
  const openIds = new Set();
  for (const exposure of exposures) {
    const at = matrix.indexOf.get(exposure.advisory_id);
    const cost = delayCost(dep.criticality, matrix.advisories[at], exposure.fix_by, day, horizon,
      planning.acceptedUntil(dep, exposure));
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
  return { matrix, value, covering };
}

/**
 * Deployment id -> package keys planned in the last UNCONFIRMED_DAYS days and not scanned since.
 * Only a scan dated after the plan's day confirms it, whenever it arrives: a late scan dated
 * on or before that day shows the deployment before the upgrade, and one dated that day may
 * have been taken before the upgrade was made. `last_scan_day` is the latest day scanned, so
 * a late scan never moves it back.
 */
function unconfirmedUpgrades(state, day) {
  const found = new Map();
  for (let planned = Math.max(0, day - UNCONFIRMED_DAYS); planned < day; planned += 1) {
    const plan = state.plans.get(planned);
    if (!plan) continue;
    for (const upgrade of plan.upgrades) {
      const dep = state.deployments.get(upgrade.deployment_id);
      if (dep.last_scan_day !== null && dep.last_scan_day > planned) continue;
      if (!found.has(dep.deployment_id)) found.set(dep.deployment_id, new Set());
      found.get(dep.deployment_id).add(packageKey(upgrade.ecosystem, upgrade.package));
    }
  }
  return found;
}

/** Teams whose latest recent plan's upgrades all went unreported (see Planning.isTeamIdle). */
function idleTeams(state, day) {
  const decided = new Set();
  const idle = new Set();
  for (let planned = day - 1; planned >= Math.max(0, day - TEAM_IDLE_DAYS); planned -= 1) {
    const plan = state.plans.get(planned);
    if (!plan) continue;
    const byTeam = new Map();
    for (const upgrade of plan.upgrades) {
      const dep = state.deployments.get(upgrade.deployment_id);
      if (decided.has(dep.team_id)) continue;
      if (!byTeam.has(dep.team_id)) byTeam.set(dep.team_id, new Set());
      byTeam.get(dep.team_id).add(dep);
    }
    for (const [team, deps] of byTeam) {
      if (deps.size < TEAM_IDLE_EVIDENCE) continue;
      decided.add(team);
      if ([...deps].every((dep) => dep.last_scan_day === null || dep.last_scan_day <= planned)) idle.add(team);
    }
  }
  return idle;
}

function scaledValues(values, share) {
  if (share === 1) return values;
  return { ...values, value: values.value.map((v) => v * share) };
}

/**
 * Single upgrades open to one deployment and package that rule 3 allows on their own: for
 * each set of versions that cover the same advisories, its newest such release. Only
 * versions that close an open exposure count.
 */
function singleOptions(planning, dep, key, exposures) {
  const { value, covering } = planning.values(dep, key);
  const options = [];
  for (const { index, release } of planning.singleChoices(dep, key)) {
    if (covering[index] < exposures.length) options.push({ index, release, value: value[index] });
  }
  return options;
}

/** Text that is the same for deployments running the same versions of the same packages. */
function runningFingerprint(dep) {
  return [...dep.packages].map(([key, running]) => `${key}@${running.text}`).sort().join('\n');
}

/** The deployment's open exposures by package. */
function exposuresByPackage(dep) {
  const byPackage = new Map();
  for (const exposure of dep.exposures.values()) {
    if (!byPackage.has(exposure.key)) byPackage.set(exposure.key, []);
    byPackage.get(exposure.key).push(exposure);
  }
  return byPackage;
}

/** Releases that close at least one of `exposures` (all of one package), oldest first. */
function closersOfAny(planning, dep, exposures) {
  // All of the package's exposures, as most lists are, are kept by deployment and package.
  const { key } = exposures[0];
  if (exposures.length === planning.exposuresOf(dep, key).length) {
    return Planning.remembered(planning.allCloserCache, dep, key, () => closersOfListed(planning, dep, exposures));
  }
  return closersOfListed(planning, dep, exposures);
}

function closersOfListed(planning, dep, exposures) {
  const ids = exposures.map((exposure) => exposure.advisory_id).sort().join(' ');
  const id = `any\n${exposures[0].key}\n${planning.start(dep, exposures[0].key)}\n${ids}`;
  if (!planning.closerCache.has(id)) planning.closerCache.set(id, unionOfClosers(planning, dep, exposures));
  return planning.closerCache.get(id);
}

function unionOfClosers(planning, dep, exposures) {
  const matrix = planning.matrix(exposures[0].key);
  const columns = exposures.map((exposure) => matrix.covers[matrix.indexOf.get(exposure.advisory_id)]);
  return planning.newer(dep, exposures[0].key).filter((release) => {
    const at = matrix.position.get(release);
    return columns.some((column) => !column[at]);
  });
}

/**
 * Candidate upgrades for each deployment and package with an open exposure: its single
 * upgrades, and when some exposure of the package no single upgrade can close, the smallest
 * set of upgrades of the deployment that closes one (the same set for deployments that run
 * the same versions). Sets are sought for the heaviest exposures first, within a budget.
 */
function collectCandidates(planning, slots) {
  const candidates = [];
  const wanted = [];
  for (const dep of eligibleDeployments(planning.state, planning.day)) {
    for (const [key, exposures] of planning.exposuresByPackage(dep)) {
      const options = singleOptions(planning, dep, key, exposures);
      if (options.length > 0) candidates.push({ dep, key, options });
      const { matrix } = planning.values(dep, key);
      const unclosed = exposures.filter((exposure) => planning.isOwed(dep, exposure)).filter((exposure) => {
        const column = matrix.covers[matrix.indexOf.get(exposure.advisory_id)];
        return !options.some((option) => !column[option.index]);
      });
      if (unclosed.length === 0) continue;
      const weight = unclosed.reduce((sum, e) => sum + planning.state.weight(dep, e, planning.day), 0);
      wanted.push({
        dep, key, unclosed, weight,
      });
    }
  }
  wanted.sort((a, b) => (b.weight - a.weight) || compareStrings(a.dep.deployment_id, b.dep.deployment_id)
    || compareStrings(a.key, b.key));
  const sets = new Map();
  let budget = CANDIDATE_VISIT_BUDGET;
  for (const { dep, key, unclosed } of wanted) {
    const id = `${planning.fingerprint(dep)}\n#${key}`;
    if (!sets.has(id)) {
      if (budget <= 0) continue;
      const found = smallestUpgradeSet({
        dep,
        planned: NO_UPGRADES,
        key,
        targets: closersOfAny(planning, dep, unclosed),
        newer: (name) => planning.newer(dep, name),
        graphs: planning.graphs,
        catalogue: planning.catalogue,
        budget: slots,
        rank: (name, release) => -planning.valueOf(dep, name, release),
        maxVisits: Math.min(CANDIDATE_SET_VISITS, budget),
        // Candidates are optional and bounded by visits; narrowing each branch would cost
        // more than the sets it could save there.
        narrowEach: false,
      }, CANDIDATE_SET_SIZE);
      budget -= found.visits;
      sets.set(id, found.set);
    }
    const set = sets.get(id);
    if (set) candidates.push({ dep, key, set });
  }
  return candidates;
}

function itemId(key, release) {
  return `${key}@${release.text}`;
}

/**
 * Candidate slots. A single upgrade of a shared-slot package to one version is one group,
 * with every deployment that can move to that version as a member; a `plain` deployment and
 * package is a group of its own, at its best version. A set of upgrades is a group of every
 * deployment that can make that same set (only its own when it moves a `plain` package).
 */
function buildGroups(planning, candidates) {
  const groups = new Map();
  const join = (id, dep, set, value) => {
    if (!groups.has(id)) {
      const items = [...set].map(([key, release]) => ({
        key, release, ecosystem: dep.packages.get(key).ecosystem, id: itemId(key, release),
      }));
      groups.set(id, {
        id, items, members: [], taken: false,
      });
    }
    groups.get(id).members.push({ dep, set, value });
  };
  for (const candidate of candidates) {
    const { dep, key } = candidate;
    const shared = sharesSlots(dep.packages.get(key).ecosystem);
    if (candidate.set) {
      const items = [...candidate.set].map(([name, release]) => itemId(name, release)).sort().join('\n');
      const plain = [...candidate.set.keys()].some((name) => !sharesSlots(dep.packages.get(name).ecosystem));
      join(plain ? `${dep.deployment_id}\n${items}` : items, dep, candidate.set, planning.setValue(dep, candidate.set));
    } else if (shared) {
      for (const option of candidate.options) {
        join(itemId(key, option.release), dep, new Map([[key, option.release]]), option.value);
      }
    } else {
      const best = candidate.options.reduce((a, b) => (b.value > a.value ? b : a));
      join(`${dep.deployment_id}\n${itemId(key, best.release)}`, dep, new Map([[key, best.release]]), best.value);
    }
  }
  return [...groups.values()];
}

/** Higher gain per slot first; ties by group id, so plans are deterministic. */
function before(a, b) {
  if (a.ratio !== b.ratio) return a.ratio > b.ratio;
  return compareStrings(a.group.id, b.group.id) < 0;
}

/** A binary heap of {ratio, group} with the entry `before` all others on top. */
class GroupHeap {
  constructor() {
    this.items = [];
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

/** Chooses groups for a plan, greedily by gain per slot. */
class GroupChooser {
  constructor(groups, plan) {
    this.groups = groups;
    this.plan = plan;
    // Groups of several upgrades by each upgrade, to requeue them as their upgrades get planned.
    this.byItem = new Map();
    for (const group of groups) {
      if (group.items.length < 2) continue;
      for (const item of group.items) {
        if (!this.byItem.has(item.id)) this.byItem.set(item.id, []);
        this.byItem.get(item.id).push(group);
      }
    }
  }

  /** Whether a member can still join the plan: its packages unplanned and rule 3 holding. */
  eligible(member, positiveOnly) {
    if (positiveOnly && member.value <= 0) return false;
    const planned = this.plan.plannedFor(member.dep.deployment_id);
    if (planned.size === 0) return true;
    return this.plan.allows(member.dep, member.set);
  }

  /** What taking a group would add now: its eligible members' summed value, and their count. */
  gain(group, positiveOnly) {
    let value = 0;
    let count = 0;
    for (const member of group.members) {
      if (!this.eligible(member, positiveOnly)) continue;
      value += member.value;
      count += 1;
    }
    return { value, count };
  }

  cost(group) {
    let cost = 0;
    for (const item of group.items) cost += this.plan.itemCost(item.ecosystem, item.key, item.release);
    return cost;
  }

  entry(group, positiveOnly) {
    const gain = this.gain(group, positiveOnly);
    const cost = this.cost(group);
    const qualifies = gain.count > 0 && (!positiveOnly || gain.value > 0);
    return qualifies ? {
      group, cost, ratio: gain.value / Math.max(cost, 1),
    } : null;
  }

  /**
   * Takes groups while slots remain, best gain per slot first. A group's gain only changes
   * as its members are planned elsewhere and its cost as its upgrades are, so a popped entry
   * is checked against its current ratio and re-queued when that has changed (lazy greedy).
   * `positiveOnly`: count and plan only the members whose upgrades are worth making.
   */
  take(positiveOnly) {
    const { plan } = this;
    const heap = new GroupHeap();
    const queue = (group) => {
      const entry = this.entry(group, positiveOnly);
      if (entry) heap.push(entry);
    };
    for (const group of this.groups) if (!group.taken) queue(group);
    while (plan.used < plan.slots && heap.size > 0) {
      const popped = heap.pop();
      if (popped.group.taken) continue;
      const entry = this.entry(popped.group, positiveOnly);
      if (!entry || entry.cost > plan.slots - plan.used) continue;
      if (entry.ratio !== popped.ratio) {
        heap.push(entry);
        continue;
      }
      const newlyPlanned = entry.group.items.filter((item) => !plan.isPlanned(item.key, item.release));
      this.takeGroup(entry.group, positiveOnly);
      for (const item of newlyPlanned) {
        for (const group of this.byItem.get(item.id) || []) if (!group.taken) queue(group);
      }
    }
  }

  takeGroup(group, positiveOnly) {
    group.taken = true;
    for (const member of group.members) {
      if (this.plan.used + this.plan.setCost(member.dep, member.set) > this.plan.slots) continue;
      if (this.eligible(member, positiveOnly)) this.plan.addSet(member.dep, member.set);
    }
  }

  /**
   * Deployments join upgrades already on the plan, which cost no slot, the most valuable
   * first. `positiveOnly`: only when that is worth making.
   */
  joinFree(positiveOnly) {
    const choices = [];
    for (const group of this.groups) {
      if (this.cost(group) !== 0) continue;
      for (const member of group.members) {
        if (this.eligible(member, positiveOnly)) choices.push({ group, member });
      }
    }
    choices.sort((a, b) => (b.member.value - a.member.value)
      || compareStrings(a.member.dep.deployment_id, b.member.dep.deployment_id)
      || compareStrings(a.group.id, b.group.id));
    for (const { member } of choices) {
      if (this.eligible(member, positiveOnly)) this.plan.addSet(member.dep, member.set);
    }
  }
}

/**
 * Rule 4, exactly: while slots remain, every deployment and package with an open exposure
 * that some set of upgrades of the deployment could close, joining the plan under rule 3,
 * gets the first such set found, preferring upgrades already on the plan, then the most
 * valuable. Once a package is upgraded its other exposures on the deployment are settled.
 * Repeats until a pass adds nothing, since upgrades planned for one package can make
 * another's set cost fewer slots.
 */
function fillRuleFour(planning, plan) {
  const listed = [];
  for (const dep of eligibleDeployments(planning.state, planning.day)) {
    for (const [key, open] of planning.exposuresByPackage(dep)) {
      // Rule 4 counts only exposures not accepted on the plan's day (spec stage 4).
      const exposures = open.filter((exposure) => planning.isOwed(dep, exposure));
      if (exposures.length === 0) continue;
      const weight = exposures.reduce((sum, e) => sum + planning.state.weight(dep, e, planning.day), 0);
      // What closes them is worked out when first searched: most are planned by then.
      listed.push({
        dep, key, exposures, closers: null, weight,
      });
    }
  }
  listed.sort((a, b) => (b.weight - a.weight) || compareStrings(a.dep.deployment_id, b.dep.deployment_id)
    || compareStrings(a.key, b.key));
  const hopeless = new Set();
  const guess = { found: true };
  let added = true;
  while (added) {
    added = false;
    for (const item of listed) {
      if (plan.used >= plan.slots) return;
      const { dep, key } = item;
      if (hopeless.has(item) || plan.has(dep.deployment_id, key)) continue;
      if (item.closers === null) item.closers = closersOfAny(planning, dep, item.exposures);
      const { closers } = item;
      if (closers.length === 0) {
        hopeless.add(item);
        continue;
      }
      const found = exactSet({
        dep,
        planned: plan.plannedFor(dep.deployment_id),
        key,
        targets: closers,
        newer: (key) => planning.newer(dep, key),
        graphs: planning.graphs,
        catalogue: planning.catalogue,
        cost: (key, release) => plan.itemCost(dep.packages.get(key).ecosystem, key, release),
        leastCost: (key, allows) => plan.leastCost(dep.packages.get(key).ecosystem, key, allows),
        mostCost: 1,
        budget: plan.slots - plan.used,
        rank: rankFor(planning, plan, dep),
      }, guess);
      if (found.set) {
        plan.addSet(dep, found.set);
        added = true;
      } else if (!found.costLimited) {
        hopeless.add(item);
      }
    }
  }
}

/**
 * A set as searchUpgradeSet finds one, exactly: briefly that way (two or three times), then by
 * findUpgradeSet. `guess.found`, kept by the caller from one search to the next, says whether
 * the last found a set.
 */
function exactSet(options, guess = { found: false }) {
  // After a set was found, the next is likely found too, and then narrowing all the way for
  // the key (to set its targets aside) is wasted.
  if (guess.found) {
    const first = searchUpgradeSet({
      ...options, narrowNear: true, nearFirst: true, maxNarrowings: QUICK_NARROWINGS,
    });
    guess.found = first.set !== null;
    if (!first.visitLimited) return first;
    // A search that ran out of branches narrowing near the key's branches nearly always
    // runs out again narrowing near from the key on, so it narrows all the way instead.
    const found = setAllTheWay(options);
    guess.found = found.set !== null;
    return found;
  }
  const found = setFromScratch(options);
  guess.found = found.set !== null;
  return found;
}

function setFromScratch(options) {
  const near = searchUpgradeSet({ ...options, narrowNear: true, maxNarrowings: QUICK_NARROWINGS });
  if (!near.visitLimited) return near;
  return setAllTheWay(options);
}

/** A set as searchUpgradeSet finds one narrowing all the way: briefly, then by findUpgradeSet. */
function setAllTheWay(options) {
  const quick = searchUpgradeSet({ ...options, maxNarrowings: QUICK_NARROWINGS });
  return quick.visitLimited ? findUpgradeSet(options) : quick;
}

/** A set as smallestUpgradeSet finds one, exactly: briefly that way, then by fewestUpgradeSet. */
function exactFewest(options) {
  const quick = smallestUpgradeSet({ ...options, maxNarrowings: QUICK_NARROWINGS });
  return quick.visitLimited ? fewestUpgradeSet(options) : quick;
}

/**
 * How a rule-4 search of `dep` orders upgrades while the plan stays as it is: slots already
 * on the plan first, then the most valuable. Looks up each package's values once.
 */
function rankFor(planning, plan, dep) {
  const byKey = new Map();
  return (key, release) => {
    let known = byKey.get(key);
    if (!known) {
      known = { ecosystem: dep.packages.get(key).ecosystem, ...planning.values(dep, key) };
      byKey.set(key, known);
    }
    const value = known.value[known.matrix.position.get(release)];
    return NEW_SLOT_RANK * plan.itemCost(known.ecosystem, key, release) - value;
  };
}

/**
 * Improved policy. Values each deployment's possible upgrades over the days until it can
 * next be planned plus LOOKAHEAD_DAYS, then fills the slots with the upgrades worth the most
 * per slot, where one slot moves every deployment of a shared-slot package to the same version
 * and a set of upgrades that keeps requirements holding counts the slots it adds. Deployments
 * then join upgrades already planned for free. While slots remain, every other open exposure
 * that can be closed is planned too (rule 4), joining planned upgrades first.
 */
function weightedPlan(state, day, slots, cache) {
  // Every upgrade takes a slot until one is planned, so no slots means no upgrades (rule 3).
  if (slots === 0) return [];
  const planning = new Planning(state, day, cache);
  const plan = new PlanBuilder(slots);
  const chooser = new GroupChooser(buildGroups(planning, collectCandidates(planning, slots)), plan);
  chooser.take(true);
  chooser.joinFree(true);
  if (plan.used < plan.slots) {
    chooser.joinFree(false);
    chooser.take(false);
  }
  chooser.joinFree(true);
  fillRuleFour(planning, plan);
  return plan.upgrades;
}

function makePlanner(policyName) {
  if (!POLICIES.includes(policyName)) {
    throw new Error(`unknown plan policy "${policyName}"; expected one of ${POLICIES.join(', ')}`);
  }
  // One cache per State object, so a reset or import never sees another state's matrices.
  const caches = new WeakMap();
  const cacheOf = (state) => {
    if (!caches.has(state)) caches.set(state, new Map());
    return caches.get(state);
  };
  const plan = policyName === 'baseline' ? baselinePlan : weightedPlan;
  return {
    name: policyName,
    plan(state, day, slots) {
      return plan(state, day, slots, cacheOf(state));
    },
    /** Work any plan of `state` starts with, to do ahead in steps (see Preparation). */
    prepare(state) {
      const cache = cacheOf(state);
      if (!cache.has(PREPARATION)) cache.set(PREPARATION, new Preparation(state, cache));
      return cache.get(PREPARATION);
    },
  };
}

module.exports = { makePlanner, POLICIES };
