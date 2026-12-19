'use strict';

const { isEcosystem, parseVersion, compareVersions } = require('./versions');

const PACKAGE_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const ID_RE = /^[A-Za-z0-9_.:-]{1,64}$/;

class ValidationError extends Error {}

/**
 * Marks a JSON number written with a fraction or exponent ("1.0", "2e3"), so that it is
 * refused wherever the API expects an integer even when its value happens to be whole.
 */
class FloatLiteral {
  constructor(value, source) {
    this.value = value;
    this.source = source;
  }

  toJSON() {
    return this.value;
  }
}

function markFloats(_key, value, context) {
  if (typeof value === 'number' && context && typeof context.source === 'string'
      && /[.eE]/.test(context.source)) {
    return new FloatLiteral(value, context.source);
  }
  return value;
}

/** Returns the parsed body, or throws ValidationError for malformed JSON. */
function parseJson(text) {
  try {
    return JSON.parse(text, markFloats);
  } catch (_err) {
    throw new ValidationError('body is not valid JSON');
  }
}

/** JSON text with object keys sorted, so equal parsed documents give equal strings. */
function canonical(value) {
  if (value instanceof FloatLiteral) return `f${value.source}`;
  // Much of a journal entry (a scan's package list) is in key order already, and
  // JSON.stringify writes that part the same way, many times faster.
  if (inKeyOrder(value)) return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/**
 * Whether JSON.stringify writes `value` as canonical does: only strings, numbers, booleans,
 * null, arrays without gaps, and plain objects with their keys in sorted order.
 */
function inKeyOrder(value) {
  if (value === null) return true;
  const type = typeof value;
  if (type === 'string' || type === 'number' || type === 'boolean') return true;
  if (type !== 'object') return false;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      if (value[i] === undefined || !inKeyOrder(value[i])) return false;
    }
    return true;
  }
  if (Object.getPrototypeOf(value) !== Object.prototype) return false;
  const keys = Object.keys(value);
  for (let i = 1; i < keys.length; i += 1) if (!(keys[i - 1] < keys[i])) return false;
  for (const key of keys) {
    if (value[key] === undefined || !inKeyOrder(value[key])) return false;
  }
  return true;
}

function fail(message) {
  throw new ValidationError(message);
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && !(value instanceof FloatLiteral);
}

/** Checks that `value` is an object with every required key and no other keys. */
function expectObject(value, name, required, optional = []) {
  if (!isPlainObject(value)) fail(`${name} must be an object`);
  const allowed = new Set([...required, ...optional]);
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) fail(`${name} has unknown field ${key}`);
  }
  for (const key of required) {
    if (!Object.prototype.hasOwnProperty.call(value, key)) fail(`${name}.${key} is required`);
  }
  return value;
}

function expectInt(value, name, min, max = Number.MAX_SAFE_INTEGER) {
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) fail(`${name} must be an integer`);
  if (value < min || value > max) fail(`${name} must be between ${min} and ${max}`);
  return value;
}

function expectDay(value) {
  return expectInt(value, 'day', 0);
}

function expectString(value, name) {
  if (typeof value !== 'string' || value.length === 0) fail(`${name} must be a non-empty string`);
  return value;
}

function expectId(value, name) {
  if (typeof value !== 'string' || !ID_RE.test(value)) fail(`${name} must be a valid id`);
  return value;
}

function expectPackage(value, name = 'package') {
  if (typeof value !== 'string' || !PACKAGE_RE.test(value)) fail(`${name} must be a valid package name`);
  return value;
}

/** The ecosystem a body names; without one, the package is in `plain`. */
function expectEcosystem(value) {
  if (value === undefined) return 'plain';
  if (!isEcosystem(value)) fail('ecosystem must be one of plain, wren, heron, crane');
  return value;
}

/** Returns the parsed version, or fails when `value` is not a version of `ecosystem`. */
function expectVersion(value, ecosystem, name = 'version') {
  const parsed = parseVersion(ecosystem, value);
  if (parsed === null) fail(`${name} must be a ${ecosystem} version`);
  return parsed;
}

function expectArray(value, name, minLength = 0, maxLength = Infinity) {
  if (!Array.isArray(value)) fail(`${name} must be a list`);
  if (value.length < minLength || value.length > maxLength) {
    fail(`${name} must hold ${minLength} to ${maxLength} items`);
  }
  return value;
}

function expectWindows(value) {
  expectArray(value, 'windows', 1, 7);
  const seen = new Set();
  for (const day of value) {
    expectInt(day, 'windows item', 0, 6);
    if (seen.has(day)) fail('windows must be distinct');
    seen.add(day);
  }
  return value;
}

function expectCriticality(value) {
  return expectInt(value, 'criticality', 1, 5);
}

/** Validates one range of an `ecosystem` advisory and returns its parsed form. */
function expectRange(value, ecosystem) {
  expectObject(value, 'range', ['introduced', 'fixed']);
  const parsed = {};
  for (const key of ['introduced', 'fixed']) {
    if (value[key] === null) parsed[key] = null;
    else parsed[key] = expectVersion(value[key], ecosystem, `range.${key}`);
  }
  if (parsed.introduced && parsed.fixed && compareVersions(parsed.introduced, parsed.fixed) >= 0) {
    fail('range.introduced must be older than range.fixed');
  }
  return parsed;
}

module.exports = {
  ID_RE,
  ValidationError,
  FloatLiteral,
  parseJson,
  canonical,
  isPlainObject,
  expectObject,
  expectInt,
  expectDay,
  expectString,
  expectId,
  expectPackage,
  expectEcosystem,
  expectVersion,
  expectArray,
  expectWindows,
  expectCriticality,
  expectRange,
  fail,
};
