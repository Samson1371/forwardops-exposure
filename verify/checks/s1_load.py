#!/usr/bin/env python3
"""s1_load.py - Verifier's volume, latency and restart check for Exposure stage 1.

Plays 180 days at the volume the spec states (20 teams, 300 deployments, 100 packages,
3,000 releases, 600 advisories, 30 packages per deployment) with up to 50 requests in flight,
one plan per day (slots up to 1,000) that the teams carry out the same day.
Checks every response time (1 s; 10 s for reset/import), every plan against the section-1
rules (oracle), the service state against an independent model, export/import and a SIGKILL
restart at full volume.

Usage (WSL):
  ~/harness-venv/bin/python verify/checks/s1_load.py --base http://127.0.0.1:18080 \
      [--container NAME] [--seed N] [--days 180] [--out verify/out/s1_load.md]
"""
import argparse
import json
import os
import random
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s1lib import Client, Rec, key, S, V, diff_lists  # noqa: E402
from s1_ac import Ctx  # noqa: E402

CONC = 50


def par(fn, items):
    with ThreadPoolExecutor(max_workers=CONC) as ex:
        return list(ex.map(fn, items))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:18080")
    ap.add_argument("--container")
    ap.add_argument("--seed", type=int, default=11)
    ap.add_argument("--days", type=int, default=180)
    ap.add_argument("--out")
    ap.add_argument("--oracle-every", type=int, default=1, help="check every n-th plan with the oracle")
    a = ap.parse_args()
    rnd = random.Random(a.seed)
    c = Client(a.base)
    rec = Rec()
    if c.health_wait(60) is None:
        print("not healthy")
        return 2
    t_start = time.time()
    teams = [f"T{i:02d}" for i in range(20)]
    deps = [(f"D{i:03d}", teams[i // 15], rnd.randint(1, 5), sorted(rnd.sample(range(7), rnd.randint(1, 3))))
            for i in range(300)]
    ctx = Ctx(c, deps=deps, teams=teams)
    pkgs = [f"pkg-{i:02d}" for i in range(100)]
    bad = []

    def chk(rs, want, what):
        b = [r.short() for r in rs if r.status != want]
        if b:
            bad.append((what, len(b), b[:2]))
            print("  unexpected:", what, len(b), b[:2], flush=True)

    # day 0: 2,500 releases
    rel0 = [(p, f"1.{j}.0") for p in pkgs for j in range(25)]
    rs = par(lambda pv: ctx.post("/releases", {"package": pv[0], "version": pv[1], "day": 0}, "feed"), rel0)
    chk(rs, 201, "releases day 0")
    for (p, v), r in zip(rel0, rs):
        if r.status == 201:
            ctx.m.release(p, v, 0)
    later_rel = [(p, f"1.{j}.0") for p in pkgs for j in range(25, 30)]
    rnd.shuffle(later_rel)
    # day 1: every deployment runs 30 packages
    scans = []
    for d, *_ in deps:
        scans.append((d, [{"package": p, "version": f"1.{rnd.randrange(10)}.0"} for p in rnd.sample(pkgs, 30)]))
    rs = par(lambda s: ctx.post(f"/deployments/{s[0]}/scans", {"day": 1, "packages": s[1]}, "scanner"), scans)
    chk(rs, 200, "scans day 1")
    for (d, pk), r in zip(scans, rs):
        if r.status == 200:
            ctx.m.scan(d, 1, pk)

    def mk_adv(i):
        p = rnd.choice(pkgs)
        rg = []
        for _ in range(rnd.randint(1, 2)):
            lo = rnd.randrange(8)
            hi = rnd.randrange(lo + 1, 31)
            rg.append({"introduced": None if rnd.random() < 0.4 else f"1.{lo}.0",
                       "fixed": None if rnd.random() < 0.08 else f"1.{hi}.0"})
        return {"advisory_id": f"ADV-{i:04d}", "package": p, "ranges": rg, "severity": rnd.randint(0, 100),
                "likelihood": rnd.randint(0, 1000)}
    advs = [mk_adv(i) for i in range(600)]
    first = advs[:500]
    rs = par(lambda b: ctx.post("/advisories", dict(b, day=2), "feed"), first)
    chk(rs, 201, "advisories day 2")
    for b, r in zip(first, rs):
        if r.status == 201:
            ctx.m.advisory(b["advisory_id"], b["package"], b["ranges"], b["severity"], b["likelihood"], 2)
    later_adv = advs[500:]
    print(f"setup done: {len(ctx.m.exp)} open exposures, {time.time() - t_start:.0f}s", flush=True)
    plan_viol, plans, model_cmp, model_bad = [], 0, 0, []
    slot_choices = [1000, 25, 60, 150, 400, 1000]
    for day in range(3, a.days):
        # releases and advisories spread over the days
        n_rel = 3 if day % 3 else 2
        if day == a.days - 1:  # the last day publishes the rest: the stated volume exactly
            n_rel = len(later_rel)
        todays = [later_rel.pop() for _ in range(min(n_rel, len(later_rel)))]
        rs = par(lambda pv: ctx.post("/releases", {"package": pv[0], "version": pv[1], "day": day}, "feed"), todays)
        chk(rs, 201, f"releases day {day}")
        for (p, v), r in zip(todays, rs):
            if r.status == 201:
                ctx.m.release(p, v, day)
        n_adv = len(later_adv) if day == a.days - 1 else (1 if day % 2 == 0 else 0)
        for _ in range(min(n_adv, len(later_adv))):
            b = later_adv.pop()
            r = ctx.post("/advisories", dict(b, day=day), "feed")
            chk([r], 201, f"advisory day {day}")
            if r.status == 201:
                ctx.m.advisory(b["advisory_id"], b["package"], b["ranges"], b["severity"], b["likelihood"], day)
        if day % 4 == 0:
            cand = [x for x, v in ctx.m.adv.items() if v["exploited"] is None]
            aid = rnd.choice(cand)
            r = ctx.exploited(aid, day)
            chk([r], 200, f"exploited day {day}")
        if day % 6 == 0:
            d = rnd.choice(deps)[0]
            r = ctx.change(d, day, crit=rnd.randint(1, 5), windows=sorted(rnd.sample(range(7), rnd.randint(1, 3))))
            chk([r], 200, f"change day {day}")
        # the daily plan
        slots = rnd.choice(slot_choices)
        r = ctx.plan(day, slots)
        chk([r], 201, f"plan day {day}")
        if r.status != 201:
            continue
        plans += 1
        ups = r.body["plan"]["upgrades"]
        if plans % a.oracle_every == 0:
            v = ctx.m.check_plan(day, slots, ups)
            if v:
                plan_viol.append((day, slots, v[:3]))
        # teams carry out the plan; a few deploy on their own; the scanner reports the same day
        by = {}
        for u in ups:
            by.setdefault(u["deployment_id"], {})[u["package"]] = u["version"]
        for d in rnd.sample([x[0] for x in deps], 4):
            dd = by.setdefault(d, {})
            p = rnd.choice(list(ctx.m.deps[d]["pkgs"]))
            dd[p] = S(rnd.choice(sorted(ctx.m.releases[p])))
        jobs = []
        for d, chg in by.items():
            pk = {p: S(vv) for p, vv in ctx.m.deps[d]["pkgs"].items()}
            pk.update(chg)
            jobs.append((d, [{"package": p, "version": vv} for p, vv in pk.items()]))
        rs = par(lambda s: ctx.post(f"/deployments/{s[0]}/scans", {"day": day, "packages": s[1]}, "scanner"), jobs)
        chk(rs, 200, f"carry-out scans day {day}")
        for (d, pk), rr in zip(jobs, rs):
            if rr.status == 200:
                ctx.m.scan(d, day, pk)
        # read bursts with 50 in flight
        if day % 10 == 0:
            reads = []
            for i in range(CONC):
                k = i % 5
                if k == 0:
                    reads.append(("/exposures?limit=500", "ops"))
                elif k == 1:
                    reads.append(("/summary", "ops"))
                elif k == 2:
                    t = rnd.choice(teams)
                    reads.append(("/exposures?limit=500", t))
                elif k == 3:
                    reads.append((f"/deployments/{rnd.choice(deps)[0]}", "ops"))
                else:
                    reads.append((f"/advisories/{rnd.choice(list(ctx.m.adv))}", "ops"))
            rs = par(lambda x: ctx.get(x[0], x[1]), reads)
            chk(rs, 200, f"read burst day {day}")
        if day % 30 == 0 or day == a.days - 1:
            model_cmp += 1
            dsum = ctx.state_diff(teams=False)
            if dsum:
                model_bad.append((day, dsum[:600]))
            print(f"day {day}: {len(ctx.m.exp)} open, plans {plans}, viol {len(plan_viol)}, model diffs "
                  f"{len(model_bad)}, {time.time() - t_start:.0f}s", flush=True)
    # volume reached
    nrel = sum(len(v) for v in ctx.m.releases.values())
    rec.ok("AC-1.10", "volume reached", True, "", f"{nrel} releases, {len(ctx.m.adv)} advisories, 300 deployments x 30 "
           f"packages, {a.days} days, {plans} plans, {len(ctx.m.exp)} open exposures at the end")
    rec.ok("AC-1.10", "every request at volume answered as expected", not bad, "no unexpected status", bad[:5])
    rec.ok("AC-1.3", f"{plans} plans at volume: legal", not any(not x.startswith("rule 4") for p in plan_viol
                                                                  for x in p[2]), "no violation", plan_viol[:3])
    rec.ok("AC-1.4", f"{plans} plans at volume: full", not any(x.startswith("rule 4") for p in plan_viol
                                                                 for x in p[2]), "no violation", plan_viol[:3])
    rec.ok("AC-1.2", f"state == model at volume ({model_cmp} comparisons)", not model_bad, "equal", model_bad[:2])
    # team views at the end
    tb = []
    for t in teams[:5]:
        g, p = ctx.exposures(who=t)
        dd = diff_lists(g, ctx.m.exposures(team=t))
        if p or dd:
            tb.append((t, p, dd[:200]))
    rec.ok("AC-1.22", "team views at volume == own exposures", not tb, "equal", tb)
    # full listing walk at default and max page sizes
    t0 = time.time()
    g, p = ctx.exposures(limit=100)
    rec.ok("AC-1.32", f"full walk limit 100 at volume ({len(g)} exposures, {time.time() - t0:.1f}s total)",
           not p and g == ctx.m.exposures(), "equal", p or diff_lists(g, ctx.m.exposures()))
    # export / import / reset timings at volume
    snap = ctx.snapshot()
    exps = [c.call("GET", "/_test/export", timeout=30) for _ in range(3)]
    r = max(exps, key=lambda x: x.ms)
    rec.ok("AC-1.38", "export at volume within 1 s (max of 3)", all(x.status == 200 for x in exps) and r.ms < 1000,
           "<1000 ms", f"{[round(x.ms) for x in exps]} ms, {len(r.text)} bytes")
    doc = r.text
    other = Ctx(c)
    ri = c.call("POST", "/_test/import", raw=doc, timeout=30)
    rec.ok("AC-1.38", "import at volume within 10 s -> 204", ri.status == 204 and ri.ms < 10000, "204 <10000 ms",
           f"{ri.status} {ri.ms:.0f} ms")
    s_imp = ctx.snapshot()
    rec.ok("AC-1.38", "state after import at volume == exporter", s_imp == snap, "equal",
           "" if s_imp == snap else diff_lists(s_imp["exposures"], snap["exposures"])[:300] or "summary/records differ")
    if a.container:
        subprocess.run(["docker", "kill", a.container], capture_output=True)
        subprocess.run(["docker", "start", a.container], capture_output=True)
        t = c.health_wait(60)
        rec.ok("AC-1.9", "SIGKILL restart at full volume: healthy within 60 s", t is not None and t <= 60, "<= 60 s", t)
        s2 = ctx.snapshot()
        rec.ok("AC-1.11", "state after SIGKILL restart at volume unchanged", s2 == snap, "equal",
               diff_lists(s2["exposures"], snap["exposures"])[:300])
        r = ctx.plan(a.days - 1, 5)
        rec.expect("AC-1.11", "last day still planned after restart", r, 409, "already_planned")
    rr = c.call("POST", "/_test/reset", other.body, timeout=30)
    rec.ok("AC-1.20", "reset over full-volume state within 10 s", rr.status == 204 and rr.ms < 10000, "<10000 ms",
           f"{rr.status} {rr.ms:.0f} ms")
    # latency verdict
    slow = []
    for ep, n, med, p95, mx in c.latency_table():
        limit = 10000 if ep in ("POST /_test/reset", "POST /_test/import") else 1000
        rec.ok("AC-1.10", f"{ep}: n={n} median {med} p95 {p95} max {mx} ms", mx < limit, f"< {limit} ms", mx)
        if mx >= limit:
            slow.append(ep)
    print(f"\nrows {rec.counts()}  slow endpoints {slow}  total {time.time() - t_start:.0f}s")
    if a.out:
        os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
        with open(a.out, "w", newline="\n") as f:
            f.write(f"# s1_load.py results\n\nseed {a.seed}, days {a.days}, {CONC} in flight\n\n")
            f.write(rec.markdown() + "\n")
    return 1 if rec.counts()["FAIL"] else 0


if __name__ == "__main__":
    sys.exit(main())
