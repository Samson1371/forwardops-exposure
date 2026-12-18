'use strict';

/**
 * The operations dashboard (spec stage 2, "Dashboard"): one self-contained page. Styles and
 * script are inline and it reads only this service's own API, so it loads nothing from any
 * other host. It never stores the token beyond the page's lifetime.
 */

const STYLES = `
:root {
  color-scheme: light;
  --bg: #f4f6f9; --panel: #ffffff; --ink: #1b2430; --muted: #5b6676; --line: #dde2ea;
  --accent: #2357c6; --accent-ink: #ffffff; --danger: #b42318; --danger-bg: #fdecea;
  --warn: #9a5b00; --warn-bg: #fff4e0; --ok: #1d6b3a; --ok-bg: #e7f5ec; --radius: 10px;
}
* { box-sizing: border-box; }
body {
  margin: 0; background: var(--bg); color: var(--ink);
  font: 16px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
header { background: #17223b; color: #fff; padding: 16px 24px; }
header h1 { margin: 0; font-size: 1.25rem; font-weight: 650; letter-spacing: .01em; }
header p { margin: 2px 0 0; color: #c5cee0; font-size: .9rem; }
main, #fleet { display: grid; gap: 20px; grid-template-columns: minmax(0, 1fr); }
main { max-width: 1100px; margin: 0 auto; padding: 20px 16px 48px; }
.panel { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: 18px; }
.panel h2 { margin: 0 0 12px; font-size: 1.05rem; }
form.access { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; }
.field { display: grid; gap: 4px; flex: 1 1 260px; }
label { font-weight: 600; font-size: .9rem; }
input, select, button { font: inherit; border-radius: 8px; }
input, select { border: 1px solid #b9c2d0; padding: 9px 11px; background: #fff; color: var(--ink); min-height: 44px; }
button { border: 1px solid var(--accent); background: var(--accent); color: var(--accent-ink);
  padding: 9px 18px; min-height: 44px; font-weight: 600; cursor: pointer; }
button.secondary { background: #fff; color: var(--accent); }
button:disabled { opacity: .55; cursor: progress; }
:focus-visible { outline: 3px solid #f0b429; outline-offset: 2px; }
.alert { margin-top: 14px; padding: 10px 14px; border-radius: 8px; border: 1px solid; }
.alert.error { color: var(--danger); background: var(--danger-bg); border-color: #f4b8b2; }
.alert.notice { color: var(--warn); background: var(--warn-bg); border-color: #f1d29a; }
.status { margin: 10px 0 0; color: var(--muted); font-size: .9rem; min-height: 1.4em; }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin: 0; }
.tile { border: 1px solid var(--line); border-radius: var(--radius); padding: 12px 14px; background: #fbfcfe; }
.tile dt { color: var(--muted); font-size: .85rem; }
.tile dd { margin: 2px 0 0; font-size: 1.6rem; font-weight: 700; font-variant-numeric: tabular-nums; }
.toolbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; justify-content: space-between; margin-bottom: 12px; }
.toolbar .field { flex: 0 1 240px; }
.table-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: var(--radius); }
table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
th, td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--line); }
th { white-space: nowrap; }
td { overflow-wrap: break-word; }
th { background: #f0f3f8; font-size: .85rem; color: var(--muted); font-weight: 650; }
tbody tr:last-child td { border-bottom: 0; }
.badge { display: inline-block; white-space: nowrap; padding: 1px 10px; border-radius: 999px; font-size: .85rem; font-weight: 650; }
.badge.exploited { color: var(--danger); background: var(--danger-bg); }
.badge.overdue { color: var(--warn); background: var(--warn-bg); }
.badge.open { color: var(--ok); background: var(--ok-bg); }
.empty { margin: 12px 0 0; color: var(--muted); }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
[hidden] { display: none !important; }
@media (max-width: 560px) {
  header { padding: 14px 16px; }
  main { padding: 14px 10px 32px; }
  .panel { padding: 14px; }
  form.access button { flex: 1 1 auto; }
  .tile dd { font-size: 1.35rem; }
  /* On a phone each exposure is a card of labelled lines, so nothing scrolls sideways. */
  .table-wrap { overflow-x: visible; border: 0; }
  table, tbody, tr, td { display: block; width: 100%; }
  thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  tbody tr { border: 1px solid var(--line); border-radius: var(--radius); margin-bottom: 10px; padding: 4px 0; }
  td { display: flex; justify-content: space-between; gap: 12px; border-bottom: 0; padding: 5px 12px; white-space: normal; text-align: right; overflow-wrap: anywhere; }
  td::before { content: attr(data-label); flex-shrink: 0; text-align: left; color: var(--muted); font-size: .85rem; font-weight: 650; }
}
`;

const SCRIPT = `
(function () {
  'use strict';
  var PAGE_SIZE = 50;
  var tokenInput = document.getElementById('token');
  var openButton = document.getElementById('open');
  var refreshButton = document.getElementById('refresh');
  var errorBox = document.getElementById('error');
  var noticeBox = document.getElementById('notice');
  var statusLine = document.getElementById('status');
  var fleet = document.getElementById('fleet');
  var ecosystemSelect = document.getElementById('ecosystem');
  var rows = document.getElementById('rows');
  var emptyNote = document.getElementById('empty');
  var moreNote = document.getElementById('more');
  var activeToken = null;
  var sequence = 0;

  function setBusy(busy) {
    openButton.disabled = busy;
    refreshButton.disabled = busy;
    fleet.setAttribute('aria-busy', busy ? 'true' : 'false');
    if (busy) statusLine.textContent = 'Loading the fleet\\u2026';
  }

  function showError(message) {
    activeToken = null;
    fleet.hidden = true;
    rows.replaceChildren();
    errorBox.textContent = message;
    errorBox.hidden = false;
    statusLine.textContent = '';
  }

  // An empty token is not the ops token: say so, and drop any read still in flight.
  function refuseEmptyToken() {
    sequence += 1;
    setBusy(false);
    showError('Enter the ops token to see the fleet.');
  }

  function showNotice(message) {
    noticeBox.textContent = message;
    noticeBox.hidden = false;
  }

  function clearMessages() {
    errorBox.hidden = true;
    errorBox.textContent = '';
    noticeBox.hidden = true;
    noticeBox.textContent = '';
  }

  function read(path, token) {
    return fetch(path, { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      .then(function (response) {
        return response.json().catch(function () { return null; }).then(function (body) {
          return { status: response.status, body: body };
        });
      });
  }

  function exposuresPath() {
    var path = '/exposures?limit=' + PAGE_SIZE;
    if (ecosystemSelect.value) path += '&ecosystem=' + encodeURIComponent(ecosystemSelect.value);
    return path;
  }

  function cell(label, text, testId, className) {
    var td = document.createElement('td');
    td.setAttribute('data-label', label);
    if (testId) td.setAttribute('data-testid', testId);
    if (className) {
      var badge = document.createElement('span');
      badge.className = 'badge ' + className;
      badge.textContent = text;
      td.appendChild(badge);
    } else {
      td.textContent = text;
    }
    return td;
  }

  function stateOf(exposure) {
    if (exposure.exploited) return 'exploited';
    if (exposure.overdue) return 'overdue';
    return 'open';
  }

  function renderSummary(summary) {
    var fields = { 'summary-day': summary.day, 'summary-open-exposures': summary.open_exposures,
      'summary-overdue': summary.overdue, 'summary-exploited-open': summary.exploited_open,
      'summary-risk': summary.risk };
    Object.keys(fields).forEach(function (testId) {
      document.querySelector('[data-testid="' + testId + '"]').textContent = String(fields[testId]);
    });
  }

  function renderExposures(page) {
    var made = page.exposures.map(function (e) {
      var id = 'exposure-' + e.deployment_id + '/' + e.advisory_id;
      var tr = document.createElement('tr');
      tr.setAttribute('data-testid', id);
      var state = stateOf(e);
      tr.appendChild(cell('Deployment', e.deployment_id));
      tr.appendChild(cell('Advisory', e.advisory_id));
      tr.appendChild(cell('Package', e.ecosystem + ' ' + e.package, id + '-package'));
      tr.appendChild(cell('Version', e.version, id + '-version'));
      tr.appendChild(cell('Fix by (day)', String(e.fix_by), id + '-due'));
      tr.appendChild(cell('State', state, id + '-state', state));
      return tr;
    });
    rows.replaceChildren.apply(rows, made);
    emptyNote.hidden = made.length > 0;
    moreNote.hidden = !page.has_more;
  }

  function load(token) {
    var mine = ++sequence;
    clearMessages();
    setBusy(true);
    Promise.all([read('/summary', token), read(exposuresPath(), token)]).then(function (answers) {
      if (mine !== sequence) return;
      var summary = answers[0];
      var page = answers[1];
      var denied = [summary, page].some(function (a) { return a.status === 401 || a.status === 403; });
      if (denied) {
        showError('That token is not the operations token. Enter the ops token to see the fleet.');
      } else if (summary.status !== 200 || page.status !== 200 || !summary.body || !page.body) {
        showNotice('The service could not return the fleet (status ' + (summary.status !== 200 ? summary.status : page.status) + '). Try again.');
        statusLine.textContent = '';
      } else {
        activeToken = token;
        renderSummary(summary.body);
        renderExposures(page.body);
        fleet.hidden = false;
        statusLine.textContent = 'Fleet as of day ' + summary.body.day + '.';
      }
    }).catch(function () {
      if (mine !== sequence) return;
      if (!tokenLooksSendable(token)) {
        showError('That token is not the operations token. Enter the ops token to see the fleet.');
      } else {
        showNotice('The service could not be reached. Check the connection and try again.');
        statusLine.textContent = '';
      }
    }).then(function () {
      if (mine === sequence) setBusy(false);
    });
  }

  // A header value must be plain Latin-1 text; anything else cannot be a token we can send.
  function tokenLooksSendable(token) {
    return /^[\\u0020-\\u007e\\u00a0-\\u00ff]+$/.test(token);
  }

  document.getElementById('access').addEventListener('submit', function (event) {
    event.preventDefault();
    var token = tokenInput.value;
    if (token === '') {
      refuseEmptyToken();
      return;
    }
    load(token);
  });

  refreshButton.addEventListener('click', function () {
    var token = activeToken !== null ? activeToken : tokenInput.value;
    if (token === '') {
      refuseEmptyToken();
      return;
    }
    load(token);
  });

  ecosystemSelect.addEventListener('change', function () {
    if (activeToken !== null) load(activeToken);
  });
})();
`;

const DASHBOARD_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Exposure — Operations dashboard</title>
<link rel="icon" href="data:,">
<style>${STYLES}</style>
</head>
<body>
<header>
  <h1>Exposure — Operations dashboard</h1>
  <p>Open exposures across the fleet and the risk they carry.</p>
</header>
<main>
  <section class="panel" aria-labelledby="access-title">
    <h2 id="access-title">Sign in</h2>
    <form id="access" class="access" autocomplete="off" novalidate>
      <div class="field">
        <label for="token">Ops token</label>
        <input id="token" name="token" type="text" data-testid="dashboard-token" spellcheck="false"
               autocapitalize="off" autocomplete="off" aria-describedby="token-help">
        <span id="token-help" class="sr-only">The token operations uses for the Exposure API.</span>
      </div>
      <button id="open" type="submit" data-testid="dashboard-open">Open</button>
      <button id="refresh" type="button" class="secondary" data-testid="dashboard-refresh">Refresh</button>
    </form>
    <div id="error" class="alert error" role="alert" data-testid="dashboard-error" hidden></div>
    <div id="notice" class="alert notice" role="status" hidden></div>
    <p id="status" class="status" aria-live="polite"></p>
  </section>

  <div id="fleet" hidden aria-busy="false">
    <section class="panel" aria-labelledby="summary-title">
      <h2 id="summary-title">Summary</h2>
      <dl class="tiles">
        <div class="tile"><dt>Day</dt><dd data-testid="summary-day"></dd></div>
        <div class="tile"><dt>Open exposures</dt><dd data-testid="summary-open-exposures"></dd></div>
        <div class="tile"><dt>Overdue</dt><dd data-testid="summary-overdue"></dd></div>
        <div class="tile"><dt>Exploited and open</dt><dd data-testid="summary-exploited-open"></dd></div>
        <div class="tile"><dt>Risk</dt><dd data-testid="summary-risk"></dd></div>
      </dl>
    </section>

    <section class="panel" aria-labelledby="exposures-title">
      <div class="toolbar">
        <h2 id="exposures-title">Open exposures</h2>
        <div class="field">
          <label for="ecosystem">Ecosystem</label>
          <select id="ecosystem" data-testid="exposures-ecosystem">
            <option value="">All ecosystems</option>
            <option value="plain">plain</option>
            <option value="wren">wren</option>
            <option value="heron">heron</option>
            <option value="crane">crane</option>
          </select>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <caption class="sr-only">The first 50 open exposures, by deployment then advisory</caption>
          <thead>
            <tr><th scope="col">Deployment</th><th scope="col">Advisory</th><th scope="col">Package</th>
                <th scope="col">Version</th><th scope="col">Fix by (day)</th><th scope="col">State</th></tr>
          </thead>
          <tbody id="rows" data-testid="exposures"></tbody>
        </table>
      </div>
      <p id="empty" class="empty" hidden>No open exposures match this filter.</p>
      <p id="more" class="empty" hidden>Showing the first 50 exposures, in deployment and advisory order.</p>
    </section>
  </div>
</main>
<script>${SCRIPT}</script>
</body>
</html>
`;

module.exports = { DASHBOARD_HTML };
