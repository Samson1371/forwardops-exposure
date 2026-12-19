'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startService, startReset } = require('./helpers');

const plain = (packages) => Object.entries(packages).map(([pkg, version]) => ({ package: pkg, version }));

/**
 * A short history on d1 (criticality 3, windows [0, 3]):
 * day 1 scan libz 1.0.0; day 2 A1 (sev 95) and A2 (sev 50) published, A3 on app;
 * day 3 scan libz 1.1.0 (A1 still open, A2 closes), change criticality 5;
 * day 4 A1 exploited; day 5 scan libz 2.0.0 (A1 closes), then a second scan the same day
 * back to 1.1.0 (A1 reopens as a new exposure); day 6 change windows.
 */
async function history(svc) {
  for (const v of ['1.0.0', '1.1.0', '2.0.0']) await svc.post('/releases', T.feed, { package: 'libz', version: v, day: 0 });
  await svc.post('/releases', T.feed, { package: 'app', version: '1.0.0', day: 0, requires: [] });
  await svc.post('/deployments/d1/scans', T.scanner, { day: 1, packages: plain({ libz: '1.0.0' }) });
  const advisory = (id, pkg, ranges, severity) => svc.post('/advisories', T.feed, {
    advisory_id: id, package: pkg, ranges, severity, likelihood: 100, day: 2,
  });
  await advisory('A1', 'libz', [{ introduced: null, fixed: '2.0.0' }], 95);
  await advisory('A2', 'libz', [{ introduced: null, fixed: '1.1.0' }], 50);
  await advisory('A3', 'app', [{ introduced: null, fixed: null }], 10);
  await svc.post('/deployments/d1/scans', T.scanner, { day: 3, packages: plain({ libz: '1.1.0', app: '1.0.0' }) });
  await svc.post('/deployments/d1/changes', T.ops, { day: 3, criticality: 5 });
  await svc.post('/advisories/A1/exploited', T.feed, { day: 4 });
  await svc.post('/deployments/d1/scans', T.scanner, { day: 5, packages: plain({ libz: '2.0.0' }) });
  await svc.post('/deployments/d1/scans', T.scanner, { day: 5, packages: plain({ libz: '1.1.0' }) });
  await svc.post('/deployments/d1/changes', T.ops, { day: 6, windows: [1] });
  await svc.post('/deployments/d3/scans', T.scanner, { day: 12, packages: [] });
}

const at = (svc, path, day, token = T.ops) => svc.get(`${path}${path.includes('?') ? '&' : '?'}as_of=${day}`, token);
const rows = (res) => res.body.exposures.map((e) => [e.deployment_id, e.advisory_id, e.version, e.opened_day, e.fix_by,
  e.exploited, e.overdue]);

test('exposures as of a day are those open at its end, with that day\'s version and flags', async () => {
  const svc = await startReset();
  try {
    await history(svc);
    assert.deepEqual(rows(await at(svc, '/exposures', 1)), []);
    assert.deepEqual(rows(await at(svc, '/exposures', 2)), [
      ['d1', 'A1', '1.0.0', 2, 9, false, false], ['d1', 'A2', '1.0.0', 2, 92, false, false]]);
    assert.deepEqual(rows(await at(svc, '/exposures', 4)), [
      ['d1', 'A1', '1.1.0', 2, 9, true, false], ['d1', 'A3', '1.0.0', 3, 183, false, false]]);
    // Day 5 ended with A1 open again as a new exposure; app is no longer run.
    assert.deepEqual(rows(await at(svc, '/exposures', 5)), [['d1', 'A1', '1.1.0', 5, 12, true, false]]);
    assert.deepEqual(rows(await at(svc, '/exposures', 12)), [['d1', 'A1', '1.1.0', 5, 12, true, false]]);
    // Without as_of the current list; the highest day gives the same.
    const now = await svc.get('/exposures', T.ops);
    assert.deepEqual((await at(svc, '/exposures', 12)).body, now.body);
    // Other parameters apply as without as_of.
    const page = await at(svc, '/exposures?limit=1', 2);
    assert.deepEqual([rows(page), page.body.has_more], [[['d1', 'A1', '1.0.0', 2, 9, false, false]], true]);
    const after = await at(svc, '/exposures?after=d1/A1&deployment_id=d1&ecosystem=plain', 2);
    assert.deepEqual(rows(after), [['d1', 'A2', '1.0.0', 2, 92, false, false]]);
    assert.deepEqual(rows(await at(svc, '/exposures?ecosystem=wren', 2)), []);
    // A team sees only its own deployments, in the past too.
    assert.deepEqual(rows(await at(svc, '/exposures', 2, T.t2)), []);
    assert.equal((await at(svc, '/exposures?deployment_id=d1', 2, T.t2)).status, 404);
  } finally { await svc.stop(); }
});

test('exposures as of a day keep the via they had then, after a later scan changed the graph', async () => {
  const svc = await startReset();
  try {
    const release = (pkg, version, requires = []) => svc.post('/releases', T.feed, { package: pkg, version, day: 0, requires });
    const onLibz = [{ package: 'libz', range: { introduced: '1.0.0', fixed: null } }];
    await release('libz', '1.0.0');
    await release('app', '1.0.0', onLibz);
    await release('app', '2.0.0');
    await release('svc', '1.0.0', onLibz);
    await svc.post('/deployments/d1/scans', T.scanner, { day: 1, packages: plain({ libz: '1.0.0', app: '1.0.0' }) });
    await svc.post('/advisories', T.feed, {
      advisory_id: 'A1', package: 'libz', ranges: [{ introduced: null, fixed: null }], severity: 60, likelihood: 100, day: 2,
    });
    // Day 3: app no longer requires libz, and svc now does.
    await svc.post('/deployments/d1/scans', T.scanner, { day: 3, packages: plain({ libz: '1.0.0', app: '2.0.0', svc: '1.0.0' }) });
    const via = async (day) => (await at(svc, '/exposures', day)).body.exposures.map((e) => [e.advisory_id, e.via]);
    assert.deepEqual(await via(2), [['A1', ['app']]]);
    assert.deepEqual(await via(3), [['A1', ['svc']]]);
    const now = await svc.get('/exposures', T.ops);
    assert.deepEqual(now.body.exposures.map((e) => e.via), [['svc']]);
  } finally { await svc.stop(); }
});

test('the summary as of a day uses that day\'s weights and criticality', async () => {
  const svc = await startReset();
  try {
    await history(svc);
    const summary = async (day) => (await at(svc, '/summary', day)).body;
    assert.deepEqual(await summary(0), { day: 0, open_exposures: 0, overdue: 0, exploited_open: 0, risk: 0 });
    assert.deepEqual(await summary(2), {
      day: 2, open_exposures: 2, overdue: 0, exploited_open: 0, risk: 3 * 95 + 3 * 50,
    });
    // Day 4: criticality 5 since day 3, A1 exploited on day 4, A3 on app.
    assert.deepEqual(await summary(4), {
      day: 4, open_exposures: 2, overdue: 0, exploited_open: 1, risk: 5 * 95 * 10 + 5 * 10,
    });
    // Day 12: A1 reopened on day 5 with fix-by 12; not yet overdue.
    assert.deepEqual(await summary(12), {
      day: 12, open_exposures: 1, overdue: 0, exploited_open: 1, risk: 5 * 95 * 10,
    });
    assert.deepEqual(await summary(12), (await svc.get('/summary', T.ops)).body);
  } finally { await svc.stop(); }
});

test('a deployment as of a day shows its criticality, windows and latest scan then', async () => {
  const svc = await startReset();
  try {
    await history(svc);
    const dep = async (day, token = T.ops) => (await at(svc, '/deployments/d1', day, token)).body.deployment;
    assert.deepEqual(await dep(0), {
      deployment_id: 'd1', team_id: 't1', criticality: 3, windows: [0, 3], packages: [], last_scan_day: null,
    });
    assert.deepEqual(await dep(2), {
      deployment_id: 'd1', team_id: 't1', criticality: 3, windows: [0, 3],
      packages: [{ ecosystem: 'plain', package: 'libz', version: '1.0.0' }], last_scan_day: 1,
    });
    const day3 = await dep(3, T.t1);
    assert.deepEqual([day3.criticality, day3.packages.map((p) => p.package), day3.last_scan_day], [5, ['app', 'libz'], 3]);
    const day5 = await dep(5);
    assert.deepEqual([day5.packages, day5.last_scan_day, day5.windows],
      [[{ ecosystem: 'plain', package: 'libz', version: '1.1.0' }], 5, [0, 3]]);
    assert.deepEqual((await dep(6)).windows, [1]);
    assert.deepEqual(await dep(12), (await svc.get('/deployments/d1', T.ops)).body.deployment);
    assert.equal((await at(svc, '/deployments/d1', 2, T.t2)).status, 404);
    assert.equal((await at(svc, '/deployments/nope', 2)).status, 404);
  } finally { await svc.stop(); }
});

test('as_of must be a day from 0 to the highest accepted day', async () => {
  const svc = await startReset();
  try {
    await history(svc);
    for (const bad of ['13', '-1', '1.5', 'x', '', '1e1', ' 2', '+2', '99999999999999999999']) {
      for (const path of ['/exposures', '/summary', '/deployments/d1']) {
        const res = await svc.get(`${path}?as_of=${encodeURIComponent(bad)}`, T.ops);
        assert.equal(res.status, 422, `${path} as_of=${bad}`);
        assert.equal(res.body.error.code, 'validation_failed');
      }
    }
    assert.equal((await svc.get('/exposures?as_of=0', T.ops)).status, 200);
    assert.equal((await svc.get('/summary?as_of=12', T.ops)).status, 200);
    // Checked after limit and after, which keep their own messages.
    const limit = await svc.get('/exposures?limit=0&as_of=x', T.ops);
    assert.match(limit.body.error.message, /limit/);
    const after = await svc.get('/exposures?after=x&as_of=x', T.ops);
    assert.match(after.body.error.message, /after/);
    assert.match((await svc.get('/exposures?as_of=x', T.ops)).body.error.message, /as_of/);
    // The summary stays ops only.
    assert.equal((await svc.get('/summary?as_of=1', T.t1)).status, 403);
  } finally { await svc.stop(); }
});

test('reads of the past survive a restart and a stage-3 export and import', async () => {
  const first = await startReset();
  let expected;
  let exported;
  const reads = async (svc) => {
    const found = [];
    for (let day = 0; day <= 12; day += 1) {
      found.push((await at(svc, '/exposures', day)).body, (await at(svc, '/summary', day)).body,
        (await at(svc, '/deployments/d1', day)).body);
    }
    return found;
  };
  try {
    await history(first);
    expected = await reads(first);
    exported = (await first.get('/_test/export')).body;
  } finally { await first.stop(); }
  const restarted = await startService({ dir: first.dir });
  const other = await startReset();
  try {
    assert.deepEqual(await reads(restarted), expected);
    assert.equal((await other.request('POST', '/_test/import', { body: exported })).status, 204);
    assert.deepEqual(await reads(other), expected);
  } finally { await restarted.stop(); await other.stop(); }
});
