'use strict';

// GET /summary of today is kept between requests (it reads every exposure). Whatever a
// request changes, the next summary must be the one counted afresh.

const test = require('node:test');
const assert = require('node:assert/strict');
const { App } = require('../src/app');
const { makePlanner } = require('../src/policy');
const { TOKENS: T, resetBody } = require('./helpers');

function makeApp() {
  const app = new App({ planner: makePlanner('weighted'), journal: { append() {}, rewrite() {} } });
  let key = 0;
  const request = (method, pathname, token, body) => {
    key += 1;
    return app.handle({
      method,
      pathname,
      query: new URLSearchParams(),
      headers: token ? { authorization: `Bearer ${token}`, 'idempotency-key': `summary-${key}` } : {},
      rawBody: body === undefined ? '' : JSON.stringify(body),
    });
  };
  return { app, request };
}

test('the summary kept between requests is the one counted afresh after each change', () => {
  const { app, request } = makeApp();
  const summary = () => {
    const response = request('GET', '/summary', T.ops);
    assert.equal(response.status, 200);
    assert.deepEqual(response.body, app.state.summaryOn(app.state.view()));
    return response.body;
  };
  const post = (pathname, token, body) => {
    const response = request('POST', pathname, token, body);
    assert.ok(response.status < 300, `${pathname}: ${response.status} ${JSON.stringify(response.body)}`);
  };

  post('/_test/reset', null, resetBody());
  assert.equal(summary().open_exposures, 0);
  for (const version of ['1.0.0', '2.0.0']) {
    post('/releases', T.feed, { ecosystem: 'wren', package: 'w', version, day: 0, requires: [] });
  }
  post('/deployments/d1/scans', T.scanner, { day: 0, packages: [{ ecosystem: 'wren', package: 'w', version: '1.0.0' }] });
  assert.equal(summary().open_exposures, 0);
  post('/advisories', T.feed, {
    advisory_id: 'A1', ecosystem: 'wren', package: 'w', ranges: [{ introduced: null, fixed: '2.0.0' }], severity: 70, likelihood: 500, day: 0,
  });
  const exposed = summary();
  assert.equal(exposed.open_exposures, 1);
  // A read twice in a row answers the same, and changing the answer does not change the next.
  exposed.open_exposures = 99;
  assert.equal(summary().open_exposures, 1);
  // A later day makes the exposure overdue without any new exposure.
  post('/deployments/d2/scans', T.scanner, { day: 40, packages: [] });
  const later = summary();
  assert.equal(later.day, 40);
  assert.equal(later.overdue, 1);
  post('/deployments/d1/scans', T.scanner, { day: 40, packages: [{ ecosystem: 'wren', package: 'w', version: '2.0.0' }] });
  assert.equal(summary().open_exposures, 0);
  // A reset starts a new state, with nothing kept from the old one.
  post('/_test/reset', null, resetBody());
  assert.deepEqual(summary(), { day: 0, open_exposures: 0, overdue: 0, exploited_open: 0, risk: 0 });
});
