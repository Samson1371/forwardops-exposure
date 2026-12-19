#!/usr/bin/env python3
"""s2_ac.py - Verifier's own black-box checks for Exposure stage 2.

Usage (WSL):
  ~/harness-venv/bin/python verify/checks/s2_ac.py --base http://127.0.0.1:18080 \
      [--container NAME]        # SIGKILL/restart checks (AC-2.37)
      [--start-base URL]        # a second instance in the stage-2 starting-policy mode (AC-2.35)
      [--s1-base URL]           # the stage-1 service at stage-1-pass (AC-2.25 import from stage 1)
      [--groups g1,g2] [--seed N] [--seeds N] [--steps N] [--out verify/out/s2_ac.md]

Each group starts with POST /_test/reset. The earlier (stage-1) ACs are rechecked separately by
s1_ac.py --stage2-compat. Written from stage-1.md, stage-2.md and the PLAN.md ACs only.
"""
import argparse
import json
import os
import random
import subprocess
import sys
import time
import traceback
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s1lib import Client, Rec, key, diff_lists, strip_plain_eco  # noqa: E402
import s1lib  # noqa: E402
from s2lib import ECOS, Model2, Ver, parse, cmpv, gen_version, respell, inside, vsort  # noqa: E402
from s2_tables import VALID, INVALID, ORDER, long_versions  # noqa: E402


class SetupError(Exception):
    pass


def q(s):
    return urllib.parse.quote(s, safe="")


def reset_body(sfx, deps=None, teams=("t1", "t2")):
    if deps is None:
        deps = [("d1", "t1", 3, [0, 1, 2, 3, 4, 5, 6]), ("d2", "t1", 1, [0, 1, 2, 3, 4, 5, 6]),
                ("d3", "t2", 5, [0, 1, 2, 3, 4, 5, 6])]
    return {
        "teams": [{"team_id": t, "token": f"tok-{t}-{sfx}"} for t in teams],
        "deployments": [{"deployment_id": d, "team_id": t, "criticality": c, "windows": w}
                        for d, t, c, w in deps],
        "feed_token": f"tok-feed-{sfx}", "scanner_token": f"tok-scan-{sfx}", "ops_token": f"tok-ops-{sfx}",
    }


def E(eco, pkg, ver):
    """A package entry; eco None = the field is left out (plain)."""
    d = {"package": pkg, "version": ver}
    if eco is not None:
        d = {"ecosystem": eco, **d}
    return d


def eco_of(eco):
    return "plain" if eco is None else eco


def ALLW():
    return [0, 1, 2, 3, 4, 5, 6]


class Ctx2:
    def __init__(self, c, deps=None, teams=("t1", "t2")):
        self.c = c
        self.sfx = key()[2:10]
        self.body = reset_body(self.sfx, deps, teams)
        r = c.call("POST", "/_test/reset", self.body, timeout=15)
        if r.status != 204:
            raise SetupError(f"reset -> {r.short()}")
        self.m = Model2(self.body)
        self.tok = {"feed": self.body["feed_token"], "scanner": self.body["scanner_token"],
                    "ops": self.body["ops_token"]}
        for t in self.body["teams"]:
            self.tok[t["team_id"]] = t["token"]
        self.team_of = {d["deployment_id"]: d["team_id"] for d in self.body["deployments"]}

    def post(self, path, body, who, k=None, nokey=False, raw=None):
        kk = None if nokey else (k or key())
        if raw is not None:
            return self.c.call("POST", path, token=self.tok[who], key=kk, raw=raw)
        return self.c.call("POST", path, body, token=self.tok[who], key=kk)

    def get(self, path, who="ops"):
        return self.c.call("GET", path, token=self.tok[who])

    def release(self, eco, pkg, ver, day, k=None, who="feed"):
        b = {"package": pkg, "version": ver, "day": day}
        if eco is not None:
            b["ecosystem"] = eco
        r = self.post("/releases", b, who, k)
        if r.status == 201:
            self.m.release(eco_of(eco), pkg, ver, day)
        return r

    def advisory(self, aid, eco, pkg, ranges, sev=50, lik=100, day=0, k=None):
        b = {"advisory_id": aid, "package": pkg, "ranges": ranges, "severity": sev, "likelihood": lik, "day": day}
        if eco is not None:
            b["ecosystem"] = eco
        r = self.post("/advisories", b, "feed", k)
        if r.status == 201:
            self.m.advisory(aid, eco_of(eco), pkg, ranges, sev, lik, day)
        return r

    def exploited(self, aid, day, k=None):
        r = self.post(f"/advisories/{q(aid)}/exploited", {"day": day}, "feed", k)
        if r.status == 200:
            self.m.exploited(aid, day)
        return r

    def scan(self, did, day, entries, k=None):
        r = self.post(f"/deployments/{q(did)}/scans", {"day": day, "packages": entries}, "scanner", k)
        if r.status == 200:
            self.m.scan(did, day, entries)
        return r

    def change(self, did, day, crit=None, windows=None, k=None):
        b = {"day": day}
        if crit is not None:
            b["criticality"] = crit
        if windows is not None:
            b["windows"] = windows
        r = self.post(f"/deployments/{q(did)}/changes", b, "ops", k)
        if r.status == 200:
            self.m.change(did, day, crit, windows)
        return r

    def yank(self, eco, pkg, ver, day, k=None, who="feed"):
        b = {"package": pkg, "version": ver, "day": day}
        if eco is not None:
            b["ecosystem"] = eco
        r = self.post("/yanks", b, who, k)
        if r.status == 200:
            self.m.yank(eco_of(eco), pkg, ver, day)
        return r

    def freeze(self, did, frm, until, day, who="ops", k=None):
        r = self.post("/freezes", {"deployment_id": did, "from": frm, "until": until, "day": day}, who, k)
        if r.status == 201:
            self.m.freeze(did, frm, until, day)
        return r

    def plan(self, day, slots, k=None):
        r = self.post("/plans", {"day": day, "slots": slots}, "ops", k)
        if r.status == 201:
            self.m.plan(day, r.body)
        return r

    def tokens(self, body, k=None):
        r = self.post("/tokens", body, "ops", k)
        if r.status == 200:
            self.m.day(body["day"])
        return r

    def must(self, r, status, what):
        if r.status != status:
            raise SetupError(f"{what}: expected {status}, got {r.short()}")
        return r

    def exposures(self, who="ops", limit=500, dep=None, eco=None):
        return fetch_exposures(self.c, self.tok[who], limit=limit, dep=dep, eco=eco)

    def state_diff(self, teams=True, ecos=False):
        msgs = []
        got, probs = self.exposures()
        if probs:
            msgs.append("ops listing: " + "; ".join(probs))
        d = diff_lists(got, self.m.exposures())
        if d:
            msgs.append("ops exposures: " + d)
        if teams:
            for t in sorted(set(self.team_of.values())):
                g, p = self.exposures(who=t)
                d = diff_lists(g, self.m.exposures(team=t))
                if p or d:
                    msgs.append(f"team {t} exposures: {'; '.join(p)} {d}")
        if ecos:
            for e in ECOS:
                g, p = self.exposures(eco=e)
                d = diff_lists(g, self.m.exposures(eco=e))
                if p or d:
                    msgs.append(f"ecosystem {e} exposures: {'; '.join(p)} {d}")
        r = self.get("/summary")
        if r.status != 200 or r.body != self.m.summary():
            msgs.append(f"summary got {r.short()} expected {self.m.summary()}")
        return " | ".join(msgs)

    def dep_diff(self):
        out = []
        for did in self.team_of:
            r = self.get(f"/deployments/{q(did)}")
            want = {"deployment": self.m.deployment_view(did)}
            if r.status != 200 or r.body != want:
                out.append(f"{did}: got {r.short()[:200]} want {json.dumps(want)[:200]}")
        return "; ".join(out)

    def snapshot(self):
        exps, probs = self.exposures()
        return {"exposures": exps, "probs": probs, "summary": self.get("/summary").body,
                "deployments": {d: self.get(f"/deployments/{q(d)}").body for d in self.team_of},
                "advisories": {a: self.get(f"/advisories/{q(a)}").body for a in self.m.adv}}


def fetch_exposures(c, token, limit=500, dep=None, eco=None, max_pages=10000):
    out, problems, after = [], [], None
    for _ in range(max_pages):
        qq = {"limit": str(limit)}
        if dep is not None:
            qq["deployment_id"] = dep
        if eco is not None:
            qq["ecosystem"] = eco
        if after is not None:
            qq["after"] = after
        r = c.call("GET", "/exposures?" + urllib.parse.urlencode(qq), token=token)
        if r.status != 200 or not isinstance(r.body, dict):
            problems.append(f"page after={after}: {r.short()}")
            return out, problems
        page, hm = r.body.get("exposures"), r.body.get("has_more")
        if not isinstance(page, list) or not isinstance(hm, bool):
            problems.append(f"bad page shape: {r.short()}")
            return out, problems
        if len(page) > limit:
            problems.append(f"page has {len(page)} > limit {limit}")
        out.extend(page)
        if not hm:
            return out, problems
        if not page:
            problems.append("has_more true on an empty page")
            return out, problems
        after = f"{page[-1]['deployment_id']}/{page[-1]['advisory_id']}"
    problems.append("too many pages")
    return out, problems


def par(n, fn, items):
    with ThreadPoolExecutor(max_workers=n) as ex:
        return list(ex.map(fn, items))


# ----------------------------------------------------------------------------- AC-2.1 .. AC-2.5
def g_eco(c, rec, a):
    ctx = Ctx2(c)
    # AC-2.1 / AC-2.3 releases
    for eco in ECOS:
        r = ctx.release(eco, "libz", "1.0.0", 0)
        rec.ok("AC-2.1", f"release in {eco} -> 201 with ecosystem", r.status == 201 and r.body ==
               {"release": {"ecosystem": eco, "package": "libz", "version": "1.0.0", "day": 0}},
               f"201 ecosystem {eco}", r.short())
    r = ctx.release(None, "noeco", "1.0.0", 0)
    rec.ok("AC-2.1", "release without ecosystem -> plain, and the answer names it (AC-2.3)",
           r.status == 201 and r.body == {"release": {"ecosystem": "plain", "package": "noeco", "version": "1.0.0",
                                                      "day": 0}}, "201 ecosystem plain", r.short())
    rec.expect("AC-2.2", "same name, plain release again without field -> already_released",
               ctx.release("plain", "noeco", "1.0.0", 0), 409, "already_released")
    bad_vals = ["Plain", "WREN", "", "pip", " heron", "crane ", None, 1, True, ["plain"], {"e": "plain"}]
    for bv in bad_vals:
        b = {"ecosystem": bv, "package": "bad", "version": "1.0.0", "day": 0}
        rec.expect("AC-2.1", f"release ecosystem {bv!r} -> 422", ctx.post("/releases", b, "feed"), 422,
                   "validation_failed")
        b = {"advisory_id": "BAD", "ecosystem": bv, "package": "libz", "ranges": [{"introduced": None, "fixed": None}],
             "severity": 1, "likelihood": 1, "day": 0}
        rec.expect("AC-2.1", f"advisory ecosystem {bv!r} -> 422", ctx.post("/advisories", b, "feed"), 422,
                   "validation_failed")
        b = {"day": 0, "packages": [{"ecosystem": bv, "package": "libz", "version": "1.0.0"}]}
        rec.expect("AC-2.1", f"scan entry ecosystem {bv!r} -> 422", ctx.post("/deployments/d1/scans", b, "scanner"),
                   422, "validation_failed")
        b = {"ecosystem": bv, "package": "libz", "version": "1.0.0", "day": 0}
        rec.expect("AC-2.1", f"yank ecosystem {bv!r} -> 422", ctx.post("/yanks", b, "feed"), 422,
                   "validation_failed")
    # AC-2.2 identity: one name in two ecosystems
    r = ctx.scan("d1", 1, [E("wren", "libz", "1.0.0"), E("crane", "libz", "1.0.0"), E(None, "libz", "1.0.0")])
    rec.expect("AC-2.2", "scan lists libz in wren, crane and plain -> 200", r, 200)
    for dup in ([E("wren", "libz", "1.0.0"), E("wren", "libz", "1.0.0")],
                [E(None, "libz", "1.0.0"), E("plain", "libz", "1.0.0")],
                [E("heron", "libz", "1.0.0"), E("heron", "libz", "1.0.0")]):
        rec.expect("AC-2.2", f"scan with the same (ecosystem, name) twice {dup} -> 422",
                   ctx.post("/deployments/d2/scans", {"day": 1, "packages": dup}, "scanner"), 422, "validation_failed")
    ctx.must(ctx.release("crane", "only", "1.0", 1), 201, "rel")
    rec.expect("AC-2.2", "scan heron 'only' 1.0 released only in crane -> unknown_release",
               ctx.post("/deployments/d2/scans", {"day": 1, "packages": [E("heron", "only", "1.0")]}, "scanner"),
               409, "unknown_release")
    rec.expect("AC-2.2", "scan plain 'only' -> unknown_release",
               ctx.post("/deployments/d2/scans", {"day": 1, "packages": [E(None, "only", "1.0.0")]}, "scanner"),
               409, "unknown_release")
    rg = [{"introduced": None, "fixed": None}]
    r = ctx.advisory("AW", "wren", "libz", rg, 50, 10, 2)
    rec.ok("AC-2.3", "advisory POST answer carries ecosystem", r.status == 201 and r.body ==
           {"advisory": ctx.m.advisory_view("AW")}, ctx.m.advisory_view("AW"), r.short())
    r = ctx.get("/advisories/AW")
    rec.ok("AC-2.3", "advisory GET carries ecosystem", r.status == 200 and r.body ==
           {"advisory": ctx.m.advisory_view("AW")}, ctx.m.advisory_view("AW"), r.short())
    r = ctx.advisory("AP", None, "libz", rg, 50, 10, 2)
    rec.ok("AC-2.3", "advisory without ecosystem answers ecosystem plain", r.status == 201 and r.body ==
           {"advisory": ctx.m.advisory_view("AP")} and r.body["advisory"]["ecosystem"] == "plain",
           ctx.m.advisory_view("AP"), r.short())
    ctx.must(ctx.advisory("AH", "heron", "libz", rg, 50, 10, 2), 201, "adv")
    ex, _ = ctx.exposures()
    want = ctx.m.exposures()
    rec.ok("AC-2.2", "wren advisory opens only the wren libz exposure, plain only plain, heron none",
           ex == want and {(e["advisory_id"], e["ecosystem"]) for e in ex} == {("AW", "wren"), ("AP", "plain")},
           want, ex)
    rec.ok("AC-2.3", "exposure records carry ecosystem", all("ecosystem" in e for e in ex) and ex == want, want, ex)
    # AC-2.4 order of a deployment's packages
    for eco, p, v in [("wren", "b", "1.0.0"), ("crane", "z", "1"), ("crane", "a", "1"), ("plain", "a", "1.0.0"),
                      ("heron", "a-b", "1"), ("heron", "a1", "1"), ("heron", "a", "1"), ("heron", "a0", "1")]:
        ctx.must(ctx.release(eco, p, v, 3), 201, "rel")
    entries = [E("wren", "b", "1.0.0"), E("crane", "z", "1"), E("crane", "a", "1"), E(None, "a", "1.0.0"),
               E("heron", "a-b", "1"), E("heron", "a1", "1"), E("heron", "a", "1"), E("heron", "a0", "1"),
               E("wren", "libz", "1.0.0")]
    r = ctx.scan("d3", 3, entries)
    want = [[e["ecosystem"], e["package"]] for e in ctx.m.deployment_view("d3")["packages"]]
    got = [[e.get("ecosystem"), e.get("package")] for e in r.body["deployment"]["packages"]] if r.status == 200 else r.short()
    rec.ok("AC-2.4", "packages ordered by ecosystem name then package name (string order)", got == want, want, got)
    r = ctx.get("/deployments/d3")
    rec.ok("AC-2.3", "GET deployment: packages entries carry ecosystem, exact record",
           r.status == 200 and r.body == {"deployment": ctx.m.deployment_view("d3")},
           ctx.m.deployment_view("d3"), r.short())
    # AC-2.5 filter
    g_eco_filter(c, rec, a)


def g_eco_filter(c, rec, a):
    deps = [(f"d{i:02d}", "t1" if i < 8 else "t2", 1 + i % 5, ALLW()) for i in range(12)]
    ctx = Ctx2(c, deps=deps)
    rnd = random.Random(5)
    for eco in ECOS:
        for p in ("libz", "ssl"):
            ctx.must(ctx.release(eco, p, gen_version(eco, random.Random(1)) if eco != "plain" else "1.0.0", 0),
                     201, "rel")
    for i, (did, *_r) in enumerate(deps):
        ents = []
        for eco in ECOS:
            for p in ("libz", "ssl"):
                if rnd.random() < 0.6:
                    ents.append(E(eco, p, ctx.m.releases[(eco, p)][0].text))
        ctx.must(ctx.scan(did, 1, ents), 200, "scan")
    n = 0
    for eco in ECOS:
        for p in ("libz", "ssl"):
            for j in range(3):
                n += 1
                ctx.must(ctx.advisory(f"A{n:02d}", eco, p, [{"introduced": None, "fixed": None}], 10 * n % 100,
                                      1, 2), 201, "adv")
    for e in ECOS:
        g, p = ctx.exposures(eco=e, limit=7)
        w = ctx.m.exposures(eco=e)
        rec.ok("AC-2.5", f"ecosystem={e}: paged walk (limit 7) == only {e} exposures in order", not p and g == w,
               len(w), p or diff_lists(g, w))
        g, p = ctx.exposures(eco=e, who="t2", limit=3)
        w = ctx.m.exposures(eco=e, team="t2")
        rec.ok("AC-2.5", f"ecosystem={e} as team t2 (limit 3) == own {e} exposures", not p and g == w, len(w),
               p or diff_lists(g, w))
        g, p = ctx.exposures(eco=e, dep="d03", limit=2)
        w = ctx.m.exposures(eco=e, dep="d03")
        rec.ok("AC-2.5", f"ecosystem={e}&deployment_id=d03 == model", not p and g == w, len(w), p or diff_lists(g, w))
    allw = ctx.m.exposures(eco="heron")
    if len(allw) > 3:
        aft = f"{allw[1]['deployment_id']}/{allw[1]['advisory_id']}"
        r = ctx.get("/exposures?" + urllib.parse.urlencode({"ecosystem": "heron", "after": aft, "limit": 2}))
        rec.ok("AC-2.5", "ecosystem + after + limit: next two heron exposures, has_more true",
               r.status == 200 and r.body == {"exposures": allw[2:4], "has_more": len(allw) > 4}, allw[2:4],
               r.short()[:300])
    for bv in ["", "Plain", "pip", "plain ", "PLAIN", "x"]:
        r = ctx.get("/exposures?ecosystem=" + q(bv))
        rec.expect("AC-2.5", f"GET /exposures?ecosystem={bv!r} -> 422", r, 422, "validation_failed")
    # ruling A17: the ecosystem value check (422) comes before deployment_id existence/ownership (404)
    rec.expect("AC-2.5", "A17: invalid ecosystem + unknown deployment_id -> 422",
               ctx.get("/exposures?ecosystem=Plain&deployment_id=nope"), 422, "validation_failed")
    rec.expect("AC-2.5", "A17: invalid ecosystem + another team's deployment (team t1) -> 422",
               ctx.get("/exposures?ecosystem=x&deployment_id=d10", who="t1"), 422, "validation_failed")
    rec.expect("AC-2.5", "valid ecosystem + unknown deployment_id -> 404",
               ctx.get("/exposures?ecosystem=wren&deployment_id=nope"), 404, "not_found")
    rec.expect("AC-2.5", "valid ecosystem + another team's deployment (team t1) -> 404",
               ctx.get("/exposures?ecosystem=wren&deployment_id=d10", who="t1"), 404, "not_found")
    r = ctx.get("/exposures?ecosystem=wren&ecosystem=wren")
    rec.note("AC-2.5", "repeated ecosystem parameter (not specified)", r.short()[:120])


# ----------------------------------------------------------------------------- AC-2.6 .. AC-2.16
def g_vvalid(c, rec, a):
    ctx = Ctx2(c)
    n = 0
    for eco in ECOS:
        for v in VALID[eco]:
            n += 1
            r = ctx.release(eco, f"v{n}", v, 0)
            rec.ok("AC-2.6", f"{eco} valid {v!r}: release -> 201, text kept", r.status == 201 and
                   r.body == {"release": {"ecosystem": eco, "package": f"v{n}", "version": v, "day": 0}}, 201, r.short())
    for eco, v, ok in long_versions():
        n += 1
        r = ctx.release(eco, f"v{n}", v, 0)
        rec.expect("AC-2.6", f"{eco} {len(v)}-char version: release -> {'201' if ok else '422'}", r,
                   201 if ok else 422, None if ok else "validation_failed")
    # invalid text at every surface that takes a version
    ctx.must(ctx.release("heron", "base", "1.0", 0), 201, "rel")
    for eco in ECOS:
        ctx.must(ctx.release(eco, "surf", {"plain": "1.0.0", "wren": "1.0.0", "heron": "1.0", "crane": "1.0"}[eco], 0),
                 201, "rel")
    bad_list = [(eco, v) for eco in ECOS for v in INVALID[eco]] + \
               [(eco, v) for eco, v, ok in long_versions() if not ok] + \
               [(eco, v) for eco in ECOS for v in (None, 1, 1.0, ["1.0.0"], True)]
    for eco, v in bad_list:
        if v is None:   # null is a valid (open) range bound; only the other surfaces refuse it
            rr = [ctx.post("/releases", {"ecosystem": eco, "package": "inv", "version": v, "day": 0}, "feed"),
                  ctx.post("/yanks", {"ecosystem": eco, "package": "surf", "version": v, "day": 0}, "feed"),
                  ctx.post("/deployments/d1/scans", {"day": 0, "packages": [E(eco, "surf", v)]}, "scanner")]
            bad = [f"{s}: {r.short()[:90]}" for s, r in zip(("release", "yank", "scan"), rr)
                   if r.status != 422 or r.code() != "validation_failed"]
            rec.ok("AC-2.6", f"{eco} version null -> 422 at release, yank, scan", not bad, "422 x3", bad)
            continue
        rr = [ctx.post("/releases", {"ecosystem": eco, "package": "inv", "version": v, "day": 0}, "feed"),
              ctx.post("/yanks", {"ecosystem": eco, "package": "surf", "version": v, "day": 0}, "feed"),
              ctx.post("/deployments/d1/scans", {"day": 0, "packages": [E(eco, "surf", v)]}, "scanner"),
              ctx.post("/advisories", {"advisory_id": "INV", "ecosystem": eco, "package": "surf", "day": 0,
                                       "ranges": [{"introduced": v, "fixed": None}], "severity": 1, "likelihood": 1},
                       "feed"),
              ctx.post("/advisories", {"advisory_id": "INV", "ecosystem": eco, "package": "surf", "day": 0,
                                       "ranges": [{"introduced": None, "fixed": v}], "severity": 1, "likelihood": 1},
                       "feed")]
        bad = [f"{s}: {r.short()[:90]}" for s, r in zip(("release", "yank", "scan", "range introduced",
                                                           "range fixed"), rr) if r.status != 422 or
               r.code() != "validation_failed"]
        rec.ok("AC-2.6", f"{eco} invalid {v!r} -> 422 at release, yank, scan, both range bounds", not bad,
               "422 x5", bad)
    # a valid version of one ecosystem is not one of another: checked against the advisory's ecosystem
    for eco, v in [("plain", "2.0"), ("heron", "1.0.0-rc.1"), ("wren", "1:1.0"), ("plain", "1.0.0-1"),
                   ("crane", "1!0"), ("heron", "1~rc1"), ("wren", "1.0")]:
        r = ctx.post("/advisories", {"advisory_id": "X", "ecosystem": eco, "package": "surf", "day": 0,
                                     "ranges": [{"introduced": v, "fixed": None}], "severity": 1, "likelihood": 1},
                     "feed")
        rec.expect("AC-2.6", f"range bound {v!r} checked in the advisory's ecosystem {eco} -> 422", r, 422,
                   "validation_failed")
    # range bounds in a non-plain ecosystem at 64 chars accepted
    for eco, v, ok in long_versions():
        if ok:
            n += 1
            r = ctx.advisory(f"L{n}", eco, "surf", [{"introduced": v, "fixed": None}], 1, 1, 0)
            rec.expect("AC-2.6", f"{eco} 64-char range bound accepted", r, 201)
    d = ctx.state_diff()
    rec.ok("AC-2.6", "refused requests changed nothing (state == model)", not d, "equal", d)


def g_vorder(c, rec, a):
    """Order and same-version through ranges (introduced < fixed) and already_released."""
    ctx = Ctx2(c)
    n = 0
    tags = {"plain": "AC-2.7", "wren": "AC-2.9", "heron": "AC-2.11", "crane": "AC-2.13"}
    for eco in ECOS:
        wrong, wrong_rng, wrong_same = [], [], []
        for x, y, want in ORDER[eco]:
            n += 1
            r1 = ctx.post("/advisories", {"advisory_id": f"O{n}a", "ecosystem": eco, "package": "ord", "day": 0,
                                          "ranges": [{"introduced": x, "fixed": y}], "severity": 1, "likelihood": 1},
                          "feed")
            r2 = ctx.post("/advisories", {"advisory_id": f"O{n}b", "ecosystem": eco, "package": "ord", "day": 0,
                                          "ranges": [{"introduced": y, "fixed": x}], "severity": 1, "likelihood": 1},
                          "feed")
            e1, e2 = (201 if want < 0 else 422), (201 if want > 0 else 422)
            if r1.status != e1 or r2.status != e2:
                msg = f"{x!r} vs {y!r} (want {want}): [{x},{y}) -> {r1.status}, [{y},{x}) -> {r2.status}"
                wrong.append(msg)
                wrong_rng.append(msg)
            p = f"same{n}"
            ra = ctx.release(eco, p, x, 0)
            rb = ctx.post("/releases", {"ecosystem": eco, "package": p, "version": y, "day": 0}, "feed")
            eb = (409, "already_released") if want == 0 else (201, None)
            if ra.status != 201 or rb.status != eb[0] or (eb[1] and rb.code() != eb[1]):
                msg = f"release {x!r} then {y!r}: {ra.status}, {rb.short()[:80]} (want {eb})"
                wrong.append(msg)
                wrong_same.append(msg)
        rec.ok(tags[eco], f"{eco}: {len(ORDER[eco])} spec-table pairs ordered as the spec says "
               f"(range accept/refuse both ways, already_released iff same version)", not wrong, "all", wrong[:6])
        rec.ok("AC-2.14", f"{eco}: already_released exactly when the same version (any spelling)",
               not wrong_same, "all", wrong_same[:4])
        rec.ok("AC-2.15", f"{eco}: introduced must be older than fixed in the ecosystem order (same -> 422)",
               not wrong_rng, "all", wrong_rng[:4])
    # fuzz: random pairs, ordered by the oracle
    rnd = random.Random(a.seed)
    for eco in ECOS:
        wrong, cnt = [], 0
        for i in range(a.fuzz):
            x, y = gen_version(eco, rnd), gen_version(eco, rnd)
            if rnd.random() < 0.25:
                y = respell(eco, x, rnd) or y
            want = cmpv(eco, x, y)
            n += 1
            cnt += 1
            r = ctx.post("/advisories", {"advisory_id": f"F{n}", "ecosystem": eco, "package": "fz", "day": 0,
                                         "ranges": [{"introduced": x, "fixed": y}], "severity": 1, "likelihood": 1},
                         "feed")
            if r.status != (201 if want < 0 else 422):
                wrong.append(f"[{x!r}, {y!r}) oracle {want} -> {r.status}")
        rec.ok(tags[eco], f"{eco}: {cnt} random pairs ordered as the oracle (range accept/refuse)", not wrong,
               "all", wrong[:6])
    # membership: one deployment per running version, advisories with random ranges -> exposures
    rnd = random.Random(a.seed + 1)
    for eco in ECOS:
        pool = []
        while len(pool) < 8:
            v = gen_version(eco, rnd)
            if not any(cmpv(eco, v, p) == 0 for p in pool):
                pool.append(v)
        deps = [(f"m{i}", "t1", 1, ALLW()) for i in range(8)]
        cx = Ctx2(c, deps=deps)
        for v in pool:
            cx.must(cx.release(eco, "mem", v, 0), 201, "rel")
        for i, v in enumerate(pool):
            sv = respell(eco, v, rnd) if rnd.random() < 0.4 else None
            cx.must(cx.scan(f"m{i}", 0, [E(eco, "mem", sv or v)]), 200, "scan")
        allv = vsort([Ver(eco, v) for v in pool])
        for j in range(12):
            rg = []
            for _ in range(rnd.randint(1, 2)):
                lo, hi = sorted(rnd.sample(range(len(allv)), 2))
                intro = None if rnd.random() < 0.25 else allv[lo].text
                fixed = None if rnd.random() < 0.2 else allv[hi].text
                if intro is not None and rnd.random() < 0.3:
                    intro = respell(eco, intro, rnd) or intro
                rg.append({"introduced": intro, "fixed": fixed})
            cx.must(cx.advisory(f"M{j}", eco, "mem", rg, 50, 1, 1), 201, "adv")
        d = cx.state_diff(teams=False)
        rec.ok("AC-2.15", f"{eco}: range membership in ecosystem order (8 versions x 12 advisories) == model",
               not d, "equal", d)


def g_text(c, rec, a):
    ctx = Ctx2(c)
    m = ctx.must
    m(ctx.release("heron", "libz", "2.0", 0), 201, "rel")
    m(ctx.release("heron", "libz", "2.1", 0), 201, "rel")
    m(ctx.release("heron", "libz", "3", 0), 201, "rel")
    m(ctx.release("crane", "ssl", "1.2", 0), 201, "rel")
    m(ctx.release("crane", "ssl", "1.3-1", 0), 201, "rel")
    m(ctx.release("wren", "w", "1.0.0-rc.1+b7", 0), 201, "rel")
    m(ctx.release("wren", "w", "1.0.0", 0), 201, "rel")
    r = ctx.scan("d1", 1, [E("heron", "libz", "2.0.0"), E("crane", "ssl", "0:1.02-0"), E("wren", "w", "1.0.0-rc.1")])
    rec.ok("AC-2.14", "scan of same versions written differently -> 200 (released by same version)",
           r.status == 200, 200, r.short())
    rec.ok("AC-2.16", "deployment packages keep the scan's text", r.status == 200 and r.body ==
           {"deployment": ctx.m.deployment_view("d1")}, ctx.m.deployment_view("d1"), r.short())
    rg = [{"introduced": "1.0.0.0", "fixed": "2.1"}]
    m(ctx.advisory("AH", "heron", "libz", rg, 95, 1, 2), 201, "adv")
    m(ctx.advisory("AC", "crane", "ssl", [{"introduced": "1.2-0", "fixed": "1.3"}], 75, 1, 2), 201, "adv")
    m(ctx.advisory("AW", "wren", "w", [{"introduced": None, "fixed": "1.0.0+zz"}], 45, 1, 2), 201, "adv")
    r = ctx.get("/advisories/AH")
    rec.ok("AC-2.16", "ranges kept as published", r.status == 200 and r.body["advisory"]["ranges"] == rg, rg, r.short())
    ex1, _ = ctx.exposures()
    rec.ok("AC-2.16", "exposure versions as the latest scan wrote them", ex1 == ctx.m.exposures(), ctx.m.exposures(), ex1)
    r = ctx.scan("d1", 5, [E("heron", "libz", "0!2.0"), E("crane", "ssl", "1.2"), E("wren", "w", "1.0.0-rc.1+b7")])
    ex2, _ = ctx.exposures()
    same = {(e["advisory_id"], e["opened_day"], e["fix_by"]) for e in ex1} == \
        {(e["advisory_id"], e["opened_day"], e["fix_by"]) for e in ex2}
    rec.ok("AC-2.16", "respelling-only scan: exposure text updated; opened_day and fix_by unchanged",
           ex2 == ctx.m.exposures() and same and {e["version"] for e in ex2} == {"0!2.0", "1.2", "1.0.0-rc.1+b7"},
           ctx.m.exposures(), ex2)
    r = ctx.get("/deployments/d1")
    rec.ok("AC-2.16", "deployment record after respelling", r.status == 200 and r.body ==
           {"deployment": ctx.m.deployment_view("d1")}, ctx.m.deployment_view("d1"), r.short())
    # yank by a different spelling answers the release text
    r = ctx.yank("heron", "libz", "2.1.0.0", 6)
    rec.ok("AC-2.21", "yank '2.1.0.0' of heron libz released as '2.1' -> 200 names '2.1'", r.status == 200 and
           r.body == {"yank": {"ecosystem": "heron", "package": "libz", "version": "2.1", "day": 6}},
           "2.1", r.short())
    r = ctx.plan(7, 10)
    ups = r.body["plan"]["upgrades"] if r.status == 201 else None
    v = ctx.m.check_plan(7, 10, ups) if ups is not None else ["no plan"]
    rec.ok("AC-2.18", "plan after a yank by another spelling: legal and full", not v, "no violation", v[:4])
    rec.ok("AC-2.22", "no upgrade to the yanked heron libz 2.1 (any spelling)",
           ups is not None and not any(u["ecosystem"] == "heron" and u["package"] == "libz" and
                                       cmpv("heron", u["version"], "2.1") == 0 for u in ups), "none", ups)
    for nmsg in ctx.m.text_notes(ups):
        rec.note("AC-2.20", "upgrade text differs from the release text (A11)", nmsg)
    rec.ok("AC-2.20", "plan record: upgrades carry deployment_id, ecosystem, package, version",
           r.status == 201 and set(r.body.get("plan", {})) == {"day", "slots", "upgrades"} and
           all(set(u) == {"deployment_id", "ecosystem", "package", "version"} for u in ups or []),
           "shape", r.short())


# ----------------------------------------------------------------------------- AC-2.17 .. AC-2.20
def plan_check(ctx, rec, day, slots, label, start=False):
    r = ctx.plan(day, slots)
    if r.status != 201:
        rec.add("AC-2.20", f"{label}: plan -> 201", "FAIL", 201, r.short())
        return None
    ups = r.body["plan"]["upgrades"]
    rec.ok("AC-2.20", f"{label}: plan record shape", r.body["plan"].get("day") == day and
           r.body["plan"].get("slots") == slots and isinstance(ups, list), "day, slots, upgrades", r.short()[:200])
    v = ctx.m.check_plan(day, slots, ups)
    r3 = [x for x in v if x.startswith("rule 3")]
    r4 = [x for x in v if x.startswith("rule 4")]
    rec.ok("AC-2.18", f"{label}: rule 3 (legal, slots counted)", not r3, "no violation", r3[:4])
    rec.ok("AC-2.19", f"{label}: rule 4 (full)", not r4, "no violation", r4[:4])
    for nmsg in ctx.m.text_notes(ups):
        rec.note("AC-2.20", f"{label}: upgrade text differs from release text (A11)", nmsg)
    if start:
        want = ctx.m.start_plan(day, slots)
        got = {(u["deployment_id"], u["ecosystem"], u["package"], u["version"]) for u in ups}
        rec.ok("AC-2.35", f"{label}: == stage-2 starting policy", got == want, sorted(want)[:6],
               f"missing {sorted(want - got)[:4]} extra {sorted(got - want)[:4]}")
    return ups


def slot_world(c, start=False):
    deps = [(f"d{i}", "t1", 1 + i % 5, ALLW()) for i in range(1, 9)]
    ctx = Ctx2(c, deps=deps)
    m = ctx.must
    for v in ("1.0", "2.0", "2.1"):
        m(ctx.release("heron", "libz", v, 0), 201, "rel")
    for v in ("1.0", "2.0"):
        m(ctx.release("crane", "libz", v, 0), 201, "rel")
    for v in ("1.0.0", "2.0.0"):
        m(ctx.release(None, "libz", v, 0), 201, "rel")
        m(ctx.release("wren", "libz", v, 0), 201, "rel")
    for i in range(1, 9):
        m(ctx.scan(f"d{i}", 1, [E("heron", "libz", "1.0.0" if i % 2 else "1"), E("crane", "libz", "1.0"),
                                E(None, "libz", "1.0.0"), E("wren", "libz", "1.0.0")]), 200, "scan")
    rg = lambda f: [{"introduced": None, "fixed": f}]  # noqa: E731
    m(ctx.advisory("H", "heron", "libz", rg("2.0"), 90, 1, 2), 201, "adv")
    m(ctx.advisory("H2", "heron", "libz", [{"introduced": "2.0", "fixed": "2.0.1"}], 95, 1, 2), 201, "adv")
    m(ctx.advisory("C", "crane", "libz", rg("2.0"), 70, 1, 2), 201, "adv")
    m(ctx.advisory("P", None, "libz", rg("2.0.0"), 60, 1, 2), 201, "adv")
    m(ctx.advisory("W", "wren", "libz", rg("2.0.0"), 30, 1, 2), 201, "adv")
    return ctx


def g_slots(c, rec, a):
    for slots in (0, 1, 2, 3, 4, 5, 9, 12, 1000):
        ctx = slot_world(c)
        ups = plan_check(ctx, rec, 3, slots, f"slot world, slots {slots}")
        if ups is None:
            continue
        used = ctx.m.slots_used([(u["deployment_id"], u["ecosystem"], u["package"], Ver(u["ecosystem"], u["version"]))
                                 for u in ups if parse(u["ecosystem"], u["version"])])
        plain = [u for u in ups if u["ecosystem"] == "plain"]
        rec.ok("AC-2.17", f"slots {slots}: {len(ups)} upgrades take {used} slots ({len(plain)} plain) <= {slots}",
               used <= slots, f"<= {slots}", used)
    # same version, different texts, must still share one slot (counted by version, not text)
    ctx = slot_world(c)
    ctx.must(ctx.release("heron", "libz", "2.0.1", 2), 201, "rel")
    ups = plan_check(ctx, rec, 3, 1, "slot world with 2.0.1, slots 1")
    if ups is not None:
        hv = {u["version"] for u in ups if u["ecosystem"] == "heron"}
        rec.note("AC-2.17", "slots 1: heron upgrades chosen", f"{len(ups)} upgrades, heron versions {sorted(hv)}")


def g_yank(c, rec, a):
    ctx = Ctx2(c)
    m = ctx.must
    for v in ("1.0", "2.0", "2.1", "3.0"):
        m(ctx.release("heron", "libz", v, 0), 201, "rel")
    m(ctx.release(None, "libz", "2.0.0", 0), 201, "rel")
    b = {"ecosystem": "heron", "package": "libz", "version": "2.0", "day": 1}
    for who in ("ops", "scanner", "t1"):
        rec.expect("AC-2.21", f"POST /yanks as {who} -> 403", ctx.post("/yanks", b, who), 403, "forbidden")
    rec.expect("AC-2.21", "POST /yanks without token -> 401", c.call("POST", "/yanks", b, key=key()), 401,
               "unauthenticated")
    rec.expect("AC-2.21", "POST /yanks without Idempotency-Key -> 422", ctx.post("/yanks", b, "feed", nokey=True), 422,
               "validation_failed")
    rec.expect("AC-2.21", "POST /yanks with a 201-char key -> 422", ctx.post("/yanks", b, "feed", k="k" * 201), 422,
               "validation_failed")
    for desc, bb in [("missing day", {k: v for k, v in b.items() if k != "day"}),
                     ("missing version", {k: v for k, v in b.items() if k != "version"}),
                     ("missing package", {k: v for k, v in b.items() if k != "package"}),
                     ("extra field", dict(b, note="x")), ("day -1", dict(b, day=-1)), ("day 1.5", dict(b, day=1.5)),
                     ("day true", dict(b, day=True)), ("bad package name", dict(b, package="Libz")),
                     ("version 2.0 in plain", dict(b, ecosystem="plain"))]:
        rec.expect("AC-2.21", f"yank body {desc} -> 422", ctx.post("/yanks", bb, "feed"), 422, "validation_failed")
    rec.expect("AC-2.21", "yank of a version never released -> 409 unknown_release",
               ctx.yank("heron", "libz", "2.2", 1), 409, "unknown_release")
    rec.expect("AC-2.21", "yank '1.0.0' of heron libz released as '1.0' -> 200",
               ctx.yank("heron", "libz", "1.0.0", 1), 200)
    rec.expect("AC-2.21", "yank of crane libz (never released in crane) -> unknown_release",
               ctx.yank("crane", "libz", "2.0", 1), 409, "unknown_release")
    k1 = key()
    r1 = ctx.yank("heron", "libz", "2.0.0", 2, k=k1)
    rec.ok("AC-2.21", "yank '2.0.0' -> 200 naming the release as released ('2.0')", r1.status == 200 and r1.body ==
           {"yank": {"ecosystem": "heron", "package": "libz", "version": "2.0", "day": 2}}, "2.0", r1.short())
    r = ctx.post("/yanks", {"ecosystem": "heron", "package": "libz", "version": "2.0.0", "day": 2}, "feed", k1)
    rec.ok("AC-2.21", "replay same key same body -> same response", (r.status, r.text) == (r1.status, r1.text),
           r1.short(), r.short())
    rec.expect("AC-2.21", "same key, different body -> 409 idempotency_key_reuse",
               ctx.post("/yanks", {"ecosystem": "heron", "package": "libz", "version": "2.1", "day": 2}, "feed", k1),
               409, "idempotency_key_reuse")
    rec.expect("AC-2.21", "same key, other path -> 409 idempotency_key_reuse",
               ctx.post("/releases", {"ecosystem": "heron", "package": "libz", "version": "9", "day": 2}, "feed", k1),
               409, "idempotency_key_reuse")
    rec.expect("AC-2.21", "yank '0!2.0' (same version, new key) -> 409 already_yanked",
               ctx.yank("heron", "libz", "0!2.0", 2), 409, "already_yanked")
    rec.expect("AC-2.21", "yank '2.0' again -> 409 already_yanked", ctx.yank("heron", "libz", "2.0", 3), 409,
               "already_yanked")
    rec.expect("AC-2.21", "plain libz 2.0.0 is another package: yank -> 200", ctx.yank(None, "libz", "2.0.0", 3), 200)
    rec.expect("AC-2.21", "stale day before state check (unknown release, day 1) -> 409 stale_time",
               ctx.yank("heron", "libz", "9.9", 1), 409, "stale_time")
    rec.expect("AC-2.21", "stale day before already_yanked -> 409 stale_time",
               ctx.yank("heron", "libz", "2.0", 1), 409, "stale_time")
    rk = key()
    rr = ctx.yank("heron", "libz", "7.0", 3, k=rk)
    rec.expect("AC-2.21", "refusal unknown_release", rr, 409, "unknown_release")
    ctx.must(ctx.release("heron", "libz", "7.0", 4), 201, "rel")
    r = ctx.post("/yanks", {"ecosystem": "heron", "package": "libz", "version": "7.0", "day": 3}, "feed", rk)
    rec.ok("AC-2.21", "replay of a stored refusal returns the refusal even after the release exists",
           (r.status, r.text) == (rr.status, rr.text), rr.short(), r.short())
    # effect
    deps = [("d1", "t1", 3, ALLW()), ("d2", "t1", 1, ALLW()), ("d3", "t2", 5, ALLW())]
    ctx = Ctx2(c, deps=deps)
    for v in ("1.0", "2.0", "3.0"):
        m = ctx.must
        m(ctx.release("crane", "libz", v, 0), 201, "rel")
    m(ctx.scan("d1", 0, [E("crane", "libz", "1.0")]), 200, "scan")
    m(ctx.scan("d2", 0, [E("crane", "libz", "1.0")]), 200, "scan")
    m(ctx.advisory("A", "crane", "libz", [{"introduced": None, "fixed": "2.0"}], 90, 1, 0), 201, "adv")
    before = ctx.snapshot()
    m(ctx.yank("crane", "libz", "2.0", 0), 200, "yank")   # same day: the highest day does not move
    rec.ok("AC-2.22", "a yank changes no exposure, summary, deployment or advisory", ctx.snapshot() == before,
           "unchanged", "changed")
    ups = plan_check(ctx, rec, 1, 5, "after yank of 2.0 (3.0 left)")
    rec.ok("AC-2.22", "plan moves to 3.0, never to yanked 2.0",
           ups is not None and all(cmpv("crane", u["version"], "2.0") != 0 for u in ups), "no 2.0", ups)
    m(ctx.yank("crane", "libz", "3.0-0", 2), 200, "yank")
    ups = plan_check(ctx, rec, 2, 5, "after yank of 2.0 and 3.0")
    rec.ok("AC-2.22", "nothing left to upgrade to: empty plan", ups == [], [], ups)
    r = ctx.scan("d3", 3, [E("crane", "libz", "2.0")])
    rec.expect("AC-2.22", "a scan may still report a yanked release -> 200", r, 200)
    d = ctx.state_diff()
    rec.ok("AC-2.22", "exposure from a yanked running version opens as usual (state == model)", not d, "equal", d)
    m(ctx.release("crane", "libz", "3.1", 4), 201, "rel")
    ups = plan_check(ctx, rec, 4, 5, "new release 3.1 after yanks")


def g_freeze(c, rec, a):
    deps = [("d1", "t1", 3, ALLW()), ("d2", "t1", 1, ALLW()), ("d3", "t2", 5, ALLW()), ("d4", "t2", 2, [5])]
    ctx = Ctx2(c, deps=deps)
    b = {"deployment_id": "d1", "from": 12, "until": 15, "day": 10}
    for who in ("feed", "scanner"):
        rec.expect("AC-2.23", f"POST /freezes as {who} -> 403", ctx.post("/freezes", b, who), 403, "forbidden")
    rec.expect("AC-2.23", "no token -> 401", c.call("POST", "/freezes", b, key=key()), 401, "unauthenticated")
    rec.expect("AC-2.23", "team t2 freezing t1's d1 -> 404", ctx.post("/freezes", b, "t2"), 404, "not_found")
    rec.expect("AC-2.23", "unknown deployment -> 404", ctx.post("/freezes", dict(b, deployment_id="nope"), "ops"), 404,
               "not_found")
    rec.expect("AC-2.23", "missing Idempotency-Key -> 422", ctx.post("/freezes", b, "t1", nokey=True), 422,
               "validation_failed")
    for desc, bb in [("from < day", dict(b, **{"from": 9})), ("until < from", dict(b, until=11)),
                     ("from -1", dict(b, **{"from": -1}, day=0)), ("until 15.0", dict(b, until=15.0)),
                     ("from '12'", dict(b, **{"from": "12"})), ("until null", dict(b, until=None)),
                     ("from true", dict(b, **{"from": True})), ("missing until", {k: v for k, v in b.items() if k != "until"}),
                     ("missing from", {k: v for k, v in b.items() if k != "from"}),
                     ("missing day", {k: v for k, v in b.items() if k != "day"}),
                     ("missing deployment_id", {k: v for k, v in b.items() if k != "deployment_id"}),
                     ("extra field", dict(b, reason="x")), ("deployment_id 5", dict(b, deployment_id=5)),
                     ("bad deployment_id", dict(b, deployment_id="a b"))]:
        rec.expect("AC-2.23", f"freeze body {desc} -> 422", ctx.post("/freezes", bb, "ops"), 422, "validation_failed")
    rec.expect("AC-2.23", "422 body before 404 unknown deployment",
               ctx.post("/freezes", {"deployment_id": "nope", "from": 1, "until": 0, "day": 1}, "ops"), 422,
               "validation_failed")
    k1 = key()
    r1 = ctx.freeze("d1", 12, 15, 10, who="t1", k=k1)
    rec.ok("AC-2.23", "team t1 freezes own d1 -> 201 record", r1.status == 201 and r1.body ==
           {"freeze": {"deployment_id": "d1", "from": 12, "until": 15, "day": 10}}, "201", r1.short())
    rec.expect("AC-2.23", "from == day and until == from -> 201", ctx.freeze("d2", 10, 10, 10, who="ops"), 201)
    rec.expect("AC-2.23", "ops freezes t2's d3 -> 201", ctx.freeze("d3", 20, 20, 10, who="ops"), 201)
    r = ctx.post("/freezes", {"deployment_id": "d1", "from": 12, "until": 15, "day": 10}, "t1", k1)
    rec.ok("AC-2.23", "replay same key -> same 201", (r.status, r.text) == (r1.status, r1.text), r1.short(), r.short())
    rec.expect("AC-2.23", "same key other body -> idempotency_key_reuse",
               ctx.post("/freezes", {"deployment_id": "d2", "from": 12, "until": 15, "day": 10}, "t1", k1), 409,
               "idempotency_key_reuse")
    r = ctx.post("/freezes", {"deployment_id": "d3", "from": 12, "until": 15, "day": 10}, "t2", k1)
    rec.expect("AC-2.23", "same key used by team t2 (keys scoped per team) -> its own 201", r, 201)
    if r.status == 201:
        ctx.m.freeze("d3", 12, 15, 10)
    rec.expect("AC-2.23", "stale day -> 409 stale_time", ctx.freeze("d2", 12, 15, 9), 409, "stale_time")
    rec.expect("AC-2.23", "stale day before unknown deployment (A12) -> 409 stale_time",
               ctx.post("/freezes", {"deployment_id": "nope", "from": 12, "until": 15, "day": 9}, "ops"), 409,
               "stale_time")
    rec.expect("AC-2.23", "stale day before another team's deployment (A12) -> 409 stale_time",
               ctx.post("/freezes", {"deployment_id": "d1", "from": 12, "until": 15, "day": 9}, "t2"), 409,
               "stale_time")
    # effect on plans
    m = ctx.must
    for v in ("1.0.0", "2.0.0"):
        m(ctx.release("wren", "libz", v, 10), 201, "rel")
    for d in ("d1", "d2", "d3", "d4"):
        m(ctx.scan(d, 10, [E("wren", "libz", "1.0.0")]), 200, "scan")
    m(ctx.advisory("A", "wren", "libz", [{"introduced": None, "fixed": "2.0.0"}], 90, 1, 10), 201, "adv")
    m(ctx.freeze("d2", 13, 14, 10), 201, "freeze")   # overlaps d1's? no; d2 frozen 13-14 (and 10)
    m(ctx.freeze("d1", 14, 16, 10, who="t1"), 201, "freeze")  # overlaps d1's 12-15
    expect_frozen = {10: {"d2"}, 11: set(), 12: {"d1", "d3"}, 13: {"d1", "d2", "d3"}, 14: {"d1", "d2", "d3"},
                     15: {"d1", "d3"}, 16: {"d1"}, 17: set(), 19: set(), 20: {"d3"}}
    for day in sorted(expect_frozen):
        ups = plan_check(ctx, rec, day, 1000, f"freeze plan day {day}")
        if ups is None:
            continue
        got = {u["deployment_id"] for u in ups}
        win = {d for d, *_r in deps if day % 7 in ctx.m.deps[d]["windows"]}
        exp = win - expect_frozen[day]
        rec.ok("AC-2.24", f"day {day}: upgrades exactly on in-window, not frozen deployments", got == exp,
               sorted(exp), sorted(got))
    # a freeze posted for a later day (A13) applies; posted after the plan day it cannot (day order)
    r = ctx.freeze("d4", 26, 26, 21)
    rec.expect("AC-2.24", "freeze d4 for day 26 posted on day 21", r, 201)
    ups = plan_check(ctx, rec, 26, 10, "day 26 (d4 window 5, frozen)")
    rec.ok("AC-2.24", "d4 frozen on day 26 despite its window", ups is not None and
           not any(u["deployment_id"] == "d4" for u in ups), "no d4", ups)
    r = ctx.post("/freezes", {"deployment_id": "d1", "from": 12, "until": 15, "day": 10}, "t1", k1)
    rec.ok("AC-2.23", "day-10 freeze repeated on day 26: replay recognised before stale_time",
           (r.status, r.text) == (r1.status, r1.text), r1.short(), r.short())


# ----------------------------------------------------------------------------- random model worlds
def random_world(c, rec, seed, steps, start=False, tag=None):
    rnd = random.Random(seed)
    ids = ["B", "Z", "_d", "a", "a-1", "a1", "d.9", "d:10"]
    deps = [(d, "t1" if i % 2 else "t2", rnd.randint(1, 5), sorted(rnd.sample(range(7), rnd.randint(1, 5))))
            for i, d in enumerate(ids)]
    ctx = Ctx2(c, deps=deps)
    names = ["a-b", "libz", "z9"]
    pkgs = [(e, n) for e in ECOS for n in names]
    pools = {}
    for e in ECOS:
        pool = []
        while len(pool) < 7:
            v = gen_version(e, rnd)
            if not any(cmpv(e, v, p) == 0 for p in pool):
                pool.append(v)
        pools[e] = vsort([Ver(e, v) for v in pool])
    sevs = [0, 39, 40, 69, 70, 89, 90, 100]
    day, planned, advn = 0, set(), 0
    stats = {"compare": 0, "plans": 0, "unexpected": 0, "yanks": 0, "freezes": 0, "respell": 0}
    fails = []
    ac_tag = tag or "AC-2.16"

    def unexpected(what, r, want):
        stats["unexpected"] += 1
        if stats["unexpected"] <= 6:
            rec.add(ac_tag, f"seed {seed}: {what}", "FAIL", want, r.short())

    def spell(e, v):
        if rnd.random() < 0.35:
            s = respell(e, v, rnd)
            if s:
                stats["respell"] += 1
                return s
        return v

    for e, n in pkgs:
        for v in rnd.sample(pools[e], 3):
            ctx.must(ctx.release(e if e != "plain" or rnd.random() < 0.5 else None, n, v.text, 0), 201, "rel")
    for step in range(steps):
        day += rnd.choice([0, 0, 0, 1, 1, 2, 3])
        op = rnd.choices(["release", "scan", "adv", "exploit", "change", "plan", "yank", "freeze"],
                         [3, 6, 2, 1, 1, 3, 1, 1])[0]
        if op == "release":
            e, n = rnd.choice(pkgs)
            v = rnd.choice(pools[e])
            txt = spell(e, v.text)
            exists = ctx.m.released(e, n, Ver(e, txt))
            r = ctx.release(e, n, txt, day)
            want = (409, "already_released") if exists else (201, None)
            if r.status != want[0] or (want[1] and r.code() != want[1]):
                unexpected(f"release {e} {n} {txt}", r, want)
        elif op == "scan":
            did = rnd.choice(ids)
            ent = []
            for e, n in rnd.sample(pkgs, rnd.randint(0, 6)):
                rels = ctx.m.releases.get((e, n))
                if rels:
                    ent.append(E(e if e != "plain" or rnd.random() < 0.5 else None, n,
                                 spell(e, rnd.choice(rels).text)))
            r = ctx.scan(did, day, ent)
            if r.status != 200:
                unexpected(f"scan {did}", r, 200)
        elif op == "adv":
            advn += 1
            e, n = rnd.choice(pkgs)
            pool = pools[e]
            rg = []
            for _ in range(rnd.randint(1, 3)):
                i, j = sorted(rnd.sample(range(len(pool)), 2))
                rg.append({"introduced": None if rnd.random() < 0.3 else spell(e, pool[i].text),
                           "fixed": None if rnd.random() < 0.2 else spell(e, pool[j].text)})
            r = ctx.advisory(f"R{advn:03d}", e, n, rg, rnd.choice(sevs), rnd.randint(0, 1000), day)
            if r.status != 201:
                unexpected("advisory", r, 201)
        elif op == "exploit":
            cand = [x for x, v in ctx.m.adv.items() if v["exploited"] is None]
            if cand:
                r = ctx.exploited(rnd.choice(cand), day)
                if r.status != 200:
                    unexpected("exploited", r, 200)
        elif op == "change":
            did = rnd.choice(ids)
            r = ctx.change(did, day, crit=rnd.randint(1, 5), windows=sorted(rnd.sample(range(7), rnd.randint(1, 5))))
            if r.status != 200:
                unexpected("change", r, 200)
        elif op == "yank":
            e, n = rnd.choice(pkgs)
            rels = ctx.m.releases.get((e, n))
            if not rels:
                continue
            v = rnd.choice(rels)
            txt = spell(e, v.text)
            yk = ctx.m.is_yanked(e, n, v)
            r = ctx.yank(e, n, txt, day)
            want = (409, "already_yanked") if yk else (200, None)
            if r.status != want[0] or (want[1] and r.code() != want[1]) or \
                    (r.status == 200 and r.body != {"yank": {"ecosystem": e, "package": n, "version": v.text,
                                                             "day": day}}):
                unexpected(f"yank {e} {n} {txt}", r, want)
            stats["yanks"] += 1
        elif op == "freeze":
            did = rnd.choice(ids)
            frm = day + rnd.choice([0, 0, 1, 2, 5])
            until = frm + rnd.choice([0, 0, 1, 3, 8])
            who = rnd.choice(["ops", ctx.team_of[did]])
            r = ctx.freeze(did, frm, until, day, who=who)
            if r.status != 201:
                unexpected(f"freeze {did}", r, 201)
            stats["freezes"] += 1
        elif op == "plan":
            if day in planned:
                r = ctx.plan(day, 1)
                if r.code() != "already_planned":
                    unexpected("second plan same day", r, "409 already_planned")
                continue
            slots = rnd.choice([0, 1, 2, 3, 5, 8, 1000])
            r = ctx.plan(day, slots)
            if r.status != 201:
                unexpected("plan", r, 201)
                continue
            planned.add(day)
            stats["plans"] += 1
            ups = r.body["plan"]["upgrades"]
            viol = ctx.m.check_plan(day, slots, ups)
            if viol:
                fails.append(("AC-2.18" if any(x.startswith("rule 3") for x in viol) else "AC-2.19",
                              f"seed {seed} plan day {day} slots {slots}", viol[:4]))
            if start:
                want = ctx.m.start_plan(day, slots)
                got = {(u["deployment_id"], u["ecosystem"], u["package"], u["version"]) for u in ups}
                if got != want:
                    fails.append(("AC-2.35", f"seed {seed} day {day} slots {slots} != starting policy",
                                  f"missing {sorted(want - got)[:4]} extra {sorted(got - want)[:4]}"))
            if rnd.random() < 0.7 and not viol:
                by = {}
                for u in ups:
                    by.setdefault(u["deployment_id"], {})[(u["ecosystem"], u["package"])] = u["version"]
                for did, chg in by.items():
                    pk = {k: v.text for k, v in ctx.m.deps[did]["pkgs"].items()}
                    pk.update(chg)
                    r = ctx.scan(did, day, [E(e, n, v) for (e, n), v in pk.items()])
                    if r.status != 200:
                        unexpected("scan carrying out plan", r, 200)
        if step % 5 == 0 or step == steps - 1:
            stats["compare"] += 1
            d = ctx.state_diff(teams=step % 20 == 0, ecos=step % 10 == 0)
            if step % 25 == 0:
                d = (d + " " + ctx.dep_diff()).strip()
            if d:
                fails.append((ac_tag, f"seed {seed} step {step} day {day} ({op})", d))
                break
    for ac, what, got in fails[:8]:
        rec.add(ac, what, "FAIL", "legal, full, == model", got)
    if not fails:
        rec.ok(ac_tag, f"seed {seed}: {steps} random ops over 4 ecosystems ({stats}): state == model, plans legal "
               "and full", True, "", "")
        if not start:
            for ac in ("AC-2.14", "AC-2.17", "AC-2.18", "AC-2.19", "AC-2.22", "AC-2.24"):
                rec.ok(ac, f"seed {seed}: {stats['plans']} random plans / {stats['yanks']} yanks / "
                       f"{stats['freezes']} freezes as the oracle", True, "", "")
    return ctx


def g_model(c, rec, a):
    for s in range(a.seed, a.seed + a.seeds):
        random_world(c, rec, s, a.steps)


def g_start(c, rec, a):
    if not a.start_base:
        rec.note("AC-2.35", "starting policy comparison", "skipped: no --start-base given")
        return
    cb = Client(a.start_base)
    for slots in (0, 1, 2, 3, 4, 5, 9, 1000):
        ctx = slot_world(cb)
        plan_check(ctx, rec, 3, slots, f"start policy, slot world, slots {slots}", start=True)
    for s in range(a.seed, a.seed + a.seeds):
        random_world(cb, rec, 1000 + s, a.steps, start=True, tag="AC-2.35")
    # the default (improved) policy is not the starting policy on at least one world (informational)
    rec.note("AC-2.35", "starting-policy instance", f"{a.start_base}")


# ----------------------------------------------------------------------------- AC-2.25 / AC-2.26
def s1_to_model2(m1, body):
    """Convert the stage-1 model (s1lib.Model) to a Model2 with every package in plain."""
    m2 = Model2(body)
    m2.H = m1.H
    for p, vs in m1.releases.items():
        m2.releases[("plain", p)] = [Ver("plain", s1lib.S(v)) for v in vs]
    for aid, a in m1.adv.items():
        m2.adv[aid] = {"eco": "plain", "package": a["package"],
                       "ranges": [(None if i is None else Ver("plain", s1lib.S(i)),
                                   None if f is None else Ver("plain", s1lib.S(f))) for i, f in a["ranges"]],
                       "raw_ranges": a["raw_ranges"], "severity": a["severity"], "likelihood": a["likelihood"],
                       "published": a["published"], "exploited": a["exploited"]}
    for did, d in m1.deps.items():
        m2.deps[did] = {"team": d["team"], "crit": d["crit"], "windows": set(d["windows"]),
                        "pkgs": {("plain", p): Ver("plain", s1lib.S(v)) for p, v in d["pkgs"].items()},
                        "last_scan": d["last_scan"]}
    for k, e in m1.exp.items():
        m2.exp[k] = {"opened": e["opened"], "fix_by": e["fix_by"], "version": Ver("plain", s1lib.S(e["version"]))}
    m2.plans = dict(m1.plans)
    return m2


def g_import1(c, rec, a):
    if not a.s1_base:
        rec.note("AC-2.25", "stage-1 import", "skipped: no --s1-base given")
        return
    import s1_ac
    c1 = Client(a.s1_base)
    if c1.health_wait(30) is None:
        rec.add("AC-2.25", "stage-1 service healthy", "FAIL", 200, a.s1_base)
        return
    ctx1 = s1_ac.Ctx(c1)
    log = []
    orig_post = ctx1.post

    def rec_post(path, body, who, k=None, nokey=False, raw=None):
        kk = k or key()
        r = orig_post(path, body, who, k=kk, nokey=nokey, raw=raw)
        if not nokey and raw is None:
            log.append((path, who, kk, body, r))
        return r
    ctx1.post = rec_post
    keys_ = s1_ac.build_state(ctx1)
    # refusals of several kinds are stored too
    ctx1.release("libz", "1.0.0", 40)                       # already_released
    ctx1.advisory("A1", "libz", [{"introduced": None, "fixed": None}], 10, 1, 40)  # already_exists
    ctx1.exploited("A1", 40)                                # already_exploited
    ctx1.plan(14, 3)                                        # already_planned
    ctx1.release("libz", "3.0.0", 39)                       # stale_time
    ctx1.release("libz", "3.0.0", 40)
    ctx1.scan("d1", 40, {"libz": "3.0.0", "ssl": "1.5.0"})
    ctx1.plan(42, 3)
    snap1 = ctx1.snapshot()
    r = c1.call("GET", "/_test/export", timeout=30)
    if r.status != 200:
        rec.add("AC-2.25", "stage-1 export", "FAIL", 200, r.short())
        return
    doc1 = r.text
    # what the stage-1 service itself answers to each repeat (the response "as it was")
    s1_rep = []
    for path, who, kk, body, r0 in log:
        rr = c1.call("POST", path, body, token=ctx1.tok[who], key=kk)
        s1_rep.append(rr)
        if (rr.status, rr.text) != (r0.status, r0.text):
            rec.note("AC-2.25", "stage-1 repeat differs from its first response (stage-1 behaviour)",
                     f"{path}: {r0.short()[:80]} / {rr.short()[:80]}")
    # tampered stage-1 documents
    ctx2 = Ctx2(c)
    ctx2.must(ctx2.release("heron", "other", "1.0", 1), 201, "other state")
    other_snap = ctx2.snapshot()
    for desc, raw in s1_ac.tamper_variants(json.loads(doc1)):
        rr = c.call("POST", "/_test/import", raw=raw, timeout=30)
        rec.expect("AC-2.26", f"stage-1 document {desc} -> 422", rr, 422, "validation_failed")
    rec.ok("AC-2.26", "refused stage-1 documents changed nothing", ctx2.snapshot() == other_snap, "unchanged", "changed")
    ri = c.call("POST", "/_test/import", raw=doc1, timeout=30)
    if not rec.expect("AC-2.25", "stage-2 imports the stage-1 export -> 204", ri, 204):
        return   # every later check depends on the import
    rec.ok("AC-2.25", "import within 10 s", ri.ms < 10000, "< 10 s", f"{ri.ms:.0f} ms")
    rec.expect("AC-2.25", "tokens of the state before import -> 401", c.call("GET", "/summary", token=ctx2.tok["ops"]),
               401, "unauthenticated")
    # state equals the stage-1 state, with every record in plain
    tok = ctx1.tok
    exps, probs = fetch_exposures(c, tok["ops"])
    s2 = {"exposures": [strip_plain_eco(e) for e in exps], "probs": probs,
          "summary": c.call("GET", "/summary", token=tok["ops"]).body,
          "deployments": {d: strip_plain_eco(c.call("GET", f"/deployments/{q(d)}", token=tok["ops"]).body)
                          for d in ctx1.team_of},
          "advisories": {x: strip_plain_eco(c.call("GET", f"/advisories/{q(x)}", token=tok["ops"]).body)
                         for x in ctx1.m.adv}}
    rec.ok("AC-2.25", "exposures, summary, deployments, advisories == stage-1 service (ecosystem aside)",
           s2 == snap1, "equal", diff_lists(s2["exposures"], snap1["exposures"]) or
           [k for k in ("summary", "deployments", "advisories") if s2[k] != snap1[k]])
    rec.ok("AC-2.25", "imported records carry ecosystem plain", all(e.get("ecosystem") == "plain" for e in exps) and
           all(p.get("ecosystem") == "plain" for d in ctx1.team_of for p in
               (c.call("GET", f"/deployments/{q(d)}", token=tok["ops"]).body or {}).get("deployment", {})
               .get("packages", [{}])), "plain", exps[:2])
    # byte-exact repeats of every request completed before the export
    bad = []
    for (path, who, kk, body, _r0), r0 in zip(log, s1_rep):
        r = c.call("POST", path, body, token=tok[who], key=kk)
        if r.status != r0.status or r.text != r0.text:
            bad.append(f"{path} {who}: stage-1 {r0.status} {r0.text[:100]!r} / stage-2 {r.status} {r.text[:100]!r}")
    rec.ok("AC-2.25", f"{len(log)} repeats of stage-1 requests: same status, byte-equal body", not bad, "all equal",
           bad[:5])
    # JSON-equal body with other key order / spacing (A16)
    path, who, kk, body, r0 = next(x for x in log if x[0] == "/releases" and x[4].status == 201)
    raw = json.dumps(dict(reversed(list(body.items()))), indent=1)
    r = c.call("POST", path, token=tok[who], key=kk, raw=raw)
    rec.ok("AC-2.25", "repeat with JSON-equal body (other key order, spacing) -> stage-1 bytes",
           (r.status, r.text) == (r0.status, r0.text), r0.short(), r.short())
    r = c.call("POST", path, dict(body, version="8.8.8"), token=tok[who], key=kk)
    rec.expect("AC-2.25", "imported key with a different body -> idempotency_key_reuse", r, 409, "idempotency_key_reuse")
    # the quarter continues: stage-2 behaviour on top of the stage-1 state
    ctx = Ctx2.__new__(Ctx2)
    ctx.c, ctx.body, ctx.tok, ctx.team_of = c, ctx1.body, dict(tok), dict(ctx1.team_of)
    ctx.m = s1_to_model2(ctx1.m, ctx1.body)
    rec.expect("AC-2.25", "replaced t1 token still unknown", c.call("GET", "/deployments/d1", token=keys_["old_t1"]),
               401, "unauthenticated")
    rec.expect("AC-2.25", "ever-held token still taken", ctx.tokens({"team_id": "t2", "token": keys_["old_t1"],
                                                                     "day": ctx.m.H}), 409, "token_taken")
    rec.expect("AC-2.25", "day below the imported highest day -> stale_time",
               ctx.release("heron", "x", "1", ctx.m.H - 1), 409, "stale_time")
    rec.expect("AC-2.25", "imported release is plain: same version again -> already_released",
               ctx.release(None, "libz", "2.0.0", ctx.m.H), 409, "already_released")
    rec.expect("AC-2.25", "imported plan day 42 -> already_planned", ctx.plan(42, 1), 409, "already_planned")
    H = ctx.m.H
    r = ctx.release(None, "libz", "3.1.0", H)
    rec.ok("AC-2.25", "new plain release answers with ecosystem", r.status == 201 and r.body["release"].get("ecosystem")
           == "plain", "ecosystem plain", r.short())
    ctx.must(ctx.release("heron", "libz", "1.0", H), 201, "rel")
    ctx.must(ctx.release("heron", "libz", "2.0", H), 201, "rel")
    ctx.must(ctx.scan("d3", H, [E("heron", "libz", "1.0"), E(None, "ssl", "1.0.0")]), 200, "scan")
    ctx.must(ctx.advisory("H1", "heron", "libz", [{"introduced": None, "fixed": "2"}], 95, 1, H), 201, "adv")
    ctx.must(ctx.yank(None, "libz", "3.1.0", H), 200, "yank")
    ctx.must(ctx.freeze("d1", H, H, H), 201, "freeze")
    d = ctx.state_diff(ecos=True)
    rec.ok("AC-2.25", "after import, stage-2 requests: state == model (stage-1 state + stage-2 changes)", not d,
           "equal", d)
    plan_check(ctx, rec, H + 1, 1000, "first plan after stage-1 import")
    # the imported state round-trips through a stage-2 export
    r = c.call("GET", "/_test/export", timeout=30)
    snap = ctx.snapshot()
    Ctx2(c)
    ri = c.call("POST", "/_test/import", raw=r.text, timeout=30)
    rec.ok("AC-2.26", "stage-2 export of imported stage-1 state re-imports -> 204, same state",
           ri.status == 204 and ctx.snapshot() == snap, "204 equal", ri.short())
    path, who, kk, body, _r0 = log[0]
    r0 = s1_rep[0]
    r = c.call("POST", path, body, token=tok[who], key=kk)
    rec.ok("AC-2.25", "stage-1 repeat still byte-equal after a stage-2 round trip", (r.status, r.text) ==
           (r0.status, r0.text), r0.short(), r.short())


def build_state2(ctx):
    """Stage-2 state with every ecosystem, yanks, freezes (team and ops), a team token change, refusals."""
    m = ctx.must
    keys_ = {}
    long_h = "123456789!" + "123456789.123456789.123456789.123456789.1" + ".post12345678"
    for e, p, v in [("heron", "libz", "1.0"), ("heron", "libz", "2.0"), ("heron", "libz", long_h),
                    ("crane", "libz", "1.2-1"), ("crane", "libz", "1.10+dfsg.1"), ("wren", "w", "1.0.0-rc.1+b"),
                    ("wren", "w", "1.0.0"), (None, "libz", "1.0.0"), (None, "libz", "2.0.0")]:
        m(ctx.release(e, p, v, 0), 201, "rel")
    m(ctx.scan("d1", 1, [E("heron", "libz", "1.0.0"), E("crane", "libz", "1.02-1"), E("wren", "w", "1.0.0-rc.1"),
                         E(None, "libz", "1.0.0")]), 200, "scan")
    m(ctx.scan("d2", 1, [E("heron", "libz", "0!1"), E("crane", "libz", "1.2-01")]), 200, "scan")
    m(ctx.scan("d3", 1, [E("wren", "w", "1.0.0-rc.1+b"), E(None, "libz", "1.0.0")]), 200, "scan")
    for aid, e, p, f, sev in [("AH", "heron", "libz", "2", 95), ("AC", "crane", "libz", "1.10", 75),
                              ("AW", "wren", "w", "1.0.0+x", 45), ("AP", None, "libz", "2.0.0", 20)]:
        m(ctx.advisory(aid, e, p, [{"introduced": None, "fixed": f}], sev, 1, 2), 201, "adv")
    keys_["yank"] = key()
    m(ctx.yank("heron", "libz", "2.0.0", 3, k=keys_["yank"]), 200, "yank")
    keys_["yank_refused"] = key()
    ctx.yank("heron", "libz", "9", 3, k=keys_["yank_refused"])
    keys_["freeze_team"] = key()
    m(ctx.freeze("d1", 5, 9, 3, who="t1", k=keys_["freeze_team"]), 201, "freeze")
    keys_["freeze_ops"] = key()
    m(ctx.freeze("d3", 6, 6, 3, who="ops", k=keys_["freeze_ops"]), 201, "freeze")
    newt = "new-" + key()
    m(ctx.tokens({"team_id": "t1", "token": newt, "day": 4}), 200, "token")
    keys_["old_t1"] = ctx.tok["t1"]
    ctx.tok["t1"] = newt
    keys_["plan"] = key()
    m(ctx.plan(4, 1000, k=keys_["plan"]), 201, "plan")
    return keys_


def replays2(ctx, rec, ac, keys_, label, first):
    bad = []
    for name, (path, who, body, r0) in first.items():
        r = ctx.post(path, body, who, keys_[name])
        if (r.status, r.text) != (r0.status, r0.text):
            bad.append(f"{name}: {r0.short()} -> {r.short()}")
    rec.ok(ac, f"{label}: yank/freeze/plan repeats (incl. team key after token change) byte-equal", not bad,
           "equal", bad)
    rec.expect(ac, f"{label}: yanked release still yanked", ctx.yank("heron", "libz", "2", ctx.m.H), 409,
               "already_yanked")
    for d in (5, 6, 7):
        day = max(ctx.m.H, d)
        ups = plan_check(ctx, rec, day, 1000, f"{label}: plan day {day}")
        if ups is not None:
            rec.ok(ac, f"{label}: freezes still hold on day {day}",
                   not any(ctx.m.frozen(u["deployment_id"], day) for u in ups) and
                   any(ctx.m.frozen(x, day) for x in ctx.team_of), "no frozen deployment planned", ups)


def capture_first(ctx, keys_):
    """Re-send each keyed request once to capture its stored response for later byte comparison."""
    first = {"yank": ("/yanks", "feed", {"ecosystem": "heron", "package": "libz", "version": "2.0.0", "day": 3}),
             "yank_refused": ("/yanks", "feed", {"ecosystem": "heron", "package": "libz", "version": "9", "day": 3}),
             "freeze_team": ("/freezes", "t1", {"deployment_id": "d1", "from": 5, "until": 9, "day": 3}),
             "freeze_ops": ("/freezes", "ops", {"deployment_id": "d3", "from": 6, "until": 6, "day": 3}),
             "plan": ("/plans", "ops", {"day": 4, "slots": 1000})}
    out = {}
    for n, (p, w, b) in first.items():
        out[n] = (p, w, b, ctx.post(p, b, w, keys_[n]))
    return out


def g_export2(c, rec, a):
    ctx = Ctx2(c)
    keys_ = build_state2(ctx)
    first = capture_first(ctx, keys_)
    rec.ok("AC-2.37", "team freeze key replays after the team's token change",
           first["freeze_team"][3].status == 201, 201, first["freeze_team"][3].short())
    snap = ctx.snapshot()
    r = c.call("GET", "/_test/export", timeout=30)
    if r.status != 200:
        rec.add("AC-2.26", "stage-2 export", "FAIL", 200, r.short())
        return
    import s1_ac
    for desc, raw in s1_ac.tamper_variants(json.loads(r.text)):
        rr = c.call("POST", "/_test/import", raw=raw, timeout=30)
        rec.expect("AC-2.26", f"stage-2 document {desc} -> 422", rr, 422, "validation_failed")
    rec.ok("AC-2.26", "refused documents changed nothing", ctx.snapshot() == snap, "unchanged", "changed")
    Ctx2(c)
    ri = c.call("POST", "/_test/import", raw=r.text, timeout=30)
    rec.expect("AC-2.26", "stage-2 round trip -> 204", ri, 204)
    rec.ok("AC-2.26", "round trip: exposures, summary, deployments (version texts), advisories equal",
           ctx.snapshot() == snap, "equal", "differs")
    replays2(ctx, rec, "AC-2.26", keys_, "after stage-2 round trip", first)
    d = ctx.state_diff(ecos=True)
    rec.ok("AC-2.26", "after round trip and more requests: state == model", not d, "equal", d)


def docker(*args, timeout=120):
    return subprocess.run(["docker", *args], capture_output=True, text=True, timeout=timeout)


def kill_start(c, name):
    docker("kill", name)
    docker("start", name)
    return c.health_wait(60)


def g_restart(c, rec, a):
    if not a.container:
        rec.note("AC-2.37", "restart checks", "skipped: no --container given")
        return
    ctx = Ctx2(c)
    keys_ = build_state2(ctx)
    first = capture_first(ctx, keys_)
    snap = ctx.snapshot()
    t = kill_start(c, a.container)
    rec.ok("AC-2.37", "healthy after SIGKILL within 60 s", t is not None and t <= 60, "<= 60 s", t)
    rec.ok("AC-2.37", "after SIGKILL: exposures, summary, deployments (version texts), advisories unchanged",
           ctx.snapshot() == snap, "equal", "differs")
    rec.ok("AC-2.37", "deployment version texts as scanned", ctx.dep_diff() == "", "equal", ctx.dep_diff())
    replays2(ctx, rec, "AC-2.37", keys_, "after SIGKILL", first)
    for i in range(3):
        kk = key()
        r = ctx.yank("plain", "libz", "2.0.0", ctx.m.H, k=kk) if i == 0 else \
            ctx.freeze("d2", ctx.m.H + 1, ctx.m.H + 1, ctx.m.H, k=kk)
        path, body = ("/yanks", {"ecosystem": "plain", "package": "libz", "version": "2.0.0", "day": ctx.m.H}) \
            if i == 0 else ("/freezes", {"deployment_id": "d2", "from": ctx.m.H + 1, "until": ctx.m.H + 1,
                                         "day": ctx.m.H})
        kill_start(c, a.container)
        r2 = ctx.post(path, body, "feed" if i == 0 else "ops", kk)
        rec.ok("AC-2.37", f"kill right after {path} 2xx #{i}: repeat returns it", (r2.status, r2.text) ==
               (r.status, r.text), r.short(), r2.short())
    d = ctx.state_diff(ecos=True)
    rec.ok("AC-2.37", "after all kills: state == model", not d, "equal", d)


def g_conc(c, rec, a):
    deps = [(f"d{i:02d}", "t1" if i % 2 else "t2", 3, ALLW()) for i in range(60)]
    ctx = Ctx2(c, deps=deps)
    m = ctx.must
    for i in range(60):
        m(ctx.release("crane", "libz", f"1.{i}", 0), 201, "rel")
    m(ctx.release("crane", "libz", "9", 0), 201, "rel")
    # same key, same body, 50 in flight
    kk = key()
    b = {"ecosystem": "crane", "package": "libz", "version": "1.0", "day": 1}
    rs = par(50, lambda _: ctx.post("/yanks", b, "feed", kk), range(50))
    texts = {(r.status, r.text) for r in rs}
    rec.ok("AC-2.38", "50 concurrent yanks with one key: one effect, every request gets the first (200) response",
           len(texts) == 1 and rs[0].status == 200, "1 distinct 200", [t[:2] for t in list(texts)[:3]])
    if rs[0].status == 200:
        ctx.m.yank("crane", "libz", "1.0", 1)
    # 50 keys, one release
    rs = par(50, lambda _: ctx.post("/yanks", {"ecosystem": "crane", "package": "libz", "version": "1.01", "day": 1},
                                    "feed"), range(50))
    st = sorted((r.status, r.code()) for r in rs)
    rec.ok("AC-2.38", "50 concurrent yanks of one release, different keys: exactly one 200, 49 already_yanked",
           st.count((200, None)) == 1 and st.count((409, "already_yanked")) == 49, "1 + 49", st[:3] + st[-2:])
    ctx.m.yank("crane", "libz", "1.1", 1)
    # 50 different releases
    rs = par(50, lambda i: ctx.post("/yanks", {"ecosystem": "crane", "package": "libz", "version": f"1.{i + 2}",
                                               "day": 1}, "feed"), range(50))
    rec.ok("AC-2.38", "50 concurrent yanks of different releases -> all 200", all(r.status == 200 for r in rs), "200 x50",
           sorted({r.status for r in rs}))
    for i in range(50):
        if rs[i].status == 200:
            ctx.m.yank("crane", "libz", f"1.{i + 2}", 1)
    # freezes: same key in flight
    kk = key()
    fb = {"deployment_id": "d01", "from": 3, "until": 3, "day": 1}
    rs = par(50, lambda _: ctx.post("/freezes", fb, "t1", kk), range(50))
    texts = {(r.status, r.text) for r in rs}
    rec.ok("AC-2.38", "50 concurrent freezes with one team key: identical 201", len(texts) == 1 and rs[0].status == 201,
           "1 distinct 201", [t[:2] for t in list(texts)[:3]])
    ctx.m.freeze("d01", 3, 3, 1)
    rs = par(50, lambda i: ctx.post("/freezes", {"deployment_id": f"d{i + 2:02d}", "from": 3, "until": 3, "day": 1},
                                    ctx.team_of[f"d{i + 2:02d}"] if i % 2 else "ops"), range(50))
    rec.ok("AC-2.38", "50 concurrent freezes by teams and ops -> all 201", all(r.status == 201 for r in rs), "201 x50",
           sorted({r.short()[:60] for r in rs if r.status != 201})[:3])
    for i in range(50):
        if rs[i].status == 201:
            ctx.m.freeze(f"d{i + 2:02d}", 3, 3, 1)
    for i in range(60):
        m(ctx.scan(f"d{i:02d}", 2, [E("crane", "libz", "1.0")]), 200, "scan")
    m(ctx.advisory("A", "crane", "libz", [{"introduced": None, "fixed": "5"}], 90, 1, 2), 201, "adv")
    # mixed: plans of other days are impossible (day order), so mix yanks/freezes/scans/reads on one day
    ops = []
    for i in range(50):
        k = i % 5
        if k == 0:
            ops.append(("POST", "/freezes", {"deployment_id": f"d{50 + i // 5:02d}", "from": 4, "until": 4, "day": 2},
                        "ops"))
        elif k == 1:
            ops.append(("GET", "/exposures?limit=500", None, "ops"))
        elif k == 2:
            ops.append(("GET", "/summary", None, "ops"))
        elif k == 3:
            ops.append(("POST", f"/deployments/d{i:02d}/scans", {"day": 2, "packages": [E("crane", "libz", "1.0")]},
                        "scanner"))
        else:
            ops.append(("GET", f"/deployments/d{i:02d}", None, "t1" if i % 2 else "t2"))

    def do(o):
        meth, path, body, who = o
        return ctx.post(path, body, who) if meth == "POST" else ctx.get(path, who)
    rs = par(50, do, ops)
    rec.ok("AC-2.38", "50 mixed requests in flight -> all 2xx", all(200 <= r.status < 300 for r in rs), "2xx",
           [r.short()[:80] for r in rs if not 200 <= r.status < 300][:3])
    for o, r in zip(ops, rs):
        if o[1] == "/freezes" and r.status == 201:
            ctx.m.freeze(o[2]["deployment_id"], 4, 4, 2)
    for day in (3, 4):
        ups = plan_check(ctx, rec, day, 1000, f"after concurrent yanks/freezes, day {day}")
        if ups is not None:
            rec.ok("AC-2.38", f"day {day}: no frozen deployment, no yanked version in the plan",
                   not any(ctx.m.frozen(u["deployment_id"], day) or
                           ctx.m.is_yanked("crane", "libz", Ver("crane", u["version"])) for u in ups), "none", ups[:3])
    d = ctx.state_diff()
    rec.ok("AC-2.38", "state after concurrency == model", not d, "equal", d)


GROUPS = [("eco", g_eco), ("vvalid", g_vvalid), ("vorder", g_vorder), ("text", g_text), ("slots", g_slots),
          ("yank", g_yank), ("freeze", g_freeze), ("model", g_model), ("start", g_start), ("import1", g_import1),
          ("export2", g_export2), ("restart", g_restart), ("conc", g_conc)]


def ac_key(x):
    try:
        return tuple(int(y) for y in x.split("-")[1].split("."))
    except Exception:
        return (999,)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:18080")
    ap.add_argument("--container")
    ap.add_argument("--start-base")
    ap.add_argument("--s1-base")
    ap.add_argument("--groups")
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--seeds", type=int, default=4)
    ap.add_argument("--steps", type=int, default=300)
    ap.add_argument("--fuzz", type=int, default=150)
    ap.add_argument("--out")
    ap.add_argument("--stage3-compat", action="store_true",
                    help="run the stage-2 checks against a stage-3 service (ignore via and requires: [])")
    ap.add_argument("--stage4-compat", action="store_true",
                    help="stage-4 service: ignore null amended_day/withdrawn_day/accepted_until; late scans")
    a = ap.parse_args()
    if a.stage4_compat:
        import s1lib as _s1c
        _s1c.STRIP_S4 = True
        _s1c.STAGE4 = True
    if a.stage3_compat:
        s1lib.STRIP_S3 = True
    c = Client(a.base)
    if c.health_wait(60) is None:
        print("service not healthy at", a.base)
        return 2
    rec = Rec()
    sel = set(a.groups.split(",")) if a.groups else None
    t0 = time.time()
    for name, fn in GROUPS:
        if sel and name not in sel:
            continue
        print(f"== {name}", flush=True)
        g0 = time.time()
        try:
            fn(c, rec, a)
        except Exception as e:
            rec.add("SETUP", f"group {name} aborted", "FAIL", "group runs to the end",
                    f"{type(e).__name__}: {e} @ {traceback.extract_tb(e.__traceback__)[-1].lineno}")
        print(f"   {time.time() - g0:.1f}s", flush=True)
    v = rec.verdicts()
    cnt = rec.counts()
    print("\n== verdict per AC")
    for ac in sorted(v, key=ac_key):
        print(f"{ac:9} {v[ac]}")
    print(f"\nrows: {cnt}  time {time.time() - t0:.0f}s  transport errors: {len(c.errors)}")
    slow = [row for row in c.latency_table() if row[4] >= 1000 and row[0] not in
            ("POST /_test/reset", "POST /_test/import")]
    if slow:
        print("requests >= 1 s:", slow)
    if a.out:
        os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
        with open(a.out, "w", newline="\n") as f:
            f.write(f"# s2_ac.py results\n\nbase {a.base}  container {a.container}  start {a.start_base}  "
                    f"s1 {a.s1_base}  rows {cnt}\n\n## Verdict per AC\n\n| AC | Result |\n|---|---|\n")
            for ac in sorted(v, key=ac_key):
                f.write(f"| {ac} | {v[ac]} |\n")
            f.write("\n## Failures and notes\n\n" + rec.markdown(only_failures=True) + "\n")
            f.write("\n## All checks\n\n" + rec.markdown() + "\n")
            f.write("\n## Latency (ms) per endpoint\n\n| endpoint | n | median | p95 | max |\n|---|---|---|---|---|\n")
            for row in c.latency_table():
                f.write("| %s | %d | %s | %s | %s |\n" % row)
    return 1 if cnt["FAIL"] else 0


if __name__ == "__main__":
    sys.exit(main())
