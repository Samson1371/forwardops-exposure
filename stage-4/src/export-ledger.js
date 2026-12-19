'use strict';

const crypto = require('crypto');
const { canonical } = require('./validate');

/**
 * The entries of the export document, kept ready as they are recorded: each entry's JSON text
 * and a running checksum over `domain` and the canonical form of the entry list. An export
 * at full volume then joins strings instead of serializing and hashing the whole history in
 * one go, which would hold every other request back. The price is a second copy of every
 * entry, as text, for as long as the service runs: about 18 MB at the full data volume.
 */
class ExportLedger {
  constructor(domain, entries = []) {
    this.hash = crypto.createHash('sha256').update(`${domain}[`);
    this.texts = [];
    for (const entry of entries) this.add(entry);
  }

  add(entry) {
    const text = canonical(entry);
    this.hash.update(this.texts.length > 0 ? `,${text}` : text);
    this.texts.push(JSON.stringify(entry));
  }

  /** sha256 hex of `domain` + canonical(entries), as `checksumOf` gives for the same list. */
  checksum() {
    return this.hash.copy().update(']').digest('hex');
  }

  /** The entries as a JSON array, as JSON.stringify(entries) gives it. */
  entriesText() {
    return `[${this.texts.join(',')}]`;
  }
}

/** sha256 hex of `domain` + canonical(entries), over a whole list at once (imports). */
function checksumOf(domain, entries) {
  return crypto.createHash('sha256').update(domain + canonical(entries)).digest('hex');
}

module.exports = { ExportLedger, checksumOf };
