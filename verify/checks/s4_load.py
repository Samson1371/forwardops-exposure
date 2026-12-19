#!/usr/bin/env python3
"""s4_load.py - Verifier's full-volume stage-4 quarter: AC-4.22 (1 s per request, 10 s reset/import), with
AC-4.23 (SIGKILL at volume) and AC-4.14 (known reads never change) at volume.

The stage-3 quarter of s3_load.py (20 teams, 300 deployments x 30 packages, 100 packages, 3,000 releases with up
to 10 requirements, 600 advisories, 180 days, one plan a day with slots up to 1,000, 50 in flight) plus, every
day: late scans of 1..14 days back (some exactly 14) on 6 deployments, a refused scan 15 days back, amendments
(ranges and severity), flags with `since`, acceptances of open exposures, a withdrawal every 10 days, and read
bursts of `as_of` and `(as_of, known)` pairs of any valid day. Checks every response time, every plan's rule 3
and a rule-4 sample under AC-4.18 against s4lib.Model4, the state, sampled `as_of` and `(as_of, known)` views
against the model, that stored `(as_of, known < highest)` reads never change, export/import, SIGKILL, reset.

Usage (WSL):
  ~/harness-venv/bin/python verify/checks/s4_load.py --base http://127.0.0.1:18080 \
      [--container NAME] [--seed N] [--days 180] [--out verify/out/s4_load.md]
"""
import argparse
import os
import random
import signal
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s1lib import Client, Rec, diff_lists  # noqa: E402
from s2_load import version  # noqa: E402
from s3_ac import E, R  # noqa: E402
from s4_ac import Ctx4, fetch4, qs, NO  # noqa: E402
from s2lib import ECOS, parse, respell  # noqa: E402
from s4lib import LATE  # noqa: E402
from s3lib import TooLarge  # noqa: E402

CONC = 50


class _Cut(Exception):
    pass


def _alarm(_sig, _frm):
    raise _Cut()


def timed_oracle(fn, cap):
    """Run fn() with a wall-time cap in seconds (SIGALRM); returns (result or None if cut, seconds)."""
    t0 = time.time()
    if cap is None:
        try:
            return fn(), time.time() - t0
        except TooLarge:
            return TooLarge, time.time() - t0
    old = signal.signal(signal.SIGALRM, _alarm)
    signal.setitimer(signal.ITIMER_REAL, max(0.5, cap))
    try:
        return fn(), time.time() - t0
    except _Cut:
        return None, time.time() - t0
    except TooLarge:
        return TooLarge, time.time() - t0
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)
        signal.signal(signal.SIGALRM, old)


def par(fn, items):
    with ThreadPoolExecutor(max_workers=CONC) as ex:
        return list(ex.map(fn, items))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:18080")
    ap.add_argument("--container")
    ap.add_argument("--seed", type=int, default=17)
    ap.add_argument("--days", type=int, default=180)
    ap.add_argument("--late-per-day", type=int, default=6)
    ap.add_argument("--accepts-per-day", type=int, default=3)
    ap.add_argument("--rule4-sample", type=int, default=30)
    ap.add_argument("--model-every", type=int, default=45)
    ap.add_argument("--import-repeats", type=int, default=1, help="import the volume export this many times in all")
    ap.add_argument("--keep-state", action="store_true", help="stop after the restart checks, leaving the volume state")
    ap.add_argument("--no-model", action="store_true", help="skip the full-view comparison against the model")
    ap.add_argument("--oracle-budget", type=float, default=0,
                    help="cap the rule-4 sample and AC-4.21 oracle at this many seconds in all (0: no cap)")
    ap.add_argument("--start-compare", action="store_true",
                    help="compare sampled plans with the starting-policy oracle (AC-4.21); for EXPOSURE_POLICY=baseline")
    ap.add_argument("--sample-every", type=int, default=5, help="rule-4 sample / AC-4.21 comparison every N days")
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
    ctx = Ctx4(c, deps=deps, teams=teams)
    ctx.keyed = None
    ctx.post = _no_log_post(ctx)
    names = [f"pkg-{i:02d}" for i in range(25)]
    pkgs = [(e, n) for e in ECOS for n in names]
    long_pk = {p for p in pkgs if int(p[1][-2:]) % 3 == 0}
    vt = {(e, n): [version(e, j, (e, n) in long_pk) for j in range(30)] for e, n in pkgs}
    assert all(parse(e, v) is not None for (e, n), vs in vt.items() for v in vs)
    bad, slowlog = [], []
    counts = {k: 0 for k in ("late", "late_refused", "amend", "withdraw", "since", "accept", "known_reads",
                             "asof_reads", "plans")}

    def chk(rs, want, what):
        for r in rs:
            if r.ms >= 1000:
                slowlog.append((what, r.method, r.path[:70], round(r.ms)))
                print("  SLOW", what, r.method, r.path[:70], round(r.ms), "ms", flush=True)
        b = [r.short() for r in rs if r.status not in (want if isinstance(want, tuple) else (want,))]
        if b:
            bad.append((what, len(b), b[:2]))
            print("  unexpected:", what, len(b), b[:2], flush=True)

    def requires_for(e, n, j):
        others = [x for x in names if x != n]
        cnt = 10 if j % 7 == 0 else rnd.choice([0, 0, 1, 2, 3, 5])
        out = []
        for t in rnd.sample(others, cnt):
            lo = rnd.choice([None, None, 0, 2, 5])
            hi = rnd.choice([None, None, None, 20, 26])
            out.append(R(t, None if lo is None else vt[(e, t)][lo], None if hi is None else vt[(e, t)][hi]))
        return out

    def spell(e, v):
        s = respell(e, v, rnd) if rnd.random() < 0.3 else None
        return s or v

    rel_req = {}
    rel0 = [(e, n, j) for e, n in pkgs for j in range(25)]
    for x in rel0:
        rel_req[x] = requires_for(*x)
    rs = par(lambda x: ctx.post("/releases", {"ecosystem": x[0], "package": x[1], "version": vt[(x[0], x[1])][x[2]],
                                              "day": 0, "requires": rel_req[x]}, "feed"), rel0)
    chk(rs, 201, "releases day 0")
    for (e, n, j), r in zip(rel0, rs):
        if r.status == 201:
            ctx.m.ev_release(e, n, vt[(e, n)][j], 0, rel_req[(e, n, j)])
    later_rel = [(e, n, j) for e, n in pkgs for j in range(25, 30)]
    rnd.shuffle(later_rel)
    for x in later_rel:
        rel_req[x] = requires_for(*x)
    scans = []
    for i, (d, *_) in enumerate(deps):
        if i % 4 == 0:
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

    def mk_ranges(e, n):
        rg = []
        for _ in range(rnd.randint(1, 2)):
            lo = rnd.randrange(8)
            hi = rnd.randrange(lo + 1, 30)
            rg.append({"introduced": None if rnd.random() < 0.4 else vt[(e, n)][lo],
                       "fixed": None if rnd.random() < 0.08 else vt[(e, n)][hi]})
        return rg

    def mk_adv(i):
        e, n = rnd.choice(pkgs)
        return {"advisory_id": f"ADV-{i:04d}", "ecosystem": e, "package": n, "ranges": mk_ranges(e, n),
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
    plan_viol, model_bad, skipped, r4checked, hist = [], [], 0, 0, {}
    orc = {"s": 0.0, "plans": 0, "r4_plans": 0, "r4_cut": 0, "cmp_eq": 0, "cmp_amb": 0, "cmp_cut": 0, "cmp_big": 0,
           "cmp_bad": [], "max_s": 0.0}
    sample_days = [d for d in range(3, a.days) if d % a.sample_every == 0]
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
        live = [x for x, v in ctx.m.adv.items() if v["withdrawn"] is None]
        # amendments (AC-4.1)
        if day % 3 == 0:
            for aid in rnd.sample(live, 2):
                av = ctx.m.adv[aid]
                r = ctx.amend(aid, day, ranges=mk_ranges(av["eco"], av["package"]) if rnd.random() < 0.6 else
                              NO, sev=rnd.randint(0, 100))
                chk([r], 200, f"amendment day {day}")
                counts["amend"] += r.status == 200
        # flags, with since (AC-4.6)
        if day % 4 == 0:
            cand = [x for x in live if ctx.m.adv[x]["exploited"] is None]
            aid = rnd.choice(cand)
            r = ctx.exploited(aid, day, since=rnd.randint(ctx.m.adv[aid]["published"], day))
            chk([r], 200, f"exploited since day {day}")
            counts["since"] += r.status == 200
        if day % 10 == 0:
            r = ctx.withdraw(rnd.choice(live), day)
            chk([r], 200, f"withdrawal day {day}")
            counts["withdraw"] += r.status == 200
        if day % 6 == 0:
            d = rnd.choice(deps)[0]
            chk([ctx.change(d, day, crit=rnd.randint(1, 5), windows=sorted(rnd.sample(range(7), rnd.randint(1, 3))))],
                200, f"change day {day}")
        if day % 3 == 0:
            e, n = rnd.choice(pkgs)
            cand = [v for v in ctx.m.releases[(e, n)] if not ctx.m.is_yanked(e, n, v)]
            if cand:
                chk([ctx.yank(e, n, spell(e, rnd.choice(cand).text), day)], 200, f"yank day {day}")
        fz = []
        for _ in range(3):
            frm = day + rnd.choice([0, 1, 2, 5])
            fz.append((rnd.choice(deps)[0], frm, frm + rnd.choice([0, 1, 3])))
        rs = par(lambda x: ctx.post("/freezes", {"deployment_id": x[0], "from": x[1], "until": x[2], "day": day},
                                    "ops"), fz)
        chk(rs, 201, f"freezes day {day}")
        for x, r in zip(fz, rs):
            if r.status == 201:
                ctx.m.ev_freeze(x[0], x[1], x[2], day)
        # acceptances of open exposures (AC-4.15)
        now = ctx.m.now()
        for did, aid in rnd.sample(sorted(now.exp), min(a.accepts_per_day, len(now.exp))):
            who = rnd.choice(["ops", ctx.team_of[did]])
            r = ctx.accept(did, aid, day + rnd.randint(0, 30), day, who=who)
            chk([r], 201, f"acceptance day {day}")
            counts["accept"] += r.status == 201
        # the plan (AC-4.18) and its carry-out, some upgrades failing (AC-4.17)
        slots = rnd.choice(slot_choices)
        s = ctx.m.now()
        r = ctx.plan(day, slots)
        chk([r], 201, f"plan day {day}")
        if r.status == 201:
            counts["plans"] += 1
            ups = r.body["plan"]["upgrades"]
            sampled = day % a.sample_every == 0 and bool(a.rule4_sample or a.start_compare)
            cap = None
            if sampled and a.oracle_budget:
                left = a.oracle_budget - orc["s"]
                rest = sum(1 for d in sample_days if d >= day)
                cap = left / max(1, rest)        # this plan's share: AC-4.21 up to half, rule 4 the rest
                if left <= 1:
                    sampled = False
            v = s.check_plan4(day, slots, ups, sample=0, rnd=rnd)      # rule 3, every plan, uncapped
            if sampled:
                orc["plans"] += 1
                spent = 0.0
                if a.start_compare:
                    res, dt = timed_oracle(lambda: s.start_plan4(day, slots),
                                           None if cap is None else cap / (2 if a.rule4_sample else 1))
                    spent = dt
                    orc["s"] += dt
                    orc["max_s"] = max(orc["max_s"], dt)
                    if res is None:
                        orc["cmp_cut"] += 1
                    elif res is TooLarge:
                        orc["cmp_big"] += 1
                    else:
                        sp, amb = res
                        got = {(u["deployment_id"], u["ecosystem"], u["package"], u["version"]) for u in ups}
                        if got == sp:
                            orc["cmp_eq"] += 1
                        elif amb:
                            orc["cmp_amb"] += 1
                        else:
                            orc["cmp_bad"].append((day, slots, sorted(sp - got)[:3], sorted(got - sp)[:3]))
                if a.rule4_sample:
                    v4, dt = timed_oracle(lambda: s.check_plan4(day, slots, ups, sample=a.rule4_sample, rnd=rnd),
                                          None if cap is None else max(0.5, cap - spent))
                    orc["s"] += dt
                    orc["max_s"] = max(orc["max_s"], dt)
                    if v4 is None or v4 is TooLarge:
                        orc["r4_cut"] += 1
                    else:
                        orc["r4_plans"] += 1
                        r4checked += a.rule4_sample
                        v += [x for x in v4 if x.startswith("rule 4") or x.startswith("note")]
            skipped += sum(1 for x in v if x.startswith("note"))
            v = [x for x in v if not x.startswith("note")]
            if v:
                plan_viol.append((day, slots, v[:3]))
            by = {}
            for u in ups:
                if rnd.random() < 0.85:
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
            rs = par(lambda sc: ctx.post(f"/deployments/{sc[0]}/scans", {"day": day, "packages": sc[1]}, "scanner"),
                     jobs)
            chk(rs, 200, f"carry-out scans day {day}")
            for (d, pk), rr in zip(jobs, rs):
                if rr.status == 200:
                    ctx.m.ev_scan(d, day, pk)
        # late scans (AC-4.11/4.12): 1..14 days back, one exactly 14, one refused at 15; distinct deployments
        H = ctx.m.H
        late = []
        for i, d in enumerate(rnd.sample([x[0] for x in deps], a.late_per_day)):
            back = LATE if i == 0 else rnd.randint(1, LATE)
            pk = {k: vv.text for k, vv in ctx.m.deps[d]["pkgs"].items()}
            p = rnd.choice(list(pk))
            pk[p] = rnd.choice(ctx.m.releases[p]).text
            late.append((d, max(0, H - back), [E(e, n, vv) for (e, n), vv in pk.items()]))
        rs = par(lambda x: ctx.post(f"/deployments/{x[0]}/scans", {"day": x[1], "packages": x[2]}, "scanner"), late)
        chk(rs, 200, f"late scans day {day}")
        for x, r in zip(late, rs):
            if r.status == 200:
                ctx.m.ev_scan(*x)
                counts["late"] += 1
        if H >= LATE + 1:
            r = ctx.post(f"/deployments/{deps[day % 300][0]}/scans", {"day": H - LATE - 1, "packages": []}, "scanner")
            chk([r], 409, f"scan 15 days back day {day}")
            counts["late_refused"] += r.status == 409
        # read bursts: as_of and (as_of, known) of any valid day, 50 in flight
        if day % 5 == 0:
            reads = []
            for i in range(CONC):
                pd = rnd.randrange(day + 1)
                kn = rnd.randint(pd, day)
                k = i % 6
                if k == 0:
                    reads.append(("/exposures?" + qs(limit=500, as_of=pd, known=kn), "ops"))
                elif k == 1:
                    reads.append(("/summary?" + qs(as_of=pd, known=kn), "ops"))
                elif k == 2:
                    reads.append(("/exposures?" + qs(limit=500, as_of=pd, known=kn), rnd.choice(teams)))
                elif k == 3:
                    reads.append((f"/deployments/{rnd.choice(deps)[0]}?as_of={pd}", "ops"))
                elif k == 4:
                    reads.append(("/exposures?" + qs(limit=500, ecosystem=rnd.choice(ECOS), as_of=pd), "ops"))
                else:
                    reads.append(("/exposures?limit=500", "ops"))
            rs = par(lambda x: ctx.get(x[0], x[1]), reads)
            chk(rs, 200, f"read burst day {day}")
            counts["known_reads"] += sum(1 for x in reads if "known" in x[0])
            counts["asof_reads"] += sum(1 for x in reads if "as_of" in x[0])
            for x, r in zip(reads, rs):
                if "summary?" in x[0] and "known" in x[0] and r.status == 200:
                    kn = int(x[0].split("known=")[1])
                    if kn < ctx.m.H:
                        hist.setdefault(x[0], r.text)
        if not a.no_model and (day % a.model_every == 0 or day == a.days - 1):
            t0 = time.time()
            dsum = ctx.diff4(teams=False, deps=day == a.days - 1)
            for pd in sorted(rnd.sample(range(day), 2)):
                dd = ctx.diff4(as_of=pd, teams=False, deps=False)
                kn = rnd.randint(pd, day)
                dd += ctx.diff4(as_of=pd, known=kn, teams=False, deps=False)
                if dd:
                    dsum += f" | as_of {pd} / known {kn}: {dd}"
            if dsum:
                model_bad.append((day, dsum[:600]))
            print(f"day {day}: {len(ctx.m.exp)} open, {counts}, viol {len(plan_viol)}, model diffs {len(model_bad)} "
                  f"(model {time.time() - t0:.0f}s), {time.time() - t_start:.0f}s", flush=True)
    nrel = sum(len(v) for v in ctx.m.releases.values())
    rec.ok("AC-4.22", "volume reached", nrel == 3000 and len(ctx.m.adv) == 600, "3000 releases, 600 advisories",
           f"{nrel} releases, {len(ctx.m.adv)} advisories, 300 deployments x 30, {a.days} days, {counts}, "
           f"{len(ctx.m.exp)} open exposures at the end")
    rec.ok("AC-4.22", "every request at volume answered as expected", not bad, "no unexpected status", bad[:5])
    rec.ok("AC-4.22", "no request during the quarter took 1 s or more", not slowlog, "none", slowlog[:8])
    rec.ok("AC-4.18", f"{counts['plans']} plans at volume: rule 3 (every upgrade)",
           not any(x.startswith("rule 3") for p in plan_viol for x in p[2]), "no violation", plan_viol[:3])
    rec.ok("AC-4.18", f"plans at volume: rule 4 (not accepted, current ranges) on a sample of {r4checked} exposures "
           f"({skipped} searches too large)", not any(x.startswith("rule 4") for p in plan_viol for x in p[2]),
           "no violation", plan_viol[:3])
    if a.no_model:
        rec.note("AC-4.22", "full-view comparison with the model", "off (--no-model)")
    else:
        rec.ok("AC-4.22", "state, sampled as_of and (as_of, known) views == model at volume", not model_bad, "equal",
               model_bad[:2])
    if a.oracle_budget or a.start_compare:
        rec.note("AC-4.18", "oracle sample",
                 f"{orc['plans']} of {counts['plans']} plans sampled (every {a.sample_every} days), oracle wall "
                 f"{orc['s']:.0f} s of budget {a.oracle_budget or 'none'} s, longest call {orc['max_s']:.1f} s; "
                 f"rule 4 completed on {orc['r4_plans']} plans, cut on {orc['r4_cut']}")
    if a.start_compare and orc["cmp_eq"] + orc["cmp_amb"] == 0:
        rec.note("AC-4.21", "starting-policy plans at volume vs oracle",
                 f"no plan compared: {orc['cmp_cut']} cut at the budget, {orc['cmp_big']} over the oracle's search cap "
                 f"(s3lib.SEARCH_CAP); mismatches {orc['cmp_bad'][:3]}")
    elif a.start_compare:
        rec.ok("AC-4.21", f"starting-policy plans at volume == oracle on {orc['cmp_eq'] + orc['cmp_amb']} sampled plans "
               f"({orc['cmp_eq']} exact, {orc['cmp_amb']} ambiguous ties; {orc['cmp_cut']} cut at the budget, "
               f"{orc['cmp_big']} over the oracle's search cap)",
               not orc["cmp_bad"], "equal", orc["cmp_bad"][:3])
    changed = [p for p, t in hist.items() if ctx.get(p).text != t]
    rec.ok("AC-4.14", f"{len(hist)} (as_of, known < highest) summary reads unchanged at the end", not changed,
           "unchanged", changed[:3])
    H = ctx.m.H
    for d, kn in ((H // 2, H // 2), (H - LATE, H - 1), (H - 1, H)):
        t0 = time.time()
        g, p = fetch4(c, ctx.tok["ops"], limit=100, as_of=d, known=kn)
        want = ctx.m.view(d, kn).exposures4()
        rec.ok("AC-4.22", f"full walk limit 100 as_of {d} known {kn} at volume ({len(g)} exposures, "
               f"{time.time() - t0:.1f}s)", not p and g == want, "equal", p or diff_lists(g, want))
    probe = {("as_of", d): ctx.raw_reads(as_of=d, deps=False) for d in (0, 2, H // 3, H - LATE, H - 1)}
    probe.update({(d, kn): ctx.raw_reads(as_of=d, known=kn, deps=False) for d, kn in
                  ((2, 2), (H // 3, H // 2), (H - LATE, H - 3), (H - 1, H))})
    probe["now"] = ctx.raw_reads(deps=False)
    exps = [c.call("GET", "/_test/export", timeout=30) for _ in range(3)]
    r = max(exps, key=lambda x: x.ms)
    rec.ok("AC-4.22", "export at volume with history within 1 s (max of 3)",
           all(x.status == 200 for x in exps) and r.ms < 1000, "<1000 ms",
           f"{[round(x.ms) for x in exps]} ms, {len(r.text)} bytes")
    other = Ctx4(c)
    ri = c.call("POST", "/_test/import", raw=r.text, timeout=30)
    rec.ok("AC-4.22", "import at volume within 10 s -> 204", ri.status == 204 and ri.ms < 10000, "204 <10000 ms",
           f"{ri.status} {ri.ms:.0f} ms")
    after = {k: (ctx.raw_reads(deps=False) if k == "now" else
                 ctx.raw_reads(as_of=k[1], deps=False) if k[0] == "as_of" else
                 ctx.raw_reads(as_of=k[0], known=k[1], deps=False)) for k in probe}
    rec.ok("AC-4.20", "after import at volume: sampled as_of, (as_of, known) and current reads == exporter",
           after == probe, "equal", [k for k in probe if probe[k] != after[k]])
    if a.import_repeats > 1:
        more = [c.call("POST", "/_test/import", raw=r.text, timeout=30) for _ in range(a.import_repeats - 1)]
        ms = [round(ri.ms)] + [round(x.ms) for x in more]
        rec.ok("AC-4.22", f"import at volume repeated {len(ms)} times, each within 10 s -> 204",
               all(x.status == 204 for x in more) and max(ms) < 10000, "every one 204 <10000 ms",
               f"{ms} ms (max {max(ms)}, median {sorted(ms)[len(ms) // 2]})")
        print(f"import ms {ms}", flush=True)
    if a.container:
        subprocess.run(["docker", "kill", a.container], capture_output=True)
        subprocess.run(["docker", "start", a.container], capture_output=True)
        t = c.health_wait(60)
        rec.ok("AC-4.23", "SIGKILL restart at full volume: healthy within 60 s", t is not None and t <= 60, "<= 60 s", t)
        after = {k: (ctx.raw_reads(deps=False) if k == "now" else
                     ctx.raw_reads(as_of=k[1], deps=False) if k[0] == "as_of" else
                     ctx.raw_reads(as_of=k[0], known=k[1], deps=False)) for k in probe}
        rec.ok("AC-4.23", "after SIGKILL at volume: sampled as_of, (as_of, known) and current reads unchanged",
               after == probe, "equal", [k for k in probe if probe[k] != after[k]])
        rec.expect("AC-4.23", "last day still planned after restart", ctx.plan(a.days - 1, 5), 409, "already_planned")
        r = ctx.scan(deps[0][0], H - LATE, [])
        rec.expect("AC-4.23", "late scan window after restart (14 back) -> 200", r, 200)
    if a.keep_state:
        print(f"state kept (no final reset)\nrows {rec.counts()}", flush=True)
        if a.out:
            with open(a.out, "w", newline="\n") as f:
                f.write(f"# s4_load.py results (state kept)\n\nseed {a.seed}, days {a.days}, {CONC} in flight\n\n")
                f.write(rec.markdown() + "\n")
        return 1 if rec.counts()["FAIL"] else 0
    rr = c.call("POST", "/_test/reset", other.body, timeout=30)
    rec.ok("AC-4.22", "reset over full-volume state within 10 s", rr.status == 204 and rr.ms < 10000, "<10000 ms",
           f"{rr.status} {rr.ms:.0f} ms")
    slow = []
    for ep, n, med, p95, mx in c.latency_table():
        limit = 10000 if ep in ("POST /_test/reset", "POST /_test/import") else 1000
        rec.ok("AC-4.22", f"{ep}: n={n} median {med} p95 {p95} max {mx} ms", mx < limit, f"< {limit} ms", mx)
        if mx >= limit:
            slow.append(ep)
    print(f"\nrows {rec.counts()}  slow endpoints {slow}  total {time.time() - t_start:.0f}s")
    if a.out:
        os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
        with open(a.out, "w", newline="\n") as f:
            f.write(f"# s4_load.py results\n\nseed {a.seed}, days {a.days}, {CONC} in flight\n\n")
            f.write(rec.markdown() + "\n")
    return 1 if rec.counts()["FAIL"] else 0


def _no_log_post(ctx):
    """Ctx4.post without keeping every keyed request (the quarter sends tens of thousands)."""
    def post(path, body, who, k=None, nokey=False, raw=None):
        from s1lib import key
        kk = None if nokey else (k or key())
        if raw is not None:
            return ctx.c.call("POST", path, token=ctx.tok[who], key=kk, raw=raw)
        return ctx.c.call("POST", path, body, token=ctx.tok[who], key=kk)
    return post


if __name__ == "__main__":
    sys.exit(main())
