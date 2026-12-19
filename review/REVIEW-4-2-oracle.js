'use strict';
// Reviewer check, stage 4 attempt 2 (extends REVIEW-4-1-oracle.js): random quarters of scans (in order and up to 14 days late),
// advisories, amendments, withdrawals, late exploit flags, acceptances and criticality changes,
// then every GET /exposures and GET /summary read (now, as_of = every day, known = several
// days) compared with an independent oracle that works the spec's moment rules out from the
// accepted requests. Every release requires a random set of other packages (any version), so
// `via` follows the requirement graph (AC-3.4) and changes with other packages' versions; scans
// are late more often and often repeat a deployment's last package list (shared entries).
// Usage: node review/REVIEW-4-2-oracle.js stage-4/src [seeds=20] [steps=120]
const path = require('path');
const fs = require('fs');
const os = require('os');

const src = path.resolve(process.argv[2]);
const SEEDS = Number(process.argv[3] || 20);
const STEPS = Number(process.argv[4] || 120);
const { createService } = require(path.join(src, 'server'));

const PKGS = ['p0', 'p1', 'p2', 'p3'];
const DEPS = ['d0', 'd1', 'd2', 'd3'];
const MAJORS = [1, 2, 3, 4, 5];
let REQ = new Map(); // `${pkg}@${major}` -> [required package names]

/** via per package (AC-3.4) for a deployment running `run` (name -> major). */
function viaOf(run) {
  const edges = new Map();
  const incoming = new Set();
  for (const [p, m] of run) {
    const out = (REQ.get(`${p}@${m}`) || []).filter((q) => run.has(q));
    edges.set(p, out);
    for (const q of out) incoming.add(q);
  }
  const via = new Map([...run.keys()].map((p) => [p, new Set()]));
  for (const top of run.keys()) {
    if (incoming.has(top)) continue;
    const seen = new Set([top]);
    const stack = [top];
    while (stack.length) {
      const p = stack.pop();
      via.get(p).add(top);
      for (const q of edges.get(p)) if (!seen.has(q)) { seen.add(q); stack.push(q); }
    }
  }
  return new Map([...via].map(([p, set]) => [p, [...set].sort()]));
}

const offset = (s) => (s >= 90 ? 7 : s >= 70 ? 30 : s >= 40 ? 90 : 180);

function rng(seed) {
  let x = seed >>> 0;
  const r = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 2 ** 32; };
  return { r, int: (a, b) => a + Math.floor(r() * (b - a + 1)), pick: (l) => l[Math.floor(r() * l.length)] };
}

function inRanges(major, ranges) {
  return ranges.some((g) => (g.introduced === null || major >= Number(g.introduced.split('.')[0]))
    && (g.fixed === null || major < Number(g.fixed.split('.')[0])));
}

/** The oracle: exposures of every deployment at the end of `day`, seeing accepted[0..cutoff). */
function oracle(accepted, cutoff, day, initialCrit) {
  const seen = accepted.slice(0, cutoff);
  const moments = seen.map((q, i) => ({ ...q, i })).filter((q) => q.day <= day)
    .sort((a, b) => (a.day - b.day) || (a.i - b.i));
  const adv = new Map();
  const runs = new Map(DEPS.map((d) => [d, new Map()]));
  const held = new Map(DEPS.map((d) => [d, new Map()]));
  const crit = new Map(Object.entries(initialCrit));
  const evaluate = (m) => {
    for (const d of DEPS) {
      const now = new Map();
      for (const [id, a] of adv) {
        if (a.withdrawn) continue;
        const v = runs.get(d).get(a.package);
        if (v === undefined || !inRanges(v, a.ranges)) continue;
        const prev = held.get(d).get(id);
        now.set(id, prev ? { ...prev, version: v } : { opened: m.day, version: v });
      }
      held.set(d, now);
    }
  };
  for (const m of moments) {
    if (m.t === 'scan') runs.set(m.dep, new Map(m.packages.map((p) => [p.package, Number(p.version.split('.')[0])])));
    else if (m.t === 'adv') adv.set(m.id, { package: m.package, ranges: m.ranges, severity: m.severity, withdrawn: false });
    else if (m.t === 'amend') {
      const a = adv.get(m.id);
      if (m.ranges) a.ranges = m.ranges;
      if (m.severity !== undefined) a.severity = m.severity;
    } else if (m.t === 'withdraw') adv.get(m.id).withdrawn = true;
    else if (m.t === 'change') crit.set(m.dep, m.criticality);
    evaluate(m);
  }
  const exploited = new Map();
  for (const q of seen) if (q.t === 'exploit') exploited.set(q.id, q.exploitedDay);
  const rows = [];
  let risk = 0; let overdueN = 0; let exploitedOpen = 0;
  for (const d of DEPS) {
    for (const [id, h] of [...held.get(d)].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
      const a = adv.get(id);
      const fixBy = h.opened + offset(a.severity);
      let acceptedUntil = null;
      for (const q of seen) {
        if (q.t === 'accept' && q.dep === d && q.id === id && q.day <= day && day <= q.until) {
          acceptedUntil = acceptedUntil === null ? q.until : Math.max(acceptedUntil, q.until);
        }
      }
      const ex = exploited.has(id) && exploited.get(id) <= day;
      const overdue = day > fixBy && acceptedUntil === null;
      rows.push({
        deployment_id: d, advisory_id: id, ecosystem: 'plain', package: a.package, version: `${h.version}.0.0`,
        via: viaOf(runs.get(d)).get(a.package), opened_day: h.opened, fix_by: fixBy, exploited: ex, overdue, accepted_until: acceptedUntil,
      });
      if (overdue) overdueN += 1;
      if (ex) exploitedOpen += 1;
      if (acceptedUntil === null) risk += crit.get(d) * a.severity * (ex ? 10 : 1) * (day > fixBy ? 5 : 1);
    }
  }
  return { rows, summary: { day, open_exposures: rows.length, overdue: overdueN, exploited_open: exploitedOpen, risk } };
}

let dumpAccepted = null;
async function runSeed(seed) {
  const { r, int, pick } = rng(seed);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rv4-oracle-'));
  const svc = createService({ dataDir, policy: 'weighted' });
  await new Promise((res) => svc.server.listen(0, '127.0.0.1', res));
  const base = `http://127.0.0.1:${svc.server.address().port}`;
  let n = 0;
  const call = async (method, p, token, body) => {
    const h = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
    if (method === 'POST') h['Idempotency-Key'] = `k${n += 1}`;
    const res = await fetch(base + p, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
    const t = await res.text();
    return { status: res.status, body: t ? JSON.parse(t) : null };
  };
  const initialCrit = Object.fromEntries(DEPS.map((d, i) => [d, 1 + i]));
  await fetch(`${base}/_test/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      teams: [{ team_id: 't', token: 'tt' }],
      deployments: DEPS.map((d) => ({ deployment_id: d, team_id: 't', criticality: initialCrit[d], windows: [0, 1, 2, 3, 4, 5, 6] })),
      feed_token: 'ff', scanner_token: 'ss', ops_token: 'oo',
    }),
  });
  REQ = new Map();
  for (const p of PKGS) {
    for (const m of MAJORS) {
      const needs = PKGS.filter((q) => q !== p && r() < 0.35);
      REQ.set(`${p}@${m}`, needs);
      const requires = needs.map((q) => ({ package: q, range: { introduced: null, fixed: null } }));
      const res = await call('POST', '/releases', 'ff', { package: p, version: `${m}.0.0`, day: 0, requires });
      if (res.status !== 201) throw new Error(`release ${p} ${m}: ${res.status} ${JSON.stringify(res.body)}`);
    }
  }
  const lastPackages = new Map();
  const accepted = [];
  let highest = 0;
  const advIds = [];
  const randRanges = () => Array.from({ length: int(1, 2) }, () => {
    const lo = int(0, 5); const hi = int(lo + 1, 6);
    return { introduced: lo === 0 ? null : `${lo}.0.0`, fixed: hi === 6 ? null : `${hi}.0.0` };
  });
  for (let step = 0; step < STEPS; step += 1) {
    const day = r() < 0.35 ? highest + int(1, 3) : highest;
    const kind = r();
    let q; let res;
    if (kind < 0.45) {
      const late = r() < 0.6 ? Math.max(0, highest - int(1, 15)) : day;
      const dep = pick(DEPS);
      let packages = PKGS.filter(() => r() < 0.6).map((p) => ({ package: p, version: `${pick(MAJORS)}.0.0` }));
      if (lastPackages.has(dep) && r() < 0.35) {
        // Same list, or the same list with one package moved (shared entries, via-only changes).
        packages = lastPackages.get(dep).map((x) => ({ ...x }));
        if (packages.length > 0 && r() < 0.5) pick(packages).version = `${pick(MAJORS)}.0.0`;
      }
      lastPackages.set(dep, packages);
      res = await call('POST', `/deployments/${dep}/scans`, 'ss', { day: late, packages });
      q = { t: 'scan', dep, day: late, packages };
    } else if (kind < 0.58 || advIds.length === 0) {
      const id = `A${advIds.length}`;
      const body = { advisory_id: id, package: pick(PKGS), ranges: randRanges(), severity: pick([10, 45, 75, 95]), likelihood: 100, day };
      res = await call('POST', '/advisories', 'ff', body);
      if (res.status === 201 || res.status === 200) advIds.push(id);
      q = { t: 'adv', id, package: body.package, ranges: body.ranges, severity: body.severity, day };
    } else if (kind < 0.70) {
      const id = pick(advIds);
      const body = { day };
      if (r() < 0.6) body.ranges = randRanges();
      if (!body.ranges || r() < 0.5) body.severity = pick([10, 45, 75, 95]);
      res = await call('POST', `/advisories/${id}/amendments`, 'ff', body);
      q = { t: 'amend', id, ranges: body.ranges, severity: body.severity, day };
    } else if (kind < 0.74) {
      const id = pick(advIds);
      res = await call('POST', `/advisories/${id}/withdrawal`, 'ff', { day });
      q = { t: 'withdraw', id, day };
    } else if (kind < 0.82) {
      const id = pick(advIds);
      const body = { day };
      if (r() < 0.7) body.since = int(0, day);
      res = await call('POST', `/advisories/${id}/exploited`, 'ff', body);
      q = { t: 'exploit', id, day, exploitedDay: body.since === undefined ? day : body.since };
    } else if (kind < 0.94) {
      const dep = pick(DEPS);
      const now = await call('GET', `/exposures?deployment_id=${dep}`, 'oo');
      const id = now.body.exposures.length > 0 && r() < 0.85 ? pick(now.body.exposures).advisory_id : pick(advIds);
      const until = day + int(0, 20);
      res = await call('POST', '/acceptances', 'oo', { deployment_id: dep, advisory_id: id, until, day });
      q = { t: 'accept', dep, id, until, day };
    } else {
      const dep = pick(DEPS);
      const criticality = int(1, 5);
      res = await call('POST', `/deployments/${dep}/changes`, 'oo', { day, criticality });
      q = { t: 'change', dep, criticality, day };
    }
    if (res.status < 300) {
      accepted.push(q);
      if (q.day > highest) highest = q.day;
    }
  }
  const cutoffAfter = (known) => {
    const i = accepted.findIndex((q) => q.day > known);
    return i === -1 ? accepted.length : i;
  };
  const failures = [];
  const compare = async (query, day, cutoff) => {
    const ex = await call('GET', `/exposures?limit=500${query}`, 'oo');
    const sm = await call('GET', `/summary${query ? `?${query.slice(1)}` : ''}`, 'oo');
    const want = oracle(accepted, cutoff, day, initialCrit);
    if (!ex.body.exposures) { failures.push({ query, kind: "summary", got: ex.body, want: null }); return; }
    const got = JSON.stringify(ex.body.exposures);
    if (got !== JSON.stringify(want.rows)) failures.push({ query, kind: 'exposures', got: ex.body.exposures, want: want.rows });
    if (JSON.stringify(sm.body) !== JSON.stringify(want.summary)) failures.push({ query, kind: 'summary', got: sm.body, want: want.summary });
  };
  await compare('', highest, accepted.length);
  for (let d = 0; d <= highest; d += 1) {
    await compare(`&as_of=${d}`, d, accepted.length);
    for (const k of new Set([d, Math.min(highest, d + 1), Math.min(highest, d + 3), Math.min(highest, d + 10), highest])) {
      await compare(`&as_of=${d}&known=${k}`, d, cutoffAfter(k));
    }
  }
  svc.server.closeAllConnections();
  await new Promise((res) => svc.server.close(res));
  svc.journal.close();
  dumpAccepted = accepted;
  return { failures, accepted: accepted.length, highest };
}

(async () => {
  let bad = 0;
  for (let seed = 1; seed <= SEEDS; seed += 1) {
    const { failures, accepted, highest } = await runSeed(seed);
    if (failures.length > 0) {
      bad += 1;
      console.log(`seed ${seed}: ${failures.length} differing reads (accepted ${accepted}, highest ${highest}); first:`);
      for (const f of failures.slice(0, 3)) {
        if (f.kind === 'summary') { console.log(f.query, 'summary got', JSON.stringify(f.got), 'want', JSON.stringify(f.want)); continue; }
        const key = (e) => `${e.deployment_id}/${e.advisory_id}`;
        const g = new Map(f.got.map((e) => [key(e), JSON.stringify(e)]));
        const w = new Map(f.want.map((e) => [key(e), JSON.stringify(e)]));
        for (const k of new Set([...g.keys(), ...w.keys()])) {
          if (g.get(k) !== w.get(k)) console.log(f.query, k, '\n  got ', g.get(k), '\n  want', w.get(k));
        }
      }
      if (process.env.DUMP) console.log(JSON.stringify(dumpAccepted, null, 0));
    } else console.log(`seed ${seed}: ok (accepted ${accepted}, highest ${highest})`);
  }
  console.log(bad === 0 ? 'ALL OK' : `${bad} seeds differ`);
  process.exit(bad === 0 ? 0 : 1);
})();
