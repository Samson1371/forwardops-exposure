'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startService } = require('./helpers');

const REQUIRED_TEST_IDS = [
  'dashboard-token', 'dashboard-open', 'dashboard-refresh', 'dashboard-error',
  'summary-day', 'summary-open-exposures', 'summary-overdue', 'summary-exploited-open', 'summary-risk',
  'exposures-ecosystem', 'exposures',
];

async function fetchDashboard(svc) {
  const res = await fetch(`${svc.base}/dashboard`);
  return { status: res.status, type: res.headers.get('content-type'), html: await res.text() };
}

test('the dashboard is served without a token as one self-contained page', async () => {
  const svc = await startService();
  try {
    const { status, type, html } = await fetchDashboard(svc);
    assert.equal(status, 200);
    assert.match(type, /^text\/html/);
    for (const id of REQUIRED_TEST_IDS) assert.match(html, new RegExp(`data-testid="${id}"`), id);
    // Nothing is loaded from another host: no absolute or protocol-relative URLs at all.
    assert.doesNotMatch(html, /(?:src|href)\s*=\s*["'](?:[a-z]+:)?\/\//i);
    assert.doesNotMatch(html, /https?:\/\//i);
    // The ecosystem filter offers every ecosystem and the empty value.
    const options = [...html.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(options, ['', 'plain', 'wren', 'heron', 'crane']);
    // Before a successful open, the fleet (summary and rows) is hidden and the error is hidden.
    assert.match(html, /<div id="fleet" hidden/);
    assert.match(html, /data-testid="dashboard-error" hidden/);
    // The inline script is valid JavaScript.
    const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
    assert.doesNotThrow(() => new Function(script)); // eslint-disable-line no-new-func
  } finally { await svc.stop(); }
});

test('only GET serves the dashboard', async () => {
  const svc = await startService();
  try {
    const res = await fetch(`${svc.base}/dashboard`, { method: 'POST' });
    assert.equal(res.status, 404);
  } finally { await svc.stop(); }
});
