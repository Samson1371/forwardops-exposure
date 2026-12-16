'use strict';

const http = require('http');
const { App } = require('./app');
const { Journal } = require('./journal');
const { makePlanner } = require('./policy');

const MAX_BODY_BYTES = 64 * 1024 * 1024;

function sendJson(res, status, body) {
  if (body === null) {
    res.writeHead(status);
    res.end();
    return;
  }
  const text = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(text),
  });
  res.end(text);
}

function internalError(res) {
  sendJson(res, 500, { error: { code: 'internal_error', message: 'the request could not be completed' } });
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

  const server = http.createServer((req, res) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size <= MAX_BODY_BYTES) chunks.push(chunk);
    });
    req.on('end', () => {
      if (size > MAX_BODY_BYTES) {
        sendJson(res, 413, { error: { code: 'validation_failed', message: 'request body too large' } });
        return;
      }
      const url = new URL(req.url, 'http://service.invalid');
      let result;
      try {
        result = app.handle({
          method: req.method,
          pathname: url.pathname,
          query: url.searchParams,
          headers: req.headers,
          rawBody: Buffer.concat(chunks).toString('utf8'),
        });
      } catch (err) {
        process.stderr.write(`request failed: ${err && err.message}\n`);
        internalError(res);
        return;
      }
      journal.whenDurable(() => sendJson(res, result.status, result.body));
    });
  });
  server.keepAliveTimeout = 65000;
  return { server, app, journal };
}

function main() {
  const port = Number(process.env.PORT || 8080);
  const dataDir = process.env.DATA_DIR || '/data';
  const policy = process.env.EXPOSURE_POLICY || 'weighted';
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

module.exports = { createService };
