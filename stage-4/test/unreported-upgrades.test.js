'use strict';

// OBJ-4.1: the weighted policy values an upgrade it planned and no scan has reported since at a
// share of a fresh one (failed upgrades, late scans), and does the same for a team whose latest
// plan went entirely unreported (a team that cannot make upgrades for now). Baseline is unchanged.

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, resetBody, startService } = require('./helpers');

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

/** d1 (criticality 5) and d2 (4) of team t1, d3 (3) of team t2, all running p and q at 1.0.0. */
async function startFleet(policy) {
  const svc = await startService({ policy });
  const deployments = [['d1', 't1', 5], ['d2', 't1', 4], ['d3', 't2', 3]].map(([id, team, criticality]) => ({
    deployment_id: id, team_id: team, criticality, windows: EVERY_DAY,
  }));
  assert.equal((await svc.request('POST', '/_test/reset', { body: resetBody({ deployments }) })).status, 204);
  for (const pkg of ['p', 'q']) {
    for (const version of ['1.0.0', '2.0.0']) {
      assert.equal((await svc.post('/releases', T.feed, { package: pkg, version, day: 0 })).status, 201);
    }
  }
  for (const id of ['d1', 'd2', 'd3']) await scan(svc, id, 0, '1.0.0');
  return svc;
}

async function scan(svc, depId, day, version) {
  const packages = [{ package: 'p', version }, { package: 'q', version: '1.0.0' }];
  const res = await svc.post(`/deployments/${depId}/scans`, T.scanner, { day, packages });
  assert.equal(res.status, 200, JSON.stringify(res.body));
}

async function advisory(svc, id, pkg, severity, day) {
  const res = await svc.post('/advisories', T.feed, {
    advisory_id: id, package: pkg, ranges: [{ introduced: null, fixed: '2.0.0' }], severity, likelihood: 1, day,
  });
  assert.equal(res.status, 201, JSON.stringify(res.body));
}

async function plan(svc, day, slots) {
  const res = await svc.post('/plans', T.ops, { day, slots });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return res.body.plan.upgrades.map((u) => `${u.deployment_id}:${u.package}`).sort();
}

test('weighted: an upgrade planned and not reported since gives way to a fresh one', async () => {
  const svc = await startFleet('weighted');
  try {
    await advisory(svc, 'P1', 'p', 50, 0);
    assert.deepEqual(await plan(svc, 0, 1), ['d1:p']);
    // No scan of d1 since day 0: planning it again is worth a share of d2's fresh upgrade.
    assert.deepEqual(await plan(svc, 1, 1), ['d2:p']);
  } finally { await svc.stop(); }
});

test('weighted: a scan after the plan confirms it, so a failed upgrade is planned again at full value', async () => {
  const svc = await startFleet('weighted');
  try {
    await advisory(svc, 'P1', 'p', 50, 0);
    assert.deepEqual(await plan(svc, 0, 1), ['d1:p']);
    await scan(svc, 'd1', 1, '1.0.0');
    assert.deepEqual(await plan(svc, 1, 1), ['d1:p']);
  } finally { await svc.stop(); }
});

test('weighted: a scan dated on or before the plan\'s day does not confirm it, even when it arrives later', async () => {
  const svc = await startFleet('weighted');
  try {
    await advisory(svc, 'P1', 'p', 50, 0);
    assert.deepEqual(await plan(svc, 1, 1), ['d1:p']);
    await scan(svc, 'd1', 1, '1.0.0');
    await scan(svc, 'd2', 2, '1.0.0');
    await scan(svc, 'd1', 0, '1.0.0');
    assert.deepEqual(await plan(svc, 2, 1), ['d2:p']);
  } finally { await svc.stop(); }
});

test('weighted: an unreported upgrade counts at full value again once its plan is 14 days old', async () => {
  const svc = await startFleet('weighted');
  try {
    await advisory(svc, 'P1', 'p', 50, 0);
    assert.deepEqual(await plan(svc, 0, 1), ['d1:p']);
    assert.deepEqual(await plan(svc, 15, 1), ['d1:p']);
  } finally { await svc.stop(); }
});

/** Team t1's day-0 plan upgrades d1 and d2; q's advisory arrives on day 1. */
async function idleWorld(svc) {
  await advisory(svc, 'P1', 'p', 30, 0);
  assert.deepEqual(await plan(svc, 0, 2), ['d1:p', 'd2:p']);
  await advisory(svc, 'Q1', 'q', 60, 1);
}

test('weighted: a team whose latest plan went unreported is passed over for now', async () => {
  const svc = await startFleet('weighted');
  try {
    await idleWorld(svc);
    // d1 and d2 never reported their day-0 upgrades: team t1 seems unable to upgrade, so
    // even d1's fresh q upgrade gives way to d3's.
    assert.deepEqual(await plan(svc, 1, 1), ['d3:q']);
  } finally { await svc.stop(); }
});

test('weighted: one report from the team after its plan shows it can upgrade', async () => {
  const svc = await startFleet('weighted');
  try {
    await idleWorld(svc);
    await scan(svc, 'd1', 1, '2.0.0');
    assert.deepEqual(await plan(svc, 1, 1), ['d1:q']);
  } finally { await svc.stop(); }
});

test('baseline: plans by weight whatever went unreported', async () => {
  const svc = await startFleet('baseline');
  try {
    await idleWorld(svc);
    assert.deepEqual(await plan(svc, 1, 1), ['d1:q']);
  } finally { await svc.stop(); }
});
