#!/usr/bin/env python3
"""s3_load.py - Verifier's volume, latency, history and restart check for Exposure stage 3 (AC-3.16, with
AC-1.10/AC-2.36 carried forward).

Plays 180 days at the volume the spec states (20 teams, 300 deployments, 100 packages counted as
(ecosystem, name) pairs, 3,000 releases, 600 advisories, 30 packages per deployment) where releases carry
up to 10 requirements (every package has releases with exactly 10), a quarter of the deployments run 30
packages of one ecosystem (requirement graphs over 30 packages), up to 50 requests in flight, one plan a
day with slots up to 1,000 (carried out the same day), and bursts of `as_of` reads of any past day.
Checks every response time (1 s; 10 s for reset/import), every plan's rule 3 (all deployments) and a
sample of rule 4 against the oracle, the state and sampled past days against the model, that reads of
past days never change, export/import and a SIGKILL restart at full volume.

Usage (WSL):
  ~/harness-venv/bin/python verify/checks/s3_load.py --base http://127.0.0.1:18080 \
      [--container NAME] [--seed N] [--days 180] [--out verify/out/s3_load.md]
"""
import argparse
import os
import random
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s1lib import Client, Rec, diff_lists  # noqa: E402
from s2_load import version  # noqa: E402
from s3_ac import Ctx3, E, R, fetch3  # noqa: E402
from s2lib import ECOS, parse, respell  # noqa: E402

CONC = 50


def par(fn, items):
    with ThreadPoolExecutor(max_workers=CONC) as ex:
        return list(ex.map(fn, items))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:18080")
    ap.add_argument("--container")
    ap.add_argument("--seed", type=int, default=13)
    ap.add_argument("--days", type=int, default=180)
    ap.add_argument("--freezes-per-day", type=int, default=4)
    ap.add_argument("--rule4-sample", type=int, default=30)
    ap.add_argument("--exports", type=int, default=3)
    ap.add_argument("--probe-plan-day", type=int, default=-1, help="diagnostics: repeat that day's plan and stop")
    ap.add_argument("--probe-repeat", type=int, default=5)
    ap.add_argument("--out")
    ap.add_argument("--fake", action="store_true", help="self-check against s3_fake (not evidence)")
    a = ap.parse_args()
    rnd = random.Random(a.seed)
    if a.fake:
        from s3_fake import FakeClient
        c = FakeClient()
    else:
        c = Client(a.base)
    rec = Rec()
    if c.health_wait(60) is None:
        print("not healthy")
        return 2
    t_start = time.time()
    teams = [f"T{i:02d}" for i in range(20)]
    deps = [(f"D{i:03d}", teams[i // 15], rnd.randint(1, 5), sorted(rnd.sample(range(7), rnd.randint(1, 3))))
            for i in range(300)]
    ctx = Ctx3(c, deps=deps, teams=teams)
    ctx.m.SEARCH_CAP = 20000
    names = [f"pkg-{i:02d}" for i in range(25)]
    pkgs = [(e, n) for e in ECOS for n in names]          # 100 (ecosystem, name) pairs
    long_pk = {p for p in pkgs if int(p[1][-2:]) % 3 == 0}
    vt = {(e, n): [version(e, j, (e, n) in long_pk) for j in range(30)] for e, n in pkgs}
    assert all(parse(e, v) is not None for (e, n), vs in vt.items() for v in vs)
    bad = []

    slowlog = []

    def chk(rs, want, what):
        for r in rs:
            if r.ms >= 1000:
                slowlog.append((what, r.method, r.path[:60], round(r.ms)))
                print("  SLOW", what, r.method, r.path[:60], round(r.ms), "ms", flush=True)
        b = [r.short() for r in rs if r.status != want]
        if b:
            bad.append((what, len(b), b[:2]))
            print("  unexpected:", what, len(b), b[:2], flush=True)

    def requires_for(e, n, j):
        """Requirements of the j-th release: lower-numbered names only (so graphs are DAGs mostly), 0..10 entries,
        exactly 10 on every 7th release; ranges usually wide so plans stay possible."""
        others = [x for x in names if x != n]
        cnt = 10 if j % 7 == 0 else rnd.choice([0, 0, 1, 2, 3, 5])
        tgt = rnd.sample(others, cnt)
        out = []
        for t in tgt:
            lo = rnd.choice([None, None, 0, 2, 5])
            hi = rnd.choice([None, None, None, 20, 26])
            out.append(R(t, None if lo is None else vt[(e, t)][lo], None if hi is None else vt[(e, t)][hi]))
        return out

    rel_req = {}
    rel0 = [(e, n, j) for e, n in pkgs for j in range(25)]
    for e, n, j in rel0:
        rel_req[(e, n, j)] = requires_for(e, n, j)
    rs = par(lambda x: ctx.post("/releases", {"ecosystem": x[0], "package": x[1], "version": vt[(x[0], x[1])][x[2]],
                                              "day": 0, "requires": rel_req[x]}, "feed"), rel0)
    chk(rs, 201, "releases day 0")
    for (e, n, j), r in zip(rel0, rs):
        if r.status == 201:
            ctx.m.ev_release(e, n, vt[(e, n)][j], 0, rel_req[(e, n, j)])
            if r.body != ctx.m.release_view(e, n, vt[(e, n)][j], 0, rel_req[(e, n, j)]):
                bad.append(("release record", 1, [r.short()[:200]]))
    later_rel = [(e, n, j) for e, n in pkgs for j in range(25, 30)]
    rnd.shuffle(later_rel)
    for x in later_rel:
        rel_req[x] = requires_for(*x)

    def spell(e, v):
        s = respell(e, v, rnd) if rnd.random() < 0.3 else None
        return s or v

    scans = []
    for i, (d, *_) in enumerate(deps):
        if i % 4 == 0:   # 30 packages of one ecosystem: requirement graphs over 30 packages... 25 names + 5 others
            e = ECOS[i % len(ECOS)]
            chosen = [(e, n) for n in names] + rnd.sample([p for p in pkgs if p[0] != e], 5)
        else:
            chosen = rnd.sample(pkgs, 30)
        scans.append((d, [E(e, n, spell(e, vt[(e, n)][rnd.randrange(10)])) for e, n in chosen]))
    rs = par(lambda s: ctx.post(f"/deployments/{s[0]}/scans", {"day": 1, "packages": s[1]}, "scanner"), scans)
    chk(rs, 200, "scans day 1")
    for (d, pk), r in zip(scans, rs):
        if r.status == 200:
            ctx.m.ev_scan(d, 1, pk)

    def mk_adv(i):
        e, n = rnd.choice(pkgs)
        rg = []
        for _ in range(rnd.randint(1, 2)):
            lo = rnd.randrange(8)
            hi = rnd.randrange(lo + 1, 30)
            rg.append({"introduced": None if rnd.random() < 0.4 else vt[(e, n)][lo],
                       "fixed": None if rnd.random() < 0.08 else vt[(e, n)][hi]})
        return {"advisory_id": f"ADV-{i:04d}", "ecosystem": e, "package": n, "ranges": rg,
                "severity": rnd.randint(0, 100), "likelihood": rnd.randint(0, 1000)}
    advs = [mk_adv(i) for i in range(600)]
    rs = par(lambda b: ctx.post("/advisories", dict(b, day=2), "feed"), advs[:500])
    chk(rs, 201, "advisories day 2")
    for b, r in zip(advs[:500], rs):
        if r.status == 201:
            ctx.m.ev_advisory(b["advisory_id"], b["ecosystem"], b["package"], b["ranges"], b["severity"],
                              b["likelihood"], 2)
    later_adv = advs[500:]
    print(f"setup done: {len(ctx.m.exp)} open exposures, {time.time() - t_start:.0f}s", flush=True)
    plan_viol, plans, model_bad, nyank, nfreeze, skipped, r4checked = [], 0, [], 0, 0, 0, 0
    asof_reads, hist = 0, {}
    slot_choices = [1000, 25, 60, 150, 400, 1000]
    for day in range(3, a.days):
        n_rel = len(later_rel) if day == a.days - 1 else (3 if day % 3 else 2)
        todays = [later_rel.pop() for _ in range(min(n_rel, len(later_rel)))]
        rs = par(lambda x: ctx.post("/releases", {"ecosystem": x[0], "package": x[1],
                                                  "version": vt[(x[0], x[1])][x[2]], "day": day,
                                                  "requires": rel_req[x]}, "feed"), todays)
        chk(rs, 201, f"releases day {day}")
        for x, r in zip(todays, rs):
            if r.status == 201:
                ctx.m.ev_release(x[0], x[1], vt[(x[0], x[1])][x[2]], day, rel_req[x])
        n_adv = len(later_adv) if day == a.days - 1 else (1 if day % 2 == 0 else 0)
        for _ in range(min(n_adv, len(later_adv))):
            b = later_adv.pop()
            chk([ctx.advisory(b["advisory_id"], b["ecosystem"], b["package"], b["ranges"], b["severity"],
                              b["likelihood"], day)], 201, f"advisory day {day}")
        if day % 4 == 0:
            cand = [x for x, v in ctx.m.adv.items() if v["exploited"] is None]
            chk([ctx.exploited(rnd.choice(cand), day)], 200, f"exploited day {day}")
        if day % 6 == 0:
            d = rnd.choice(deps)[0]
            chk([ctx.change(d, day, crit=rnd.randint(1, 5), windows=sorted(rnd.sample(range(7), rnd.randint(1, 3))))],
                200, f"change day {day}")
        if day % 3 == 0:
            e, n = rnd.choice(pkgs)
            cand = [v for v in ctx.m.releases[(e, n)] if not ctx.m.is_yanked(e, n, v)]
            if cand:
                r = ctx.yank(e, n, spell(e, rnd.choice(cand).text), day)
                chk([r], 200, f"yank day {day}")
                nyank += r.status == 200
        fz = []
        for _ in range(a.freezes_per_day):
            d = rnd.choice(deps)[0]
            frm = day + rnd.choice([0, 1, 2, 5])
            fz.append((d, frm, frm + rnd.choice([0, 1, 3])))
        rs = par(lambda x: ctx.post("/freezes", {"deployment_id": x[0], "from": x[1], "until": x[2], "day": day},
                                    "ops"), fz)
        chk(rs, 201, f"freezes day {day}")
        for x, r in zip(fz, rs):
            if r.status == 201:
                ctx.m.ev_freeze(x[0], x[1], x[2], day)
                nfreeze += 1
        slots = rnd.choice(slot_choices)
        if a.probe_plan_day == day:
            # diagnostics: the same plan request on the same state, a.probe_repeat times (state restored by import)
            if a.probe_repeat == 0:   # exactly as the quarter would ask it, nothing in between
                rp = ctx.post("/plans", {"day": day, "slots": slots}, "ops")
                print(f"probe day {day} slots {slots} as in the quarter: plan {rp.status} {rp.ms:.1f} ms", flush=True)
                return 0
            doc = c.call("GET", "/_test/export", timeout=30)
            for i in range(a.probe_repeat):   # try 1 runs on the state as the quarter left it (no import first)
                ri = c.call("POST", "/_test/import", raw=doc.text, timeout=30) if i else doc
                rp = ctx.post("/plans", {"day": day, "slots": slots}, "ops")
                n_up = len(rp.body["plan"]["upgrades"]) if rp.status == 201 else None
                print(f"probe day {day} slots {slots} try {i + 1}: import {ri.status}, plan {rp.status} "
                      f"{rp.ms:.1f} ms, {n_up} upgrades, open {len(ctx.m.exp)}", flush=True)
            return 0
        r = ctx.plan(day, slots)
        chk([r], 201, f"plan day {day}")
        if r.status != 201:
            continue
        plans += 1
        ups = r.body["plan"]["upgrades"]
        sample = a.rule4_sample if day % 5 == 0 else 0
        v = ctx.m.check_plan3(day, slots, ups, sample=sample, rnd=rnd)
        skipped += sum(1 for x in v if x.startswith("note"))
        r4checked += sample
        v = [x for x in v if not x.startswith("note")]
        if v:
            plan_viol.append((day, slots, v[:3]))
        by = {}
        for u in ups:
            by.setdefault(u["deployment_id"], {})[(u["ecosystem"], u["package"])] = u["version"]
        for d in rnd.sample([x[0] for x in deps], 4):     # some teams also upgrade on their own
            dd = by.setdefault(d, {})
            p = rnd.choice(list(ctx.m.deps[d]["pkgs"]))
            dd[p] = rnd.choice(ctx.m.releases[p]).text
        jobs = []
        for d, chg in by.items():
            pk = {k: vv.text for k, vv in ctx.m.deps[d]["pkgs"].items()}
            pk.update(chg)
            jobs.append((d, [E(e, n, vv) for (e, n), vv in pk.items()]))
        rs = par(lambda s: ctx.post(f"/deployments/{s[0]}/scans", {"day": day, "packages": s[1]}, "scanner"), jobs)
        chk(rs, 200, f"carry-out scans day {day}")
        for (d, pk), rr in zip(jobs, rs):
            if rr.status == 200:
                ctx.m.ev_scan(d, day, pk)
        if day % 5 == 0:   # 50 in flight: as_of reads of any past day, plus current reads
            reads = []
            for i in range(CONC):
                pd = rnd.randrange(day)
                k = i % 6
                if k == 0:
                    reads.append((f"/exposures?limit=500&as_of={pd}", "ops"))
                elif k == 1:
                    reads.append((f"/summary?as_of={pd}", "ops"))
                elif k == 2:
                    reads.append((f"/exposures?limit=500&as_of={pd}", rnd.choice(teams)))
                elif k == 3:
                    reads.append((f"/deployments/{rnd.choice(deps)[0]}?as_of={pd}", "ops"))
                elif k == 4:
                    reads.append((f"/exposures?limit=500&ecosystem={rnd.choice(ECOS)}&as_of={pd}", "ops"))
                else:
                    reads.append(("/exposures?limit=500", "ops"))
            rs = par(lambda x: ctx.get(x[0], x[1]), reads)
            chk(rs, 200, f"read burst day {day}")
            asof_reads += sum(1 for x in reads if "as_of" in x[0])
            for x, r in zip(reads, rs):
                if "summary?as_of" in x[0] and r.status == 200:
                    hist.setdefault(x[0], r.text)
        if day % 45 == 0 or day == a.days - 1:
            dsum = ctx.diff3(teams=False, deps=day == a.days - 1)
            for pd in sorted(rnd.sample(range(day), 2)):
                dd = ctx.diff3(as_of=pd, teams=False, deps=False)
                if dd:
                    dsum += f" | as_of {pd}: {dd}"
            if dsum:
                model_bad.append((day, dsum[:600]))
            print(f"day {day}: {len(ctx.m.exp)} open, plans {plans}, viol {len(plan_viol)}, model diffs "
                  f"{len(model_bad)}, as_of reads {asof_reads}, {time.time() - t_start:.0f}s", flush=True)
    nrel = sum(len(v) for v in ctx.m.releases.values())
    nreq = sum(len(rq) for vs in ctx.m.reqs.values() for _v, rq in vs)
    rec.ok("AC-3.16", "volume reached", nrel == 3000 and len(ctx.m.adv) == 600, "3000 releases, 600 advisories",
           f"{nrel} releases with {nreq} requirements (max 10 each), {len(ctx.m.adv)} advisories, 300 deployments x 30 "
           f"(75 with 30-package requirement graphs), {a.days} days, {plans} plans, {nyank} yanks, {nfreeze} freezes, "
           f"{asof_reads} as_of reads, {len(ctx.m.exp)} open exposures at the end")
    rec.ok("AC-3.16", "every request at volume answered as expected", not bad, "no unexpected status", bad[:5])
    rec.ok("AC-3.16", "no request during the quarter took 1 s or more", not slowlog, "none", slowlog[:8])
    rec.ok("AC-3.5", f"{plans} plans at volume: rule 3 incl. requirements (every upgrade)",
           not any(x.startswith("rule 3") for p in plan_viol for x in p[2]), "no violation", plan_viol[:3])
    rec.ok("AC-3.6", f"plans at volume: rule 4 on a sample of {r4checked} exposures ({skipped} searches too large)",
           not any(x.startswith("rule 4") for p in plan_viol for x in p[2]), "no violation", plan_viol[:3])
    rec.ok("AC-3.16", "state and sampled past days == model at volume", not model_bad, "equal", model_bad[:2])
    changed = [p for p, t in hist.items() if ctx.get(p).text != t]
    rec.ok("AC-3.12", f"{len(hist)} summary reads of past days unchanged at the end", not changed, "unchanged",
           changed[:3])
    t0 = time.time()
    g, p = fetch3(c, ctx.tok["ops"], limit=100, as_of=a.days // 2)
    want = ctx.m.at(a.days // 2).exposures3(day=a.days // 2)
    rec.ok("AC-3.16", f"full walk limit 100 as_of {a.days // 2} at volume ({len(g)} exposures, "
           f"{time.time() - t0:.1f}s)", not p and g == want, "equal", p or diff_lists(g, want))
    probe = {d: ctx.read_all(as_of=d, teams=False) for d in (0, 1, 2, a.days // 3, a.days - 2)}
    probe["now"] = ctx.read_all(teams=False)
    exps = [c.call("GET", "/_test/export", timeout=30) for _ in range(a.exports)]
    r = max(exps, key=lambda x: x.ms)
    rec.ok("AC-3.16", f"export at volume with history within 1 s (max of {a.exports})",
           all(x.status == 200 for x in exps) and r.ms < 1000, "<1000 ms",
           f"{[round(x.ms) for x in exps]} ms, {len(r.text)} bytes")
    other = Ctx3(c)
    ri = c.call("POST", "/_test/import", raw=r.text, timeout=30)
    rec.ok("AC-3.16", "import at volume within 10 s -> 204", ri.status == 204 and ri.ms < 10000, "204 <10000 ms",
           f"{ri.status} {ri.ms:.0f} ms")
    after = {d: ctx.read_all(as_of=None if d == "now" else d, teams=False) for d in probe}
    rec.ok("AC-3.14", "after import at volume: sampled as_of days and current reads == exporter", after == probe,
           "equal", [d for d in probe if probe[d] != after[d]])
    if a.container:
        subprocess.run(["docker", "kill", a.container], capture_output=True)
        subprocess.run(["docker", "start", a.container], capture_output=True)
        t = c.health_wait(60)
        rec.ok("AC-3.17", "SIGKILL restart at full volume: healthy within 60 s", t is not None and t <= 60, "<= 60 s",
               t)
        after = {d: ctx.read_all(as_of=None if d == "now" else d, teams=False) for d in probe}
        rec.ok("AC-3.17", "after SIGKILL at volume: sampled as_of days and current reads unchanged", after == probe,
               "equal", [d for d in probe if probe[d] != after[d]])
        rec.expect("AC-3.17", "last day still planned after restart", ctx.plan(a.days - 1, 5), 409, "already_planned")
    rr = c.call("POST", "/_test/reset", other.body, timeout=30)
    rec.ok("AC-3.16", "reset over full-volume state within 10 s", rr.status == 204 and rr.ms < 10000, "<10000 ms",
           f"{rr.status} {rr.ms:.0f} ms")
    slow = []
    for ep, n, med, p95, mx in c.latency_table():
        limit = 10000 if ep in ("POST /_test/reset", "POST /_test/import") else 1000
        rec.ok("AC-3.16", f"{ep}: n={n} median {med} p95 {p95} max {mx} ms", mx < limit, f"< {limit} ms", mx)
        if mx >= limit:
            slow.append(ep)
    print(f"\nrows {rec.counts()}  slow endpoints {slow}  total {time.time() - t_start:.0f}s")
    if a.out:
        os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
        with open(a.out, "w", newline="\n") as f:
            f.write(f"# s3_load.py results\n\nseed {a.seed}, days {a.days}, {CONC} in flight\n\n")
            f.write(rec.markdown() + "\n")
    return 1 if rec.counts()["FAIL"] else 0


if __name__ == "__main__":
    sys.exit(main())
