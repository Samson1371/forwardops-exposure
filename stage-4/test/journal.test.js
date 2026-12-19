'use strict';

// The journal's group commit (syncs run in the background; nobody is released before the
// entries they may describe are written and synced) and the export ledger (incremental
// checksum and text equal to computing them over the whole entry list).

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { Journal } = require('../src/journal');
const { ExportLedger, checksumOf } = require('../src/export-ledger');
const { tempDir, startReset, TOKENS: T } = require('./helpers');

const lines = (dir) => fs.readFileSync(path.join(dir, 'journal.ndjson'), 'utf8').split('\n').filter(Boolean);
const tick = () => new Promise((resolve) => setImmediate(resolve));
const until = async (check) => {
  for (let i = 0; i < 1000 && !check(); i += 1) await new Promise((resolve) => setTimeout(resolve, 2));
  assert.ok(check(), 'released in time');
};

test('a waiter is released only once its entries are written, after the sync', async () => {
  const dir = tempDir();
  const journal = new Journal(dir);
  journal.open();
  const released = [];
  journal.append({ n: 1 });
  journal.whenDurable(() => released.push(['first', lines(dir).length]));
  assert.deepEqual(released, [], 'not before the write');
  await tick();
  // Written now; a read arriving while the sync runs waits for it too.
  journal.whenDurable(() => released.push(['read', lines(dir).length]));
  journal.append({ n: 2 });
  journal.whenDurable(() => released.push(['second', lines(dir).length]));
  await until(() => released.length === 3);
  assert.deepEqual(released.map(([name]) => name), ['first', 'read', 'second']);
  assert.ok(released.every(([name, count]) => count >= (name === 'second' ? 2 : 1)));
  // Nothing outstanding: released at once.
  let now = false;
  journal.whenDurable(() => { now = true; });
  assert.ok(now);
  journal.close();
  assert.deepEqual(lines(dir).map((line) => JSON.parse(line).n), [1, 2]);
});

test('rewrite and close release every waiter, with everything on disk', async () => {
  const dir = tempDir();
  const journal = new Journal(dir);
  journal.open();
  const released = [];
  journal.append({ n: 1 });
  journal.whenDurable(() => released.push('a'));
  await tick();
  journal.append({ n: 2 });
  journal.whenDurable(() => released.push('b'));
  journal.rewrite([{ n: 9 }]);
  assert.deepEqual(released.sort(), ['a', 'b']);
  assert.deepEqual(lines(dir), ['{"n":9}']);
  journal.append({ n: 10 });
  journal.whenDurable(() => released.push('c'));
  journal.close();
  assert.deepEqual(released, ['a', 'b', 'c']);
  assert.deepEqual(lines(dir), ['{"n":9}', '{"n":10}']);
  // A background sync still running at rewrite or close releases nobody twice.
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(released.length, 3);
});

test('the export ledger matches the checksum and text of the whole entry list', () => {
  const entries = [];
  const ledger = new ExportLedger('domain\n');
  assert.equal(ledger.checksum(), checksumOf('domain\n', entries));
  assert.equal(ledger.entriesText(), '[]');
  for (let i = 0; i < 50; i += 1) {
    const entry = { t: 'm', k: `k${i}`, b: { z: i, a: [i, { y: 'x', b: null }] }, c: i % 3 === 0 ? 'feed' : 'ops' };
    entries.push(entry);
    ledger.add(entry);
    assert.equal(ledger.checksum(), checksumOf('domain\n', entries));
  }
  assert.equal(ledger.entriesText(), JSON.stringify(entries));
  assert.notEqual(ledger.checksum(), checksumOf('other\n', entries));
  assert.equal(new ExportLedger('domain\n', entries).checksum(), ledger.checksum());
});

test('the export is the JSON document of every entry, before and after an import', async () => {
  const svc = await startReset();
  try {
    await svc.post('/releases', T.feed, { package: 'p', version: '1.0.0', day: 0 });
    const first = await svc.request('GET', '/_test/export');
    assert.deepEqual(Object.keys(first.body), ['format', 'version', 'entries', 'checksum']);
    assert.equal(first.body.checksum, checksumOf('exposure-service/export/v4\n', first.body.entries));
    assert.equal((await svc.request('POST', '/_test/import', { body: first.body })).status, 204);
    await svc.post('/releases', T.feed, { package: 'p', version: '2.0.0', day: 0 });
    const second = (await svc.request('GET', '/_test/export')).body;
    assert.equal(second.entries.length, first.body.entries.length + 1);
    assert.equal(second.checksum, checksumOf('exposure-service/export/v4\n', second.entries));
  } finally { await svc.stop(); }
});
