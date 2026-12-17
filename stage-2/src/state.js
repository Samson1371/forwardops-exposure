'use strict';

const { parseVersion, compareVersions, insideAnyRange } = require('./versions');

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

/** The whole service state. Every method that changes it is deterministic. */
class State {
  /** @param reset a validated reset body, or null for the state before any reset */
  constructor(reset) {
    this.highestDay = 0;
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
        packages: new Map(),
        last_scan_day: null,
        exposures: new Map(),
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

  isReleased(pkg, versionText) {
    const entry = this.releases.get(pkg);
    return entry !== undefined && entry.texts.has(versionText);
  }

  /** Released versions of a package, oldest first, as {text, parsed}. */
  releasedVersions(pkg) {
    const entry = this.releases.get(pkg);
    return entry ? entry.list : [];
  }

  addRelease(pkg, versionText) {
    let entry = this.releases.get(pkg);
    if (!entry) {
      entry = { texts: new Set(), list: [] };
      this.releases.set(pkg, entry);
    }
    const parsed = parseVersion(versionText);
    const at = firstIndexNewerThan(entry.list, parsed);
    entry.list.splice(at, 0, { text: versionText, parsed });
    entry.texts.add(versionText);
  }

  // --- advisories ---------------------------------------------------------------------

  advisoriesFor(pkg) {
    return this.advisoriesByPackage.get(pkg) || [];
  }

  /** @param advisory {advisory_id, package, ranges (as given), parsedRanges, severity, likelihood} */
  publishAdvisory(advisory, day) {
    const record = { ...advisory, published_day: day, exploited_day: null };
    this.advisories.set(record.advisory_id, record);
    if (!this.advisoriesByPackage.has(record.package)) this.advisoriesByPackage.set(record.package, []);
    this.advisoriesByPackage.get(record.package).push(record);
    for (const depId of this.deploymentsByPackage.get(record.package) || []) {
      const dep = this.deployments.get(depId);
      const running = dep.packages.get(record.package);
      if (insideAnyRange(running.parsed, record.parsedRanges)) {
        dep.exposures.set(record.advisory_id, openExposure(dep, record, running.text, day));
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

  /** Replaces what a deployment runs and moves its exposures to match (spec §9). */
  applyScan(depId, packages, day) {
    const dep = this.deployments.get(depId);
    for (const pkg of dep.packages.keys()) this.deploymentsByPackage.get(pkg).delete(depId);
    dep.packages = new Map();
    for (const { package: pkg, version } of packages) {
      dep.packages.set(pkg, { text: version, parsed: parseVersion(version) });
      if (!this.deploymentsByPackage.has(pkg)) this.deploymentsByPackage.set(pkg, new Set());
      this.deploymentsByPackage.get(pkg).add(depId);
    }
    dep.last_scan_day = day;
    const exposures = new Map();
    for (const [pkg, running] of dep.packages) {
      for (const advisory of this.advisoriesFor(pkg)) {
        if (!insideAnyRange(running.parsed, advisory.parsedRanges)) continue;
        const continuing = dep.exposures.get(advisory.advisory_id);
        if (continuing) {
          continuing.version = running.text;
          exposures.set(advisory.advisory_id, continuing);
        } else {
          exposures.set(advisory.advisory_id, openExposure(dep, advisory, running.text, day));
        }
      }
    }
    dep.exposures = exposures;
    return dep;
  }

  applyChange(depId, change) {
    const dep = this.deployments.get(depId);
    if (change.criticality !== undefined) dep.criticality = change.criticality;
    if (change.windows !== undefined) dep.windows = change.windows.slice();
    return dep;
  }

  /** Weight of an open exposure on day `day` with the deployment's current values (§11). */
  weight(dep, exposure, day) {
    const advisory = this.advisories.get(exposure.advisory_id);
    let weight = dep.criticality * advisory.severity;
    if (advisory.exploited_day !== null && advisory.exploited_day <= day) weight *= 10;
    if (day > exposure.fix_by) weight *= 5;
    return weight;
  }

  // --- views --------------------------------------------------------------------------

  deploymentView(dep) {
    const names = [...dep.packages.keys()].sort(compareStrings);
    return {
      deployment_id: dep.deployment_id,
      team_id: dep.team_id,
      criticality: dep.criticality,
      windows: dep.windows.slice(),
      packages: names.map((name) => ({ package: name, version: dep.packages.get(name).text })),
      last_scan_day: dep.last_scan_day,
    };
  }

  advisoryView(record) {
    return {
      advisory_id: record.advisory_id,
      package: record.package,
      ranges: record.ranges.map((r) => ({ introduced: r.introduced, fixed: r.fixed })),
      severity: record.severity,
      likelihood: record.likelihood,
      published_day: record.published_day,
      exploited_day: record.exploited_day,
    };
  }

  exposureView(exposure) {
    const advisory = this.advisories.get(exposure.advisory_id);
    return {
      deployment_id: exposure.deployment_id,
      advisory_id: exposure.advisory_id,
      package: exposure.package,
      version: exposure.version,
      opened_day: exposure.opened_day,
      fix_by: exposure.fix_by,
      exploited: advisory.exploited_day !== null,
      overdue: this.highestDay > exposure.fix_by,
    };
  }

  /** Open exposures of a deployment, sorted by advisory id. */
  sortedExposures(dep) {
    return [...dep.exposures.values()].sort((a, b) => compareStrings(a.advisory_id, b.advisory_id));
  }

  summary() {
    const day = this.highestDay;
    let open = 0;
    let overdue = 0;
    let exploitedOpen = 0;
    let risk = 0;
    for (const dep of this.deployments.values()) {
      for (const exposure of dep.exposures.values()) {
        open += 1;
        if (day > exposure.fix_by) overdue += 1;
        if (this.advisories.get(exposure.advisory_id).exploited_day !== null) exploitedOpen += 1;
        risk += this.weight(dep, exposure, day);
      }
    }
    return { day, open_exposures: open, overdue, exploited_open: exploitedOpen, risk };
  }
}

function openExposure(dep, advisory, versionText, day) {
  return {
    deployment_id: dep.deployment_id,
    advisory_id: advisory.advisory_id,
    package: advisory.package,
    version: versionText,
    opened_day: day,
    fix_by: day + fixByOffset(advisory.severity),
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
  State, fixByOffset, inWindows, teamCaller, compareStrings, firstIndexNewerThan,
};
