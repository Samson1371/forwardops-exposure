'use strict';

const fs = require('fs');
const path = require('path');

const FILE_NAME = 'journal.ndjson';

/**
 * Append-only journal of state changes, one JSON entry per line.
 *
 * Entries appended while the event loop handles a burst of requests are written and
 * fsynced together on the next turn (group commit). Callers hold every response until
 * `whenDurable` fires, so no response describes state that a crash could lose.
 */
class Journal {
  constructor(dir) {
    this.dir = dir;
    this.file = path.join(dir, FILE_NAME);
    this.pending = [];
    this.waiters = [];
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
    if (this.pending.length === 0) callback();
    else this.waiters.push(callback);
  }

  flush() {
    if (this.pending.length > 0) {
      fs.writeSync(this.fd, this.pending.join(''));
      fs.fdatasyncSync(this.fd);
      this.pending = [];
    }
    const waiters = this.waiters;
    this.waiters = [];
    for (const callback of waiters) callback();
  }

  /** Atomically replaces the journal with `entries` (reset and import). */
  rewrite(entries) {
    this.flush();
    const temp = `${this.file}.tmp`;
    const fd = fs.openSync(temp, 'w');
    fs.writeSync(fd, entries.map((entry) => `${JSON.stringify(entry)}\n`).join(''));
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fs.closeSync(this.fd);
    fs.renameSync(temp, this.file);
    syncDirectory(this.dir);
    this.open();
  }

  close() {
    this.flush();
    fs.closeSync(this.fd);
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
