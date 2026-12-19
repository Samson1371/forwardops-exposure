'use strict';

const { compareVersions } = require('./versions');
const { requirementGraph } = require('./requirements');
const {
  Advisory, Timeline, fixByOffset, lastOnOrBefore,
} = require('./timeline');

const NO_PACKAGES = new Map();
const NO_RECORDS = [];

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

/**
 * Which day a read shows and what it may see: `day` is the day read; `cutoff` the sequence
 * number of the first request it must not see (Infinity: everything accepted so far); `now`
 * whether it reads the exposures holding now.
 */
function readView(day, cutoff, now) {
  return { day, cutoff, now };
}

/** The whole service state. Every method that changes it is deterministic. */
class State {
  /** @param reset a validated reset body, or null for the state before any reset */
  constructor(reset) {
    this.highestDay = 0;
    // Sequence number of the request being applied: requests of the same day are ordered by it.
    this.seq = 0;
    // Each rise of the highest accepted day, {day, seq}: where reads of what was known stop.
    this.raises = [];
    // Reads of the past start here: the highest day of an imported stage-1 or stage-2 document.
    this.historyFloor = 0;
    // Scans and reads of what was known start here: the highest day of any imported
    // earlier-stage document.
    this.importFloor = 0;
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
    // Per package: the advisories not withdrawn, and a count of changes to what they cover.
    this.liveByPackage = new Map();
    this.coverageChanges = new Map();
    // Deployment id -> advisory id -> [{from, until}].
    this.acceptances = new Map();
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
      const timeline = new Timeline(d.deployment_id);
      this.deployments.set(d.deployment_id, {
        deployment_id: d.deployment_id,
        team_id: d.team_id,
        criticality: d.criticality,
        windows: d.windows.slice(),
        // What it runs now: the scan latest in moment order.
        packages: NO_PACKAGES,
        incoming: new Map(),
        via: new Map(),
        last_scan_day: null,
        freezes: [],
        // What the deployment was at the end of each day, for reads of the past.
        settings: [{ day: 0, criticality: d.criticality, windows: d.windows.slice() }],
        // Every scan in moment order, and every package key any of them named.
        scans: [],
        ran: new Set(),
        timeline,
        exposures: timeline.held,
        // Exposure records a late scan replaced, with the sequence number of that scan.
        archives: [],
      });
    }
    this.sortedDeploymentIds = [...this.deployments.keys()].sort(compareStrings);
  }

  // --- moments ------------------------------------------------------------------------

  /** Numbers the request about to be applied. */
  nextMoment() {
    this.seq += 1;
    return this.seq;
  }

  /** Records that a request of `day` was accepted. */
  acceptDay(day) {
    if (day > this.highestDay) {
      this.raises.push({ day, seq: this.seq });
      this.highestDay = day;
    }
  }

  /**
   * The sequence number of the first request accepted with a `day` greater than `known`:
   * a read of what was known at the end of day `known` sees only requests before it.
   */
  cutoffAfter(known) {
    let lo = 0;
    let hi = this.raises.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.raises[mid].day <= known) lo = mid + 1;
      else hi = mid;
    }
    return lo < this.raises.length ? this.raises[lo].seq : Infinity;
  }

  /** The view of a read: now, as of the end of `asOf`, or as `known` then knew that day. */
  view(asOf = null, known = null) {
    if (asOf === null) return readView(this.highestDay, Infinity, true);
    return readView(asOf, known === null ? Infinity : this.cutoffAfter(known), false);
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

  /** The advisories of a package that are not withdrawn, with what they cover now. */
  advisoriesFor(key) {
    return this.liveByPackage.get(key) || NO_RECORDS;
  }

  /** Every advisory of a package ever published, withdrawn ones included. */
  allAdvisoriesFor(key) {
    return this.advisoriesByPackage.get(key) || NO_RECORDS;
  }

  /** Changes whenever what a package's advisories cover changes; planners cache by it. */
  coverageStamp(key) {
    return this.coverageChanges.get(key) || 0;
  }

  coverageChanged(key) {
    this.coverageChanges.set(key, this.coverageStamp(key) + 1);
  }

  /**
   * @param fields {advisory_id, ecosystem, package, ranges (as given), parsedRanges,
   *   severity, likelihood}
   */
  publishAdvisory(fields, day) {
    const key = packageKey(fields.ecosystem, fields.package);
    const advisory = new Advisory(fields, key, day, this.seq);
    this.advisories.set(advisory.advisory_id, advisory);
    for (const index of [this.advisoriesByPackage, this.liveByPackage]) {
      if (!index.has(key)) index.set(key, []);
      index.get(key).push(advisory);
    }
    this.coverageChanged(key);
    this.recheck(advisory, day);
    return advisory;
  }

  /** @param changes {ranges, parsedRanges} and/or {severity} */
  amendAdvisory(advisoryId, changes, day) {
    const advisory = this.advisories.get(advisoryId);
    advisory.amend(changes, day, this.seq);
    if (changes.ranges !== undefined) this.coverageChanged(advisory.key);
    this.recheck(advisory, day);
    return advisory;
  }

  withdrawAdvisory(advisoryId, day) {
    const advisory = this.advisories.get(advisoryId);
    advisory.withdraw(day, this.seq);
    this.liveByPackage.set(advisory.key, this.advisoriesFor(advisory.key).filter((a) => a !== advisory));
    this.coverageChanged(advisory.key);
    this.recheck(advisory, day);
    return advisory;
  }

  /** @param since the day exploitation began, or undefined for the flag's day */
  markExploited(advisoryId, day, since) {
    const advisory = this.advisories.get(advisoryId);
    advisory.exploited_day = since === undefined ? day : since;
    advisory.exploitedSeq = this.seq;
    return advisory;
  }

  /** The current moment's change of an advisory, checked on every deployment running it. */
  recheck(advisory, day) {
    for (const depId of this.deploymentsByPackage.get(advisory.key) || []) {
      this.deployments.get(depId).timeline.check(advisory, day, this.seq);
    }
  }

  // --- deployments --------------------------------------------------------------------

  /**
   * A scan: what the deployment runs from this moment until its next scan in moment order
   * (spec stage 4, "Late scans"). A scan dated before the highest accepted day may fall
   * before moments already applied, so the deployment's exposures are worked out again.
   * @param packages [{ecosystem, package, version (text), parsed}]
   */
  applyScan(depId, packages, day) {
    const dep = this.deployments.get(depId);
    // Its sequence number is the highest yet, so it goes after every scan of its day.
    let at = dep.scans.findIndex((earlier) => earlier.day > day);
    if (at === -1) at = dep.scans.length;
    const { scan, incoming } = this.scanRecord(packages, day, at > 0 ? dep.scans[at - 1] : null);
    for (const key of scan.packages.keys()) dep.ran.add(key);
    dep.scans.splice(at, 0, scan);
    if (at === dep.scans.length - 1) this.runNow(dep, scan, incoming);
    dep.last_scan_day = dep.scans[dep.scans.length - 1].day;
    if (day < this.highestDay) this.rebuild(dep, at);
    else dep.timeline.applyScan(scan, (key) => this.allAdvisoriesFor(key), day, this.seq);
    return dep;
  }

  /**
   * A scan's record: what the deployment runs and each package's `via`. Entries and `via`
   * lists that are the same as in the scan before it are shared with that scan, since a
   * deployment's scans mostly differ in a package or two and every scan is kept.
   * Returns the record and the requirement graph's `incoming`, which only plans of what the
   * deployment runs now need.
   */
  scanRecord(packages, day, previous) {
    const running = new Map();
    for (const entry of packages) {
      const key = packageKey(entry.ecosystem, entry.package);
      const same = previous && previous.packages.get(key);
      running.set(key, same && same.text === entry.version ? same : {
        ecosystem: entry.ecosystem,
        package: entry.package,
        text: entry.version,
        parsed: entry.parsed,
        release: this.findRelease(key, entry.parsed),
      });
    }
    const graph = requirementGraph(running);
    const via = new Map();
    for (const [key, names] of graph.via) {
      const earlier = previous && previous.via.get(key);
      via.set(key, earlier && sameStrings(earlier, names) ? earlier : names);
    }
    return { scan: { day, seq: this.seq, packages: running, via }, incoming: graph.incoming };
  }

  /** Makes `scan` what the deployment runs now. */
  runNow(dep, scan, incoming) {
    for (const key of dep.packages.keys()) this.deploymentsByPackage.get(key).delete(dep.deployment_id);
    dep.packages = scan.packages;
    dep.incoming = incoming;
    dep.via = scan.via;
    for (const key of dep.packages.keys()) {
      if (!this.deploymentsByPackage.has(key)) this.deploymentsByPackage.set(key, new Set());
      this.deploymentsByPackage.get(key).add(dep.deployment_id);
    }
  }

  /**
   * Works out a deployment's exposures again after a late scan, `dep.scans[at]` of day D,
   * from every moment that concerns it: its scans, and the publication, amendments and
   * withdrawal of every advisory of a package it ran. Only scans come late, so every other
   * moment of day D or before came before this one: the timeline as it stood at the end of
   * day D is what those moments build, and only the late scan and later days are applied.
   * The records it had are kept for reads of what was known before this request.
   */
  rebuild(dep, at) {
    // A read of what was known reads the records of before the first late scan at or after
    // its cutoff (see recordsFor), and every cutoff is where the highest day rose. So of the
    // late scans between two rises, only the first one's records can ever be read.
    const last = dep.archives[dep.archives.length - 1];
    const lastRise = this.raises.length > 0 ? this.raises[this.raises.length - 1].seq : 0;
    if (!last || last.seq < lastRise) dep.archives.push({ seq: this.seq, records: dep.timeline.records });
    const { day } = dep.scans[at];
    const moments = dep.scans.slice(at).map((scan) => ({ day: scan.day, seq: scan.seq, scan }));
    for (const key of dep.ran) {
      for (const advisory of this.allAdvisoriesFor(key)) {
        for (const revision of advisory.revisions) {
          if (revision.day > day) moments.push({ day: revision.day, seq: revision.seq, advisory });
        }
        if (advisory.withdrawn && advisory.withdrawn.day > day) moments.push({ ...advisory.withdrawn, advisory });
      }
    }
    moments.sort((a, b) => (a.day - b.day) || (a.seq - b.seq));
    const timeline = dep.timeline.asOfEndOf(day, at > 0 ? dep.scans[at - 1] : null);
    const advisoriesFor = (key) => this.allAdvisoriesFor(key);
    for (const moment of moments) {
      if (moment.scan) timeline.applyScan(moment.scan, advisoriesFor, moment.day, moment.seq);
      else if (timeline.scan) timeline.check(moment.advisory, moment.day, moment.seq);
    }
    dep.timeline = timeline;
    dep.exposures = timeline.held;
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

  // --- accepted risk ------------------------------------------------------------------

  addAcceptance(depId, advisoryId, from, until) {
    if (!this.acceptances.has(depId)) this.acceptances.set(depId, new Map());
    const byAdvisory = this.acceptances.get(depId);
    if (!byAdvisory.has(advisoryId)) byAdvisory.set(advisoryId, []);
    byAdvisory.get(advisoryId).push({ from, until });
  }

  /** The highest `until` among the acceptances of the pair covering `day`, or null. */
  acceptedUntil(depId, advisoryId, day) {
    // Plans ask this of every open exposure, and most deployments have no acceptances.
    const byAdvisory = this.acceptances.get(depId);
    if (byAdvisory === undefined) return null;
    let until = null;
    for (const acceptance of byAdvisory.get(advisoryId) || NO_RECORDS) {
      if (acceptance.from <= day && day <= acceptance.until && (until === null || acceptance.until > until)) {
        ({ until } = acceptance);
      }
    }
    return until;
  }

  // --- weights ------------------------------------------------------------------------

  /**
   * Weight of an exposure on day `day` (§11): 0 on a day it is accepted, else criticality
   * times the advisory's severity of that day, x10 once exploited, x5 past fix-by.
   */
  weightOn(dep, exposure, day, criticality, exploitedDay) {
    if (this.acceptedUntil(dep.deployment_id, exposure.advisory_id, day) !== null) return 0;
    const severity = exposure.advisory.severityOn(day);
    let weight = criticality * severity;
    if (exploitedDay !== null && exploitedDay <= day) weight *= 10;
    if (day > exposure.opened_day + fixByOffset(severity)) weight *= 5;
    return weight;
  }

  /** Weight of an open exposure on day `day`, a plan's day, with today's criticality. */
  weight(dep, exposure, day) {
    return this.weightOn(dep, exposure, day, dep.criticality, exposure.advisory.exploited_day);
  }

  // --- views --------------------------------------------------------------------------

  /** The deployment as it stands, or as it stood at the end of day `asOf` when given. */
  deploymentView(dep, asOf = null) {
    const settings = asOf === null ? dep : lastOnOrBefore(dep.settings, asOf);
    let packages = dep.packages;
    let lastScanDay = dep.last_scan_day;
    if (asOf !== null) {
      const scan = lastOnOrBefore(dep.scans, asOf);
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

  advisoryView(advisory) {
    return {
      advisory_id: advisory.advisory_id,
      ecosystem: advisory.ecosystem,
      package: advisory.package,
      ranges: advisory.ranges.map((r) => ({ introduced: r.introduced, fixed: r.fixed })),
      severity: advisory.severity,
      likelihood: advisory.likelihood,
      published_day: advisory.published_day,
      exploited_day: advisory.exploited_day,
      amended_day: advisory.amended_day,
      withdrawn_day: advisory.withdrawn_day,
    };
  }

  /** An exposure as a read with `view` shows it (spec stage 4, rule 5 and accepted risk). */
  exposureView(exposure, view) {
    const { day } = view;
    const { version, via } = exposure.on(day);
    const fixBy = exposure.fixByOn(day);
    const exploitedDay = exposure.advisory.exploitedDayKnownBefore(view.cutoff);
    const acceptedUntil = this.acceptedUntil(exposure.deployment_id, exposure.advisory_id, day);
    return {
      deployment_id: exposure.deployment_id,
      advisory_id: exposure.advisory_id,
      ecosystem: exposure.ecosystem,
      package: exposure.package,
      version,
      via: via.slice(),
      opened_day: exposure.opened_day,
      fix_by: fixBy,
      exploited: exploitedDay !== null && exploitedDay <= day,
      overdue: day > fixBy && acceptedUntil === null,
      accepted_until: acceptedUntil,
    };
  }

  /**
   * The deployment's exposure records as a read with `view` sees them: those of before the
   * first late scan of the deployment it must not see, else the current ones.
   */
  recordsFor(dep, view) {
    if (view.cutoff !== Infinity) {
      const archive = dep.archives.find((kept) => kept.seq >= view.cutoff);
      if (archive) return archive.records;
    }
    return dep.timeline.records;
  }

  /** Whether a read with `view` can find any exposure of the deployment. */
  mayHaveExposures(dep, view) {
    return view.now ? dep.exposures.size > 0 : this.recordsFor(dep, view).length > 0;
  }

  /** Exposures of a deployment a read with `view` shows, sorted by advisory id. */
  sortedExposures(dep, view) {
    const shown = view.now
      ? [...dep.exposures.values()]
      : this.recordsFor(dep, view).filter((exposure) => exposure.heldOn(view.day));
    return shown.sort((a, b) => compareStrings(a.advisory_id, b.advisory_id));
  }

  /** Marks the state as possibly changed by a request, so nothing kept about it is reused. */
  changed() {
    this.changes += 1;
  }

  /** The summary of §11 for a read with `view` (see view()). */
  summary(view) {
    if (!view.now) return this.summaryOn(view);
    if (!this.todaysSummary || this.todaysSummary.changes !== this.changes) {
      this.todaysSummary = { changes: this.changes, summary: this.summaryOn(view) };
    }
    return { ...this.todaysSummary.summary };
  }

  summaryOn(view) {
    const { day } = view;
    let open = 0;
    let overdue = 0;
    let exploitedOpen = 0;
    let risk = 0;
    for (const dep of this.deployments.values()) {
      if (!this.mayHaveExposures(dep, view)) continue;
      const { criticality } = lastOnOrBefore(dep.settings, day);
      for (const exposure of this.sortedExposures(dep, view)) {
        const exploitedDay = exposure.advisory.exploitedDayKnownBefore(view.cutoff);
        const accepted = this.acceptedUntil(dep.deployment_id, exposure.advisory_id, day) !== null;
        open += 1;
        if (day > exposure.fixByOn(day) && !accepted) overdue += 1;
        if (exploitedDay !== null && exploitedDay <= day) exploitedOpen += 1;
        risk += this.weightOn(dep, exposure, day, criticality, exploitedDay);
      }
    }
    return {
      day, open_exposures: open, overdue, exploited_open: exploitedOpen, risk,
    };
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

function sameStrings(a, b) {
  return a.length === b.length && a.every((item, i) => item === b[i]);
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
