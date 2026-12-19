'use strict';

const { insideAnyRange } = require('./versions');

/** Days from opening to fix-by, by advisory severity (spec §9). */
function fixByOffset(severity) {
  if (severity >= 90) return 7;
  if (severity >= 70) return 30;
  if (severity >= 40) return 90;
  return 180;
}

/**
 * Whether moment (dayA, seqA) is at or before moment (dayB, seqB). Requests are ordered by
 * `day`, and requests of the same day by the order the service accepted them (`seq`).
 */
function atOrBefore(dayA, seqA, dayB, seqB) {
  return dayA < dayB || (dayA === dayB && seqA <= seqB);
}

/** The last entry of a list kept in day order whose `day` is at most `day`, or null. */
function lastOnOrBefore(list, day) {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].day <= day) lo = mid + 1;
    else hi = mid;
  }
  return lo > 0 ? list[lo - 1] : null;
}

/**
 * An advisory and its history: what it covered and how severe it was from each moment on
 * (its publication, then each amendment), and when it was withdrawn.
 */
class Advisory {
  /**
   * @param fields {advisory_id, ecosystem, package, ranges (as given), parsedRanges,
   *   severity, likelihood}
   */
  constructor(fields, key, day, seq) {
    this.advisory_id = fields.advisory_id;
    this.ecosystem = fields.ecosystem;
    this.package = fields.package;
    this.key = key;
    this.likelihood = fields.likelihood;
    this.published_day = day;
    this.revisions = [{
      day, seq, ranges: fields.ranges, parsedRanges: fields.parsedRanges, severity: fields.severity,
    }];
    this.amended_day = null;
    this.withdrawn = null;
    this.exploited_day = null;
    // When the flag was accepted: reads of what was known before then do not see it.
    this.exploitedSeq = null;
  }

  get current() {
    return this.revisions[this.revisions.length - 1];
  }

  get ranges() {
    return this.current.ranges;
  }

  get parsedRanges() {
    return this.current.parsedRanges;
  }

  get severity() {
    return this.current.severity;
  }

  get withdrawn_day() {
    return this.withdrawn === null ? null : this.withdrawn.day;
  }

  /** From this moment on, `changes` ({ranges, parsedRanges} and/or {severity}) apply. */
  amend(changes, day, seq) {
    this.revisions.push({ ...this.current, ...changes, day, seq });
    this.amended_day = day;
  }

  withdraw(day, seq) {
    this.withdrawn = { day, seq };
  }

  /** The parsed ranges the advisory covers at a moment, or null when it covers nothing. */
  rangesAt(day, seq) {
    if (this.withdrawn && atOrBefore(this.withdrawn.day, this.withdrawn.seq, day, seq)) return null;
    for (let i = this.revisions.length - 1; i >= 0; i -= 1) {
      const revision = this.revisions[i];
      if (atOrBefore(revision.day, revision.seq, day, seq)) return revision.parsedRanges;
    }
    return null;
  }

  /** Its severity at the end of `day` (rule 5 as stage 4 restates it). */
  severityOn(day) {
    const revision = lastOnOrBefore(this.revisions, day);
    return (revision || this.revisions[0]).severity;
  }

  /** The exploited day as known to a read that sees requests accepted before `cutoff`. */
  exploitedDayKnownBefore(cutoff) {
    return this.exploitedSeq !== null && this.exploitedSeq < cutoff ? this.exploited_day : null;
  }
}

/**
 * One exposure of a deployment to an advisory: from its first moment (`opened_day`) to the
 * moment it stops holding (`closed_day`, null while it holds), with the version the deployment
 * ran and the packages it came in through (`via`) from each day on.
 */
class ExposureRecord {
  constructor(deploymentId, advisory, day) {
    this.deployment_id = deploymentId;
    this.advisory_id = advisory.advisory_id;
    this.ecosystem = advisory.ecosystem;
    this.package = advisory.package;
    this.key = advisory.key;
    this.advisory = advisory;
    this.opened_day = day;
    this.closed_day = null;
    this.changes = [];
  }

  /** The fix-by day with the advisory's severity now, which plans weigh. */
  get fix_by() {
    return this.fixByOn(Infinity);
  }

  fixByOn(day) {
    return this.opened_day + fixByOffset(this.advisory.severityOn(day));
  }

  get latest() {
    return this.changes[this.changes.length - 1];
  }

  /** {version, via} at the end of `day`. */
  on(day) {
    return lastOnOrBefore(this.changes, day) || this.changes[0];
  }

  /** Whether the exposure holds at the end of `day`. */
  heldOn(day) {
    return this.opened_day <= day && (this.closed_day === null || this.closed_day > day);
  }

  /** Records what the deployment runs from `day` on; a later change of the same day wins. */
  note(day, version, via) {
    const last = this.latest;
    if (last && last.version === version && sameList(last.via, via)) return;
    const change = { day, version, via };
    if (last && last.day === day) this.changes[this.changes.length - 1] = change;
    else this.changes.push(change);
  }
}

function sameList(a, b) {
  return a.length === b.length && a.every((item, i) => item === b[i]);
}

/**
 * A deployment's exposures worked out moment by moment: each scan replaces what it runs, and
 * each change of an advisory (publication, amendment, withdrawal) is checked against what it
 * runs at that moment. Rebuilding one from all its moments gives the same records as applying
 * them as they arrive.
 */
class Timeline {
  constructor(deploymentId) {
    this.deploymentId = deploymentId;
    this.scan = null;
    // Advisory id -> the exposure holding now; and every exposure ever, in opening order.
    this.held = new Map();
    this.records = [];
  }

  /** A scan at moment (day, seq): `advisoriesFor(key)` lists every advisory of a package. */
  applyScan(scan, advisoriesFor, day, seq) {
    this.scan = scan;
    const checked = new Set();
    for (const key of scan.packages.keys()) {
      for (const advisory of advisoriesFor(key)) {
        checked.add(advisory.advisory_id);
        this.check(advisory, day, seq);
      }
    }
    for (const record of [...this.held.values()]) {
      if (!checked.has(record.advisory_id)) this.check(record.advisory, day, seq);
    }
  }

  /** Opens, keeps or closes the exposure to one advisory at moment (day, seq) (rule 2). */
  check(advisory, day, seq) {
    const running = this.scan && this.scan.packages.get(advisory.key);
    const ranges = running ? advisory.rangesAt(day, seq) : null;
    let record = this.held.get(advisory.advisory_id);
    if (!ranges || !insideAnyRange(running.parsed, ranges)) {
      if (record) {
        record.closed_day = day;
        this.held.delete(advisory.advisory_id);
      }
      return;
    }
    if (!record) {
      record = new ExposureRecord(this.deploymentId, advisory, day);
      this.held.set(advisory.advisory_id, record);
      this.records.push(record);
    }
    record.note(day, running.text, this.scan.via.get(advisory.key) || []);
  }
}

module.exports = {
  Advisory, ExposureRecord, Timeline, fixByOffset, lastOnOrBefore,
};
