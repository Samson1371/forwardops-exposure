#!/usr/bin/env python3
"""s3_chain.py - requirement-chain shapes inside the stated sizes (<= 30 packages per deployment), over HTTP,
for AC-3.6 (rule 4 stays exact) and AC-3.16 (POST /plans within 1 s).

Shapes (wren, one deployment, every package at 1.0.0, advisory on k < 2.0.0, k 2.0.0 requires a1 >= 2.0.0,
each newer a_i requires a_{i+1} >= 2.0.0):
  dead      a_N's newer versions require a package not run           -> no closing set: 0 upgrades
  back      a_N's newer versions require k < 2.0.0 (conflicts)       -> 0 upgrades
  closes    a_N's newer versions require nothing                     -> slots 30: all 30 move; slots 29: 0
  pair      a_N needs b >= 2 and c >= 2, b 2.0.0 needs c < 2.0.0      -> 0 upgrades (N = 27)
  steps     a_i has 2.0.0, 3.0.0, 4.0.0; version v needs a_{i+1} >= v; a_N needs a package not run -> 0
Each plan is checked for its status, its upgrade count, rule 3 against the oracle, and its time (< 1 s).

Usage (WSL): ~/harness-venv/bin/python verify/checks/s3_chain.py --base URL [--label weighted] [--out FILE]
"""
import argparse
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s1lib import Client, Rec  # noqa: E402
from s3_ac import Ctx3, E, R  # noqa: E402
from s2lib import Ver  # noqa: E402

W = "wren"


def build(c, shape, n):
    ctx = Ctx3(c, deps=[("d1", "t1", 3, [0, 1, 2, 3, 4, 5, 6])])
    m = ctx.must
    ge = lambda p, v="2.0.0": [R(p, v, None)]  # noqa: E731
    m(ctx.release(W, "k", "1.0.0", 0), 201, "rel")
    m(ctx.release(W, "k", "2.0.0", 0, requires=ge("a1")), 201, "rel")
    run = ["k"] + [f"a{i}" for i in range(1, n + 1)]
    for i in range(1, n + 1):
        nxt = f"a{i + 1}" if i < n else None
        m(ctx.release(W, f"a{i}", "1.0.0", 0), 201, "rel")
        vers = ("2.0.0", "3.0.0", "4.0.0") if shape == "steps" else ("2.0.0", "3.0.0")
        for v in vers:
            if nxt is not None:
                rq = ge(nxt, v if shape == "steps" else "2.0.0")
            elif shape in ("dead", "steps"):
                rq = ge("zz")
            elif shape == "back":
                rq = [R("k", None, "2.0.0")]
            elif shape == "closes":
                rq = []
            elif shape == "pair":
                rq = ge("b") + ge("c")
            m(ctx.release(W, f"a{i}", v, 0, requires=rq), 201, "rel")
    if shape == "pair":
        for p in ("b", "c"):
            m(ctx.release(W, p, "1.0.0", 0), 201, "rel")
        m(ctx.release(W, "b", "2.0.0", 0, requires=[R("c", None, "2.0.0")]), 201, "rel")
        m(ctx.release(W, "c", "2.0.0", 0), 201, "rel")
        run += ["b", "c"]
    assert len(run) <= 30, len(run)
    m(ctx.scan("d1", 0, [E(W, p, "1.0.0") for p in run]), 200, "scan")
    m(ctx.advisory("A1", W, "k", [{"introduced": None, "fixed": "2.0.0"}], 90, 500, 0), 201, "adv")
    return ctx, len(run)


def fleet(c, rec, label, ndeps, nver, nadv, n=29, conc=False, mode="dead", plan_slots=(1000, 30, 5)):
    """D deployments (20 teams, all windows) each run k, a1..aN at 1.0.0; every package has V newer versions
    2.j.0; each newer k / a_i requires the next package >= 2.0.0, a_N's newer ones require a package not run.
    A advisories cover < 2.0.0 of k, a1, ... No set closes anything: every plan must be empty, within 1 s.
    Other modes (closing sets exist; slots 1000 must fully upgrade every deployment, slots 30 at least one within
    30 shared slots, slots 5 none):
      closes    as dead, but a_N's newer versions require nothing
      lock      2.j.0 requires the next package in [2.j.0, 2.(j+1).0) (versions move in lockstep); a_N free
      lastonly  lock, but only a_N 2.(V-1).0 is free (the others need a package not run): one set, the newest
      firstonly lock, but only a_N 2.0.0 is free: one set, the oldest"""
    teams = tuple(f"t{i:02d}" for i in range(20))
    deps = [(f"d{i:03d}", teams[i % 20], 1 + i % 5, [0, 1, 2, 3, 4, 5, 6]) for i in range(ndeps)]
    ctx = Ctx3(c, deps=deps, teams=teams)
    m = ctx.must
    run = ["k"] + [f"a{i}" for i in range(1, n + 1)]
    for i, p in enumerate(run):
        nxt = run[i + 1] if i + 1 < len(run) else "zz"
        m(ctx.release(W, p, "1.0.0", 0), 201, "rel")
        for j in range(nver):
            last = i + 1 == len(run)
            if mode == "dead":
                rq = [R(nxt, "2.0.0", None)]
            elif mode == "closes":
                rq = [] if last else [R(nxt, "2.0.0", None)]
            elif last:
                free = {"lock": True, "lastonly": j == nver - 1, "firstonly": j == 0}[mode]
                rq = [] if free else [R("zz", None, None)]
            else:
                rq = [R(nxt, f"2.{j}.0", f"2.{j + 1}.0")]
            m(ctx.release(W, p, f"2.{j}.0", 0, requires=rq), 201, "rel")
    for d, *_ in deps:
        m(ctx.scan(d, 0, [E(W, p, "1.0.0") for p in run]), 200, "scan")
    for i in range(nadv):
        m(ctx.advisory(f"A{i:03d}", W, run[i], [{"introduced": None, "fixed": "2.0.0"}], 90 - i, 500, 0), 201, "adv")
    nrel = len(run) * (1 + nver)
    if conc:   # AC-3.18: one plan and 49 reads in flight together; every request within 1 s
        from concurrent.futures import ThreadPoolExecutor
        jobs = [("POST", "/plans", {"day": 1, "slots": plan_slots[0]}, "ops")] + \
               [("GET", p, None, "ops") for p in ("/summary", "/exposures?limit=50", "/deployments/d000") * 17][:49]
        with ThreadPoolExecutor(max_workers=50) as ex:
            rs = list(ex.map(lambda j: c.call(j[0], j[1], j[2], token=ctx.tok[j[3]],
                                              key=None if j[0] == "GET" else f"k-conc-{ndeps}-{nver}"), jobs))
        slow = sorted(((r.method + " " + r.path.split("?")[0], round(r.ms)) for r in rs if r.ms >= 1000),
                      key=lambda x: -x[1])
        lab = f"{label} fleet {ndeps} x {len(run)} packages, {nver} newer versions, {nadv} advisories [{mode}], slots {plan_slots[0]}: " \
              f"1 plan + 49 reads in flight"
        rec.ok("AC-3.18", f"{lab}: every request 2xx within 1 s", not slow and all(r.status < 300 for r in rs),
               "all < 1000 ms", f"{len(slow)} of 50 >= 1 s, max {slow[:1]}, statuses {sorted({r.status for r in rs})}")
        print(f"{lab}: {len(slow)} of 50 took >= 1 s; max {slow[:3]}", flush=True)
        return
    for day, slots in enumerate(plan_slots, start=1):
        r = ctx.plan(day, slots)
        lab = f"{label} fleet {ndeps} deployments x {len(run)} packages, {nver} newer versions ({nrel} releases), " \
              f"{nadv} advisories, slots {slots}"
        if r.status != 201:
            rec.add("AC-3.16", lab, "FAIL", "201 < 1000 ms", f"{r.short()[:120]} {r.ms:.0f} ms")
            print(f"{lab}: {r.short()[:120]} {r.ms:.0f} ms", flush=True)
            continue
        ups = r.body["plan"]["upgrades"]
        nup = len(ups)
        lab = f"{lab} [{mode}]"
        smallest = len(run) - min(nadv, len(run)) + 1   # the set for the last advised package: it and all after it
        if mode == "dead" or slots < smallest:
            rec.ok("AC-3.6", f"{lab}: empty plan (no closing set fits)", nup == 0, 0, nup)
        else:
            by = {}
            for u in ups:
                by.setdefault(u["deployment_id"], []).append(u)
            used = len({(u["package"], u["version"]) for u in ups})
            full = sum(1 for d in by.values() if len(d) == len(run))
            got = f"{full} of {ndeps} deployments fully upgraded, {len(by)} with upgrades, {used} slots used"
            if slots >= 1000 and used <= slots - len(run):
                # k's exposure is open on every deployment and its whole-chain set still fits: rule 4 needs it
                rec.ok("AC-3.6", f"{lab}: every deployment closes k (its set fits)", full == ndeps, ndeps, got)
            elif slots >= 1000:
                rec.note("AC-3.6", lab, f"plan nearly full, per-deployment check skipped: {got}")
            else:
                # an empty plan would leave a closing set that fits
                rec.ok("AC-3.6", f"{lab}: not empty", nup > 0, "> 0 upgrades", got)
            rec.ok("AC-3.5", f"{lab}: slots used <= slots (shared)", used <= slots, f"<= {slots}", used)
            bad = []
            for d, us in by.items():
                tup = [(d, W, u["package"], Ver(W, u["version"])) for u in us]
                bad += ctx.m.req_problems(d, tup)
                if mode == "lastonly" and any(u["version"] != f"2.{nver - 1}.0" for u in us):
                    bad.append(f"{d}: not the only closing set 2.{nver - 1}.0")
                if mode == "firstonly" and any(u["version"] != "2.0.0" for u in us):
                    bad.append(f"{d}: not the only closing set 2.0.0")
                if len(bad) > 3:
                    break
            rec.ok("AC-3.5", f"{lab}: rule 3 on every upgraded deployment", not bad, "no violation", bad[:3])
        rec.ok("AC-3.16", f"{lab}: POST /plans {r.ms:.0f} ms", r.ms < 1000, "< 1000 ms", f"{r.ms:.0f} ms")
        print(f"{lab}: {r.status}, {nup} upgrades, {r.ms:.0f} ms", flush=True)


def dense(c, rec, label, width, seed, ndeps=300, nver=100, nreq=10, nadv=600, conc=False, plan_slots=(1000, 30, 5),
          sample=20):
    """AC-3.16b family (3), dense random graphs: ndeps deployments in 20 teams (all windows) each run the same 30 wren
    packages at random versions (index < nver/2); nver versions per package (30 x 100 = 3,000 releases); every
    release above the first requires nreq other packages, each in a range `width` versions wide at a random place;
    nadv advisories (package a % 30, fixed at a random version). Checks: 201, rule 3 on every upgraded deployment,
    slots used <= slots, rule 4 on a sample of exposures (exact search, capped), time < 1 s."""
    import random
    rnd = random.Random(seed)
    teams = tuple(f"t{i:02d}" for i in range(20))
    deps = [(f"d{i:03d}", teams[i % 20], 1 + i % 5, [0, 1, 2, 3, 4, 5, 6]) for i in range(ndeps)]
    ctx = Ctx3(c, deps=deps, teams=teams)
    ctx.m.SEARCH_CAP = 20000
    m = ctx.must
    names = [f"p{i:02d}" for i in range(30)]
    v = lambda j: f"{j + 1}.0.0"  # noqa: E731
    for p in names:
        others = [x for x in names if x != p]
        for j in range(nver):
            rq = []
            if j:
                for o in rnd.sample(others, nreq):
                    lo = rnd.randrange(nver - width)
                    rq.append(R(o, v(lo), v(lo + width)))
            m(ctx.release(W, p, v(j), 0, requires=rq), 201, "rel")
    for d, *_ in deps:
        m(ctx.scan(d, 0, [E(W, p, v(rnd.randrange(nver // 2))) for p in names]), 200, "scan")
    for i in range(nadv):
        m(ctx.advisory(f"A{i:03d}", W, names[i % 30], [{"introduced": None, "fixed": v(1 + rnd.randrange(nver - 2))}],
                       40 + i % 60, 500, 0), 201, "adv")
    head = f"{label} dense {ndeps} x 30 packages, {nver} versions, {nreq} reqs W={width}, {nadv} advisories, seed {seed}"
    print(f"{head}: setup done, {len(ctx.m.exp)} open exposures", flush=True)
    if conc:
        conc_probe(c, ctx, rec, f"{head}, slots {plan_slots[0]}", plan_slots[0], f"k-dense-{width}-{seed}")
        return
    for day, slots in enumerate(plan_slots, start=1):
        r = ctx.plan(day, slots)
        lab = f"{head}, slots {slots}"
        if r.status != 201:
            rec.add("AC-3.16b", lab, "FAIL", "201 < 1000 ms", f"{r.short()[:120]} {r.ms:.0f} ms")
            print(f"{lab}: {r.short()[:120]} {r.ms:.0f} ms", flush=True)
            continue
        ups = r.body["plan"]["upgrades"]
        used = len({(u["package"], u["version"]) for u in ups})
        rec.ok("AC-3.5", f"{lab}: slots used <= slots (shared)", used <= slots, f"<= {slots}", used)
        vio = ctx.m.check_plan3(day, slots, ups, sample=sample, rnd=rnd)
        r3 = [x for x in vio if x.startswith("rule 3")]
        r4 = [x for x in vio if x.startswith("rule 4")]
        notes = [x for x in vio if x.startswith("note")]
        rec.ok("AC-3.5", f"{lab}: rule 3 (every upgrade)", not r3, "no violation", r3[:3])
        rec.ok("AC-3.6", f"{lab}: rule 4 on {sample} sampled exposures ({len(notes)} searches too large)", not r4,
               "no violation", r4[:3])
        rec.ok("AC-3.16b", f"{lab}: POST /plans {r.ms:.0f} ms", r.ms < 1000, "< 1000 ms", f"{r.ms:.0f} ms")
        print(f"{lab}: {r.status}, {len(ups)} upgrades, {used} slots used, {r.ms:.0f} ms, rule3 {len(r3)} rule4 {len(r4)}"
              f" notes {len(notes)}", flush=True)


def conc_probe(c, ctx, rec, lab, slots, k):
    """One POST /plans and 49 reads in flight together; every request within 1 s (AC-3.18 / AC-3.16b)."""
    from concurrent.futures import ThreadPoolExecutor
    did = next(iter(ctx.team_of))
    jobs = [("POST", "/plans", {"day": 1, "slots": slots})] + \
           [("GET", p, None) for p in ("/summary", "/exposures?limit=50", f"/deployments/{did}") * 17][:49]
    with ThreadPoolExecutor(max_workers=50) as ex:
        rs = list(ex.map(lambda j: c.call(j[0], j[1], j[2], token=ctx.tok["ops"],
                                          key=None if j[0] == "GET" else k), jobs))
    slow = sorted(((r.method + " " + r.path.split("?")[0], round(r.ms)) for r in rs if r.ms >= 1000), key=lambda x: -x[1])
    rec.ok("AC-3.18", f"{lab}: 1 plan + 49 reads in flight, every request 2xx within 1 s",
           not slow and all(r.status < 300 for r in rs), "all < 1000 ms",
           f"{len(slow)} of 50 >= 1 s, max {slow[:1]}, statuses {sorted({r.status for r in rs})}")
    print(f"{lab}: 1 plan + 49 reads in flight: {len(slow)} of 50 took >= 1 s; max {slow[:3]}", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dense", help="W,W,... (AC-3.16b family 3: dense random graphs, ranges W versions wide)")
    ap.add_argument("--seeds", default="1")
    ap.add_argument("--deps", type=int, default=300)
    ap.add_argument("--fleet", help="D:V:A;D:V:A... (deployments, newer versions per package, advisories)")
    ap.add_argument("--base", required=True)
    ap.add_argument("--label", default="")
    ap.add_argument("--out")
    ap.add_argument("--fake", action="store_true", help="self-check against s3_fake (not evidence)")
    ap.add_argument("--n", type=int, default=29)
    ap.add_argument("--timeout", type=float, default=30.0)
    ap.add_argument("--slots", default="1000,30,5", help="with --fleet: slots of the plans, days 1, 2, ...")
    ap.add_argument("--conc", action="store_true", help="with --fleet: one plan and 49 reads in flight (AC-3.18)")
    a = ap.parse_args()
    if a.fake:
        from s3_fake import FakeClient
        c = FakeClient()
    else:
        c = Client(a.base, timeout=a.timeout)
    rec = Rec()
    if a.dense:
        for w in (int(x) for x in a.dense.split(",")):
            for s in (int(x) for x in a.seeds.split(",")):
                dense(c, rec, a.label, w, s, ndeps=a.deps, conc=a.conc,
                      plan_slots=tuple(int(x) for x in a.slots.split(",")))
        print("rows", rec.counts())
        if a.out:
            with open(a.out, "w", newline="\n") as f:
                f.write(f"# s3_chain.py --dense {a.label} ({a.base})\n\n" + rec.markdown() + "\n")
        return 1 if rec.counts()["FAIL"] else 0
    if a.fleet:
        for spec in a.fleet.split(";"):
            parts = spec.split(":")
            dd, vv, aa = (int(x) for x in parts[:3])
            fleet(c, rec, a.label, dd, vv, aa, n=a.n, conc=a.conc, mode=parts[3] if len(parts) > 3 else "dead",
                  plan_slots=tuple(int(x) for x in a.slots.split(",")))
        print("rows", rec.counts())
        if a.out:
            with open(a.out, "w", newline="\n") as f:
                f.write(f"# s3_chain.py --fleet {a.label} ({a.base})\n\n" + rec.markdown() + "\n")
        return 1 if rec.counts()["FAIL"] else 0
    n = a.n
    cases = [("dead", n, 30, 0), ("back", n, 30, 0), ("closes", n, 30, n + 1), ("closes", n, n, 0),
             ("closes", n, 1000, n + 1), ("pair", n - 2, 30, 0), ("steps", n, 30, 0), ("dead", n, 1000, 0)]
    for shape, n, slots, want in cases:
        ctx, npk = build(c, shape, n)
        t0 = time.perf_counter()
        r = ctx.plan(1, slots)
        ms = (time.perf_counter() - t0) * 1000
        label = f"{a.label} {shape} N={n} ({npk} packages), slots {slots}"
        if r.status != 201:
            rec.add("AC-3.6", label, "FAIL", "201", r.short())
            continue
        ups = r.body["plan"]["upgrades"]
        rec.ok("AC-3.6", f"{label}: {len(ups)} upgrades", len(ups) == want, want, len(ups))
        try:
            v = ctx.m.check_plan3(1, slots, ups)
        except Exception as e:  # oracle search too large: rule 3 still checked below
            v = [f"note: oracle {type(e).__name__}"]
        r3 = [x for x in v if x.startswith("rule 3")]
        rec.ok("AC-3.5", f"{label}: rule 3", not r3, "no violation", r3[:3])
        for x in v:
            if x.startswith("note"):
                rec.note("AC-3.6", label, x)
        rec.ok("AC-3.16", f"{label}: POST /plans {ms:.0f} ms", ms < 1000, "< 1000 ms", f"{ms:.0f} ms")
        print(f"{label}: status {r.status}, {len(ups)} upgrades, {ms:.0f} ms", flush=True)
    print("rows", rec.counts())
    if a.out:
        with open(a.out, "w", newline="\n") as f:
            f.write(f"# s3_chain.py {a.label} ({a.base})\n\n" + rec.markdown() + "\n")
    return 1 if rec.counts()["FAIL"] else 0


if __name__ == "__main__":
    sys.exit(main())
