'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseVersion, compareVersions, isVersion } = require('../src/versions');

function order(ecosystem, a, b) {
  return compareVersions(parseVersion(ecosystem, a), parseVersion(ecosystem, b));
}

/** Asserts that `texts` are strictly ascending in `ecosystem`'s order, pair by pair. */
function assertAscending(ecosystem, texts) {
  for (let i = 0; i < texts.length; i += 1) {
    for (let j = 0; j < texts.length; j += 1) {
      const expected = Math.sign(i - j);
      assert.equal(order(ecosystem, texts[i], texts[j]), expected,
        `${ecosystem}: ${texts[i]} vs ${texts[j]} should be ${expected}`);
    }
  }
}

test('plain versions: MAJOR.MINOR.PATCH compared as numbers', () => {
  for (const ok of ['0.0.0', '1.10.0', '999999999.0.1']) assert.ok(isVersion('plain', ok), ok);
  for (const bad of ['1.0', '01.0.0', '1.0.0-rc.1', '1000000000.0.0', '1.0.0 ', 'v1.0.0', '']) {
    assert.ok(!isVersion('plain', bad), bad);
  }
  assertAscending('plain', ['1.2.3', '1.9.0', '1.10.0', '2.0.0']);
});

test('wren versions: pre-release and build metadata', () => {
  for (const ok of ['1.4.0', '1.4.0-rc.2', '1.4.0+exp.7', '1.4.0-rc.2+exp.7', '1.0.0-x-y.0', '1.0.0+001']) {
    assert.ok(isVersion('wren', ok), ok);
  }
  for (const bad of ['1.4', '1.4.0-', '1.4.0-rc..1', '1.4.0-01', '1.4.0+', '1.4.0-rc_1', '01.4.0',
    '1.0.0-1234567890']) {
    assert.ok(!isVersion('wren', bad), bad);
  }
  // Numeric identifiers are newer than alphanumeric ones (spec stage 2, wren rule 3).
  assertAscending('wren', ['1.0.0-alpha', '1.0.0-alpha.beta', '1.0.0-alpha.1', '1.0.0-beta',
    '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0-rc.1', '1.0.0-1', '1.0.0', '1.0.1-alpha', '1.0.1']);
  assert.equal(order('wren', '1.4.0+a', '1.4.0+b.9'), 0);
  assert.equal(order('wren', '1.4.0-rc.2+x', '1.4.0-rc.2'), 0);
  assert.equal(order('wren', '1.0.0-B', '1.0.0-a'), -1);
});

test('heron versions: epoch, release, suffix', () => {
  for (const ok of ['2.0', '1.4.2', '1!0.3', '2.0rc1', '2.0.post3', '3.1.dev0', '1.2.3.4.5', '0']) {
    assert.ok(isVersion('heron', ok), ok);
  }
  for (const bad of ['1.2.3.4.5.6', '2.0rc', '2.0-post1', '2.0post1', '2.0a1.post1', '01!1.0', '2.0.rc1',
    '1.02', '!1.0', '2.0dev1']) {
    assert.ok(!isVersion('heron', bad), bad);
  }
  assertAscending('heron', ['1.0', '1.1.dev0', '1.1a1', '1.1a2', '1.1b1', '1.1rc1', '1.1', '1.1.post1',
    '1.1.post2', '1.2', '1.10', '1!0.1']);
  assert.equal(order('heron', '2.0', '2.0.0'), 0);
  assert.equal(order('heron', '2', '2.0.0.0.0'), 0);
  assert.equal(order('heron', '0!2.0rc1', '2.0.0rc1'), 0);
});

test('crane versions: epoch, upstream, revision', () => {
  for (const ok of ['1.2', '1.2-3', '2:0.9~rc1-1', '1.10+dfsg.1', '1.0-0', '0:1.0', '1.007']) {
    assert.ok(isVersion('crane', ok), ok);
  }
  for (const bad of ['a1.0', '1.0-', '1.0-1-2', '1:', '01:1.0', '1.0_1', '1.0-1234567890', '1234567890']) {
    assert.ok(!isVersion('crane', bad), bad);
  }
  // `~` < end of a run < letters < `.` < `+`
  assertAscending('crane', ['1.0~rc1', '1.0', '1.0a', '1.0b', '1.0.1', '1.0+1', '1.1', '1.10', '1:0.1']);
  assertAscending('crane', ['1.0-1', '1.0-1.1', '1.0-2', '1.0-10']);
  assert.equal(order('crane', '1.2', '1.2-0'), 0);
  assert.equal(order('crane', '1.2', '0:1.2'), 0);
  assert.equal(order('crane', '1.007', '1.7'), 0);
  assert.equal(order('crane', '1.0A', '1.0a'), -1);
});

test('every ecosystem refuses versions longer than 64 characters', () => {
  const long = `1.0.0-${'a'.repeat(60)}`;
  assert.ok(long.length > 64);
  assert.ok(!isVersion('wren', long));
  assert.ok(isVersion('wren', long.slice(0, 64)));
  assert.ok(!isVersion('crane', `1.${'a'.repeat(63)}`));
  assert.ok(!isVersion('nope', '1.0.0'));
});
