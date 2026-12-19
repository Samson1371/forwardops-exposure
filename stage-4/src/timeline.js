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
    return this.opened_day + fixByOffset(this.advisory.severity);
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

  /** A copy as it stood at the end of `day`, on or after the day it opened. */
  asOfEndOf(day) {
    const copy = Object.assign(Object.create(ExposureRecord.prototype), this);
    if (copy.closed_day !== null && copy.closed_day > day) copy.closed_day = null;
    copy.changes = this.changes.filter((change) => change.day <= day);
    return copy;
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

/** Whether two `via` lists (undefined: none) name the same packages. */
function sameVia(a, b) {
  if (a === b) return true;
  return sameList(a || [], b || []);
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

  /**
   * A scan at moment (day, seq): `advisoriesFor(key)` lists every advisory of a package.
   * Only packages the scan changes are checked again. A package it runs at the same entry
   * as the scan before holds the same exposures, since every change of an advisory since
   * then was checked at its own moment; only a new `via` is noted on them.
   */
  applyScan(scan, advisoriesFor, day, seq) {
    const previous = this.scan;
    this.scan = scan;
    for (const [key, entry] of scan.packages) {
      if (previous && previous.packages.get(key) === entry) {
        const via = scan.via.get(key);
        if (!sameVia(previous.via.get(key), via)) this.noteVia(advisoriesFor(key), day, entry.text, via || []);
        continue;
      }
      for (const advisory of advisoriesFor(key)) this.check(advisory, day, seq);
    }
    if (!previous) return;
    for (const record of [...this.held.values()]) {
      if (!scan.packages.has(record.key)) this.check(record.advisory, day, seq);
    }
  }

  /**
   * The timeline as it stood at the end of `day`, running `scan` (the last scan of a day up
   * to `day`): the same as built from the moments up to then. A record closed by then never
   * changes again, so it is shared; the others are copied, so this timeline's records stay
   * as they are for reads of what was known before.
   */
  asOfEndOf(day, scan) {
    const timeline = new Timeline(this.deploymentId);
    timeline.scan = scan;
    for (const record of this.records) {
      if (record.opened_day > day) continue;
      const kept = record.closed_day !== null && record.closed_day <= day ? record : record.asOfEndOf(day);
      timeline.records.push(kept);
      if (kept.closed_day === null) timeline.held.set(kept.advisory_id, kept);
    }
    return timeline;
  }

  /** Notes a new `via` on the exposures holding to `advisories` (all of one package). */
  noteVia(advisories, day, version, via) {
    for (const advisory of advisories) {
      const record = this.held.get(advisory.advisory_id);
      if (record) record.note(day, version, via);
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
