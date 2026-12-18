'use strict';
// Within-limits requirement chain: k + a1..aN run at 1.0.0 (N+1 <= 30 packages), each newer
// version of a_i requires a_{i+1} >= 2.0.0, a_N's newer versions require a package not run.
// No closing set exists; an exact search without propagation explores 2^N sets.
// Usage: node review/REVIEW-3-1-chain.js stage-3/src <N> <weighted|baseline> [back]
//   default: a_N needs a package not run (zz); "back": a_N needs k < 2.0.0 (conflicts with the fix).
const path = require('path');
const src = path.resolve(process.argv[2]);
const N = Number(process.argv[3]);
const policy = process.argv[4];
const { createService } = require(path.join(src, 'server'));
const fs = require('fs'); const os = require('os');
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rv-chain-'));
  const svc = createService({ dataDir: dir, policy });
  await new Promise((r) => svc.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${svc.server.address().port}`;
  let n = 0;
  const call = async (method, p, token, body) => {
    const h = { 'Content-Type': 'application/json' };
    if (token) h.Authorization = `Bearer ${token}`;
    if (method === 'POST') h['Idempotency-Key'] = `k${n += 1}`;
    const res = await fetch(base + p, { method, headers: h, body: body && JSON.stringify(body) });
    const t = await res.text();
    return { status: res.status, body: t ? JSON.parse(t) : null };
  };
  let r = await call('POST', '/_test/reset', null, { teams: [{ team_id: 't1', token: 'tt' }],
    deployments: [{ deployment_id: 'd1', team_id: 't1', criticality: 3, windows: [0,1,2,3,4,5,6] }],
    feed_token: 'ff', scanner_token: 'ss', ops_token: 'oo' });
  if (r.status !== 204) throw new Error('reset ' + r.status);
  const rel = async (pkg, version, requires = []) => {
    const x = await call('POST', '/releases', 'ff', { ecosystem: 'wren', package: pkg, version, day: 0, requires });
    if (x.status !== 201) throw new Error(`release ${pkg} ${version} ${x.status} ${JSON.stringify(x.body)}`);
  };
  const need = (p) => [{ package: p, range: p === 'k' ? { introduced: null, fixed: '2.0.0' } : { introduced: '2.0.0', fixed: null } }];
  await rel('k', '1.0.0'); await rel('k', '2.0.0', need('a1'));
  for (let i = 1; i <= N; i += 1) {
    const next = i < N ? `a${i + 1}` : (process.argv[5] === 'back' ? 'k' : 'zz');
    await rel(`a${i}`, '1.0.0');
    await rel(`a${i}`, '2.0.0', need(next));
    await rel(`a${i}`, '3.0.0', need(next));
  }
  const pkgs = [{ ecosystem: 'wren', package: 'k', version: '1.0.0' }];
  for (let i = 1; i <= N; i += 1) pkgs.push({ ecosystem: 'wren', package: `a${i}`, version: '1.0.0' });
  r = await call('POST', '/deployments/d1/scans', 'ss', { day: 0, packages: pkgs });
  if (r.status !== 200) throw new Error('scan ' + r.status + JSON.stringify(r.body));
  r = await call('POST', '/advisories', 'ff', { advisory_id: 'A1', ecosystem: 'wren', package: 'k',
    ranges: [{ introduced: null, fixed: '2.0.0' }], severity: 90, likelihood: 500, day: 0 });
  if (r.status !== 201) throw new Error('adv ' + r.status);
  const t0 = Date.now();
  r = await call('POST', '/plans', 'oo', { day: 0, slots: 30 });
  console.log(JSON.stringify({ N, policy, status: r.status, upgrades: r.body.plan && r.body.plan.upgrades.length, ms: Date.now() - t0 }));
  svc.server.closeAllConnections(); svc.server.close(); svc.journal.close();
})().catch((e) => { console.error(e); process.exit(1); });
