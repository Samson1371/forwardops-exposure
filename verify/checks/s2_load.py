#!/usr/bin/env python3
"""s2_load.py - Verifier's volume, latency and restart check for Exposure stage 2 (AC-2.36, AC-1.10).

Plays 180 days at the volume the spec states (20 teams, 300 deployments, 100 packages counted as
(ecosystem, name) pairs - 25 names in each of the four ecosystems, 3,000 releases, 600 advisories,
30 packages per deployment) with versions up to 64 characters, daily yanks and freezes (well under
PLAN.md A15's bound of one freeze per deployment per day), up to 50 requests in flight and one plan
per day (slots up to 1,000) that the teams carry out the same day. Checks every response time (1 s;
10 s for reset/import), every plan against the stage-2 rules (oracle), the state against an
independent model, export/import and a SIGKILL restart at full volume.

Usage (WSL):
  ~/harness-venv/bin/python verify/checks/s2_load.py --base http://127.0.0.1:18080 \
      [--container NAME] [--seed N] [--days 180] [--out verify/out/s2_load.md]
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
from s2_ac import Ctx2, E  # noqa: E402
from s2lib import ECOS, parse, respell  # noqa: E402

CONC = 50


def par(fn, items):
    with ThreadPoolExecutor(max_workers=CONC) as ex:
        return list(ex.map(fn, items))


def version(eco, j, long_):
    """The j-th version (j = 0..29) of a package; long_ gives texts of 50 to 64 characters."""
    if eco == "plain":
        return f"{j}.999999999.999999999" if long_ else f"1.{j}.0"
    if eco == "wren":
        if long_:
            p = f"1.{j}.0-rc."
            return p + "z" * (64 - len(p))
        return f"1.{j}.0" if j % 3 else f"1.{j}.0-rc.1"
    if eco == "heron":
        if long_:
            return f"1!{j}.111111111.111111111.111111111.111111111.post999999999"
        return f"{j}.0" if j % 4 else f"{j}.0rc1"
    if eco == "crane":
        if long_:
            p = f"{j}.0+"
            return p + "d" * (62 - len(p)) + "-1"
        return f"{j}.1-1" if j % 2 else f"{j}.1~rc1"
    raise ValueError(eco)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:18080")
    ap.add_argument("--container")
    ap.add_argument("--seed", type=int, default=11)
    ap.add_argument("--days", type=int, default=180)
    ap.add_argument("--freezes-per-day", type=int, default=6)
    ap.add_argument("--out")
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
    ctx = Ctx2(c, deps=deps, teams=teams)
    names = [f"pkg-{i:02d}" for i in range(25)]
    pkgs = [(e, n) for e in ECOS for n in names]          # 100 (ecosystem, name) pairs
    long_pk = {p for p in pkgs if int(p[1][-2:]) % 3 == 0}
    vt = {(e, n): [version(e, j, (e, n) in long_pk) for j in range(30)] for e, n in pkgs}
    assert all(parse(e, v) is not None for (e, n), vs in vt.items() for v in vs)
    maxlen = max(len(v) for vs in vt.values() for v in vs)
    bad = []

    def chk(rs, want, what):
        b = [r.short() for r in rs if r.status != want]
        if b:
            bad.append((what, len(b), b[:2]))
            print("  unexpected:", what, len(b), b[:2], flush=True)

    rel0 = [(e, n, vt[(e, n)][j]) for e, n in pkgs for j in range(25)]
    rs = par(lambda x: ctx.post("/releases", {"ecosystem": x[0], "package": x[1], "version": x[2], "day": 0}, "feed"),
             rel0)
    chk(rs, 201, "releases day 0")
    for (e, n, v), r in zip(rel0, rs):
        if r.status == 201:
            ctx.m.release(e, n, v, 0)
    later_rel = [(e, n, vt[(e, n)][j]) for e, n in pkgs for j in range(25, 30)]
    rnd.shuffle(later_rel)

    def spell(e, v):
        s = respell(e, v, rnd) if rnd.random() < 0.3 else None
        return s or v

    scans = []
    for d, *_ in deps:
        scans.append((d, [E(e, n, spell(e, vt[(e, n)][rnd.randrange(10)])) for e, n in rnd.sample(pkgs, 30)]))
    rs = par(lambda s: ctx.post(f"/deployments/{s[0]}/scans", {"day": 1, "packages": s[1]}, "scanner"), scans)
    chk(rs, 200, "scans day 1")
    for (d, pk), r in zip(scans, rs):
        if r.status == 200:
            ctx.m.scan(d, 1, pk)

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
            ctx.m.advisory(b["advisory_id"], b["ecosystem"], b["package"], b["ranges"], b["severity"],
                           b["likelihood"], 2)
    later_adv = advs[500:]
    print(f"setup done: {len(ctx.m.exp)} open exposures, max version length {maxlen}, "
          f"{time.time() - t_start:.0f}s", flush=True)
    plan_viol, plans, model_bad, nyank, nfreeze = [], 0, [], 0, 0
    slot_choices = [1000, 25, 60, 150, 400, 1000]
    for day in range(3, a.days):
        n_rel = len(later_rel) if day == a.days - 1 else (3 if day % 3 else 2)
        todays = [later_rel.pop() for _ in range(min(n_rel, len(later_rel)))]
        rs = par(lambda x: ctx.post("/releases", {"ecosystem": x[0], "package": x[1], "version": x[2], "day": day},
                                    "feed"), todays)
        chk(rs, 201, f"releases day {day}")
        for (e, n, v), r in zip(todays, rs):
            if r.status == 201:
                ctx.m.release(e, n, v, day)
        n_adv = len(later_adv) if day == a.days - 1 else (1 if day % 2 == 0 else 0)
        for _ in range(min(n_adv, len(later_adv))):
            b = later_adv.pop()
            r = ctx.post("/advisories", dict(b, day=day), "feed")
            chk([r], 201, f"advisory day {day}")
            if r.status == 201:
                ctx.m.advisory(b["advisory_id"], b["ecosystem"], b["package"], b["ranges"], b["severity"],
                               b["likelihood"], day)
        if day % 4 == 0:
            cand = [x for x, v in ctx.m.adv.items() if v["exploited"] is None]
            chk([ctx.exploited(rnd.choice(cand), day)], 200, f"exploited day {day}")
        if day % 6 == 0:
            d = rnd.choice(deps)[0]
            chk([ctx.change(d, day, crit=rnd.randint(1, 5), windows=sorted(rnd.sample(range(7), rnd.randint(1, 3))))],
                200, f"change day {day}")
        if day % 3 == 0:   # a yank of a not yet yanked release, sometimes written differently
            e, n = rnd.choice(pkgs)
            cand = [v for v in ctx.m.releases[(e, n)] if not ctx.m.is_yanked(e, n, v)]
            if cand:
                v = rnd.choice(cand)
                r = ctx.yank(e, n, spell(e, v.text), day)
                chk([r], 200, f"yank day {day}")
                nyank += r.status == 200
        fz = []
        for _ in range(a.freezes_per_day):
            d = rnd.choice(deps)[0]
            frm = day + rnd.choice([0, 1, 2, 5])
            fz.append((d, frm, frm + rnd.choice([0, 1, 3])))
        rs = par(lambda x: ctx.post("/freezes", {"deployment_id": x[0], "from": x[1], "until": x[2], "day": day},
                                    ctx.team_of[x[0]] if rnd.random() < 0.5 else "ops"), fz)
        chk(rs, 201, f"freezes day {day}")
        for x, r in zip(fz, rs):
            if r.status == 201:
                ctx.m.freeze(x[0], x[1], x[2], day)
                nfreeze += 1
        slots = rnd.choice(slot_choices)
        r = ctx.plan(day, slots)
        chk([r], 201, f"plan day {day}")
        if r.status != 201:
            continue
        plans += 1
        ups = r.body["plan"]["upgrades"]
        v = ctx.m.check_plan(day, slots, ups)
        if v:
            plan_viol.append((day, slots, v[:3]))
        by = {}
        for u in ups:
            by.setdefault(u["deployment_id"], {})[(u["ecosystem"], u["package"])] = u["version"]
        for d in rnd.sample([x[0] for x in deps], 4):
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
                ctx.m.scan(d, day, pk)
        if day % 10 == 0:
            reads = []
            for i in range(CONC):
                k = i % 7
                if k == 0:
                    reads.append(("/exposures?limit=500", "ops"))
                elif k == 1:
                    reads.append(("/summary", "ops"))
                elif k == 2:
                    reads.append(("/exposures?limit=500", rnd.choice(teams)))
                elif k == 3:
                    reads.append((f"/deployments/{rnd.choice(deps)[0]}", "ops"))
                elif k == 4:
                    reads.append((f"/advisories/{rnd.choice(list(ctx.m.adv))}", "ops"))
                elif k == 5:
                    reads.append((f"/exposures?limit=500&ecosystem={rnd.choice(ECOS)}", "ops"))
                else:
                    reads.append(("/exposures?limit=50&ecosystem=" + rnd.choice(ECOS), "ops"))
            rs = par(lambda x: ctx.get(x[0], x[1]), reads)
            chk(rs, 200, f"read burst day {day}")
            rs = par(lambda _: c.call("GET", "/dashboard"), range(10))
            chk(rs, 200, f"dashboard burst day {day}")
        if day % 30 == 0 or day == a.days - 1:
            dsum = ctx.state_diff(teams=False, ecos=day == a.days - 1)
            if dsum:
                model_bad.append((day, dsum[:600]))
            print(f"day {day}: {len(ctx.m.exp)} open, plans {plans}, viol {len(plan_viol)}, model diffs "
                  f"{len(model_bad)}, yanks {nyank}, freezes {nfreeze}, {time.time() - t_start:.0f}s", flush=True)
    nrel = sum(len(v) for v in ctx.m.releases.values())
    rec.ok("AC-2.36", "volume reached", nrel == 3000 and len(ctx.m.adv) == 600, "3000 releases, 600 advisories",
           f"{nrel} releases, {len(ctx.m.adv)} advisories, 100 (ecosystem, name) packages, 300 deployments x 30, "
           f"{a.days} days, {plans} plans, {nyank} yanks, {nfreeze} freezes, versions up to {maxlen} chars, "
           f"{len(ctx.m.exp)} open exposures at the end")
    rec.ok("AC-2.36", "every request at volume answered as expected", not bad, "no unexpected status", bad[:5])
    rec.ok("AC-2.18", f"{plans} plans at volume: rule 3", not any(x.startswith("rule 3") for p in plan_viol for x in p[2]),
           "no violation", plan_viol[:3])
    rec.ok("AC-2.19", f"{plans} plans at volume: rule 4", not any(x.startswith("rule 4") for p in plan_viol for x in p[2]),
           "no violation", plan_viol[:3])
    rec.ok("AC-2.36", "state == model at volume", not model_bad, "equal", model_bad[:2])
    t0 = time.time()
    g, p = ctx.exposures(limit=100)
    rec.ok("AC-2.36", f"full walk limit 100 at volume ({len(g)} exposures, {time.time() - t0:.1f}s)",
           not p and g == ctx.m.exposures(), "equal", p or diff_lists(g, ctx.m.exposures()))
    snap = ctx.snapshot()
    exps = [c.call("GET", "/_test/export", timeout=30) for _ in range(3)]
    r = max(exps, key=lambda x: x.ms)
    rec.ok("AC-2.36", "export at volume within 1 s (max of 3)", all(x.status == 200 for x in exps) and r.ms < 1000,
           "<1000 ms", f"{[round(x.ms) for x in exps]} ms, {len(r.text)} bytes")
    doc = r.text
    other = Ctx2(c)
    ri = c.call("POST", "/_test/import", raw=doc, timeout=30)
    rec.ok("AC-2.36", "import at volume within 10 s -> 204", ri.status == 204 and ri.ms < 10000, "204 <10000 ms",
           f"{ri.status} {ri.ms:.0f} ms")
    rec.ok("AC-2.26", "state after import at volume == exporter", ctx.snapshot() == snap, "equal", "differs")
    if a.container:
        subprocess.run(["docker", "kill", a.container], capture_output=True)
        subprocess.run(["docker", "start", a.container], capture_output=True)
        t = c.health_wait(60)
        rec.ok("AC-2.37", "SIGKILL restart at full volume: healthy within 60 s", t is not None and t <= 60, "<= 60 s", t)
        rec.ok("AC-2.37", "state after SIGKILL restart at volume unchanged", ctx.snapshot() == snap, "equal", "differs")
        rec.expect("AC-2.37", "last day still planned after restart", ctx.plan(a.days - 1, 5), 409, "already_planned")
    rr = c.call("POST", "/_test/reset", other.body, timeout=30)
    rec.ok("AC-2.36", "reset over full-volume state within 10 s", rr.status == 204 and rr.ms < 10000, "<10000 ms",
           f"{rr.status} {rr.ms:.0f} ms")
    slow = []
    for ep, n, med, p95, mx in c.latency_table():
        limit = 10000 if ep in ("POST /_test/reset", "POST /_test/import") else 1000
        rec.ok("AC-2.36", f"{ep}: n={n} median {med} p95 {p95} max {mx} ms", mx < limit, f"< {limit} ms", mx)
        if mx >= limit:
            slow.append(ep)
    print(f"\nrows {rec.counts()}  slow endpoints {slow}  total {time.time() - t_start:.0f}s")
    if a.out:
        os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
        with open(a.out, "w", newline="\n") as f:
            f.write(f"# s2_load.py results\n\nseed {a.seed}, days {a.days}, {CONC} in flight\n\n")
            f.write(rec.markdown() + "\n")
    return 1 if rec.counts()["FAIL"] else 0


if __name__ == "__main__":
    sys.exit(main())
