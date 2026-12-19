'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { createService } = require('../src/server');

const TOKENS = { feed: 'feed-t', scanner: 'scan-t', ops: 'ops-t', t1: 'team1-t', t2: 'team2-t' };

function resetBody(overrides = {}) {
  return {
    teams: [{ team_id: 't1', token: TOKENS.t1 }, { team_id: 't2', token: TOKENS.t2 }],
    deployments: [
      { deployment_id: 'd1', team_id: 't1', criticality: 3, windows: [0, 3] },
      { deployment_id: 'd2', team_id: 't1', criticality: 2, windows: [1] },
      { deployment_id: 'd3', team_id: 't2', criticality: 5, windows: [0, 1, 2, 3, 4, 5, 6] },
    ],
    feed_token: TOKENS.feed,
    scanner_token: TOKENS.scanner,
    ops_token: TOKENS.ops,
    ...overrides,
  };
}

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'exposure-test-'));
}

let keyCounter = 0;
function freshKey() {
  keyCounter += 1;
  return `k-${process.pid}-${keyCounter}`;
}

/** Starts a service on an ephemeral port. `stop()` drops it without a clean shutdown. */
async function startService({ dir = tempDir(), policy = 'weighted' } = {}) {
  const service = createService({ dataDir: dir, policy });
  await new Promise((resolve) => service.server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${service.server.address().port}`;

  async function request(method, urlPath, { token, key, body, raw, headers = {} } = {}) {
    const h = { ...headers };
    if (token !== undefined) h.Authorization = `Bearer ${token}`;
    if (key !== undefined) h['Idempotency-Key'] = key;
    let payload;
    if (raw !== undefined) payload = raw;
    else if (body !== undefined) payload = JSON.stringify(body);
    if (payload !== undefined) h['Content-Type'] = 'application/json';
    const res = await fetch(base + urlPath, { method, headers: h, body: payload });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  }

  /** POST with a fresh Idempotency-Key unless one is given. */
  function post(urlPath, token, body, key = freshKey()) {
    return request('POST', urlPath, { token, key, body });
  }

  function get(urlPath, token) {
    return request('GET', urlPath, { token });
  }

  async function stop() {
    service.server.closeAllConnections();
    await new Promise((resolve) => service.server.close(resolve));
    service.journal.close();
  }

  return { dir, base, request, post, get, stop, app: service.app };
}

/** A service already reset with the standard fixture. */
async function startReset(options) {
  const svc = await startService(options);
  const res = await svc.request('POST', '/_test/reset', { body: resetBody() });
  if (res.status !== 204) throw new Error(`reset failed: ${res.status}`);
  return svc;
}

module.exports = { TOKENS, resetBody, tempDir, freshKey, startService, startReset };
