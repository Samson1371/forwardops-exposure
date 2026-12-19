'use strict';

const fs = require('fs');
const path = require('path');

const FILE_NAME = 'journal.ndjson';

/**
 * Append-only journal of state changes, one JSON entry per line.
 *
 * Entries appended while the event loop handles a burst of requests are written together on
 * the next turn and then fdatasynced in the background (group commit), so the event loop keeps
 * serving requests while the disk syncs. Callers hold every response until `whenDurable`
 * fires, so no response describes state that a crash could lose.
 */
class Journal {
  constructor(dir) {
    this.dir = dir;
    this.file = path.join(dir, FILE_NAME);
    this.pending = [];
    // Waiters for: entries not yet written; entries written but not in a sync yet; the
    // entries of the sync in progress.
    this.waitingForWrite = [];
    this.waitingForSync = [];
    this.syncing = null;
    this.unsynced = false;
    // Bumped when the file is synced or replaced in one go, so a background sync that was
    // still running then no longer releases anyone.
    this.generation = 0;
    this.flushScheduled = false;
    fs.mkdirSync(dir, { recursive: true });
  }

  /**
   * Reads every complete entry. A torn last line (a crash during a write that was never
   * acknowledged) is cut off so later appends start on a clean line.
   */
  readAll() {
    if (!fs.existsSync(this.file)) return [];
    const text = fs.readFileSync(this.file, 'utf8');
    const end = text.lastIndexOf('\n') + 1;
    if (end < text.length) fs.truncateSync(this.file, Buffer.byteLength(text.slice(0, end), 'utf8'));
    return text.slice(0, end).split('\n').filter((line) => line.length > 0).map((line) => JSON.parse(line));
  }

  open() {
    this.fd = fs.openSync(this.file, 'a');
  }

  append(entry) {
    this.pending.push(`${JSON.stringify(entry)}\n`);
    if (!this.flushScheduled) {
      this.flushScheduled = true;
      setImmediate(() => {
        this.flushScheduled = false;
        this.flush();
      });
    }
  }

  /** Calls `callback` once everything appended so far is on disk. */
  whenDurable(callback) {
    if (this.pending.length > 0) this.waitingForWrite.push(callback);
    else if (this.unsynced) this.waitingForSync.push(callback);
    else if (this.syncing) this.syncing.push(callback);
    else callback();
  }

  /** Writes what was appended and starts syncing it. */
  flush() {
    if (this.pending.length > 0) {
      fs.writeSync(this.fd, this.pending.join(''));
      this.pending = [];
      this.waitingForSync.push(...this.waitingForWrite);
      this.waitingForWrite = [];
      this.unsynced = true;
    }
    this.startSync();
  }

  startSync() {
    if (this.syncing || !this.unsynced) return;
    const waiters = this.waitingForSync;
    const { generation } = this;
    this.waitingForSync = [];
    this.unsynced = false;
    this.syncing = waiters;
    fs.fdatasync(this.fd, (err) => {
      if (generation !== this.generation) return;
      // A journal that cannot reach the disk must not acknowledge anything more.
      if (err) throw err;
      this.syncing = null;
      for (const callback of waiters) callback();
      this.startSync();
    });
  }

  /** Writes and syncs everything now; returns the waiters this releases. */
  drain() {
    if (this.pending.length > 0) fs.writeSync(this.fd, this.pending.join(''));
    fs.fdatasyncSync(this.fd);
    const released = [...this.waitingForWrite, ...this.waitingForSync, ...(this.syncing || [])];
    this.pending = [];
    this.waitingForWrite = [];
    this.waitingForSync = [];
    this.syncing = null;
    this.unsynced = false;
    this.generation += 1;
    return released;
  }

  /**
   * Atomically replaces the journal with `entries` (reset and import). `texts`, when given,
   * are the entries' JSON texts, already written out.
   */
  rewrite(entries, texts = entries.map((entry) => JSON.stringify(entry))) {
    const released = this.drain();
    const temp = `${this.file}.tmp`;
    const fd = fs.openSync(temp, 'w');
    fs.writeSync(fd, texts.length > 0 ? `${texts.join('\n')}\n` : '');
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fs.closeSync(this.fd);
    fs.renameSync(temp, this.file);
    syncDirectory(this.dir);
    this.open();
    for (const callback of released) callback();
  }

  close() {
    const released = this.drain();
    fs.closeSync(this.fd);
    for (const callback of released) callback();
  }
}

/** Makes a rename durable. Not supported on every platform (Windows), where it is skipped. */
function syncDirectory(dir) {
  let fd;
  try {
    fd = fs.openSync(dir, 'r');
    fs.fsyncSync(fd);
  } catch (_err) {
    // Directory fsync is unavailable on this platform; the rename is still atomic.
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

module.exports = { Journal };
