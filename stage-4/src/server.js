'use strict';

const http = require('http');
const { App } = require('./app');
const { Journal } = require('./journal');
const { makePlanner } = require('./policy');
const { warmUp } = require('./warmup');

const MAX_BODY_BYTES = 64 * 1024 * 1024;
// How long releases must stay the same before the planner readies work ahead: each new
// release undoes what was readied, so while they keep arriving it would only slow them.
const RELEASES_SETTLE_MS = 50;

function sendJson(res, status, body) {
  if (body === null) {
    res.writeHead(status);
    res.end();
    return;
  }
  sendText(res, status, 'application/json', JSON.stringify(body));
}

function sendText(res, status, contentType, text) {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Content-Length': Buffer.byteLength(text),
  });
  res.end(text);
}

/** Sends an App result: JSON unless it names its own content type (the dashboard page). */
function sendResult(res, result) {
  if (result.contentType) sendText(res, result.status, result.contentType, result.body);
  else sendJson(res, result.status, result.body);
}

/**
 * Last-resort guard: a failure while answering one request becomes a JSON 500 for that
 * request and never stops the process.
 */
function guarded(res, work) {
  try {
    work();
  } catch (err) {
    process.stderr.write(`request failed: ${err && err.message}\n`);
    try {
      if (!res.headersSent) {
        sendJson(res, 500, { error: { code: 'internal_error', message: 'the request could not be completed' } });
      } else {
        res.destroy();
      }
    } catch (_ignored) {
      // The connection is already unusable; nothing more can be sent on it.
    }
  }
}

/**
 * Splits an origin-form request target ("/path?query") into its path and query. The path
 * is never interpreted as a URL, so "//x" stays a path, not a host. Returns null for any
 * other form of target.
 */
function parseTarget(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.startsWith('/')) return null;
  const queryStart = rawUrl.indexOf('?');
  const pathname = queryStart === -1 ? rawUrl : rawUrl.slice(0, queryStart);
  const query = new URLSearchParams(queryStart === -1 ? '' : rawUrl.slice(queryStart + 1));
  return { pathname, query };
}

/**
 * Readies, while no request is in flight, the work any plan of the app's state starts with
 * (see Preparation in policy.js), a deployment per turn of the event loop, so a request that
 * arrives meanwhile waits at most one deployment's work. Restarted after every change. With
 * 50 requests in flight a step between every few of them would add up to most of a second.
 */
function preparingAhead(app) {
  let job = null;
  let stepping = false;
  let timer = null;
  let stamp = null;
  let inFlight = 0;
  const idle = () => inFlight === 0 && timer === null;
  const step = () => {
    if (!idle()) {
      stepping = false;
      return;
    }
    try {
      stepping = job !== null && job.step();
    } catch (err) {
      // Readying ahead only saves a plan time; a failure here must never stop the service.
      process.stderr.write(`preparing ahead failed: ${err && err.message}\n`);
      stepping = false;
    }
    if (stepping) setImmediate(step);
    else job = null;
  };
  const start = () => {
    if (!stepping && job && idle()) {
      stepping = true;
      setImmediate(step);
    }
  };
  return {
    changed() {
      job = app.planner.prepare(app.state);
      const now = `${app.state.allReleasesStamp()}`;
      if (now !== stamp) {
        stamp = now;
        clearTimeout(timer);
        timer = setTimeout(() => {
          timer = null;
          start();
        }, RELEASES_SETTLE_MS);
        timer.unref();
      } else {
        start();
      }
    },
    requestStarted() {
      inFlight += 1;
    },
    requestEnded() {
      inFlight -= 1;
      start();
    },
  };
}

/**
 * Builds the service on `dataDir`, replaying its journal first so the state is complete
 * before the first request is answered.
 */
function createService({ dataDir, policy }) {
  const journal = new Journal(dataDir);
  const app = new App({ planner: makePlanner(policy), journal });
  app.load(journal.readAll());
  journal.open();
  const ahead = preparingAhead(app);
  ahead.changed();

  function answer(req, res, rawBody) {
    const target = parseTarget(req.url);
    if (!target) {
      sendJson(res, 404, { error: { code: 'not_found', message: 'path not found' } });
      return;
    }
    const result = app.handle({
      method: req.method,
      pathname: target.pathname,
      query: target.query,
      headers: req.headers,
      rawBody,
    });
    if (req.method !== 'GET') ahead.changed();
    journal.whenDurable(() => guarded(res, () => sendResult(res, result)));
  }

  const server = http.createServer((req, res) => {
    ahead.requestStarted();
    res.on('close', () => ahead.requestEnded());
    const chunks = [];
    let size = 0;
    req.on('error', () => {});
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size <= MAX_BODY_BYTES) chunks.push(chunk);
    });
    req.on('end', () => guarded(res, () => {
      if (size > MAX_BODY_BYTES) {
        sendJson(res, 413, { error: { code: 'validation_failed', message: 'request body too large' } });
        return;
      }
      answer(req, res, Buffer.concat(chunks).toString('utf8'));
    }));
  });
  server.keepAliveTimeout = 65000;
  return { server, app, journal };
}

function main() {
  const port = Number(process.env.PORT || 8080);
  const dataDir = process.env.DATA_DIR || '/data';
  const policy = process.env.EXPOSURE_POLICY || 'weighted';
  // Practice runs on a throwaway world of its own, before the real journal is replayed, so
  // nothing of it reaches the service's state or its planner's caches (kept per state).
  warmUp(policy);
  const { server, journal } = createService({ dataDir, policy });
  server.listen(port, '0.0.0.0', () => {
    process.stdout.write(`exposure listening on ${port} (policy ${policy})\n`);
  });
  // Running as PID 1 in a container, so stop promptly on SIGTERM; every acknowledged
  // change is already on disk.
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.on(signal, () => {
      journal.close();
      process.exit(0);
    });
  }
}

if (require.main === module) main();

module.exports = { createService, preparingAhead };
