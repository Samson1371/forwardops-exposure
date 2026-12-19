'use strict';

const { compareVersions, insideAnyRange } = require('./versions');
const { requirementGraph } = require('./requirements');

const NO_PACKAGES = new Map();

/** Days from opening to fix-by, by advisory severity (spec §9). */
function fixByOffset(severity) {
  if (severity >= 90) return 7;
  if (severity >= 70) return 30;
  if (severity >= 40) return 90;
  return 180;
}

function inWindows(windows, day) {
  return windows.includes(day % 7);
}

function teamCaller(teamId) {
  return `team:${teamId}`;
}

/** A package is its ecosystem and its name together; package names never hold "/". */
function packageKey(ecosystem, name) {
  return `${ecosystem}/${name}`;
}

/** The whole service state. Every method that changes it is deterministic. */
class State {
  /** @param reset a validated reset body, or null for the state before any reset */
  constructor(reset) {
    this.highestDay = 0;
    // Reads of the past start here: the highest day of an imported earlier-stage document.
    this.historyFloor = 0;
    this.teams = new Set();
    this.tokenOwner = new Map();
    this.currentToken = new Map();
    this.everHeld = new Set();
    this.deployments = new Map();
    this.sortedDeploymentIds = [];
    this.deploymentsByPackage = new Map();
    this.releases = new Map();
    this.advisories = new Map();
    this.advisoriesByPackage = new Map();
    this.plans = new Map();
    this.idempotency = new Map();
    // Counts the requests run against the state (see changed), which the summary of today
    // is kept for: it reads every exposure, and reads of it can queue behind a plan.
    this.changes = 0;
    this.todaysSummary = null;
    if (reset) this.loadReset(reset);
  }

  loadReset(reset) {
    this.giveToken('feed', reset.feed_token);
    this.giveToken('scanner', reset.scanner_token);
    this.giveToken('ops', reset.ops_token);
    for (const team of reset.teams) {
      this.teams.add(team.team_id);
      this.giveToken(teamCaller(team.team_id), team.token);
    }
    for (const d of reset.deployments) {
      this.deployments.set(d.deployment_id, {
        deployment_id: d.deployment_id,
        team_id: d.team_id,
        criticality: d.criticality,
        windows: d.windows.slice(),
        packages: NO_PACKAGES,
        incoming: new Map(),
        via: new Map(),
        last_scan_day: null,
        exposures: new Map(),
        freezes: [],
        // What the deployment was at the end of each day, for reads of the past.
        settings: [{ day: 0, criticality: d.criticality, windows: d.windows.slice() }],
        scans: [],
        history: [],
      });
    }
    this.sortedDeploymentIds = [...this.deployments.keys()].sort(compareStrings);
  }

  // --- callers and tokens -------------------------------------------------------------

  callerForToken(token) {
    return this.tokenOwner.get(token);
  }

  isTokenTaken(token) {
    return this.everHeld.has(token);
  }

  giveToken(caller, token) {
    const old = this.currentToken.get(caller);
    if (old !== undefined) this.tokenOwner.delete(old);
    this.currentToken.set(caller, token);
    this.tokenOwner.set(token, caller);
    this.everHeld.add(token);
  }

  // --- releases -----------------------------------------------------------------------

  /** The release that is the same version as `parsed`, however written, or undefined. */
  findRelease(key, parsed) {
    const list = this.releasedVersions(key);
    const at = firstIndexNewerThan(list, parsed);
    if (at > 0 && compareVersions(list[at - 1].parsed, parsed) === 0) return list[at - 1];
    return undefined;
  }

  /** Released versions of a package, oldest first, as {text, parsed, yanked, requires}. */
  releasedVersions(key) {
    const entry = this.releases.get(key);
    return entry ? entry.list : [];
  }

  /** @param requires [{key, parsed}]: the packages the release requires and their ranges */
  addRelease(key, versionText, parsed, requires) {
    let entry = this.releases.get(key);
    if (!entry) {
      entry = { list: [], yanks: 0 };
      this.releases.set(key, entry);
    }
    const at = firstIndexNewerThan(entry.list, parsed);
    const release = {
      text: versionText, parsed, yanked: false, requires,
    };
    entry.list.splice(at, 0, release);
    return release;
  }

  yank(key, release) {
    release.yanked = true;
    this.releases.get(key).yanks += 1;
  }

  /** Changes whenever any release is added or yanked (both only ever grow). */
  allReleasesStamp() {
    let count = 0;
    let yanks = 0;
    for (const entry of this.releases.values()) {
      count += entry.list.length;
      yanks += entry.yanks;
    }
    return `${count}:${yanks}`;
  }

  /** Changes whenever a package's releases or yanks change; planners cache by it. */
  releaseStamp(key) {
    const entry = this.releases.get(key);
    return entry ? `${entry.list.length}:${entry.yanks}` : '0:0';
  }

  // --- advisories ---------------------------------------------------------------------

  advisoriesFor(key) {
    return this.advisoriesByPackage.get(key) || [];
  }

  /**
   * @param advisory {advisory_id, ecosystem, package, ranges (as given), parsedRanges,
   *   severity, likelihood}
   */
  publishAdvisory(advisory, day) {
    const key = packageKey(advisory.ecosystem, advisory.package);
    const record = { ...advisory, key, published_day: day, exploited_day: null };
    this.advisories.set(record.advisory_id, record);
    if (!this.advisoriesByPackage.has(key)) this.advisoriesByPackage.set(key, []);
    this.advisoriesByPackage.get(key).push(record);
    for (const depId of this.deploymentsByPackage.get(key) || []) {
      const dep = this.deployments.get(depId);
      const running = dep.packages.get(key);
      if (insideAnyRange(running.parsed, record.parsedRanges)) {
        const exposure = openExposure(dep, record, running.text, day);
        dep.exposures.set(record.advisory_id, exposure);
        dep.history.push(exposure);
      }
    }
    return record;
  }

  markExploited(advisoryId, day) {
    const record = this.advisories.get(advisoryId);
    record.exploited_day = day;
    return record;
  }

  // --- deployments --------------------------------------------------------------------

  /**
   * Replaces what a deployment runs and moves its exposures to match (spec §9).
   * @param packages [{ecosystem, package, version (text), parsed}]
   */
  applyScan(depId, packages, day) {
    const dep = this.deployments.get(depId);
    for (const key of dep.packages.keys()) this.deploymentsByPackage.get(key).delete(depId);
    dep.packages = new Map();
    for (const entry of packages) {
      const key = packageKey(entry.ecosystem, entry.package);
      dep.packages.set(key, {
        ecosystem: entry.ecosystem,
        package: entry.package,
        text: entry.version,
        parsed: entry.parsed,
        release: this.findRelease(key, entry.parsed),
      });
      if (!this.deploymentsByPackage.has(key)) this.deploymentsByPackage.set(key, new Set());
      this.deploymentsByPackage.get(key).add(depId);
    }
    const graph = requirementGraph(dep.packages);
    dep.incoming = graph.incoming;
    dep.via = graph.via;
    dep.last_scan_day = day;
    recordForDay(dep.scans, { day, packages: dep.packages, via: dep.via });
    const exposures = new Map();
    for (const [key, running] of dep.packages) {
      for (const advisory of this.advisoriesFor(key)) {
        if (!insideAnyRange(running.parsed, advisory.parsedRanges)) continue;
        const continuing = dep.exposures.get(advisory.advisory_id);
        if (continuing) {
          // The same object stays in dep.history, so its version is only the current one;
          // reads of a past day take the version from that day's scan record instead.
          continuing.version = running.text;
          exposures.set(advisory.advisory_id, continuing);
        } else {
          const exposure = openExposure(dep, advisory, running.text, day);
          exposures.set(advisory.advisory_id, exposure);
          dep.history.push(exposure);
        }
      }
    }
    for (const [advisoryId, exposure] of dep.exposures) {
      if (!exposures.has(advisoryId)) exposure.closed_day = day;
    }
    dep.exposures = exposures;
    return dep;
  }

  applyChange(depId, change, day) {
    const dep = this.deployments.get(depId);
    if (change.criticality !== undefined) dep.criticality = change.criticality;
    if (change.windows !== undefined) dep.windows = change.windows.slice();
    recordForDay(dep.settings, { day, criticality: dep.criticality, windows: dep.windows.slice() });
    return dep;
  }

  addFreeze(depId, from, until) {
    this.deployments.get(depId).freezes.push({ from, until });
  }

  /** Whether a plan for `day` may upgrade the deployment: in its windows and not frozen. */
  isPlannable(dep, day) {
    return inWindows(dep.windows, day) && !dep.freezes.some((f) => f.from <= day && day <= f.until);
  }

  /** Weight of an open exposure on day `day` (§11), by default with today's criticality. */
  weight(dep, exposure, day, criticality = dep.criticality) {
    const advisory = this.advisories.get(exposure.advisory_id);
    let weight = criticality * advisory.severity;
    if (advisory.exploited_day !== null && advisory.exploited_day <= day) weight *= 10;
    if (day > exposure.fix_by) weight *= 5;
    return weight;
  }

  // --- views --------------------------------------------------------------------------

  /** The deployment as it stands, or as it stood at the end of day `asOf` when given. */
  deploymentView(dep, asOf = null) {
    const settings = asOf === null ? dep : recordOn(dep.settings, asOf);
    const scan = asOf === null ? null : recordOn(dep.scans, asOf);
    let packages = dep.packages;
    let lastScanDay = dep.last_scan_day;
    if (asOf !== null) {
      packages = scan ? scan.packages : NO_PACKAGES;
      lastScanDay = scan ? scan.day : null;
    }
    const running = [...packages.values()].sort(
      (a, b) => compareStrings(a.ecosystem, b.ecosystem) || compareStrings(a.package, b.package),
    );
    return {
      deployment_id: dep.deployment_id,
      team_id: dep.team_id,
      criticality: settings.criticality,
      windows: settings.windows.slice(),
      packages: running.map((p) => ({ ecosystem: p.ecosystem, package: p.package, version: p.text })),
      last_scan_day: lastScanDay,
    };
  }

  advisoryView(record) {
    return {
      advisory_id: record.advisory_id,
      ecosystem: record.ecosystem,
      package: record.package,
      ranges: record.ranges.map((r) => ({ introduced: r.introduced, fixed: r.fixed })),
      severity: record.severity,
      likelihood: record.likelihood,
      published_day: record.published_day,
      exploited_day: record.exploited_day,
    };
  }

  /**
   * An exposure as it stands, or as it stood at the end of day `asOf`: its version and `via`
   * are those of the deployment's latest scan up to that day.
   */
  exposureView(dep, exposure, asOf = null) {
    const advisory = this.advisories.get(exposure.advisory_id);
    const day = asOf === null ? this.highestDay : asOf;
    let { version } = exposure;
    let via = dep.via.get(exposure.key) || [];
    if (asOf !== null) {
      const scan = recordOn(dep.scans, asOf);
      const running = scan && scan.packages.get(exposure.key);
      if (running) {
        version = running.text;
        via = scan.via.get(exposure.key) || [];
      }
    }
    return {
      deployment_id: exposure.deployment_id,
      advisory_id: exposure.advisory_id,
      ecosystem: exposure.ecosystem,
      package: exposure.package,
      version,
      via: via.slice(),
      opened_day: exposure.opened_day,
      fix_by: exposure.fix_by,
      exploited: advisory.exploited_day !== null && advisory.exploited_day <= day,
      overdue: day > exposure.fix_by,
    };
  }

  /**
   * Exposures of a deployment sorted by advisory id: those open now, or those open at the
   * end of day `asOf` (opened by then and not closed by then).
   */
  sortedExposures(dep, asOf = null) {
    const open = asOf === null
      ? [...dep.exposures.values()]
      : dep.history.filter((e) => e.opened_day <= asOf && (e.closed_day === null || e.closed_day > asOf));
    return open.sort((a, b) => compareStrings(a.advisory_id, b.advisory_id));
  }

  /** The summary of §11, now or as of the end of day `asOf` with that day's weights. */
  /** Marks the state as possibly changed by a request, so nothing kept about it is reused. */
  changed() {
    this.changes += 1;
  }

  summary(asOf = null) {
    if (asOf !== null) return this.summaryOn(asOf);
    if (!this.todaysSummary || this.todaysSummary.changes !== this.changes) {
      this.todaysSummary = { changes: this.changes, summary: this.summaryOn(null) };
    }
    return { ...this.todaysSummary.summary };
  }

  summaryOn(asOf) {
    const day = asOf === null ? this.highestDay : asOf;
    let open = 0;
    let overdue = 0;
    let exploitedOpen = 0;
    let risk = 0;
    for (const dep of this.deployments.values()) {
      const criticality = asOf === null ? dep.criticality : recordOn(dep.settings, asOf).criticality;
      for (const exposure of this.sortedExposures(dep, asOf)) {
        const exploitedDay = this.advisories.get(exposure.advisory_id).exploited_day;
        open += 1;
        if (day > exposure.fix_by) overdue += 1;
        if (exploitedDay !== null && exploitedDay <= day) exploitedOpen += 1;
        risk += this.weight(dep, exposure, day, criticality);
      }
    }
    return { day, open_exposures: open, overdue, exploited_open: exploitedOpen, risk };
  }
}

/**
 * Appends a day's record to a list kept in day order; a later record of the same day
 * replaces it, since reads of the past see the end of each day.
 */
function recordForDay(list, record) {
  const last = list[list.length - 1];
  if (last && last.day === record.day) list[list.length - 1] = record;
  else list.push(record);
}

/** The last record of a day-ordered list on or before `day`, or null. */
function recordOn(list, day) {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].day <= day) lo = mid + 1;
    else hi = mid;
  }
  return lo > 0 ? list[lo - 1] : null;
}

function openExposure(dep, advisory, versionText, day) {
  return {
    deployment_id: dep.deployment_id,
    advisory_id: advisory.advisory_id,
    ecosystem: advisory.ecosystem,
    package: advisory.package,
    key: advisory.key,
    version: versionText,
    opened_day: day,
    fix_by: day + fixByOffset(advisory.severity),
    closed_day: null,
  };
}

/** Plain character-by-character comparison, never locale-aware. */
function compareStrings(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/** Index of the first entry in an ascending {parsed} list that is newer than `version`. */
function firstIndexNewerThan(list, version) {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (compareVersions(list[mid].parsed, version) <= 0) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

module.exports = {
  State, fixByOffset, inWindows, teamCaller, packageKey, compareStrings, firstIndexNewerThan,
};
