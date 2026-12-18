'use strict';
// Harder within-limit plan shapes for the exact rule-4 search (review stage 3 attempt 2).
// Usage: node review/REVIEW-3-2-shapes.js stage-3/src <shape> <weighted|baseline> [seed]
//   fleet:  300 deployments (20 teams) each run k + a1..a29 at 1.0.0, a chain whose end needs
//           a package not run; one advisory per package (30), so every (deployment, package)
//           is listed and no set exists: 9,000 failing searches in one plan.
//   random: DEPS (30) deployments x 30 packages with VERSIONS (30) releases each, every release up
//           to 10 random requirements (REQS=n: exactly n; WIDTH=w: ranges w versions wide); ADVS
//           (60) advisories; RANDRUN=1: each deployment runs its own random older versions.
const path = require('path');
const fs = require('fs'); const os = require('os');
const src = path.resolve(process.argv[2]);
const shape = process.argv[3];
const policy = process.argv[4];
const VERSIONS = Number(process.env.VERSIONS || 2); // fleet: newer releases per package (99 gives 3,000 releases)
let seed = Number(process.argv[5] || 1) >>> 0;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const { createService } = require(path.join(src, 'server'));
(async () => {
  const svc = createService({ dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'rv-shape-')), policy });
  await new Promise((r) => svc.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${svc.server.address().port}`;
  let n = 0;
  const call = async (p, token, body) => {
    const h = { 'Content-Type': 'application/json', 'Idempotency-Key': `k${n += 1}` };
    if (token) h.Authorization = `Bearer ${token}`;
    const res = await fetch(base + p, { method: 'POST', headers: h, body: JSON.stringify(body) });
    const t = await res.text();
    const out = { status: res.status, body: t ? JSON.parse(t) : null };
    if (res.status >= 300) throw new Error(`${p} ${res.status} ${t}`);
    return out;
  };
  const deps = Number(process.env.DEPS || (shape === 'fleet' ? 300 : 30));
  const teams = Array.from({ length: 20 }, (_, i) => ({ team_id: `t${i}`, token: `tok${i}` }));
  const deployments = Array.from({ length: deps }, (_, i) => ({
    deployment_id: `d${String(i).padStart(3, '0')}`, team_id: `t${i % 20}`, criticality: 1 + (i % 5), windows: [0, 1, 2, 3, 4, 5, 6] }));
  await fetch(`${base}/_test/reset`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ teams, deployments, feed_token: 'ff', scanner_token: 'ss', ops_token: 'oo' }) });
  const rel = (pkg, version, requires = []) => call('/releases', 'ff', { ecosystem: 'wren', package: pkg, version, day: 0, requires });
  const names = []; const running = {};
  if (shape === 'fleet') {
    const need = (p) => [{ package: p, range: { introduced: '2.0.0', fixed: null } }];
    names.push('k'); for (let i = 1; i <= 29; i += 1) names.push(`a${i}`);
    for (let i = 0; i < 30; i += 1) {
      const next = i < 29 ? names[i + 1] : 'zz';
      await rel(names[i], '1.0.0');
      for (let j = 2; j <= 1 + VERSIONS; j += 1) await rel(names[i], `${j}.0.0`, need(next));
      running[names[i]] = '1.0.0';
    }
  } else {
    for (let i = 0; i < 30; i += 1) names.push(`p${String(i).padStart(2, '0')}`);
    const v = (j) => `${j + 1}.0.0`;
    const RV = Number(process.env.VERSIONS || 30); const REQS = Number(process.env.REQS || 10);
    const WIDTH = Number(process.env.WIDTH || 0);
    for (let i = 0; i < 30; i += 1) {
      for (let j = 0; j < RV; j += 1) {
        const others = names.filter((x) => x !== names[i]).sort(() => rnd() - 0.5).slice(0, process.env.REQS ? REQS : Math.floor(rnd() * 11));
        const requires = j === 0 ? [] : others.map((o) => {
          if (WIDTH) { const lo = Math.floor(rnd() * (RV - WIDTH)); return { package: o, range: { introduced: v(lo), fixed: v(lo + WIDTH) } }; }
          const lo = Math.floor(rnd() * RV); const hi = lo + 1 + Math.floor(rnd() * (RV - lo));
          return { package: o, range: { introduced: rnd() < 0.2 ? null : v(lo), fixed: hi >= RV || rnd() < 0.2 ? null : v(hi) } };
        });
        await rel(names[i], v(j), requires);
      }
      running[names[i]] = '1.0.0';
    }
  }
  for (const d of deployments) {
    // RANDRUN: each deployment runs its own random older versions (different requirement graphs).
    const pkgs = names.map((p) => ({ ecosystem: 'wren', package: p,
      version: process.env.RANDRUN ? `${1 + Math.floor(rnd() * Math.floor(Number(process.env.VERSIONS || 30) / 2))}.0.0` : running[p] }));
    await call(`/deployments/${d.deployment_id}/scans`, 'ss', { day: 0, packages: pkgs });
  }
  const advisories = Number(process.env.ADVS || (shape === 'fleet' ? 30 : 60));
  for (let a = 0; a < advisories; a += 1) {
    const top = Number(process.env.VERSIONS || 30);
    const fixed = shape === 'fleet' ? '2.0.0' : `${2 + Math.floor(rnd() * (top - 2))}.0.0`;
    await call('/advisories', 'ff', { advisory_id: `A${a}`, ecosystem: 'wren', package: names[a % 30],
      ranges: [{ introduced: null, fixed }], severity: 40 + (a % 60), likelihood: 500, day: 0 });
  }
  const times = [];
  for (const [day, slots] of [[1, 1000], [2, 30], [3, 5]]) {
    const t0 = Date.now();
    const r = await call('/plans', 'oo', { day, slots });
    times.push({ slots, ms: Date.now() - t0, upgrades: r.body.plan.upgrades.length });
  }
  console.log(JSON.stringify({ shape, policy, seed: process.argv[5] || 1, times }));
  svc.server.closeAllConnections(); svc.server.close(); svc.journal.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
