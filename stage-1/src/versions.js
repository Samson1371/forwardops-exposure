'use strict';

const VERSION_RE = /^(0|[1-9][0-9]{0,8})\.(0|[1-9][0-9]{0,8})\.(0|[1-9][0-9]{0,8})$/;

function isVersion(text) {
  return typeof text === 'string' && VERSION_RE.test(text);
}

/** Parses a valid version string into a numeric triple. */
function parseVersion(text) {
  const parts = text.split('.');
  return [Number(parts[0]), Number(parts[1]), Number(parts[2])];
}

function compareVersions(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return 0;
}

/** A range here is {introduced, fixed} with each a parsed triple or null. */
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

module.exports = { isVersion, parseVersion, compareVersions, insideRange, insideAnyRange };
