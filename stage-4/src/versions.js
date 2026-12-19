'use strict';

/**
 * Versions of the four ecosystems (spec stage 2, "Versions"). `parseVersion` turns valid text
 * into a parsed form; `compareVersions` orders two parsed versions of the same ecosystem.
 * Two versions are the same version when they compare equal, however they are written.
 */

const ECOSYSTEMS = ['plain', 'wren', 'heron', 'crane'];
const LONGEST_VERSION = 64;

// A number: decimal, at most 9 digits, no leading zero ("0" itself is allowed).
const N = '(?:0|[1-9][0-9]{0,8})';
const NUMBER_RE = new RegExp(`^${N}$`);
const PLAIN_RE = new RegExp(`^(${N})\\.(${N})\\.(${N})$`);
const IDENTIFIERS = '[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*';
const WREN_RE = new RegExp(`^(${N})\\.(${N})\\.(${N})(?:-(${IDENTIFIERS}))?(?:\\+${IDENTIFIERS})?$`);
const HERON_RE = new RegExp(`^(?:(${N})!)?(${N}(?:\\.${N}){0,4})(?:(a|b|rc)(${N})|\\.(post|dev)(${N}))?$`);
const CRANE_RE = new RegExp(`^(?:(${N}):)?([0-9][0-9A-Za-z.+~]*)(?:-([0-9A-Za-z.+~]+))?$`);
const LONG_DIGIT_RUN_RE = /[0-9]{10}/;

// Spec stage 2, heron rule 3: .dev < a < b < rc < no suffix < .post
const HERON_SUFFIX_RANK = { dev: 0, a: 1, b: 2, rc: 3, none: 4, post: 5 };

function compareNumbers(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function compareStrings(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/** Orders two lists of numbers, a missing number counting as 0. */
function compareNumberLists(a, b) {
  const length = a.length > b.length ? a.length : b.length;
  for (let i = 0; i < length; i += 1) {
    const x = i < a.length ? a[i] : 0;
    const y = i < b.length ? b[i] : 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

// --- plain ------------------------------------------------------------------------------

function parsePlain(text) {
  const found = PLAIN_RE.exec(text);
  return found ? [Number(found[1]), Number(found[2]), Number(found[3])] : null;
}

// --- wren -------------------------------------------------------------------------------

function parseWren(text) {
  const found = WREN_RE.exec(text);
  if (!found) return null;
  const core = [Number(found[1]), Number(found[2]), Number(found[3])];
  if (found[4] === undefined) return { core, pre: null };
  const pre = [];
  for (const identifier of found[4].split('.')) {
    if (/^[0-9]+$/.test(identifier)) {
      if (!NUMBER_RE.test(identifier)) return null;
      pre.push({ numeric: true, value: Number(identifier) });
    } else {
      pre.push({ numeric: false, value: identifier });
    }
  }
  return { core, pre };
}

function compareWrenIdentifiers(a, b) {
  if (a.numeric && b.numeric) return compareNumbers(a.value, b.value);
  if (!a.numeric && !b.numeric) return compareStrings(a.value, b.value);
  return a.numeric ? 1 : -1;
}

function compareWren(a, b) {
  // The core is always major.minor.patch; plans compare versions this way very often.
  const x = a.core;
  const y = b.core;
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  if (a.pre === null || b.pre === null) {
    if (a.pre === b.pre) return 0;
    return a.pre === null ? 1 : -1;
  }
  for (let i = 0; i < Math.min(a.pre.length, b.pre.length); i += 1) {
    const order = compareWrenIdentifiers(a.pre[i], b.pre[i]);
    if (order !== 0) return order;
  }
  return compareNumbers(a.pre.length, b.pre.length);
}

// --- heron ------------------------------------------------------------------------------

function parseHeron(text) {
  const found = HERON_RE.exec(text);
  if (!found) return null;
  const kind = found[3] || found[5] || 'none';
  const number = found[4] !== undefined ? found[4] : found[6];
  return {
    epoch: found[1] === undefined ? 0 : Number(found[1]),
    release: found[2].split('.').map(Number),
    rank: HERON_SUFFIX_RANK[kind],
    number: number === undefined ? 0 : Number(number),
  };
}

function compareHeron(a, b) {
  return compareNumbers(a.epoch, b.epoch)
    || compareNumberLists(a.release, b.release)
    || compareNumbers(a.rank, b.rank)
    || compareNumbers(a.number, b.number);
}

// --- crane ------------------------------------------------------------------------------

/** Splits a crane part into alternating runs: non-digits, digits, non-digits, ... */
function craneRuns(part) {
  const runs = [];
  const re = /([^0-9]*)([0-9]*)/g;
  let found = re.exec(part);
  while (found && found[0].length > 0) {
    runs.push(found[1], found[2] === '' ? 0 : Number(found[2]));
    found = re.exec(part);
  }
  return runs;
}

function parseCrane(text) {
  const found = CRANE_RE.exec(text);
  if (!found || LONG_DIGIT_RUN_RE.test(text)) return null;
  return {
    epoch: found[1] === undefined ? 0 : Number(found[1]),
    upstream: craneRuns(found[2]),
    revision: craneRuns(found[3] === undefined ? '0' : found[3]),
  };
}

/** `~` < end of a run < letters (as strings) < `.` < `+`. Returns a sortable weight. */
function craneCharWeight(char) {
  if (char === undefined) return 0;
  if (char === '~') return -1;
  if (char === '.') return 1000;
  if (char === '+') return 1001;
  return char.charCodeAt(0);
}

function compareCraneText(a, b) {
  for (let i = 0; i <= Math.max(a.length, b.length); i += 1) {
    const order = compareNumbers(craneCharWeight(a[i]), craneCharWeight(b[i]));
    if (order !== 0) return order;
  }
  return 0;
}

/** Runs compare in turn; a missing run is an empty one (empty text, or 0 for digits). */
function compareCraneRuns(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const order = i % 2 === 0
      ? compareCraneText(a[i] === undefined ? '' : a[i], b[i] === undefined ? '' : b[i])
      : compareNumbers(a[i] === undefined ? 0 : a[i], b[i] === undefined ? 0 : b[i]);
    if (order !== 0) return order;
  }
  return 0;
}

function compareCrane(a, b) {
  return compareNumbers(a.epoch, b.epoch)
    || compareCraneRuns(a.upstream, b.upstream)
    || compareCraneRuns(a.revision, b.revision);
}

// --- the ecosystems together -------------------------------------------------------------

const RULES = {
  plain: { parse: parsePlain, compare: compareNumberLists },
  wren: { parse: parseWren, compare: compareWren },
  heron: { parse: parseHeron, compare: compareHeron },
  crane: { parse: parseCrane, compare: compareCrane },
};

function isEcosystem(name) {
  return typeof name === 'string' && Object.prototype.hasOwnProperty.call(RULES, name);
}

/**
 * Parses version text of `ecosystem` into {ecosystem, key}, or returns null when the text is
 * not a version of that ecosystem.
 */
function parseVersion(ecosystem, text) {
  if (!isEcosystem(ecosystem) || typeof text !== 'string' || text.length > LONGEST_VERSION) return null;
  const key = RULES[ecosystem].parse(text);
  return key === null ? null : { ecosystem, key };
}

function isVersion(ecosystem, text) {
  return parseVersion(ecosystem, text) !== null;
}

/** Orders two parsed versions of one ecosystem: -1 older, 0 the same version, 1 newer. */
function compareVersions(a, b) {
  if (a === b) return 0;
  return RULES[a.ecosystem].compare(a.key, b.key);
}

/** A range here is {introduced, fixed} with each a parsed version or null. */
function insideRange(version, range) {
  if (range.introduced !== null && compareVersions(version, range.introduced) < 0) return false;
  if (range.fixed !== null && compareVersions(version, range.fixed) >= 0) return false;
  return true;
}

function insideAnyRange(version, ranges) {
  for (const range of ranges) {
    if (insideRange(version, range)) return true;
  }
  return false;
}

module.exports = {
  ECOSYSTEMS,
  LONGEST_VERSION,
  isEcosystem,
  isVersion,
  parseVersion,
  compareVersions,
  insideRange,
  insideAnyRange,
};
