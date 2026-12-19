'use strict';

// Runs the dashboard's own script against a small in-memory DOM and a stubbed fetch, so the
// page's behaviour (not only its markup) is tested without a browser.

const test = require('node:test');
const assert = require('node:assert/strict');
const { DASHBOARD_HTML } = require('../src/dashboard');

class FakeElement {
  constructor(tag, attributes = {}) {
    this.tagName = tag.toUpperCase();
    this.attributes = { ...attributes };
    this.hidden = Object.prototype.hasOwnProperty.call(attributes, 'hidden');
    this.children = [];
    this.textContent = '';
    this.value = attributes.value || '';
    this.disabled = false;
    this.className = '';
    this.listeners = {};
  }

  setAttribute(name, value) { this.attributes[name] = String(value); }

  getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; }

  appendChild(child) { this.children.push(child); return child; }

  replaceChildren(...children) { this.children = children; }

  addEventListener(type, listener) { (this.listeners[type] ||= []).push(listener); }

  dispatch(type) {
    const event = { type, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
    for (const listener of this.listeners[type] || []) listener(event);
    return event;
  }

  /** Every element below this one, depth first. */
  descendants() { return this.children.flatMap((c) => [c, ...c.descendants()]); }
}

/** The page's elements that carry an id, built from the served HTML, plus a document over them. */
function loadPage(fetchStub) {
  const byId = new Map();
  for (const match of DASHBOARD_HTML.matchAll(/<(\w+)\s([^>]*\bid="[^"]+"[^>]*)>/g)) {
    const attributes = {};
    for (const attr of match[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g)) attributes[attr[1]] = attr[2] ?? '';
    byId.set(attributes.id, new FakeElement(match[1], attributes));
  }
  const summaryCells = new Map();
  for (const match of DASHBOARD_HTML.matchAll(/<dd data-testid="(summary-[a-z-]+)"/g)) {
    summaryCells.set(match[1], new FakeElement('dd', { 'data-testid': match[1] }));
  }
  const document = {
    getElementById: (id) => byId.get(id) || null,
    querySelector: (selector) => summaryCells.get(/data-testid="([^"]+)"/.exec(selector)[1]) || null,
    createElement: (tag) => new FakeElement(tag),
  };
  const script = DASHBOARD_HTML.match(/<script>([\s\S]*)<\/script>/)[1];
  new Function('document', 'fetch', script)(document, fetchStub); // eslint-disable-line no-new-func
  const el = (id) => byId.get(id);
  return {
    el,
    error: el('error'),
    fleet: el('fleet'),
    rows: el('rows'),
    summary: summaryCells,
    open(token) { el('token').value = token; return el('access').dispatch('submit'); },
    /** Whether any summary-* or exposure-* element would be visible: all live inside #fleet. */
    fleetShown() { return !el('fleet').hidden; },
  };
}

const OPS = 'ops-token';
const SUMMARY = { day: 41, open_exposures: 2, overdue: 1, exploited_open: 1, risk: 187400 };
const PAGE = {
  exposures: [
    { deployment_id: 'd1', advisory_id: 'A1', ecosystem: 'heron', package: 'libz', version: '1.9', opened_day: 3,
      fix_by: 33, exploited: true, overdue: true },
    { deployment_id: 'd2', advisory_id: 'B2', ecosystem: 'plain', package: 'p', version: '1.0.0', opened_day: 3,
      fix_by: 10, exploited: false, overdue: true },
  ],
  has_more: false,
};

/** A fetch that answers like the service: the ops token reads everything, any other is refused. */
function serviceFetch(calls) {
  return async (path, init) => {
    calls.push(path);
    const token = init.headers.Authorization.slice('Bearer '.length);
    const status = token === OPS ? 200 : 401;
    const body = status !== 200 ? { error: { code: 'unauthenticated', message: 'no' } }
      : path.startsWith('/summary') ? SUMMARY : PAGE;
    return { status, json: async () => body };
  };
}

const settle = () => new Promise((resolve) => { setTimeout(resolve, 0); });

test('an empty token shows the error and no fleet, before any open (AC-2.29, A14)', async () => {
  const calls = [];
  const page = loadPage(serviceFetch(calls));
  assert.equal(page.error.hidden, true);
  assert.equal(page.fleetShown(), false);
  const event = page.open('');
  assert.equal(event.defaultPrevented, true);
  await settle();
  assert.equal(page.error.hidden, false);
  assert.match(page.error.textContent, /\S/);
  assert.equal(page.fleetShown(), false);
  assert.deepEqual(calls, [], 'no request is sent for an empty token');
});

test('an empty token after a successful open hides the fleet and shows the error (AC-2.29)', async () => {
  const calls = [];
  const page = loadPage(serviceFetch(calls));
  page.open(OPS);
  await settle();
  assert.equal(page.fleetShown(), true);
  assert.equal(page.error.hidden, true);
  assert.equal(page.summary.get('summary-risk').textContent, '187400');
  assert.deepEqual(page.rows.children.map((row) => row.getAttribute('data-testid')),
    ['exposure-d1/A1', 'exposure-d2/B2']);
  const cells = Object.fromEntries(page.rows.children[0].descendants()
    .filter((c) => c.getAttribute('data-testid')).map((c) => [c.getAttribute('data-testid'), c.textContent]));
  assert.equal(cells['exposure-d1/A1-package'], 'heron libz');
  assert.equal(cells['exposure-d1/A1-due'], '33');
  assert.equal(page.rows.children[0].children.find((c) => c.getAttribute('data-testid') === 'exposure-d1/A1-state')
    .children[0].textContent, 'exploited');

  page.open('');
  await settle();
  assert.equal(page.error.hidden, false);
  assert.match(page.error.textContent, /\S/);
  assert.equal(page.fleetShown(), false);
  assert.deepEqual(page.rows.children, []);
});

test('an unknown token shows the error; the ops token then clears it', async () => {
  const page = loadPage(serviceFetch([]));
  page.open('wrong');
  await settle();
  assert.equal(page.error.hidden, false);
  assert.equal(page.fleetShown(), false);
  page.open(OPS);
  await settle();
  assert.equal(page.error.hidden, true);
  assert.equal(page.fleetShown(), true);
});

test('the token form leaves validation to the page, so Open always reaches its handler', () => {
  assert.match(DASHBOARD_HTML, /<form id="access"[^>]*\bnovalidate\b/);
  assert.doesNotMatch(DASHBOARD_HTML.match(/<input id="token"[^>]*>/)[0], /\brequired\b/);
});
