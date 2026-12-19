'use strict';
// Reviewer check, stage 3 attempt 4: plans the running service makes (planner kept from plan to
// plan, work readied between requests) against a fresh planner's plan of the same state, while
// releases, yanks, advisories and scans change between plans. Then a restart (new service on the
// same data dir) must give the same plan as a fresh planner too.
// Usage: node review/REVIEW-3-4-reuse.js stage-3/src <weighted|baseline> [seed]
//   env DEPS (20), VERSIONS (12), ROUNDS (8)
const path = require('path');
const fs = require('fs'); const os = require('os');
const src = path.resolve(process.argv[2]);
const policy = process.argv[3];
let seed = Number(process.argv[4] || 1) >>> 0;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const { createService } = require(path.join(src, 'server'));
const { makePlanner } = require(path.join(src, 'policy'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rv-reuse-'));
  let svc = createService({ dataDir, policy });
  const listen = async () => {
    await new Promise((r) => svc.server.listen(0, '127.0.0.1', r));
    return `http://127.0.0.1:${svc.server.address().port}`;
  };
  let base = await listen();
  let n = 0;
  const call = async (p, token, body, ok = true) => {
    const h = { 'Content-Type': 'application/json', 'Idempotency-Key': `k${n += 1}` };
    if (token) h.Authorization = `Bearer ${token}`;
    const res = await fetch(base + p, { method: 'POST', headers: h, body: JSON.stringify(body) });
    const t = await res.text();
    if (ok && res.status >= 300) throw new Error(`${p} ${res.status} ${t}`);
    return { status: res.status, body: t ? JSON.parse(t) : null };
  };
  const DEPS = Number(process.env.DEPS || 20);
  const RV = Number(process.env.VERSIONS || 12);
  const ROUNDS = Number(process.env.ROUNDS || 8);
  const teams = Array.from({ length: 5 }, (_, i) => ({ team_id: `t${i}`, token: `tok${i}` }));
  const deployments = Array.from({ length: DEPS }, (_, i) => ({
    deployment_id: `d${String(i).padStart(3, '0')}`, team_id: `t${i % 5}`, criticality: 1 + (i % 5), windows: [0, 1, 2, 3, 4, 5, 6] }));
  await fetch(`${base}/_test/reset`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ teams, deployments, feed_token: 'ff', scanner_token: 'ss', ops_token: 'oo' }) });
  const ecos = ['wren', 'plain'];
  const names = Array.from({ length: 12 }, (_, i) => `p${String(i).padStart(2, '0')}`);
  const eco = (p) => ecos[Number(p.slice(1)) % 2];
  const top = {};
  const v = (j) => `${j + 1}.0.0`;
  const release = async (p, j, day = 0) => {
    const others = names.filter((x) => x !== p).filter(() => rnd() < 0.3);
    const requires = j === 0 ? [] : others.map((o) => {
      const lo = Math.floor(rnd() * RV); const hi = lo + 1 + Math.floor(rnd() * 6);
      return { package: o, range: { introduced: rnd() < 0.3 ? null : v(lo), fixed: rnd() < 0.2 ? null : v(hi) } };
    });
    await call('/releases', 'ff', { ecosystem: eco(p), package: p, version: v(j), day, requires });
    top[p] = j;
  };
  for (const p of names) for (let j = 0; j < RV; j += 1) await release(p, j);
  const scan = async (d, day) => {
    const pkgs = names.filter(() => rnd() < 0.8).map((p) => ({ ecosystem: eco(p), package: p,
      version: v(Math.floor(rnd() * (RV / 2))) }));
    await call(`/deployments/${d.deployment_id}/scans`, 'ss', { day, packages: pkgs });
  };
  for (const d of deployments) await scan(d, 0);
  let adv = 0;
  const advisory = async (day) => {
    const p = names[Math.floor(rnd() * names.length)];
    const fixed = v(2 + Math.floor(rnd() * (RV - 2)));
    await call('/advisories', 'ff', { advisory_id: `A${adv += 1}`, ecosystem: eco(p), package: p,
      ranges: [{ introduced: null, fixed }], severity: 40 + (adv % 60), likelihood: 500, day });
  };
  for (let a = 0; a < 25; a += 1) await advisory(0);

  const key = (u) => `${u.deployment_id} ${u.ecosystem} ${u.package} ${u.version}`;
  const same = (a, b) => JSON.stringify(a.map(key)) === JSON.stringify(b.map(key));
  let day = 0;
  let compared = 0;
  const slotsList = [1000, 12, 5, 3];
  const comparePlan = async (label) => {
    day += 1;
    const slots = slotsList[day % slotsList.length];
    const fresh = makePlanner(policy).plan(svc.app.state, day, slots);
    const r = await call('/plans', 'oo', { day, slots });
    if (!same(fresh, r.body.plan.upgrades)) {
      throw new Error(`${label} day ${day} slots ${slots}: service plan (${r.body.plan.upgrades.length}) differs from fresh planner's (${fresh.length})`);
    }
    compared += 1;
    return r.body.plan.upgrades.length;
  };
  const sizes = [];
  for (let round = 0; round < ROUNDS; round += 1) {
    // Several plans back to back, some with time for the service to ready work in between.
    for (let k = 0; k < 3; k += 1) {
      if (rnd() < 0.5) await sleep(80);
      sizes.push(await comparePlan(`round ${round}`));
    }
    // Change things between plans.
    const what = Math.floor(rnd() * 4);
    if (what === 0) { const p = names[Math.floor(rnd() * names.length)]; await release(p, top[p] + 1, day); }
    if (what === 1) {
      const p = names[Math.floor(rnd() * names.length)];
      await call('/yanks', 'ff', { ecosystem: eco(p), package: p, version: v(1 + Math.floor(rnd() * top[p])), day }, false);
    }
    if (what === 2) await advisory(day);
    if (what === 3) await scan(deployments[Math.floor(rnd() * DEPS)], day);
  }
  // Restart on the same journal: the new service's plan matches a fresh planner's.
  svc.server.closeAllConnections(); svc.server.close(); svc.journal.close();
  svc = createService({ dataDir, policy });
  base = await listen();
  await sleep(100);
  sizes.push(await comparePlan('after restart'));
  sizes.push(await comparePlan('after restart'));
  console.log(JSON.stringify({ policy, seed: process.argv[4] || 1, compared, sizes }));
  svc.server.closeAllConnections(); svc.server.close(); svc.journal.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
