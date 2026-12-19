#!/usr/bin/env python3
"""s1_ac.py - Verifier's own black-box checks for Exposure stage 1 (every AC, edge values).

Usage (WSL):
  ~/harness-venv/bin/python verify/checks/s1_ac.py --base http://127.0.0.1:18080 \
      [--container NAME]        # enables SIGKILL/restart checks (docker kill + docker start)
      [--baseline-base URL]     # a second instance started in the section-14 policy mode (AC-1.39)
      [--groups g1,g2] [--seed N] [--out verify/out/s1_ac.md]

Groups run against one service; each group starts with POST /_test/reset.
Written from the stage-1 spec, PLAN.md ACs and Lead rulings only.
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
from s1lib import (Client, Model, Rec, R, key, fetch_all_exposures, diff_lists, V, S,  # noqa: E402
                   inside)


class SetupError(Exception):
    pass


# ----------------------------------------------------------------------------- context
def reset_body(sfx, deps=None, teams=("t1", "t2")):
    if deps is None:
        deps = [("d1", "t1", 3, [0, 3]), ("d2", "t1", 1, [1]), ("d3", "t2", 5, [0, 1, 2, 3, 4, 5, 6])]
    return {
        "teams": [{"team_id": t, "token": f"tok-{t}-{sfx}"} for t in teams],
        "deployments": [{"deployment_id": d, "team_id": t, "criticality": c, "windows": w}
                        for d, t, c, w in deps],
        "feed_token": f"tok-feed-{sfx}", "scanner_token": f"tok-scan-{sfx}",
        "ops_token": f"tok-ops-{sfx}",
    }


class Ctx:
    def __init__(self, c, deps=None, teams=("t1", "t2")):
        self.c = c
        self.sfx = key()[2:10]
        self.body = reset_body(self.sfx, deps, teams)
        r = c.call("POST", "/_test/reset", self.body, timeout=15)
        if r.status != 204:
            raise SetupError(f"reset -> {r.short()}")
        self.m = Model(self.body)
        self.tok = {"feed": self.body["feed_token"], "scanner": self.body["scanner_token"],
                    "ops": self.body["ops_token"]}
        for t in self.body["teams"]:
            self.tok[t["team_id"]] = t["token"]
        self.team_of = {d["deployment_id"]: d["team_id"] for d in self.body["deployments"]}

    # raw calls
    def post(self, path, body, who, k=None, nokey=False, raw=None):
        kk = None if nokey else (k or key())
        if raw is not None:
            return self.c.call("POST", path, token=self.tok[who], key=kk, raw=raw)
        return self.c.call("POST", path, body, token=self.tok[who], key=kk)

    def get(self, path, who="ops"):
        return self.c.call("GET", path, token=self.tok[who])

    # model-tracking calls
    def release(self, pkg, ver, day, k=None, who="feed"):
        r = self.post("/releases", {"package": pkg, "version": ver, "day": day}, who, k)
        if r.status == 201:
            self.m.release(pkg, ver, day)
        return r

    def advisory(self, aid, pkg, ranges, sev=50, lik=100, day=0, k=None):
        b = {"advisory_id": aid, "package": pkg, "ranges": ranges, "severity": sev,
             "likelihood": lik, "day": day}
        r = self.post("/advisories", b, "feed", k)
        if r.status == 201:
            self.m.advisory(aid, pkg, ranges, sev, lik, day)
        return r

    def exploited(self, aid, day, k=None):
        r = self.post(f"/advisories/{q(aid)}/exploited", {"day": day}, "feed", k)
        if r.status == 200:
            self.m.exploited(aid, day)
        return r

    def scan(self, did, day, pkgs, k=None):
        if isinstance(pkgs, dict):
            pkgs = [{"package": p, "version": v} for p, v in pkgs.items()]
        r = self.post(f"/deployments/{q(did)}/scans", {"day": day, "packages": pkgs}, "scanner", k)
        if r.status == 200:
            self.m.scan(did, day, pkgs)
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

    # comparisons
    def exposures(self, who="ops", limit=500, dep=None):
        return fetch_all_exposures(self.c, self.tok[who], limit=limit, dep=dep)

    def state_diff(self, teams=True):
        """'' when the service's exposures and summary equal the model."""
        msgs = []
        got, probs = self.exposures()
        if probs:
            msgs.append("ops listing: " + "; ".join(probs))
        d = diff_lists(got, self.m.exposures())
        if d:
            msgs.append("ops exposures: " + d)
        if teams:
            for t in sorted({x for x in self.team_of.values()}):
                g, p = self.exposures(who=t)
                d = diff_lists(g, self.m.exposures(team=t))
                if p or d:
                    msgs.append(f"team {t} exposures: {'; '.join(p)} {d}")
        r = self.get("/summary")
        if r.status != 200 or r.body != self.m.summary():
            msgs.append(f"summary got {r.short()} expected {self.m.summary()}")
        return " | ".join(msgs)

    def snapshot(self):
        exps, probs = self.exposures()
        snap = {"exposures": exps, "probs": probs, "summary": self.get("/summary").body,
                "deployments": {d: self.get(f"/deployments/{q(d)}").body for d in self.team_of},
                "advisories": {a: self.get(f"/advisories/{q(a)}").body for a in self.m.adv}}
        return snap


def q(s):
    return urllib.parse.quote(s, safe="")


def model_deployment(ctx, did):
    return {"deployment": ctx.m.deployment_view(did)}


# ----------------------------------------------------------------------------- groups
def g_health_reset(c, rec, a):
    r = c.call("GET", "/health")
    rec.ok("AC-1.17", "GET /health without token -> 200", r.status == 200, 200, r.short())
    ctx = Ctx(c)
    rec.ok("AC-1.20", "valid reset -> 204", True, 204, 204)
    ctx.must(ctx.release("libz", "1.0.0", 5), 201, "release")
    ctx.must(ctx.scan("d1", 5, {"libz": "1.0.0"}), 200, "scan")
    good = ctx.body

    def mod(f):
        b = json.loads(json.dumps(good))
        f(b)
        return b

    bads = [
        ("malformed JSON", None, "{"),
        ("body is a list", [], None),
        ("body is null", None, "null"),
        ("missing teams", mod(lambda b: b.pop("teams")), None),
        ("missing deployments", mod(lambda b: b.pop("deployments")), None),
        ("missing feed_token", mod(lambda b: b.pop("feed_token")), None),
        ("missing scanner_token", mod(lambda b: b.pop("scanner_token")), None),
        ("missing ops_token", mod(lambda b: b.pop("ops_token")), None),
        ("extra top-level field", mod(lambda b: b.update(extra=1)), None),
        ("teams not a list", mod(lambda b: b.update(teams={})), None),
        ("team extra field", mod(lambda b: b["teams"][0].update(x=1)), None),
        ("team missing token", mod(lambda b: b["teams"][0].pop("token")), None),
        ("team token empty", mod(lambda b: b["teams"][0].update(token="")), None),
        ("team token not string", mod(lambda b: b["teams"][0].update(token=7)), None),
        ("team_id empty", mod(lambda b: b["teams"][0].update(team_id="")), None),
        ("team_id with space", mod(lambda b: b["teams"][0].update(team_id="t 1")), None),
        ("team_id 65 chars", mod(lambda b: b["teams"][0].update(team_id="t" * 65)), None),
        ("duplicate team_id", mod(lambda b: b["teams"][1].update(team_id=b["teams"][0]["team_id"])), None),
        ("two teams same token", mod(lambda b: b["teams"][1].update(token=b["teams"][0]["token"])), None),
        ("team token == feed_token", mod(lambda b: b["teams"][0].update(token=b["feed_token"])), None),
        ("ops_token == scanner_token", mod(lambda b: b.update(ops_token=b["scanner_token"])), None),
        ("feed_token empty", mod(lambda b: b.update(feed_token="")), None),
        ("ops_token not string", mod(lambda b: b.update(ops_token=1)), None),
        ("deployment extra field", mod(lambda b: b["deployments"][0].update(x=1)), None),
        ("deployment missing windows", mod(lambda b: b["deployments"][0].pop("windows")), None),
        ("deployment unknown team", mod(lambda b: b["deployments"][0].update(team_id="nope")), None),
        ("duplicate deployment_id", mod(lambda b: b["deployments"][1].update(deployment_id="d1")), None),
        ("deployment_id with /", mod(lambda b: b["deployments"][0].update(deployment_id="d/1")), None),
        ("deployment_id 65 chars", mod(lambda b: b["deployments"][0].update(deployment_id="d" * 65)), None),
        ("criticality 0", mod(lambda b: b["deployments"][0].update(criticality=0)), None),
        ("criticality 6", mod(lambda b: b["deployments"][0].update(criticality=6)), None),
        ("criticality string", mod(lambda b: b["deployments"][0].update(criticality="3")), None),
        ("criticality true", mod(lambda b: b["deployments"][0].update(criticality=True)), None),
        ("criticality 2.5", mod(lambda b: b["deployments"][0].update(criticality=2.5)), None),
        ("criticality null", mod(lambda b: b["deployments"][0].update(criticality=None)), None),
        ("windows empty", mod(lambda b: b["deployments"][0].update(windows=[])), None),
        ("windows [7]", mod(lambda b: b["deployments"][0].update(windows=[7])), None),
        ("windows [-1]", mod(lambda b: b["deployments"][0].update(windows=[-1])), None),
        ("windows duplicate", mod(lambda b: b["deployments"][0].update(windows=[1, 1])), None),
        ("windows [true]", mod(lambda b: b["deployments"][0].update(windows=[True])), None),
        ("windows string", mod(lambda b: b["deployments"][0].update(windows="0")), None),
    ]
    for desc, body, raw in bads:
        if raw is not None:
            r = c.call("POST", "/_test/reset", raw=raw)
        else:
            r = c.call("POST", "/_test/reset", body)
        rec.expect("AC-1.20", f"invalid reset ({desc}) -> 422", r, 422, "validation_failed")
    # float with integral value: AC-1.18 says float where an integer is expected is 422
    r = c.call("POST", "/_test/reset", mod(lambda b: b["deployments"][0].update(criticality=3.0)))
    rec.expect("AC-1.18", "reset criticality 3.0 (float) -> 422", r, 422, "validation_failed")
    if r.status == 204:
        ctx = Ctx(c)
        ctx.must(ctx.release("libz", "1.0.0", 5), 201, "release")
        ctx.must(ctx.scan("d1", 5, {"libz": "1.0.0"}), 200, "scan")
    # nothing changed by the invalid resets
    r = ctx.get("/summary")
    rec.ok("AC-1.20", "invalid resets change nothing: summary day still 5", r.status == 200
           and r.body.get("day") == 5, "day 5", r.short())
    r = ctx.get("/deployments/d1")
    rec.ok("AC-1.20", "invalid resets change nothing: d1 still runs libz", r.body == model_deployment(ctx, "d1"),
           model_deployment(ctx, "d1"), r.short())
    r = ctx.release("libz", "1.0.0", 5)
    rec.expect("AC-1.20", "invalid resets change nothing: release still exists", r, 409, "already_released")
    old = dict(ctx.tok)
    # valid reset clears everything
    ctx2 = Ctx(c)
    r = c.call("GET", "/summary", token=old["ops"])
    rec.expect("AC-1.20", "after reset old ops token -> 401", r, 401, "unauthenticated")
    r = ctx2.get("/summary")
    rec.ok("AC-1.20", "after reset summary is day 0 and empty", r.status == 200 and r.body ==
           {"day": 0, "open_exposures": 0, "overdue": 0, "exploited_open": 0, "risk": 0},
           "all zero", r.short())
    r = ctx2.release("libz", "1.0.0", 0)
    rec.expect("AC-1.20", "after reset releases gone, day 0 accepted", r, 201)
    r = ctx2.get("/deployments/d1")
    rec.ok("AC-1.20", "after reset scans gone (last_scan_day null)", r.status == 200 and
           r.body.get("deployment", {}).get("last_scan_day") is None and
           r.body["deployment"].get("packages") == [], "null / []", r.short())
    # tokens of the previous reset are free again after a reset (no history kept)
    r = ctx2.tokens({"team_id": "t1", "token": old["t1"], "day": 0})
    rec.expect("AC-1.20", "after reset a token of the previous state is not 'taken'", r, 200)
    # id bounds: 64 chars accepted; id charset
    long_id = "D" * 64
    t64 = "T" * 64
    b = reset_body("x" + key()[2:8], deps=[(long_id, t64, 1, [6]), ("a.b:c_d-e", t64, 5, [0])],
                   teams=(t64,))
    r = c.call("POST", "/_test/reset", b)
    rec.expect("AC-1.16", "reset with 64-char ids and . : _ - in ids -> 204", r, 204)
    if r.status == 204:
        r2 = c.call("GET", f"/deployments/{long_id}", token=b["ops_token"])
        rec.expect("AC-1.16", "64-char deployment id readable", r2, 200)
    # empty fleet is a valid reset
    b = reset_body("e" + key()[2:8], deps=[], teams=("t1",))
    r = c.call("POST", "/_test/reset", b)
    rec.ok("AC-1.20", "reset with no deployments", r.status == 204, 204, r.short())
    r = c.call("POST", "/_test/reset", reset_body("z"), timeout=15)
    rec.ok("AC-1.20", "reset answers within 10 s", r.ms < 10000, "<10000 ms", f"{r.ms:.0f} ms")


def g_auth(c, rec, a):
    ctx = Ctx(c)
    ctx.must(ctx.release("libz", "1.0.0", 0), 201, "release")
    ctx.must(ctx.advisory("A0", "libz", [{"introduced": None, "fixed": None}]), 201, "advisory")
    eps = [
        ("POST", "/releases", {"feed"}),
        ("POST", "/advisories", {"feed"}),
        ("POST", "/advisories/A0/exploited", {"feed"}),
        ("GET", "/advisories/A0", {"ops"}),
        ("POST", "/deployments/d1/scans", {"scanner"}),
        ("GET", "/deployments/d1", {"ops", "t1"}),
        ("POST", "/deployments/d1/changes", {"ops"}),
        ("GET", "/exposures", {"ops", "t1", "t2"}),
        ("POST", "/tokens", {"ops"}),
        ("POST", "/plans", {"ops"}),
        ("GET", "/summary", {"ops"}),
    ]
    for m, p, allowed in eps:
        body = {} if m == "POST" else None
        kw = {"body": body} if body is not None else {}
        for desc, auth in [("no Authorization", None), ("unknown bearer", "Bearer nope-" + key()),
                           ("token without Bearer", ctx.tok["ops"]), ("Basic scheme", "Basic " + ctx.tok["ops"]),
                           ("empty bearer", "Bearer ")]:
            r = c.call(m, p, auth=auth, **kw)
            rec.expect("AC-1.21", f"{m} {p} {desc} -> 401", r, 401, "unauthenticated")
        for who in ("feed", "scanner", "ops", "t1", "t2"):
            if who in allowed:
                continue
            if who == "t2" and p == "/deployments/d1":
                r = c.call(m, p, token=ctx.tok[who], **kw)
                rec.expect("AC-1.22", f"t2 {m} {p} (other team's) -> 404 not 403", r, 404, "not_found")
                continue
            r = c.call(m, p, token=ctx.tok[who], **kw)
            rec.expect("AC-1.21", f"{who} {m} {p} (body {{}}, no key) -> 403", r, 403, "forbidden")
    # allowed reads succeed
    for who, p in [("ops", "/deployments/d1"), ("t1", "/deployments/d1"), ("ops", "/exposures"),
                   ("t1", "/exposures"), ("ops", "/summary"), ("ops", "/advisories/A0")]:
        r = ctx.get(p, who)
        rec.expect("AC-1.21", f"{who} GET {p} -> 200", r, 200)
    for p in ("/_test/export",):
        r = c.call("GET", p)
        rec.ok("AC-1.21", f"GET {p} needs no token", r.status == 200, 200, r.status)


def g_order(c, rec, a):
    ctx = Ctx(c)
    ctx.must(ctx.release("libz", "1.0.0", 0), 201, "release")
    r = c.call("POST", "/plans", {}, auth="Bearer nope")
    rec.expect("AC-1.19", "unknown token + bad body -> 401 first", r, 401, "unauthenticated")
    r = c.call("GET", "/deployments/nope")
    rec.expect("AC-1.19", "no token + unknown path id -> 401 first", r, 401, "unauthenticated")
    r = ctx.get("/deployments/nope", "feed")
    rec.expect("AC-1.19", "forbidden caller + unknown path id -> 403 before 404", r, 403, "forbidden")
    r = ctx.post("/deployments/nope/changes", {}, "scanner", nokey=True)
    rec.expect("AC-1.19", "scanner POST changes on unknown id, bad body -> 403", r, 403, "forbidden")
    r = ctx.post("/deployments/d1/changes", {}, "t1", nokey=True)
    rec.expect("AC-1.19", "team POST changes own deployment -> 403", r, 403, "forbidden")
    r = ctx.post("/deployments/nope/scans", {}, "scanner", nokey=True)
    rec.expect("AC-1.19", "unknown path id + bad body + no key -> 404 before 422", r, 404, "not_found")
    r = ctx.post("/advisories/nope/exploited", {"x": 1}, "feed", nokey=True)
    rec.expect("AC-1.19", "exploited unknown advisory + bad body -> 404 before 422", r, 404, "not_found")
    r = ctx.post("/deployments/nope/changes", {"day": 0, "criticality": 9}, "ops")
    rec.expect("AC-1.19", "changes unknown deployment + invalid criticality -> 404", r, 404, "not_found")
    # body before repeated key
    k1 = key()
    ctx.must(ctx.release("libz", "1.1.0", 5, k=k1), 201, "release k1")
    r = ctx.post("/releases", {"package": "libz", "version": "x", "day": 5}, "feed", k1)
    rec.expect("AC-1.19", "used key + invalid body -> 422 (not reuse)", r, 422, "validation_failed")
    r = ctx.post("/releases", {"package": "libz", "version": "1.5.0", "day": 1}, "feed", nokey=True)
    rec.expect("AC-1.19", "missing key + stale day -> 422 before stale_time", r, 422, "validation_failed")
    # repeated key before stale
    r = ctx.post("/releases", {"package": "libz", "version": "1.2.0", "day": 1}, "feed", k1)
    rec.expect("AC-1.19", "reused key, different body, stale day -> 409 idempotency_key_reuse", r, 409,
               "idempotency_key_reuse")
    ctx.must(ctx.release("libz", "1.3.0", 10), 201, "advance to day 10")
    r = ctx.post("/releases", {"package": "libz", "version": "1.1.0", "day": 5}, "feed", k1)
    rec.ok("AC-1.19", "replay of an earlier request after day moved on -> first response (201)",
           r.status == 201 and r.body == {"release": {"package": "libz", "version": "1.1.0", "day": 5}},
           "201 release 1.1.0 day 5", r.short())
    # stale before state
    r = ctx.release("libz", "1.0.0", 9)
    rec.expect("AC-1.19", "duplicate release at stale day -> stale_time", r, 409, "stale_time")
    r = ctx.tokens({"team_id": "nope", "token": "zz-" + key(), "day": 9})
    rec.expect("AC-1.19", "tokens unknown team at stale day -> stale_time", r, 409, "stale_time")
    r = ctx.tokens({"team_id": "t2", "token": ctx.tok["ops"], "day": 9})
    rec.expect("AC-1.19", "tokens taken token at stale day -> stale_time", r, 409, "stale_time")
    r = ctx.scan("d1", 9, {"libz": "9.9.9"})
    import s1lib as _s1
    if _s1.STAGE4:
        rec.note("AC-1.19", "scan unknown release one day back", f"stage 4 (AC-4.11 late scans): {r.short()}")
    else:
        rec.expect("AC-1.19", "scan unknown release at stale day -> stale_time", r, 409, "stale_time")
    ctx.must(ctx.advisory("A1", "libz", [{"introduced": None, "fixed": "1.1.0"}], day=10), 201, "adv")
    r = ctx.advisory("A1", "libz", [{"introduced": None, "fixed": "1.1.0"}], day=9)
    rec.expect("AC-1.19", "advisory already_exists at stale day -> stale_time", r, 409, "stale_time")
    ctx.must(ctx.exploited("A1", 10), 200, "exploit")
    r = ctx.exploited("A1", 9)
    rec.expect("AC-1.19", "exploited twice at stale day -> stale_time", r, 409, "stale_time")
    ctx.must(ctx.plan(10, 1), 201, "plan 10")
    ctx.must(ctx.release("libz", "1.4.0", 11), 201, "day 11")
    r = ctx.plan(10, 1)
    rec.expect("AC-1.19", "plan for planned day that is stale -> stale_time", r, 409, "stale_time")
    r = ctx.plan(11, 1)
    rec.expect("AC-1.19", "plan at current day -> 201", r, 201)
    r = ctx.plan(11, 1)
    rec.expect("AC-1.19", "second plan at current day -> already_planned", r, 409, "already_planned")
    # A9: GET /exposures query errors: 422 limit/after before 404 deployment_id
    for qs, st, code, d in [
        ("deployment_id=nope&limit=0", 422, "validation_failed", "unknown deployment_id + limit 0 -> 422 (A9)"),
        ("deployment_id=nope&after=bad", 422, "validation_failed", "unknown deployment_id + bad after -> 422 (A9)"),
        ("deployment_id=nope", 404, "not_found", "unknown deployment_id -> 404"),
        ("deployment_id=" + q("bad id!"), 404, "not_found", "deployment_id not matching id pattern -> 404 (A9)"),
    ]:
        rec.expect("AC-1.19", f"GET /exposures?{qs}: {d}", ctx.get("/exposures?" + qs), st, code)
    r = ctx.get("/exposures?deployment_id=d3", "t1")
    rec.expect("AC-1.22", "team GET /exposures?deployment_id=<other team's> -> 404", r, 404, "not_found")
    r = ctx.get("/exposures?deployment_id=d3&limit=501", "t1")
    rec.expect("AC-1.19", "other team's deployment_id + limit 501 -> 422 (A9)", r, 422, "validation_failed")


def g_days(c, rec, a):
    ctx = Ctx(c)
    for desc, d in [("missing", None), ("-1", -1), ("1.5", 1.5), ('"3"', "3"), ("true", True),
                    ("null", "NULL")]:
        b = {"package": "libz", "version": "1.0.0"}
        if d == "NULL":
            b["day"] = None
        elif d is not None:
            b["day"] = d
        r = ctx.post("/releases", b, "feed")
        rec.expect("AC-1.12", f"release day {desc} -> 422", r, 422, "validation_failed")
    r = ctx.post("/releases", {"package": "libz", "version": "1.0.0", "day": 2.0}, "feed")
    rec.expect("AC-1.18", "release day 2.0 (float) -> 422", r, 422, "validation_failed")
    if r.status in (200, 201):
        ctx.m.release("libz", "1.0.0", 2)
    for desc, body, path, who in [
        ("advisory", {"advisory_id": "Ax", "package": "libz", "ranges": [{"introduced": None, "fixed": None}],
                      "severity": 1, "likelihood": 1, "day": -1}, "/advisories", "feed"),
        ("exploited", {"day": -1}, "/advisories/Ax/exploited", "feed"),
        ("scan", {"day": -1, "packages": []}, "/deployments/d1/scans", "scanner"),
        ("change", {"day": -1, "criticality": 2}, "/deployments/d1/changes", "ops"),
        ("tokens", {"team_id": "t1", "token": "new-" + key(), "day": -1}, "/tokens", "ops"),
        ("plan", {"day": -1, "slots": 1}, "/plans", "ops"),
    ]:
        r = ctx.post(path, body, who)
        exp = 404 if desc == "exploited" else 422
        rec.expect("AC-1.12", f"{desc} day -1 -> {exp}", r, exp)
    for desc, body, path, who in [
        ("scan", {"packages": []}, "/deployments/d1/scans", "scanner"),
        ("change", {"criticality": 2}, "/deployments/d1/changes", "ops"),
        ("tokens", {"team_id": "t1", "token": "new-" + key()}, "/tokens", "ops"),
        ("plan", {"slots": 1}, "/plans", "ops"),
    ]:
        rec.expect("AC-1.12", f"{desc} without day -> 422", ctx.post(path, body, who), 422, "validation_failed")
    ctx.must(ctx.release("libz", "1.1.0", 5), 201, "day 5")
    r = ctx.release("libz", "1.2.0", 5)
    rec.expect("AC-1.12", "day equal to highest accepted -> accepted", r, 201)
    r = ctx.release("libz", "1.3.0", 4)
    rec.expect("AC-1.12", "day below highest -> 409 stale_time", r, 409, "stale_time")
    r = ctx.release("libz", "1.3.0", 5)
    rec.expect("AC-1.12", "stale request changed nothing (release then accepted)", r, 201)
    # refusals do not raise the day
    r = ctx.release("libz", "1.3.0", 50)
    rec.expect("AC-1.12", "409 already_released at day 50", r, 409, "already_released")
    r = ctx.post("/releases", {"package": "libz", "version": "bad", "day": 60}, "feed")
    rec.expect("AC-1.12", "422 at day 60", r, 422)
    r = ctx.tokens({"team_id": "nope", "token": "x-" + key(), "day": 70})
    rec.expect("AC-1.12", "404 unknown team at day 70", r, 404, "not_found")
    r = ctx.post("/releases", {"package": "libz", "version": "7.0.0", "day": 80}, "scanner")
    rec.expect("AC-1.12", "403 at day 80", r, 403)
    r = ctx.exploited("nope", 90)
    rec.expect("AC-1.12", "404 unknown advisory at day 90", r, 404)
    r = ctx.scan("d1", 95, {"libz": "8.8.8"})
    rec.expect("AC-1.12", "409 unknown_release at day 95", r, 409, "unknown_release")
    r = ctx.get("/summary")
    rec.ok("AC-1.12", "refusals did not raise the highest day (summary day 5)", r.body and r.body.get("day") == 5,
           5, r.short())
    r = ctx.release("libz", "1.4.0", 6)
    rec.expect("AC-1.12", "day 6 accepted after refused higher days", r, 201)
    # stale on every state-changing endpoint, changing nothing
    ctx.must(ctx.advisory("A1", "libz", [{"introduced": None, "fixed": "1.4.0"}], day=10), 201, "adv")
    ctx.must(ctx.scan("d1", 10, {"libz": "1.1.0"}), 200, "scan")
    snap = ctx.snapshot()
    stale = [
        ("release", lambda: ctx.release("libz", "5.0.0", 9)),
        ("advisory", lambda: ctx.advisory("A2", "libz", [{"introduced": None, "fixed": None}], day=9)),
        ("exploited", lambda: ctx.exploited("A1", 9)),
        ("scan", lambda: ctx.scan("d1", 9, {})),
        ("change", lambda: ctx.change("d1", 9, crit=5)),
        ("tokens", lambda: ctx.tokens({"team_id": "t1", "token": "n-" + key(), "day": 9})),
        ("plan", lambda: ctx.plan(9, 5)),
    ]
    import s1lib as _s1
    for desc, f in stale:
        if desc == "scan" and _s1.STAGE4:
            rec.note("AC-1.12", "scan one day back", f"stage 4 (AC-4.11 late scan, changes nothing now): {f().short()}")
            continue
        rec.expect("AC-1.12", f"stale {desc} -> 409 stale_time", f(), 409, "stale_time")
    rec.ok("AC-1.12", "stale requests changed nothing (snapshot equal)", ctx.snapshot() == snap, "equal",
           "differs")
    r = ctx.get("/deployments/d1", "t1")
    rec.expect("AC-1.12", "stale token change did not rotate t1's token", r, 200)
    r = ctx.get("/advisories/A2")
    rec.expect("AC-1.12", "stale advisory not created", r, 404, "not_found")


BAD_VERSIONS = ["01.0.0", "1.00.0", "1.0.00", "1.0", "1", "1.0.0.0", "v1.0.0", " 1.0.0", "1.0.0 ", "1.0.0\n",
                "1.0.0-rc1", "1.0.0+b1", "-1.0.0", "+1.0.0", "1..0", "1000000000.0.0", "0.1000000000.0", "",
                "1.0.x", "1_0.0.0", "١.0.0", "1.0.0\u0000", "1.0.0.", ".1.0.0", "1. 0.0", "1,0,0", "0x1.0.0",
                "1.-0.0"]


def g_versions(c, rec, a):
    ctx = Ctx(c)
    for v in ["0.0.0", "1.10.0", "999999999.999999999.999999999", "10.0.0", "0.0.1"]:
        rec.expect("AC-1.14", f"valid version {v!r} -> 201", ctx.release("libz", v, 0), 201)
    for v in BAD_VERSIONS + [1, None, ["1.0.0"], 1.0]:
        r = ctx.post("/releases", {"package": "libz", "version": v, "day": 0}, "feed")
        rec.expect("AC-1.14", f"release version {v!r} -> 422", r, 422, "validation_failed")
    for v in ["01.0.0", "1.0", "v1.0.0", "1.0.0\n", "1_0.0.0", "١.0.0"]:
        r = ctx.post("/deployments/d1/scans", {"day": 0, "packages": [{"package": "libz", "version": v}]},
                     "scanner")
        rec.expect("AC-1.14", f"scan version {v!r} -> 422", r, 422, "validation_failed")
        for fld in ("introduced", "fixed"):
            rg = {"introduced": None, "fixed": None}
            rg[fld] = v
            r = ctx.post("/advisories", {"advisory_id": "AV", "package": "libz", "ranges": [rg], "severity": 1,
                                         "likelihood": 1, "day": 0}, "feed")
            rec.expect("AC-1.14", f"advisory range {fld} {v!r} -> 422", r, 422, "validation_failed")
    # numeric comparison
    for v in ["1.9.0", "1.2.0", "2.0.0"]:
        ctx.must(ctx.release("libz", v, 0), 201, "release")
    ctx.must(ctx.advisory("A1", "libz", [{"introduced": None, "fixed": "1.10.0"}], day=1), 201, "adv")
    ctx.must(ctx.scan("d1", 1, {"libz": "1.9.0"}), 200, "scan")
    ctx.must(ctx.scan("d3", 1, {"libz": "1.10.0"}), 200, "scan")
    ex, _ = ctx.exposures()
    keys_ = [(e["deployment_id"], e["advisory_id"]) for e in ex]
    rec.ok("AC-1.14", "1.9.0 inside [null,1.10.0) and 1.10.0 outside (numeric compare)",
           keys_ == [("d1", "A1")], [("d1", "A1")], keys_)
    r = ctx.plan(7, 5)  # 7 mod 7 = 0 -> d1 in window
    ups = r.body.get("plan", {}).get("upgrades") if r.status == 201 else None
    viol = ctx.m.check_plan(7, 5, ups) if ups is not None else ["no plan"]
    rec.ok("AC-1.14", "plan upgrades d1 libz to a numerically newer version (oracle)", not viol, "legal & full",
           viol or ups)
    if ups:
        vs = [u["version"] for u in ups if u["deployment_id"] == "d1"]
        rec.ok("AC-1.14", "d1 upgrade is not 1.2.0 (string order bug)", "1.2.0" not in vs, "not 1.2.0", vs)
    # 9-digit components compare numerically
    for v in ["999999999.0.0", "99999999.0.0"]:
        ctx.must(ctx.release("big", v, 7), 201, "release big")
    ctx.must(ctx.advisory("A2", "big", [{"introduced": "99999999.0.0", "fixed": "999999999.0.0"}], day=7), 201,
             "adv big")
    ctx.must(ctx.scan("d2", 7, {"big": "99999999.0.0"}), 200, "scan big")
    d = ctx.state_diff()
    rec.ok("AC-1.14", "9-digit versions compare as numbers (state == model)", not d, "equal", d)


def g_ranges(c, rec, a):
    ctx = Ctx(c)
    for v in ["1.0.0", "1.2.0", "1.9.0", "1.10.0", "2.0.0"]:
        ctx.must(ctx.release("libz", v, 0), 201, "release")
    base = {"advisory_id": "R", "package": "libz", "severity": 50, "likelihood": 10, "day": 0}

    def adv(ranges, aid="R"):
        b = dict(base, ranges=ranges, advisory_id=aid)
        return ctx.post("/advisories", b, "feed")
    bads = [
        ("range missing fixed", [{"introduced": "1.0.0"}]),
        ("range missing introduced", [{"fixed": "1.0.0"}]),
        ("range extra key", [{"introduced": None, "fixed": None, "x": 1}]),
        ("introduced == fixed", [{"introduced": "1.2.0", "fixed": "1.2.0"}]),
        ("introduced > fixed (1.10.0 vs 1.9.0)", [{"introduced": "1.10.0", "fixed": "1.9.0"}]),
        ("ranges empty", []),
        ("11 ranges", [{"introduced": None, "fixed": None}] * 11),
        ("range not an object", ["1.0.0"]),
        ("ranges not a list", {"introduced": None, "fixed": None}),
        ("ranges null", None),
        ("introduced number", [{"introduced": 1, "fixed": None}]),
    ]
    for desc, rg in bads:
        rec.expect("AC-1.15", f"advisory {desc} -> 422", adv(rg), 422, "validation_failed")
    rec.expect("AC-1.15", "advisory with 10 ranges -> 201", adv([{"introduced": None, "fixed": None}] * 10, "R10"),
               201)
    ctx.m.advisory("R10", "libz", [{"introduced": None, "fixed": None}] * 10, 50, 10, 0)
    rec.expect("AC-1.15", "introduced 1.9.0 < fixed 1.10.0 (numeric) -> 201",
               adv([{"introduced": "1.9.0", "fixed": "1.10.0"}], "R11"), 201)
    ctx.m.advisory("R11", "libz", [{"introduced": "1.9.0", "fixed": "1.10.0"}], 50, 10, 0)
    rg = [{"introduced": "1.2.0", "fixed": "1.9.0"}, {"introduced": "2.0.0", "fixed": None}]
    ctx.must(ctx.advisory("R12", "libz", rg, day=1), 201, "R12")
    for did, v in [("d1", "1.2.0"), ("d2", "1.9.0"), ("d3", "2.0.0")]:
        ctx.must(ctx.scan(did, 1, {"libz": v}), 200, "scan")
    ex, _ = ctx.exposures()
    got = sorted((e["deployment_id"], e["advisory_id"]) for e in ex if e["advisory_id"] == "R12")
    rec.ok("AC-1.15", "introduced inclusive, fixed exclusive, second range open-ended",
           got == [("d1", "R12"), ("d3", "R12")], [("d1", "R12"), ("d3", "R12")], got)
    d = ctx.state_diff()
    rec.ok("AC-1.15", "state equals model after range scenario", not d, "equal", d)


def g_names(c, rec, a):
    ids = ["B", "Z", "_", "a", "a-1", "a1", "10", "9", "a.b", "a:b"]
    deps = [(d, "t1", 1, [0]) for d in ids]
    ctx = Ctx(c, deps=deps, teams=("t1",))
    for p in ["Libz", "-libz", "lib_z", "lib z", "a" * 65, "", "libz\n", "lïbz", "lib.z"]:
        r = ctx.post("/releases", {"package": p, "version": "1.0.0", "day": 0}, "feed")
        rec.expect("AC-1.16", f"package name {p!r} -> 422", r, 422, "validation_failed")
    r = ctx.post("/releases", {"package": 5, "version": "1.0.0", "day": 0}, "feed")
    rec.expect("AC-1.16", "package name 5 -> 422", r, 422, "validation_failed")
    for p in ["a" * 64, "0", "a-", "9-x", "z9", "a-b", "a1", "b"]:
        rec.expect("AC-1.16", f"package name {p!r} -> 201", ctx.release(p, "1.0.0", 0), 201)
    for aid in ["", "a" * 65, "A 1", "A/1", "A#1", "Ä1", "A1\n", "A?1"]:
        r = ctx.post("/advisories", {"advisory_id": aid, "package": "a1", "ranges": [{"introduced": None,
                     "fixed": None}], "severity": 1, "likelihood": 1, "day": 0}, "feed")
        rec.expect("AC-1.16", f"advisory_id {aid!r} -> 422", r, 422, "validation_failed")
    for aid in ["X" * 64, "A.b:c_d-e"]:
        rec.expect("AC-1.16", f"advisory_id {aid!r} -> 201",
                   ctx.advisory(aid, "z9", [{"introduced": None, "fixed": "2.0.0"}], day=0), 201)
    r = ctx.get("/advisories/" + q("A.b:c_d-e"))
    rec.expect("AC-1.16", "GET advisory with . : _ - in id", r, 200)
    # string ordering of advisory ids and deployment ids
    for aid in ["A10", "A9", "a", "B", "_"]:
        ctx.must(ctx.advisory(aid, "a1", [{"introduced": None, "fixed": None}], day=1), 201, "adv")
    for d in ids:
        ctx.must(ctx.scan(d, 1, [{"package": "z9", "version": "1.0.0"}, {"package": "a1", "version": "1.0.0"},
                                 {"package": "a-b", "version": "1.0.0"}, {"package": "b", "version": "1.0.0"}]),
                 200, "scan")
    ex, _ = ctx.exposures(limit=7)
    got = [(e["deployment_id"], e["advisory_id"]) for e in ex]
    exp = [(e["deployment_id"], e["advisory_id"]) for e in ctx.m.exposures()]
    rec.ok("AC-1.16", "exposures ordered by deployment_id then advisory_id, plain string order",
           got == exp, exp[:12], got[:12])
    r = ctx.get("/deployments/a1")
    pk = [p["package"] for p in r.body["deployment"]["packages"]] if r.status == 200 else r.short()
    rec.ok("AC-1.16", "deployment packages in plain string order (a-b < a1 < b < z9)",
           pk == ["a-b", "a1", "b", "z9"], ["a-b", "a1", "b", "z9"], pk)
    r = ctx.get("/exposures?after=" + q("a-1/_") + "&limit=500")
    got = [(e["deployment_id"], e["advisory_id"]) for e in r.body["exposures"]] if r.status == 200 else r.short()
    rec.ok("AC-1.32", "after a-1/_ continues strictly after in string order", got == [x for x in exp if x > ("a-1", "_")],
           "strictly after", got[:6])


def g_validation(c, rec, a):
    ctx = Ctx(c)
    ctx.must(ctx.release("libz", "1.0.0", 0), 201, "release")
    ctx.must(ctx.advisory("A1", "libz", [{"introduced": None, "fixed": None}]), 201, "adv")
    cases = {
        ("/releases", "feed"): {"package": "libz", "version": "2.0.0", "day": 0},
        ("/advisories", "feed"): {"advisory_id": "A2", "package": "libz",
                                  "ranges": [{"introduced": None, "fixed": None}], "severity": 1,
                                  "likelihood": 1, "day": 0},
        ("/advisories/A1/exploited", "feed"): {"day": 0},
        ("/deployments/d1/scans", "scanner"): {"day": 0, "packages": [{"package": "libz", "version": "1.0.0"}]},
        ("/deployments/d1/changes", "ops"): {"day": 0, "criticality": 2},
        ("/tokens", "ops"): {"team_id": "t1", "token": "fresh-" + key(), "day": 0},
        ("/plans", "ops"): {"day": 0, "slots": 1},
    }
    wrong = {"package": 5, "version": 5, "day": "0", "advisory_id": 5, "ranges": "x", "severity": "1",
             "likelihood": True, "packages": {}, "criticality": "2", "team_id": 1, "token": 5, "slots": "1"}
    for (path, who), good in cases.items():
        for desc, raw in [("malformed JSON", "{"), ("list body", "[]"), ("null body", "null"),
                          ("string body", '"x"'), ("empty body", "")]:
            r = ctx.post(path, None, who, raw=raw)
            rec.expect("AC-1.18", f"POST {path} {desc} -> 422", r, 422, "validation_failed")
        r = ctx.post(path, dict(good, extra=1), who)
        rec.expect("AC-1.18", f"POST {path} unknown field -> 422", r, 422, "validation_failed")
        for f in good:
            if path.endswith("/changes") and f == "criticality":
                continue
            b = {k: v for k, v in good.items() if k != f}
            rec.expect("AC-1.18", f"POST {path} missing {f} -> 422", ctx.post(path, b, who), 422,
                       "validation_failed")
            if f in wrong:
                b = dict(good)
                b[f] = wrong[f]
                rec.expect("AC-1.18", f"POST {path} {f} wrong type -> 422", ctx.post(path, b, who), 422,
                           "validation_failed")
    # nested unknown fields
    r = ctx.post("/deployments/d1/scans", {"day": 0, "packages": [{"package": "libz", "version": "1.0.0",
                                                                    "x": 1}]}, "scanner")
    rec.expect("AC-1.18", "scan package entry unknown field -> 422", r, 422, "validation_failed")
    r = ctx.post("/deployments/d1/scans", {"day": 0, "packages": [{"package": "libz"}]}, "scanner")
    rec.expect("AC-1.18", "scan package entry missing version -> 422", r, 422, "validation_failed")
    r = ctx.post("/deployments/d1/scans", {"day": 0, "packages": ["libz"]}, "scanner")
    rec.expect("AC-1.18", "scan package entry not object -> 422", r, 422, "validation_failed")
    r = ctx.post("/advisories", dict(cases[("/advisories", "feed")], ranges=[{"introduced": None, "fixed": None,
                                                                             "extra": None}]), "feed")
    rec.expect("AC-1.18", "advisory range unknown field -> 422", r, 422, "validation_failed")
    # unknown ids in path
    for m, p, who, b in [("POST", "/advisories/nope/exploited", "feed", {"day": 0}),
                         ("GET", "/advisories/nope", "ops", None),
                         ("POST", "/deployments/nope/scans", "scanner", {"day": 0, "packages": []}),
                         ("POST", "/deployments/nope/changes", "ops", {"day": 0, "criticality": 1}),
                         ("GET", "/deployments/nope", "ops", None),
                         ("GET", "/deployments/nope", "t1", None)]:
        if m == "GET":
            r = ctx.get(p, who)
        else:
            r = ctx.post(p, b, who)
        rec.expect("AC-1.18", f"{m} {p} ({who}) unknown id -> 404", r, 404, "not_found")
    # nothing was created by the refused requests
    r = ctx.get("/advisories/A2")
    rec.expect("AC-1.18", "refused advisory not created", r, 404)
    d = ctx.state_diff()
    rec.ok("AC-1.18", "state unchanged by refusals (== model)", not d, "equal", d)


def g_tokens(c, rec, a):
    ctx = Ctx(c)
    old = dict(ctx.tok)
    k_feed = key()
    first = ctx.must(ctx.release("libz", "1.0.0", 1, k=k_feed), 201, "release")
    new_t1 = "new-t1-" + key()
    r = ctx.tokens({"team_id": "t1", "token": new_t1, "day": 2})
    rec.ok("AC-1.23", "team token -> 200 {token:{team_id,day}}", r.status == 200 and
           r.body == {"token": {"team_id": "t1", "day": 2}}, '{"token":{"team_id":"t1","day":2}}', r.short())
    rec.ok("AC-1.23", "answer does not repeat the token", new_t1 not in r.text, "absent", r.text)
    if r.status == 200:
        ctx.tok["t1"] = new_t1
    rec.expect("AC-1.23", "old t1 token -> 401", c.call("GET", "/deployments/d1", token=old["t1"]), 401,
               "unauthenticated")
    rec.expect("AC-1.23", "new t1 token reads own deployment", ctx.get("/deployments/d1", "t1"), 200)
    rec.expect("AC-1.23", "new t1 token still isolated (other team's -> 404)", ctx.get("/deployments/d3", "t1"),
               404)
    new_feed = "new-feed-" + key()
    r = ctx.tokens({"role": "feed", "token": new_feed, "day": 3})
    rec.ok("AC-1.23", "role feed -> 200 {token:{role:feed,day}} (A1)", r.status == 200 and
           r.body == {"token": {"role": "feed", "day": 3}}, '{"token":{"role":"feed","day":3}}', r.short())
    rec.ok("AC-1.23", "feed answer does not repeat the token", new_feed not in r.text, "absent", r.text)
    if r.status == 200:
        ctx.tok["feed"] = new_feed
    rec.expect("AC-1.23", "old feed token -> 401",
               c.call("POST", "/releases", {"package": "libz", "version": "3.0.0", "day": 3}, token=old["feed"],
                      key=key()), 401, "unauthenticated")
    rec.expect("AC-1.23", "new feed token publishes", ctx.release("libz", "1.1.0", 3), 201)
    # keys survive a token change
    r = ctx.post("/releases", {"package": "libz", "version": "1.0.0", "day": 1}, "feed", k_feed)
    rec.ok("AC-1.37", "feed replays a key used under its old token -> first response", r.status == first.status and
           r.body == first.body, first.short(), r.short())
    r = ctx.post("/releases", {"package": "libz", "version": "1.0.9", "day": 3}, "feed", k_feed)
    rec.expect("AC-1.37", "old key with a new body under new token -> idempotency_key_reuse", r, 409,
               "idempotency_key_reuse")
    new_scan = "new-scan-" + key()
    r = ctx.tokens({"role": "scanner", "token": new_scan, "day": 3})
    rec.expect("AC-1.23", "role scanner -> 200", r, 200)
    if r.status == 200:
        ctx.tok["scanner"] = new_scan
    rec.expect("AC-1.23", "old scanner token -> 401",
               c.call("POST", "/deployments/d1/scans", {"day": 3, "packages": []}, token=old["scanner"], key=key()),
               401)
    rec.expect("AC-1.23", "new scanner token scans", ctx.scan("d1", 3, {"libz": "1.0.0"}), 200)
    bads = [
        ("team_id and role", {"team_id": "t1", "role": "feed"}),
        ("no target", {}),
        ("role ops", {"role": "ops"}),
        ("role team", {"role": "team"}),
        ("role Feed", {"role": "Feed"}),
        ("role null", {"role": None}),
        ("team_id null", {"team_id": None}),
        ("extra field", {"team_id": "t1", "x": 1}),
        ("feed field", {"feed": True}),
    ]
    for desc, tgt in bads:
        b = dict(tgt, token="bad-" + key(), day=3)
        rec.expect("AC-1.23", f"tokens {desc} -> 422", ctx.tokens(b), 422, "validation_failed")
    for desc, tok in [("empty token", ""), ("token number", 5), ("token null", None)]:
        rec.expect("AC-1.23", f"tokens {desc} -> 422", ctx.tokens({"team_id": "t2", "token": tok, "day": 3}), 422,
                   "validation_failed")
    rec.expect("AC-1.23", "tokens missing token -> 422", ctx.tokens({"team_id": "t2", "day": 3}), 422)
    rec.expect("AC-1.23", "tokens unknown team -> 404", ctx.tokens({"team_id": "t9", "token": "u-" + key(),
                                                                   "day": 3}), 404, "not_found")
    for desc, tok in [("ops token", ctx.tok["ops"]), ("t2 current", ctx.tok["t2"]), ("t1 replaced", old["t1"]),
                      ("t1 current", ctx.tok["t1"]), ("feed replaced", old["feed"]),
                      ("scanner current", ctx.tok["scanner"]), ("feed current", ctx.tok["feed"])]:
        rec.expect("AC-1.23", f"tokens {desc} -> 409 token_taken",
                   ctx.tokens({"team_id": "t2", "token": tok, "day": 3}), 409, "token_taken")
    rec.expect("AC-1.23", "role scanner given t1's replaced token -> token_taken",
               ctx.tokens({"role": "scanner", "token": old["t1"], "day": 3}), 409, "token_taken")
    rec.expect("AC-1.23", "t2 still uses its token after refusals", ctx.get("/exposures", "t2"), 200)
    # a refused token request does not make the token taken
    cand = "cand-" + key()
    ctx.tokens({"team_id": "t9", "token": cand, "day": 3})
    rec.expect("AC-1.23", "token from a refused (404) request is still free", ctx.tokens({"team_id": "t2",
               "token": cand, "day": 3}), 200)


def g_release_adv(c, rec, a):
    ctx = Ctx(c)
    r = ctx.release("libz", "1.0.0", 0)
    rec.ok("AC-1.24", "release -> 201 exact body", r.status == 201 and r.body == {"release": {
        "package": "libz", "version": "1.0.0", "day": 0}}, "201 release", r.short())
    rec.expect("AC-1.24", "same package+version -> already_released", ctx.release("libz", "1.0.0", 0), 409,
               "already_released")
    rec.expect("AC-1.24", "same version other package -> 201", ctx.release("zlib", "1.0.0", 0), 201)
    rec.expect("AC-1.24", "same package other version -> 201", ctx.release("libz", "1.0.1", 0), 201)
    rg = [{"introduced": "1.0.0", "fixed": "1.0.1"}]
    r = ctx.advisory("A1", "libz", rg, 75, 120, 3)
    exp = {"advisory": {"advisory_id": "A1", "package": "libz", "ranges": rg, "severity": 75, "likelihood": 120,
                        "published_day": 3, "exploited_day": None}}
    rec.ok("AC-1.25", "advisory -> 201 exact body", r.status == 201 and r.body == exp, exp, r.short())
    rec.expect("AC-1.25", "known advisory_id -> already_exists", ctx.advisory("A1", "zlib", rg, 1, 1, 3), 409,
               "already_exists")
    rec.expect("AC-1.25", "advisory for a package without releases -> 201",
               ctx.advisory("A2", "never-released", [{"introduced": None, "fixed": None}], 0, 0, 3), 201)
    rec.expect("AC-1.25", "severity 100 likelihood 1000 -> 201",
               ctx.advisory("A3", "libz", [{"introduced": None, "fixed": "1.0.0"}], 100, 1000, 3), 201)
    for desc, sev, lik in [("severity -1", -1, 1), ("severity 101", 101, 1), ("severity 50.5", 50.5, 1),
                           ("severity true", True, 1), ("likelihood -1", 1, -1), ("likelihood 1001", 1, 1001),
                           ("likelihood '5'", 1, "5"), ("severity null", None, 1)]:
        r = ctx.post("/advisories", {"advisory_id": "AX", "package": "libz", "ranges": rg, "severity": sev,
                                     "likelihood": lik, "day": 3}, "feed")
        rec.expect("AC-1.25", f"advisory {desc} -> 422", r, 422, "validation_failed")
    r = ctx.exploited("A1", 9)
    exp["advisory"]["exploited_day"] = 9
    rec.ok("AC-1.26", "exploited -> 200 advisory with exploited_day", r.status == 200 and r.body == exp, exp,
           r.short())
    rec.expect("AC-1.26", "exploited again -> already_exploited", ctx.exploited("A1", 9), 409, "already_exploited")
    rec.expect("AC-1.26", "exploited unknown -> 404", ctx.exploited("nope", 9), 404, "not_found")
    rec.expect("AC-1.26", "exploited extra field -> 422",
               ctx.post("/advisories/A2/exploited", {"day": 9, "x": 1}, "feed"), 422, "validation_failed")
    r = ctx.get("/advisories/A1")
    rec.ok("AC-1.27", "GET advisory (ops) -> 200 same record", r.status == 200 and r.body == exp, exp, r.short())
    r = ctx.get("/advisories/A2")
    rec.ok("AC-1.27", "GET advisory never exploited -> exploited_day null", r.status == 200 and
           r.body == {"advisory": ctx.m.advisory_view("A2")}, ctx.m.advisory_view("A2"), r.short())
    rec.expect("AC-1.27", "GET advisory unknown -> 404", ctx.get("/advisories/zz"), 404, "not_found")
    # fix_by per severity band; publication opens exposures with opened_day = advisory day
    deps = [(f"d{i}", "t1", 1 + i % 5, [0]) for i in range(8)]
    ctx = Ctx(c, deps=deps, teams=("t1",))
    ctx.must(ctx.release("libz", "1.0.0", 0), 201, "rel")
    for i in range(8):
        ctx.must(ctx.scan(f"d{i}", 1, {"libz": "1.0.0"}), 200, "scan")
    for sev in [100, 90, 89, 70, 69, 40, 39, 0]:
        ctx.must(ctx.advisory(f"S{sev:03d}", "libz", [{"introduced": None, "fixed": None}], sev, 5, 4), 201, "adv")
    ex, _ = ctx.exposures()
    fb = sorted({(e["advisory_id"], e["opened_day"], e["fix_by"]) for e in ex})
    want = sorted({(f"S{s:03d}", 4, 4 + d) for s, d in [(100, 7), (90, 7), (89, 30), (70, 30), (69, 90), (40, 90),
                                                         (39, 180), (0, 180)]})
    rec.ok("AC-1.31", "fix_by = opened_day + 7/30/90/180 at every severity boundary", fb == want, want, fb)
    rec.ok("AC-1.25", "publication opened exposures on all 8 deployments (opened_day = 4)",
           len(ex) == 64 and all(e["opened_day"] == 4 for e in ex), 64, len(ex))
    d = ctx.state_diff()
    rec.ok("AC-1.35", "summary/exposures == model", not d, "equal", d)


def g_scans_deps(c, rec, a):
    ctx = Ctx(c)
    r = ctx.get("/deployments/d1")
    exp = {"deployment": {"deployment_id": "d1", "team_id": "t1", "criticality": 3, "windows": [0, 3],
                          "packages": [], "last_scan_day": None}}
    rec.ok("AC-1.29", "deployment before any scan: packages [] last_scan_day null", r.body == exp, exp, r.short())
    for p, v in [("libz", "1.0.0"), ("libz", "1.1.0"), ("abc", "2.0.0"), ("zz", "0.0.1")]:
        ctx.must(ctx.release(p, v, 0), 201, "rel")
    r = ctx.scan("d1", 4, [{"package": "zz", "version": "0.0.1"}, {"package": "libz", "version": "1.0.0"},
                           {"package": "abc", "version": "2.0.0"}])
    rec.ok("AC-1.28", "scan -> 200 {deployment} with packages in package order", r.status == 200 and
           r.body == model_deployment(ctx, "d1"), model_deployment(ctx, "d1"), r.short())
    rec.ok("AC-1.29", "GET deployment after scan (ops)", ctx.get("/deployments/d1").body ==
           model_deployment(ctx, "d1"), "model", ctx.get("/deployments/d1").short())
    rec.ok("AC-1.29", "GET own deployment (team)", ctx.get("/deployments/d1", "t1").body ==
           model_deployment(ctx, "d1"), "model", "")
    rec.expect("AC-1.22", "other team's deployment -> 404", ctx.get("/deployments/d1", "t2"), 404, "not_found")
    r = ctx.scan("d1", 5, {"libz": "1.1.0"})
    rec.ok("AC-1.28", "scan replaces everything (only libz 1.1.0)", r.status == 200 and
           r.body["deployment"]["packages"] == [{"package": "libz", "version": "1.1.0"}] and
           r.body["deployment"]["last_scan_day"] == 5, "libz 1.1.0, day 5", r.short())
    snap = ctx.get("/deployments/d1").body
    rec.expect("AC-1.28", "package listed twice (same version) -> 422",
               ctx.scan("d1", 6, [{"package": "libz", "version": "1.0.0"}, {"package": "libz",
                                                                             "version": "1.0.0"}]), 422)
    rec.expect("AC-1.28", "package listed twice (two versions) -> 422",
               ctx.scan("d1", 6, [{"package": "libz", "version": "1.0.0"}, {"package": "libz",
                                                                             "version": "1.1.0"}]), 422)
    rec.expect("AC-1.28", "unreleased version of released package -> unknown_release",
               ctx.scan("d1", 6, {"libz": "9.0.0"}), 409, "unknown_release")
    rec.expect("AC-1.28", "unreleased package -> unknown_release", ctx.scan("d1", 6, {"nope": "1.0.0"}), 409,
               "unknown_release")
    rec.expect("AC-1.28", "version released only for another package -> unknown_release",
               ctx.scan("d1", 6, {"abc": "1.0.0"}), 409, "unknown_release")
    rec.expect("AC-1.28", "unknown deployment -> 404", ctx.scan("nope", 6, {}), 404, "not_found")
    rec.expect("AC-1.28", "packages missing -> 422", ctx.post("/deployments/d1/scans", {"day": 6}, "scanner"), 422)
    rec.ok("AC-1.28", "refused scans changed nothing", ctx.get("/deployments/d1").body == snap, snap, "")
    r = ctx.scan("d1", 6, [])
    rec.ok("AC-1.28", "empty list -> runs nothing, last_scan_day 6", r.status == 200 and
           r.body["deployment"]["packages"] == [] and r.body["deployment"]["last_scan_day"] == 6, "[] / 6", r.short())
    # 30 packages per deployment
    pk = {f"p{i:02d}": "1.0.0" for i in range(30)}
    for p in pk:
        ctx.must(ctx.release(p, "1.0.0", 6), 201, "rel")
    r = ctx.scan("d2", 6, pk)
    rec.ok("AC-1.28", "scan with 30 packages", r.status == 200 and r.body == model_deployment(ctx, "d2"), 200,
           r.short())
    # changes
    ctx.must(ctx.advisory("A1", "libz", [{"introduced": None, "fixed": "1.1.0"}], 80, 1, 7), 201, "adv")
    ctx.must(ctx.scan("d3", 7, {"libz": "1.0.0"}), 200, "scan")
    before, _ = ctx.exposures()
    r = ctx.change("d3", 8, crit=1)
    rec.ok("AC-1.30", "change criticality only -> 200 record", r.status == 200 and
           r.body == model_deployment(ctx, "d3"), model_deployment(ctx, "d3"), r.short())
    r = ctx.change("d3", 8, windows=[2, 5])
    rec.ok("AC-1.30", "change windows only -> 200 record", r.status == 200 and
           r.body == model_deployment(ctx, "d3"), model_deployment(ctx, "d3"), r.short())
    r = ctx.change("d3", 9, crit=4, windows=[6])
    rec.ok("AC-1.30", "change both -> 200 record", r.status == 200 and r.body == model_deployment(ctx, "d3"),
           model_deployment(ctx, "d3"), r.short())
    rec.ok("AC-1.29", "GET deployment shows changed values", ctx.get("/deployments/d3", "t2").body ==
           model_deployment(ctx, "d3"), "model", "")
    after, _ = ctx.exposures()
    rec.ok("AC-1.5", "change does not move fix_by / opened_day", [(e["opened_day"], e["fix_by"]) for e in after] ==
           [(e["opened_day"], e["fix_by"]) for e in before], before, after)
    d = ctx.state_diff()
    rec.ok("AC-1.34", "summary risk uses new criticality (== model)", not d, "equal", d)
    for desc, b in [("neither field", {"day": 9}), ("criticality 0", {"day": 9, "criticality": 0}),
                    ("criticality 6", {"day": 9, "criticality": 6}), ("criticality 2.5", {"day": 9, "criticality": 2.5}),
                    ("criticality '3'", {"day": 9, "criticality": "3"}), ("criticality null", {"day": 9, "criticality": None}),
                    ("windows []", {"day": 9, "windows": []}), ("windows [7]", {"day": 9, "windows": [7]}),
                    ("windows [1,1]", {"day": 9, "windows": [1, 1]}), ("windows [-1]", {"day": 9, "windows": [-1]}),
                    ("windows null", {"day": 9, "windows": None}), ("windows '1'", {"day": 9, "windows": "1"}),
                    ("extra field", {"day": 9, "criticality": 2, "team_id": "t1"})]:
        rec.expect("AC-1.30", f"change {desc} -> 422", ctx.post("/deployments/d3/changes", b, "ops"), 422,
                   "validation_failed")
    rec.ok("AC-1.30", "refused changes changed nothing", ctx.get("/deployments/d3").body ==
           model_deployment(ctx, "d3"), "model", ctx.get("/deployments/d3").short())
    r = ctx.change("d1", 9, windows=[5, 1])
    if r.status == 200 and r.body["deployment"]["windows"] != [1, 5]:
        rec.note("AC-1.30", "windows order in record for input [5,1]", f"returned {r.body['deployment']['windows']}"
                 " (spec gives no order; not a failure)")


def g_exposure_life(c, rec, a):
    ctx = Ctx(c)
    for v in ["1.0.0", "1.1.0", "1.2.0", "2.0.0"]:
        ctx.must(ctx.release("libz", v, 0), 201, "rel")
    ctx.must(ctx.release("zlib", "1.0.0", 0), 201, "rel")
    results = []

    def chk(label, ac="AC-1.2"):
        d = ctx.state_diff()
        results.append((label, d))
        rec.ok(ac, f"state == model: {label}", not d, "equal", d)

    ctx.must(ctx.scan("d1", 1, {"libz": "1.0.0"}), 200, "scan")
    chk("scan with no advisory -> no exposure")
    ctx.must(ctx.advisory("A1", "libz", [{"introduced": "1.0.0", "fixed": "1.2.0"}], 75, 1, 2), 201, "adv")
    chk("advisory publication opens d1/A1 opened 2 fix_by 32")
    ex, _ = ctx.exposures()
    rec.ok("AC-1.31", "exposure record exact", ex == [{"deployment_id": "d1", "advisory_id": "A1", "package": "libz",
                                                       "version": "1.0.0", "opened_day": 2, "fix_by": 32,
                                                       "exploited": False, "overdue": False}], "d1/A1 2/32", ex)
    ctx.must(ctx.scan("d2", 3, {"libz": "1.1.0"}), 200, "scan")
    chk("scan opens d2/A1 opened 3")
    ctx.must(ctx.scan("d1", 4, {"libz": "1.1.0"}), 200, "scan")
    chk("version change inside range keeps opened_day/fix_by, shows new version")
    ctx.must(ctx.scan("d1", 5, {"libz": "1.2.0"}), 200, "scan")
    chk("scan to fixed version closes d1/A1")
    ctx.must(ctx.scan("d1", 6, {"libz": "1.0.0"}), 200, "scan")
    chk("re-exposed -> new exposure opened 6 fix_by 36", "AC-1.5")
    ctx.must(ctx.scan("d1", 7, {"zlib": "1.0.0"}), 200, "scan")
    chk("package removed -> closed")
    ctx.must(ctx.scan("d1", 7, {"libz": "1.1.0"}), 200, "scan")
    ctx.must(ctx.exploited("A1", 8), 200, "exploit")
    chk("exploited flag -> exploited true, fix_by unchanged", "AC-1.31")
    ctx.must(ctx.change("d2", 8, crit=5), 200, "change")
    chk("change -> fix_by unchanged", "AC-1.5")
    ctx.must(ctx.release("libz", "3.0.0", 33), 201, "day 33")
    chk("day 33: d2/A1 fix_by 33 not yet overdue", "AC-1.31")
    ctx.must(ctx.release("libz", "3.0.1", 34), 201, "day 34")
    chk("day 34: d2/A1 overdue, weight x5", "AC-1.34")
    # running unchanged by non-scan operations
    snap = {d: ctx.get(f"/deployments/{d}").body for d in ("d1", "d2", "d3")}
    ctx.must(ctx.advisory("A2", "libz", [{"introduced": None, "fixed": None}], 95, 1, 34), 201, "adv")
    ctx.must(ctx.plan(35, 10), 201, "plan")
    nt = "x-" + key()
    ctx.must(ctx.tokens({"team_id": "t1", "token": nt, "day": 35}), 200, "tokens")
    ctx.tok["t1"] = nt
    ctx.must(ctx.change("d1", 35, windows=[2]), 200, "change")
    after = {d: ctx.get(f"/deployments/{d}").body for d in ("d1", "d2", "d3")}
    same = all(after[d]["deployment"]["packages"] == snap[d]["deployment"]["packages"] and
               after[d]["deployment"]["last_scan_day"] == snap[d]["deployment"]["last_scan_day"] for d in snap)
    rec.ok("AC-1.1", "releases/advisories/plans/tokens/changes never change what runs", same, snap, after)
    chk("after advisory A2 (no ranges bound) + plan", "AC-1.1")


def g_listing(c, rec, a):
    deps = [(f"d{i:02d}", "t1" if i < 8 else "t2", 2, [i % 7]) for i in range(12)]
    ctx = Ctx(c, deps=deps)
    ctx.must(ctx.release("libz", "1.0.0", 0), 201, "rel")
    for i in range(12):
        ctx.must(ctx.scan(f"d{i:02d}", 0, {"libz": "1.0.0"}), 200, "scan")
    for j in range(30):
        ctx.must(ctx.advisory(f"A{j:02d}", "libz", [{"introduced": None, "fixed": None}], j * 3, 1, 1), 201, "adv")
    allx = ctx.m.exposures()
    r = ctx.get("/exposures")
    rec.ok("AC-1.32", "default limit 100, has_more true", r.status == 200 and r.body["exposures"] == allx[:100] and
           r.body["has_more"] is True, "first 100, true", r.short()[:200])
    r = ctx.get("/exposures?limit=500")
    rec.ok("AC-1.32", "limit 500 returns all 360, has_more false", r.status == 200 and r.body["exposures"] == allx
           and r.body["has_more"] is False, "360, false", (len(r.body["exposures"]), r.body["has_more"])
           if r.status == 200 else r.short())
    r = ctx.get("/exposures?limit=360")
    rec.ok("AC-1.32", "limit exactly the remaining count -> has_more false", r.status == 200 and
           r.body["has_more"] is False, False, r.body.get("has_more") if r.body else r.short())
    r = ctx.get("/exposures?limit=359")
    rec.ok("AC-1.32", "limit count-1 -> has_more true", r.status == 200 and r.body["has_more"] is True, True,
           r.body.get("has_more") if r.body else r.short())
    for lim in (1, 7):
        got, probs = ctx.exposures(limit=lim)
        rec.ok("AC-1.32", f"walk with limit {lim} == full sorted list", got == allx and not probs, "equal",
               probs or diff_lists(got, allx))
    for v in ["0", "501", "-1", "abc", "1.5", "", "1e2", " 5"]:
        rec.expect("AC-1.32", f"limit {v!r} -> 422", ctx.get("/exposures?limit=" + q(v)), 422, "validation_failed")
    for v in ["a", "a/b/c", "/b", "a/", "", "a b/c", "d01/A 1", "x" * 65 + "/A"]:
        rec.expect("AC-1.32", f"after {v!r} -> 422", ctx.get("/exposures?after=" + q(v)), 422, "validation_failed")
    for v, want in [("d05/ZZZ", [e for e in allx if (e["deployment_id"], e["advisory_id"]) > ("d05", "ZZZ")]),
                    ("0/0", allx), ("zz/zz", []), ("d03/A10", [e for e in allx if (e["deployment_id"],
                                                                                    e["advisory_id"]) > ("d03", "A10")])]:
        r = ctx.get("/exposures?limit=500&after=" + q(v))
        rec.ok("AC-1.32", f"after {v!r} (ids need not exist) continues strictly after",
               r.status == 200 and r.body["exposures"] == want and r.body["has_more"] is False, len(want),
               r.short()[:200])
    r = ctx.get("/exposures?limit=500&after=d03/A10")
    rec.ok("AC-1.32", "after with unencoded '/'", r.status == 200 and len(r.body["exposures"]) == len(
        [e for e in allx if (e["deployment_id"], e["advisory_id"]) > ("d03", "A10")]), "same", r.short()[:120])
    r = ctx.get("/exposures?deployment_id=d03&limit=500")
    rec.ok("AC-1.32", "deployment_id filter (ops)", r.status == 200 and r.body["exposures"] ==
           ctx.m.exposures(dep="d03"), 30, r.short()[:200])
    r = ctx.get("/exposures?deployment_id=d03&limit=5&after=" + q("d03/A04"))
    rec.ok("AC-1.32", "deployment_id + after + limit", r.status == 200 and r.body["exposures"] ==
           ctx.m.exposures(dep="d03")[5:10] and r.body["has_more"] is True, "A05..A09, true", r.short()[:200])
    r = ctx.get("/exposures?deployment_id=d03&limit=500", "t1")
    rec.ok("AC-1.22", "team filter on own deployment", r.status == 200 and len(r.body["exposures"]) == 30, 30,
           r.short()[:120])
    rec.expect("AC-1.22", "team filter on other team's deployment -> 404",
               ctx.get("/exposures?deployment_id=d09", "t1"), 404, "not_found")
    rec.expect("AC-1.32", "unknown deployment_id -> 404", ctx.get("/exposures?deployment_id=dzz"), 404, "not_found")
    for t in ("t1", "t2"):
        got, probs = ctx.exposures(who=t, limit=100)
        rec.ok("AC-1.22", f"team {t} sees exactly its own exposures", got == ctx.m.exposures(team=t) and not probs,
               len(ctx.m.exposures(team=t)), probs or diff_lists(got, ctx.m.exposures(team=t)))
    r = ctx.get("/exposures?limit=500", "t2")
    rec.ok("AC-1.22", "team t2 never sees t1 deployments", r.status == 200 and all(
        e["deployment_id"] >= "d08" for e in r.body["exposures"]), "only d08..d11", r.short()[:100])
    r = ctx.get("/exposures?limit=5&foo=bar")
    rec.ok("AC-1.32", "unknown query parameter ignored (A3)", r.status == 200, 200, r.short()[:100])


def g_plans(c, rec, a):
    deps = [("d1", "t1", 3, [0, 3]), ("d2", "t1", 1, [1]), ("d3", "t2", 5, [0, 1, 2, 3, 4, 5, 6]),
            ("d4", "t2", 2, [3])]
    ctx = Ctx(c, deps=deps)
    for v in ["1.0.0", "1.1.0", "1.2.0", "1.10.0"]:
        ctx.must(ctx.release("libz", v, 0), 201, "rel")
    for v in ["1.0.0", "2.0.0"]:
        ctx.must(ctx.release("ssl", v, 0), 201, "rel")
    ctx.must(ctx.release("abc", "1.0.0", 0), 201, "rel")
    ctx.must(ctx.advisory("A1", "libz", [{"introduced": None, "fixed": "1.2.0"}], 95, 1, 0), 201, "adv")
    ctx.must(ctx.advisory("A2", "libz", [{"introduced": "1.0.0", "fixed": "1.10.0"}], 50, 1, 0), 201, "adv")
    ctx.must(ctx.advisory("A3", "ssl", [{"introduced": None, "fixed": None}], 99, 1, 0), 201, "adv")
    ctx.must(ctx.advisory("A4", "abc", [{"introduced": None, "fixed": "2.0.0"}], 99, 1, 0), 201, "adv")
    for d in ("d1", "d2", "d3", "d4"):
        ctx.must(ctx.scan(d, 1, {"libz": "1.0.0", "ssl": "1.0.0", "abc": "1.0.0"}), 200, "scan")
    snap = ctx.snapshot()

    def plan_ok(day, slots, label, ac="AC-1.33"):
        r = ctx.plan(day, slots)
        ok = r.status == 201 and isinstance(r.body, dict) and isinstance(r.body.get("plan"), dict)
        rec.ok(ac, f"{label}: POST /plans day {day} slots {slots} -> 201", ok, 201, r.short())
        if not ok:
            return None
        p = r.body["plan"]
        rec.ok("AC-1.33", f"{label}: plan echoes day and slots", p.get("day") == day and p.get("slots") == slots and
               set(p) == {"day", "slots", "upgrades"}, {"day": day, "slots": slots}, {k: p.get(k) for k in p
                                                                                     if k != "upgrades"})
        viol = ctx.m.check_plan(day, slots, p.get("upgrades"))
        legal = [v for v in viol if not v.startswith("rule 4")]
        full = [v for v in viol if v.startswith("rule 4")]
        rec.ok("AC-1.3", f"{label}: legality (windows, runs, released, newer, <= slots, 1 per pair)", not legal,
               "no violation", legal)
        rec.ok("AC-1.4", f"{label}: fullness (no unused slot could close an exposure)", not full, "no violation",
               full)
        return p

    p = plan_ok(1, 0, "slots 0")
    rec.ok("AC-1.33", "slots 0 -> empty upgrades", p is not None and p["upgrades"] == [], [], p)
    p = plan_ok(7, 1, "day 7 (mod 0) slots 1")
    rec.ok("AC-1.4", "slots 1 with closable exposures -> exactly 1 upgrade", p is not None and
           len(p["upgrades"]) == 1, 1, p)
    p = plan_ok(8, 1000, "day 8 (mod 1) slots 1000", "AC-1.13")
    if p:
        ds = sorted({u["deployment_id"] for u in p["upgrades"]})
        rec.ok("AC-1.13", "day 8: only d2 and d3 (windows include 1)", ds == ["d2", "d3"], ["d2", "d3"], ds)
    p = plan_ok(10, 1000, "day 10 (mod 3) slots 1000", "AC-1.13")
    if p:
        ds = sorted({u["deployment_id"] for u in p["upgrades"]})
        rec.ok("AC-1.13", "day 10: d1, d3, d4", ds == ["d1", "d3", "d4"], ["d1", "d3", "d4"], ds)
        ssl = [u for u in p["upgrades"] if u["package"] == "ssl"]
        rec.note("AC-1.4", "ssl upgrades (cannot close A3: every version inside)", f"{len(ssl)} ssl upgrades")
    snap2 = ctx.snapshot()
    rec.ok("AC-1.33", "plans changed nothing a deployment runs (records, open exposures)",
           snap2["deployments"] == snap["deployments"] and [(e["deployment_id"], e["advisory_id"], e["version"],
           e["opened_day"], e["fix_by"]) for e in snap2["exposures"]] == [(e["deployment_id"], e["advisory_id"],
           e["version"], e["opened_day"], e["fix_by"]) for e in snap["exposures"]], "equal", "differs")
    rec.expect("AC-1.33", "second plan for day 10 -> already_planned", ctx.plan(10, 5), 409, "already_planned")
    for desc, b in [("slots 1001", {"day": 11, "slots": 1001}), ("slots -1", {"day": 11, "slots": -1}),
                    ("slots 2.5", {"day": 11, "slots": 2.5}), ("slots '3'", {"day": 11, "slots": "3"}),
                    ("slots missing", {"day": 11}), ("slots true", {"day": 11, "slots": True})]:
        rec.expect("AC-1.33", f"plan {desc} -> 422", ctx.post("/plans", b, "ops"), 422, "validation_failed")
    ctx.must(ctx.change("d2", 17, windows=[3]), 200, "change windows")
    p = plan_ok(17, 1000, "day 17 after d2 windows -> [3]", "AC-1.30")
    if p:
        ds = sorted({u["deployment_id"] for u in p["upgrades"]})
        rec.ok("AC-1.30", "plan after a windows change uses new windows (d2 in, day 17 mod 3)", "d2" in ds, "d2 in",
               ds)
    ctx.must(ctx.change("d3", 21, windows=[5]), 200, "change windows")
    p = plan_ok(21, 1000, "day 21 (mod 0) after d3 windows -> [5]", "AC-1.30")
    if p:
        ds = sorted({u["deployment_id"] for u in p["upgrades"]})
        rec.ok("AC-1.30", "d3 no longer eligible on day 21", "d3" not in ds, "d3 out", ds)
    rec.ok("AC-1.33", "slots 1000 accepted", True, "", "")


def g_summary(c, rec, a):
    ctx = Ctx(c)
    r = ctx.get("/summary")
    rec.ok("AC-1.35", "summary after reset", r.body == {"day": 0, "open_exposures": 0, "overdue": 0,
                                                       "exploited_open": 0, "risk": 0}, "zeros", r.short())
    ctx.must(ctx.release("libz", "1.0.0", 0), 201, "rel")
    ctx.must(ctx.scan("d1", 0, {"libz": "1.0.0"}), 200, "scan")
    ctx.must(ctx.scan("d3", 0, {"libz": "1.0.0"}), 200, "scan")
    ctx.must(ctx.advisory("A1", "libz", [{"introduced": None, "fixed": None}], 90, 1, 1), 201, "adv")
    ctx.must(ctx.advisory("A2", "libz", [{"introduced": None, "fixed": None}], 10, 1, 1), 201, "adv")
    r = ctx.get("/summary")
    exp = {"day": 1, "open_exposures": 4, "overdue": 0, "exploited_open": 0, "risk": 3 * 90 + 3 * 10 + 5 * 90 + 5 * 10}
    rec.ok("AC-1.35", "risk = sum crit x severity", r.body == exp, exp, r.short())
    ctx.must(ctx.exploited("A2", 2), 200, "exploit")
    r = ctx.get("/summary")
    exp = {"day": 2, "open_exposures": 4, "overdue": 0, "exploited_open": 2, "risk": 8 * 90 + 8 * 10 * 10}
    rec.ok("AC-1.34", "exploited x10", r.body == exp, exp, r.short())
    ctx.must(ctx.release("libz", "1.0.1", 9), 201, "day 9")
    r = ctx.get("/summary")
    exp = {"day": 9, "open_exposures": 4, "overdue": 2, "exploited_open": 2, "risk": 8 * 90 * 5 + 8 * 10 * 10}
    rec.ok("AC-1.34", "overdue x5 (day 9 > fix_by 8)", r.body == exp, exp, r.short())
    ctx.must(ctx.change("d3", 9, crit=1), 200, "change")
    r = ctx.get("/summary")
    exp["risk"] = 4 * 90 * 5 + 4 * 10 * 10
    rec.ok("AC-1.34", "criticality change applies from its day", r.body == exp, exp, r.short())
    rec.ok("AC-1.35", "summary == model", r.body == ctx.m.summary(), ctx.m.summary(), r.short())
    for who in ("t1", "feed", "scanner"):
        rec.expect("AC-1.21", f"{who} GET /summary -> 403", ctx.get("/summary", who), 403, "forbidden")


def g_idem(c, rec, a):
    ctx = Ctx(c)
    ctx.must(ctx.release("libz", "1.0.0", 0), 201, "rel")
    ctx.must(ctx.advisory("A0", "libz", [{"introduced": None, "fixed": None}]), 201, "adv")
    n = [0]

    def bodies():
        n[0] += 1
        i = n[0]
        return [
            ("/releases", "feed", {"package": "libz", "version": f"2.0.{i}", "day": 0}),
            ("/advisories", "feed", {"advisory_id": f"I{i}", "package": "libz",
                                     "ranges": [{"introduced": None, "fixed": None}], "severity": 1,
                                     "likelihood": 1, "day": 0}),
            ("/advisories/I%d/exploited" % i, "feed", {"day": 0}),
            ("/deployments/d1/scans", "scanner", {"day": 0, "packages": []}),
            ("/deployments/d1/changes", "ops", {"day": 0, "criticality": 1 + i % 5}),
            ("/tokens", "ops", {"team_id": "t2", "token": f"idem-{i}-" + key(), "day": 0}),
            ("/plans", "ops", {"day": 0, "slots": 0}),
        ]
    for desc, hdr in [("missing", None), ("empty", ""), ("201 chars", "k" * 201)]:
        for path, who, b in bodies():
            if path.endswith("/exploited"):
                path = "/advisories/A0/exploited"  # an unknown path id would be 404 first
            if hdr is None:
                r = ctx.post(path, b, who, nokey=True)
            else:
                r = c.call("POST", path, b, token=ctx.tok[who], key=hdr)
            rec.expect("AC-1.36", f"POST {path} Idempotency-Key {desc} -> 422", r, 422, "validation_failed")
    for desc, size in [("1 char", 1), ("200 chars", 200)]:
        for j, (path, who, b) in enumerate(bodies()):
            hdr = (str(j) + key()).ljust(200, "y")[:size] if size > 1 else "abcdefg"[j]
            r = c.call("POST", path, b, token=ctx.tok[who], key=hdr)
            if path.startswith("/tokens") and r.status == 200:
                ctx.tok["t2"] = b["token"]
            rec.ok("AC-1.36", f"POST {path} Idempotency-Key {desc} accepted", r.status in (200, 201, 409) and
                   r.code() not in ("validation_failed",), "2xx", r.short())
    # fresh state for replay semantics
    ctx = Ctx(c)
    ctx.must(ctx.release("libz", "1.0.0", 0), 201, "rel")
    ctx.must(ctx.release("libz", "1.1.0", 0), 201, "rel")
    k = key()
    r1 = ctx.release("zlib", "1.0.0", 1, k=k)
    r2 = ctx.post("/releases", {"package": "zlib", "version": "1.0.0", "day": 1}, "feed", k)
    rec.ok("AC-1.37", "release replay -> same 201 body (no already_released)", (r2.status, r2.body) ==
           (r1.status, r1.body), r1.short(), r2.short())
    r3 = ctx.post("/releases", {"day": 1, "version": "1.0.0", "package": "zlib"}, "feed", k,
                  raw=' {"day":1,  "version":"1.0.0","package":"zlib"} ')
    rec.ok("AC-1.37", "JSON-equal body, other key order/whitespace -> replay (A4)", (r3.status, r3.body) ==
           (r1.status, r1.body), r1.short(), r3.short())
    rec.expect("AC-1.37", "same key different body -> idempotency_key_reuse",
               ctx.post("/releases", {"package": "zlib", "version": "1.0.1", "day": 1}, "feed", k), 409,
               "idempotency_key_reuse")
    rec.expect("AC-1.37", "same key different path -> idempotency_key_reuse",
               ctx.post("/advisories", {"advisory_id": "Q", "package": "zlib", "ranges": [{"introduced": None,
                        "fixed": None}], "severity": 1, "likelihood": 1, "day": 1}, "feed", k), 409,
               "idempotency_key_reuse")
    rec.expect("AC-1.37", "reuse attempt created nothing", ctx.get("/advisories/Q"), 404)
    # scan replay does not re-apply
    ks = key()
    s1 = ctx.scan("d1", 2, {"libz": "1.0.0"}, k=ks)
    ctx.must(ctx.scan("d1", 3, {"libz": "1.1.0"}), 200, "scan 2")
    s1b = ctx.post("/deployments/d1/scans", {"day": 2, "packages": [{"package": "libz", "version": "1.0.0"}]},
                   "scanner", ks)
    rec.ok("AC-1.37", "scan replay -> first response", (s1b.status, s1b.body) == (s1.status, s1.body), s1.short(),
           s1b.short())
    rec.ok("AC-1.37", "scan replay changed nothing (still 1.1.0, last_scan_day 3)",
           ctx.get("/deployments/d1").body == model_deployment(ctx, "d1"), model_deployment(ctx, "d1"),
           ctx.get("/deployments/d1").short())
    rec.expect("AC-1.37", "same scan key on another deployment path -> reuse",
               ctx.post("/deployments/d2/scans", {"day": 2, "packages": [{"package": "libz", "version": "1.0.0"}]},
                        "scanner", ks), 409, "idempotency_key_reuse")
    # change replay
    kc = key()
    c1 = ctx.change("d1", 3, crit=5, k=kc)
    ctx.must(ctx.change("d1", 3, crit=2), 200, "change 2")
    c1b = ctx.post("/deployments/d1/changes", {"day": 3, "criticality": 5}, "ops", kc)
    rec.ok("AC-1.37", "change replay -> first response, no second effect", (c1b.status, c1b.body) ==
           (c1.status, c1.body) and ctx.get("/deployments/d1").body["deployment"]["criticality"] == 2,
           c1.short(), c1b.short())
    # advisory + exploited replay
    ka, ke = key(), key()
    a1 = ctx.advisory("A1", "libz", [{"introduced": None, "fixed": "1.1.0"}], 50, 5, 3, k=ka)
    e1 = ctx.exploited("A1", 3, k=ke)
    a1b = ctx.post("/advisories", {"advisory_id": "A1", "package": "libz", "ranges": [{"introduced": None,
                   "fixed": "1.1.0"}], "severity": 50, "likelihood": 5, "day": 3}, "feed", ka)
    e1b = ctx.post("/advisories/A1/exploited", {"day": 3}, "feed", ke)
    rec.ok("AC-1.37", "advisory replay -> first 201 (exploited_day null)", (a1b.status, a1b.body) ==
           (a1.status, a1.body), a1.short(), a1b.short())
    rec.ok("AC-1.37", "exploited replay -> first 200 (no already_exploited)", (e1b.status, e1b.body) ==
           (e1.status, e1.body), e1.short(), e1b.short())
    # plan replay
    kp = key()
    p1 = ctx.plan(4, 3, k=kp)
    p1b = ctx.post("/plans", {"day": 4, "slots": 3}, "ops", kp)
    rec.ok("AC-1.37", "plan replay -> same 201 plan (no already_planned)", (p1b.status, p1b.body) ==
           (p1.status, p1.body), p1.short(), p1b.short())
    # tokens replay
    kt = key()
    newt = "tt-" + key()
    t1 = ctx.tokens({"team_id": "t1", "token": newt, "day": 4}, k=kt)
    ctx.tok["t1"] = newt
    t1b = ctx.post("/tokens", {"team_id": "t1", "token": newt, "day": 4}, "ops", kt)
    rec.ok("AC-1.37", "tokens replay -> first 200 (not token_taken)", (t1b.status, t1b.body) ==
           (t1.status, t1.body), t1.short(), t1b.short())
    rec.expect("AC-1.37", "token still valid after replay", ctx.get("/deployments/d1", "t1"), 200)
    # refusals replayed
    ku = key()
    u1 = ctx.scan("d2", 5, {"newpkg": "1.0.0"}, k=ku)
    rec.expect("AC-1.37", "scan unknown_release (first)", u1, 409, "unknown_release")
    ctx.must(ctx.release("newpkg", "1.0.0", 5), 201, "release newpkg")
    u2 = ctx.post("/deployments/d2/scans", {"day": 5, "packages": [{"package": "newpkg", "version": "1.0.0"}]},
                  "scanner", ku)
    rec.ok("AC-1.37", "refusal replay -> same 409 unknown_release even after release exists",
           (u2.status, u2.body) == (u1.status, u1.body), u1.short(), u2.short())
    rec.ok("AC-1.37", "refusal replay changed nothing", ctx.get("/deployments/d2").body ==
           model_deployment(ctx, "d2"), model_deployment(ctx, "d2"), ctx.get("/deployments/d2").short())
    kst = key()
    st1 = ctx.release("libz", "5.0.0", 1, k=kst)
    st2 = ctx.post("/releases", {"package": "libz", "version": "5.0.0", "day": 1}, "feed", kst)
    rec.ok("AC-1.37", "stale_time refusal replay -> same 409", (st1.status, st1.body) == (st2.status, st2.body)
           and st1.code() == "stale_time", "409 stale_time twice", (st1.short(), st2.short()))
    k404 = key()
    n1 = ctx.tokens({"team_id": "t9", "token": "nn-" + key(), "day": 5}, k=k404)
    n2 = c.call("POST", "/tokens", json.loads(json.dumps({"team_id": "t9", "token": "x", "day": 5})),
                token=ctx.tok["ops"], key=k404)
    rec.ok("AC-1.37", "404 refusal then different body same key -> reuse", n1.status == 404 and n2.status == 409
           and n2.code() == "idempotency_key_reuse", "404 then 409 reuse", (n1.short(), n2.short()))
    kd = key()
    d1 = ctx.release("libz", "1.0.0", 5, k=kd)
    d2 = ctx.post("/releases", {"package": "libz", "version": "1.0.0", "day": 5}, "feed", kd)
    rec.ok("AC-1.37", "already_released refusal replay -> same 409", d1.code() == "already_released" and
           (d2.status, d2.body) == (d1.status, d1.body), d1.short(), d2.short())
    # keys scoped to the caller
    kx = "shared-key-" + key()
    r_feed = ctx.release("scoped", "1.0.0", 5, k=kx)
    r_scan = ctx.scan("d3", 5, {}, k=kx)
    r_ops = ctx.change("d3", 5, crit=4, k=kx)
    rec.ok("AC-1.37", "same key used by feed, scanner, ops: independent (all 2xx)",
           (r_feed.status, r_scan.status, r_ops.status) == (201, 200, 200), (201, 200, 200),
           (r_feed.short(), r_scan.short(), r_ops.short()))
    d = ctx.state_diff()
    rec.ok("AC-1.37", "state == model after replays", not d, "equal", d)


def par(n, fn, items):
    with ThreadPoolExecutor(max_workers=n) as ex:
        return list(ex.map(fn, items))


def g_concurrency(c, rec, a):
    ctx = Ctx(c)
    ctx.must(ctx.release("libz", "1.0.0", 1), 201, "rel")
    k = key()
    rs = par(30, lambda _: ctx.post("/releases", {"package": "cc", "version": "1.0.0", "day": 1}, "feed", k),
             range(30))
    st = sorted({(r.status, r.text) for r in rs})
    rec.ok("AC-1.6", "30 concurrent same-key releases -> one identical 201 each", len(st) == 1 and rs[0].status == 201,
           "1 distinct 201", st[:3])
    ctx.m.release("cc", "1.0.0", 1)
    rec.expect("AC-1.6", "exactly one release made (new key -> already_released)", ctx.release("cc", "1.0.0", 1),
               409, "already_released")
    rs = par(30, lambda _: ctx.post("/releases", {"package": "cd", "version": "1.0.0", "day": 1}, "feed"), range(30))
    cnt = {s: sum(1 for r in rs if r.status == s) for s in {r.status for r in rs}}
    rec.ok("AC-1.6", "30 concurrent same release, different keys -> one 201, rest already_released",
           cnt.get(201) == 1 and cnt.get(409) == 29 and all(r.code() == "already_released" for r in rs
                                                            if r.status == 409), {201: 1, 409: 29}, cnt)
    if cnt.get(201):
        ctx.m.release("cd", "1.0.0", 1)
    rs = par(30, lambda i: ctx.post("/advisories", {"advisory_id": "CA", "package": "libz", "ranges": [
        {"introduced": None, "fixed": None}], "severity": i, "likelihood": 1, "day": 1}, "feed"), range(30))
    cnt = {s: sum(1 for r in rs if r.status == s) for s in {r.status for r in rs}}
    rec.ok("AC-1.6", "30 concurrent same advisory_id -> one 201, rest already_exists", cnt.get(201) == 1 and
           cnt.get(409) == 29, {201: 1, 409: 29}, cnt)
    won = [r for r in rs if r.status == 201]
    if won:
        b = won[0].body["advisory"]
        ctx.m.advisory("CA", "libz", b["ranges"], b["severity"], 1, 1)
    rs = par(30, lambda _: ctx.post("/advisories/CA/exploited", {"day": 1}, "feed"), range(30))
    cnt = {s: sum(1 for r in rs if r.status == s) for s in {r.status for r in rs}}
    rec.ok("AC-1.6", "30 concurrent exploited -> one 200, rest already_exploited", cnt.get(200) == 1 and
           cnt.get(409) == 29, {200: 1, 409: 29}, cnt)
    if cnt.get(200):
        ctx.m.exploited("CA", 1)
    ctx.must(ctx.scan("d1", 1, {"libz": "1.0.0"}), 200, "scan")
    rs = par(30, lambda _: ctx.post("/plans", {"day": 2, "slots": 5}, "ops"), range(30))
    cnt = {s: sum(1 for r in rs if r.status == s) for s in {r.status for r in rs}}
    rec.ok("AC-1.6", "30 concurrent plans same day -> one 201, rest already_planned", cnt.get(201) == 1 and
           cnt.get(409) == 29 and all(r.code() == "already_planned" for r in rs if r.status == 409),
           {201: 1, 409: 29}, cnt)
    if cnt.get(201):
        ctx.m.day(2)
    kp = key()
    rs = par(30, lambda _: ctx.post("/plans", {"day": 3, "slots": 5}, "ops", kp), range(30))
    st = sorted({(r.status, r.text) for r in rs})
    rec.ok("AC-1.6", "30 concurrent same-key plans -> identical 201s", len(st) == 1 and rs[0].status == 201, 1, st[:3])
    ctx.m.day(3)
    ks = key()
    rs = par(30, lambda _: ctx.post("/deployments/d2/scans", {"day": 3, "packages": [{"package": "libz",
                                                                                       "version": "1.0.0"}]},
                                     "scanner", ks), range(30))
    st = sorted({(r.status, r.text) for r in rs})
    rec.ok("AC-1.6", "30 concurrent same-key scans -> identical 200s", len(st) == 1 and rs[0].status == 200, 1, st[:3])
    ctx.m.scan("d2", 3, [{"package": "libz", "version": "1.0.0"}])
    tok = "race-" + key()
    rs = par(20, lambda i: ctx.post("/tokens", {"team_id": "t1" if i % 2 else "t2", "token": tok, "day": 3}, "ops"),
             range(20))
    cnt = {s: sum(1 for r in rs if r.status == s) for s in {r.status for r in rs}}
    rec.ok("AC-1.6", "20 concurrent grants of one token -> one 200, rest token_taken", cnt.get(200) == 1 and
           cnt.get(409) == 19, {200: 1, 409: 19}, cnt)
    win = [i for i, r in enumerate(rs) if r.status == 200]
    if win:
        ctx.tok["t1" if win[0] % 2 else "t2"] = tok
    toks = ["rot-%d-" % i + key() for i in range(20)]
    rs = par(20, lambda t: ctx.post("/tokens", {"team_id": "t1", "token": t, "day": 3}, "ops"), toks)
    okt = [t for t, r in zip(toks, rs) if r.status == 200]
    works = [t for t in toks if c.call("GET", "/deployments/d1", token=t).status == 200]
    rec.ok("AC-1.6", "20 concurrent rotations of t1 -> all 200, exactly one token works afterwards",
           len(okt) == 20 and len(works) == 1, "20 ok, 1 works", (len(okt), len(works)))
    if works:
        ctx.tok["t1"] = works[0]
    d = ctx.state_diff()
    rec.ok("AC-1.6", "state == model after races", not d, "equal", d)
    # commuting mixed load: 40 deployments, concurrent releases, then scans + advisories + changes at one day
    deps = [(f"c{i:02d}", f"t{i % 4}", 1 + i % 5, [i % 7]) for i in range(40)]
    ctx = Ctx(c, deps=deps, teams=("t0", "t1", "t2", "t3"))
    rel = [(f"p{i:02d}", f"1.{j}.0") for i in range(20) for j in range(5)]
    rs = par(50, lambda pv: ctx.post("/releases", {"package": pv[0], "version": pv[1], "day": 1}, "feed"), rel)
    for (p, v), r in zip(rel, rs):
        if r.status == 201:
            ctx.m.release(p, v, 1)
    rec.ok("AC-1.6", "100 concurrent releases -> all 201", all(r.status == 201 for r in rs), 100,
           sum(r.status == 201 for r in rs))
    rnd = random.Random(7)
    ops = []
    for i in range(40):
        pk = rnd.sample(range(20), 8)
        ops.append(("scan", f"c{i:02d}", [{"package": f"p{x:02d}", "version": f"1.{rnd.randrange(5)}.0"} for x in pk]))
        ops.append(("change", f"c{i:02d}", 1 + rnd.randrange(5)))
    for j in range(30):
        ops.append(("adv", f"M{j:02d}", f"p{rnd.randrange(20):02d}", rnd.randrange(4), rnd.choice([10, 45, 75, 95])))
    rnd.shuffle(ops)

    def do(o):
        if o[0] == "scan":
            return ctx.post(f"/deployments/{o[1]}/scans", {"day": 2, "packages": o[2]}, "scanner")
        if o[0] == "change":
            return ctx.post(f"/deployments/{o[1]}/changes", {"day": 2, "criticality": o[2]}, "ops")
        return ctx.post("/advisories", {"advisory_id": o[1], "package": o[2], "ranges": [
            {"introduced": None, "fixed": f"1.{o[3] + 1}.0"}], "severity": o[4], "likelihood": 1, "day": 2}, "feed")
    rs = par(50, do, ops)
    good = all(r.status in (200, 201) for r in rs)
    rec.ok("AC-1.6", "110 concurrent scans/changes/advisories at one day -> all 2xx", good, "all 2xx",
           [r.short() for r in rs if r.status not in (200, 201)][:3])
    # same-day events commute: apply scans/changes first, then advisories (publication opens on the same day)
    for o, r in zip(ops, rs):
        if r.status in (200, 201) and o[0] == "scan":
            ctx.m.scan(o[1], 2, o[2])
        elif r.status in (200, 201) and o[0] == "change":
            ctx.m.change(o[1], 2, crit=o[2])
    for o, r in zip(ops, rs):
        if r.status in (200, 201) and o[0] == "adv":
            ctx.m.advisory(o[1], o[2], [{"introduced": None, "fixed": f"1.{o[3] + 1}.0"}], o[4], 1, 2)
    d = ctx.state_diff()
    rec.ok("AC-1.6", "after concurrent mixed load: exposures + summary == model", not d, "equal", d)
    # concurrent days: the highest accepted day is the max over accepted, every refusal is stale_time
    days = list(range(3, 53))
    rnd.shuffle(days)
    rs = par(50, lambda dd: ctx.post("/releases", {"package": "dayp", "version": f"1.0.{dd}", "day": dd}, "feed"),
             days)
    acc = [dd for dd, r in zip(days, rs) if r.status == 201]
    ref = [(dd, r) for dd, r in zip(days, rs) if r.status != 201]
    bad = [r.short() for dd, r in ref if not (r.code() == "stale_time" and any(x > dd for x in acc))]
    s = ctx.get("/summary").body
    rec.ok("AC-1.6", "50 concurrent days: refusals are stale_time with a higher accepted day; summary day = max",
           not bad and s and s.get("day") == max(acc), max(acc) if acc else None, (bad[:3], s))


def build_state(ctx):
    """A small but complete state: releases, advisories, scans, exploit, change, token, plans, refusals."""
    m = ctx.must
    for v in ["1.0.0", "1.1.0", "1.2.0", "2.0.0"]:
        m(ctx.release("libz", v, 0), 201, "rel")
    m(ctx.release("ssl", "1.0.0", 0), 201, "rel")
    m(ctx.release("ssl", "1.5.0", 0), 201, "rel")
    m(ctx.advisory("A1", "libz", [{"introduced": None, "fixed": "1.2.0"}], 95, 10, 1), 201, "adv")
    m(ctx.advisory("A2", "ssl", [{"introduced": "1.0.0", "fixed": "1.5.0"}], 45, 10, 1), 201, "adv")
    m(ctx.scan("d1", 2, {"libz": "1.0.0", "ssl": "1.0.0"}), 200, "scan")
    m(ctx.scan("d2", 2, {"libz": "1.1.0"}), 200, "scan")
    m(ctx.scan("d3", 2, {"ssl": "1.0.0"}), 200, "scan")
    m(ctx.exploited("A1", 3), 200, "exploit")
    m(ctx.change("d2", 3, crit=4, windows=[3, 5]), 200, "change")
    keys_ = {}
    keys_["plan"] = key()
    m(ctx.plan(7, 2, k=keys_["plan"]), 201, "plan 7")
    keys_["rel"] = key()
    m(ctx.release("libz", "2.1.0", 12, k=keys_["rel"]), 201, "rel 12")
    newt = "dur-" + key()
    keys_["tok"] = key()
    m(ctx.tokens({"team_id": "t1", "token": newt, "day": 12}, k=keys_["tok"]), 200, "token")
    keys_["old_t1"] = ctx.tok["t1"]
    ctx.tok["t1"] = newt
    keys_["refusal"] = key()
    ctx.scan("d3", 12, {"nope": "1.0.0"}, k=keys_["refusal"])
    m(ctx.plan(14, 1000), 201, "plan 14")
    m(ctx.release("libz", "2.2.0", 40), 201, "day 40")  # makes A1 exposures overdue
    return keys_


def replays_hold(ctx, rec, ac, keys_, label):
    r = ctx.post("/plans", {"day": 7, "slots": 2}, "ops", keys_["plan"])
    rec.ok(ac, f"{label}: plan replay -> 201 same plan", r.status == 201 and r.body == {"plan": ctx.m.plans[7]["plan"]},
           ctx.m.plans[7], r.short())
    r = ctx.post("/releases", {"package": "libz", "version": "2.1.0", "day": 12}, "feed", keys_["rel"])
    rec.ok(ac, f"{label}: release replay -> 201", r.status == 201, 201, r.short())
    r = ctx.post("/tokens", {"team_id": "t1", "token": ctx.tok["t1"], "day": 12}, "ops", keys_["tok"])
    rec.ok(ac, f"{label}: tokens replay -> 200", r.status == 200, 200, r.short())
    r = ctx.post("/deployments/d3/scans", {"day": 12, "packages": [{"package": "nope", "version": "1.0.0"}]},
                 "scanner", keys_["refusal"])
    rec.expect(ac, f"{label}: refusal replay -> 409 unknown_release", r, 409, "unknown_release")
    rec.expect(ac, f"{label}: stale day still refused", ctx.release("libz", "9.0.0", 39), 409, "stale_time")
    rec.expect(ac, f"{label}: plan for the current day 40 -> 201", ctx.plan(40, 0), 201)
    rec.expect(ac, f"{label}: day 40 now planned -> already_planned", ctx.plan(40, 1), 409, "already_planned")
    rec.expect(ac, f"{label}: released version still released", ctx.release("libz", "2.2.0", 40), 409,
               "already_released")
    rec.expect(ac, f"{label}: replaced t1 token -> 401", c_get(ctx, "/deployments/d1", keys_["old_t1"]), 401)
    rec.expect(ac, f"{label}: new t1 token -> 200", ctx.get("/deployments/d1", "t1"), 200)
    rec.expect(ac, f"{label}: old t1 token still taken", ctx.tokens({"team_id": "t2", "token": keys_["old_t1"],
                                                                    "day": 40}), 409, "token_taken")


def c_get(ctx, path, token):
    return ctx.c.call("GET", path, token=token)


def docker(*args, timeout=120):
    return subprocess.run(["docker", *args], capture_output=True, text=True, timeout=timeout)


def kill_start(c, name):
    docker("kill", name)
    docker("start", name)
    return c.health_wait(60)


def g_restart(c, rec, a):
    if not a.container:
        rec.note("AC-1.11", "restart checks", "skipped: no --container given")
        return
    ctx = Ctx(c)
    keys_ = build_state(ctx)
    snap = ctx.snapshot()
    rec.ok("AC-1.11", "pre-kill state == model", not ctx.state_diff(), "equal", ctx.state_diff())
    t = kill_start(c, a.container)
    rec.ok("AC-1.9", "health after SIGKILL restart within 60 s", t is not None and t <= 60, "<= 60 s", t)
    snap2 = ctx.snapshot()
    rec.ok("AC-1.11", "after SIGKILL: exposures, summary, deployments, advisories unchanged", snap2 == snap, "equal",
           diff_lists(snap2["exposures"], snap["exposures"]) or (snap2["summary"], snap["summary"]))
    replays_hold(ctx, rec, "AC-1.11", keys_, "after SIGKILL")
    # write then kill at once, three times
    for i in range(3):
        kk = key()
        r = ctx.release("burst", f"1.0.{i}", 41 + i, k=kk)
        t = kill_start(c, a.container)
        rec.ok("AC-1.11", f"kill right after 201 #{i}: restarted", t is not None and t <= 60, "<= 60 s", t)
        rec.expect("AC-1.11", f"kill right after 201 #{i}: release kept", ctx.release("burst", f"1.0.{i}", 41 + i),
                   409, "already_released")
        r2 = ctx.post("/releases", {"package": "burst", "version": f"1.0.{i}", "day": 41 + i}, "feed", kk)
        rec.ok("AC-1.11", f"kill right after 201 #{i}: replay kept", (r2.status, r2.body) == (r.status, r.body),
               r.short(), r2.short())
        s = ctx.get("/summary").body
        rec.ok("AC-1.11", f"kill right after 201 #{i}: highest day kept", s and s.get("day") == 41 + i, 41 + i, s)
    r = ctx.scan("d2", 50, {"libz": "2.0.0"})
    kill_start(c, a.container)
    rec.ok("AC-1.11", "kill right after scan: deployment record kept", ctx.get("/deployments/d2").body ==
           model_deployment(ctx, "d2"), model_deployment(ctx, "d2"), ctx.get("/deployments/d2").short())
    r = ctx.plan(51, 3)
    kill_start(c, a.container)
    rec.expect("AC-1.11", "kill right after plan: day still planned", ctx.plan(51, 3), 409, "already_planned")
    d = ctx.state_diff()
    rec.ok("AC-1.11", "after all kills: state == model", not d, "equal", d)


def tamper_variants(doc):
    out = []
    raw = json.dumps(doc)

    def first_leaf(o, kind, path=()):
        if isinstance(o, dict):
            for k2, v in o.items():
                p = first_leaf(v, kind, path + (k2,))
                if p:
                    return p
        elif isinstance(o, list):
            for i, v in enumerate(o):
                p = first_leaf(v, kind, path + (i,))
                if p:
                    return p
        elif kind == "int" and isinstance(o, int) and not isinstance(o, bool):
            return path
        elif kind == "str" and isinstance(o, str) and o:
            return path
        return None

    def setp(d, path, f):
        for p in path[:-1]:
            d = d[p]
        d[path[-1]] = f(d[path[-1]])
    for kind, f in (("int", lambda x: x + 1), ("str", lambda x: x + "x")):
        p = first_leaf(doc, kind)
        if p:
            d2 = json.loads(raw)
            setp(d2, p, f)
            out.append((f"{kind} leaf {list(p)[:6]} edited", json.dumps(d2)))
    # edit a value deep inside (last int leaf)
    ints = []

    def walk(o, path=()):
        if isinstance(o, dict):
            for k2, v in o.items():
                walk(v, path + (k2,))
        elif isinstance(o, list):
            for i, v in enumerate(o):
                walk(v, path + (i,))
        elif isinstance(o, int) and not isinstance(o, bool):
            ints.append(path)
    walk(doc)
    if ints:
        d2 = json.loads(raw)
        setp(d2, ints[-1], lambda x: x + 7)
        out.append((f"last int leaf {list(ints[-1])[:6]} edited", json.dumps(d2)))
    if isinstance(doc, dict):
        d2 = json.loads(raw)
        d2["injected"] = 1
        out.append(("extra top-level key", json.dumps(d2)))
        if doc:
            d2 = json.loads(raw)
            d2.pop(next(iter(d2)))
            out.append(("first top-level key removed", json.dumps(d2)))
    out += [("malformed", raw[:-1]), ("empty object", "{}"), ("list", "[]"), ("null", "null"),
            ("foreign doc", json.dumps({"teams": [], "deployments": []}))]
    return out


def g_export(c, rec, a):
    ctx = Ctx(c)
    keys_ = build_state(ctx)
    snap = ctx.snapshot()
    r = c.call("GET", "/_test/export", timeout=15)
    rec.ok("AC-1.38", "GET /_test/export -> 200 JSON", r.status == 200 and r.body is not None, 200, r.short()[:120])
    if r.status != 200 or r.body is None:
        return
    doc_text = r.text
    rec.ok("AC-1.38", "export within 1 s", r.ms < 1000, "<1 s", f"{r.ms:.0f} ms")
    for desc, raw in tamper_variants(r.body):
        rr = c.call("POST", "/_test/import", raw=raw, timeout=15)
        rec.expect("AC-1.38", f"import of tampered doc ({desc}) -> 422", rr, 422, "validation_failed")
    rec.ok("AC-1.38", "tampered imports changed nothing", ctx.snapshot() == snap, "equal", "differs")
    other = Ctx(c)   # different state + tokens
    other.must(other.release("zzz", "1.0.0", 99), 201, "other state")
    rr = c.call("POST", "/_test/import", raw=doc_text, timeout=15)
    rec.expect("AC-1.38", "import of exported doc -> 204", rr, 204)
    rec.ok("AC-1.38", "import within 10 s", rr.ms < 10000, "<10 s", f"{rr.ms:.0f} ms")
    rec.expect("AC-1.38", "tokens of the state before import -> 401", c.call("GET", "/summary",
               token=other.tok["ops"]), 401)
    snap2 = ctx.snapshot()
    rec.ok("AC-1.38", "after import: exposures/summary/deployments/advisories == exporter", snap2 == snap, "equal",
           diff_lists(snap2["exposures"], snap["exposures"]) or (snap2["summary"], snap["summary"]))
    replays_hold(ctx, rec, "AC-1.38", keys_, "after import")
    d = ctx.state_diff()
    rec.ok("AC-1.38", "after import and more requests: state == model", not d, "equal", d)
    rr = c.call("POST", "/_test/import", raw=doc_text, timeout=15)
    rec.expect("AC-1.38", "re-import of the same document -> 204", rr, 204)
    if a.container:
        t = kill_start(c, a.container)
        snap3 = ctx.snapshot()
        rec.ok("AC-1.38", "imported state survives SIGKILL restart", t is not None and snap3 == snap, "equal",
               (t, diff_lists(snap3["exposures"], snap["exposures"])))


# ----------------------------------------------------------------------------- random model world
def random_world(c, rec, seed, steps, baseline=False, ac_tag=None):
    rnd = random.Random(seed)
    ids = ["B", "Z", "_d", "a", "a-1", "a1", "d.9", "d:10"]
    deps = [(d, "t1" if i % 2 else "t2", rnd.randint(1, 5), sorted(rnd.sample(range(7), rnd.randint(1, 4))))
            for i, d in enumerate(ids)]
    ctx = Ctx(c, deps=deps)
    pkgs = ["a-b", "a1", "libz", "z9"]
    pool = ["0.0.1", "0.9.0", "1.0.0", "1.2.0", "1.9.0", "1.10.0", "2.0.0", "10.0.0", "10.0.1"]
    sevs = [0, 39, 40, 69, 70, 89, 90, 100]
    day, planned, advn = 0, set(), 0
    stats = {"compare": 0, "plans": 0, "unexpected": 0}
    fails = []
    for p in pkgs:
        for v in rnd.sample(pool, 3):
            ctx.must(ctx.release(p, v, 0), 201, "rel")

    def unexpected(what, r):
        stats["unexpected"] += 1
        if stats["unexpected"] <= 5:
            rec.add(ac_tag or "AC-1.2", f"seed {seed}: {what}", "FAIL", "2xx", r.short())

    for step in range(steps):
        day += rnd.choice([0, 0, 0, 1, 1, 2, 3, 5])
        op = rnd.choices(["release", "scan", "adv", "exploit", "change", "plan"], [2, 6, 2, 1, 1, 3])[0]
        if op == "release":
            p, v = rnd.choice(pkgs), rnd.choice(pool)
            if V(v) in ctx.m.releases.get(p, ()):
                continue
            r = ctx.release(p, v, day)
            if r.status != 201:
                unexpected(f"release {p} {v}", r)
        elif op == "scan":
            did = rnd.choice(ids)
            pk = {}
            for p in rnd.sample(pkgs, rnd.randint(0, 4)):
                vs = sorted(ctx.m.releases.get(p, ()))
                if vs:
                    pk[p] = S(rnd.choice(vs))
            r = ctx.scan(did, day, pk)
            if r.status != 200:
                unexpected(f"scan {did}", r)
        elif op == "adv":
            advn += 1
            p = rnd.choice(pkgs)
            rg = []
            for _ in range(rnd.randint(1, 3)):
                a_, b_ = sorted(rnd.sample(range(len(pool)), 2))
                intro = None if rnd.random() < 0.3 else pool[a_]
                fixed = None if rnd.random() < 0.2 else pool[b_]
                rg.append({"introduced": intro, "fixed": fixed})
            r = ctx.advisory(f"R{advn:03d}", p, rg, rnd.choice(sevs), rnd.randint(0, 1000), day)
            if r.status != 201:
                unexpected("advisory", r)
        elif op == "exploit":
            cand = [x for x, v in ctx.m.adv.items() if v["exploited"] is None]
            if cand:
                r = ctx.exploited(rnd.choice(cand), day)
                if r.status != 200:
                    unexpected("exploited", r)
        elif op == "change":
            did = rnd.choice(ids)
            crit = rnd.randint(1, 5) if rnd.random() < 0.7 else None
            win = sorted(rnd.sample(range(7), rnd.randint(1, 4))) if crit is None or rnd.random() < 0.5 else None
            r = ctx.change(did, day, crit=crit, windows=win)
            if r.status != 200:
                unexpected("change", r)
        elif op == "plan":
            if day in planned:
                r = ctx.plan(day, 1)
                if r.code() != "already_planned":
                    unexpected("second plan same day", r)
                continue
            slots = rnd.choice([0, 1, 2, 3, 5, 8, 1000])
            r = ctx.plan(day, slots)
            if r.status != 201:
                unexpected("plan", r)
                continue
            planned.add(day)
            stats["plans"] += 1
            ups = r.body["plan"]["upgrades"]
            viol = ctx.m.check_plan(day, slots, ups)
            if viol:
                fails.append(("AC-1.3" if any(not v.startswith("rule 4") for v in viol) else "AC-1.4",
                              f"seed {seed} plan day {day} slots {slots}", viol[:4]))
            if baseline:
                want = ctx.m.baseline_plan(day, slots)
                got = {(u["deployment_id"], u["package"], u["version"]) for u in ups}
                if got != want:
                    fails.append(("AC-1.39", f"seed {seed} day {day} slots {slots} != section 14 policy",
                                  f"missing {sorted(want - got)[:4]} extra {sorted(got - want)[:4]}"))
            if rnd.random() < 0.7:  # the teams carry out the plan; the scanner reports it the same day
                by = {}
                for u in ups:
                    by.setdefault(u["deployment_id"], {})[u["package"]] = u["version"]
                for did, chg in by.items():
                    pk = {p: S(v) for p, v in ctx.m.deps[did]["pkgs"].items()}
                    pk.update(chg)
                    r = ctx.scan(did, day, pk)
                    if r.status != 200:
                        unexpected("scan carrying out plan", r)
        if step % 5 == 0 or step == steps - 1:
            stats["compare"] += 1
            d = ctx.state_diff(teams=step % 20 == 0)
            if d:
                fails.append(("AC-1.2", f"seed {seed} step {step} day {day} ({op})", d))
                break  # model diverged; later comparisons would only repeat it
    for ac, what, got in fails[:8]:
        rec.add(ac, what, "FAIL", "legal, full, == model", got)
    if not fails:
        rec.ok(ac_tag or "AC-1.2", f"seed {seed}: {steps} random ops, {stats['compare']} state comparisons, "
               f"{stats['plans']} plans: all == model, all plans legal and full", True, "", "")
    if not baseline and not any(f[0] in ("AC-1.3", "AC-1.4") for f in fails):
        rec.ok("AC-1.3", f"seed {seed}: {stats['plans']} random plans legal", True, "", "")
        rec.ok("AC-1.4", f"seed {seed}: {stats['plans']} random plans full", True, "", "")
    return ctx


def g_model(c, rec, a):
    for s in range(a.seed, a.seed + a.seeds):
        random_world(c, rec, s, a.steps)
    for ac in ("AC-1.1", "AC-1.5", "AC-1.31", "AC-1.34", "AC-1.35"):
        if not any(r[0] == ac and r[2] == "FAIL" for r in rec.rows):
            rec.ok(ac, f"covered by {a.seeds} random worlds (state == model)", True, "", "")


def g_baseline(c, rec, a):
    if not a.baseline_base:
        rec.note("AC-1.39", "section 14 policy comparison", "skipped: no --baseline-base given")
        return
    cb = Client(a.baseline_base)
    for s in range(a.seed, a.seed + a.seeds):
        random_world(cb, rec, 1000 + s, a.steps, baseline=True, ac_tag="AC-1.39")


def raw_request(c, data, timeout=5.0):
    """Send raw bytes; return (status or None, body text). Never raises."""
    import socket
    try:
        with socket.create_connection((c.host, c.port), timeout=timeout) as so:
            so.sendall(data)
            buf = b""
            while True:
                try:
                    chunk = so.recv(65536)
                except socket.timeout:
                    break
                if not chunk:
                    break
                buf += chunk
                if b"\r\n\r\n" in buf:
                    head, _, rest = buf.partition(b"\r\n\r\n")
                    cl = [h for h in head.split(b"\r\n") if h.lower().startswith(b"content-length:")]
                    if cl and len(rest) >= int(cl[0].split(b":")[1]):
                        break
        if not buf:
            return None, "no response (connection closed)"
        line = buf.split(b"\r\n", 1)[0].decode("latin-1")
        parts = line.split(" ")
        body = buf.partition(b"\r\n\r\n")[2].decode("utf-8", "replace")
        return (int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else None), body
    except Exception as e:
        return None, f"transport error: {e!r}"


def g_targets(c, rec, a):
    ctx = Ctx(c)
    ctx.must(ctx.release("libz", "1.0.0", 0), 201, "rel")
    tok = ctx.tok["ops"]
    targets = ["//[", "//a:b@", "//:99999", "//[::1", "*", "http://x/health", "/%", "/%zz", "/deployments/%FF",
               "/deployments/%E0%A4%A", "/health?%", "/exposures?limit=%zz", "/?", "//", "/" + "a" * 4000,
               "/deployments/d1/../../health", "/advisories/%2e%2e", "\\health"]
    for t in targets:
        st, body = raw_request(c, f"GET {t} HTTP/1.1\r\nHost: x\r\nAuthorization: Bearer {tok}\r\n"
                                  f"Connection: close\r\n\r\n".encode("latin-1"))
        h = c.call("GET", "/health")
        rec.ok("AC-1.17", f"after request target {t[:40]!r}: service still answers /health 200", h.status == 200,
               200, h.short())
        ok_shape = st is not None and st < 500
        rec.ok("AC-1.18", f"request target {t[:40]!r} -> a 4xx answer, not a crash/5xx", ok_shape, "4xx",
               f"{st} {body[:120]}")
    # N1: "//x" must never be read as an authority (routing "//deployments/d1" to "/d1"). The spec
    # does not define path normalization, so 404 or the same answer as the single-slash path are both fine.
    for p in ("//health", "//deployments/d1", "//summary", "//d1/deployments/d1"):
        r = c.call("GET", p, token=tok)
        r1 = c.call("GET", p[1:], token=tok)
        same = (r.status, r.body) == (r1.status, r1.body)
        rec.ok("AC-1.18", f"GET {p}: 404 or same as GET {p[1:]} (never another route)", r.status == 404 or same,
               f"404 or {r1.short()[:80]}", r.short())
        if r.status != 404:
            rec.note("AC-1.18", f"GET {p}", f"answered as {p[1:]} ({r.status}); spec silent on normalization")
    # bodies that could break a parser
    for desc, raw in [("deeply nested arrays", "[" * 200000), ("deeply nested objects", '{"a":' * 100000 + "1" +
                      "}" * 100000), ("invalid UTF-8", b"\xff\xfe{\"day\":1}"), ("NUL bytes", "\x00" * 10)]:
        r = ctx.post("/releases", None, "feed", raw=raw)
        rec.expect("AC-1.18", f"POST /releases body {desc} -> 422", r, 422, "validation_failed")
        r = c.call("POST", "/_test/reset", raw=raw)
        rec.expect("AC-1.20", f"reset body {desc} -> 422", r, 422, "validation_failed")
        r = c.call("POST", "/_test/import", raw=raw)
        rec.expect("AC-1.38", f"import body {desc} -> 422", r, 422, "validation_failed")
        h = c.call("GET", "/health")
        rec.ok("AC-1.17", f"after body {desc}: /health 200", h.status == 200, 200, h.short())
    # header oddities
    for desc, hdrs in [("two Authorization headers", f"Authorization: Bearer {tok}\r\nAuthorization: Bearer x\r\n"),
                       ("bad Content-Length", "Content-Length: abc\r\n"),
                       ("non-ASCII Idempotency-Key", "Idempotency-Key: \xe9\xe9\r\n")]:
        st, body = raw_request(c, f"POST /plans HTTP/1.1\r\nHost: x\r\n{hdrs}Connection: close\r\n\r\n"
                               .encode("latin-1"))
        h = c.call("GET", "/health")
        rec.ok("AC-1.17", f"after {desc}: /health 200", h.status == 200, 200, h.short())
        rec.ok("AC-1.18", f"{desc} -> not a 5xx", st is None or st < 500, "<500", f"{st} {body[:120]}")
    # N2 (non-blocking): the same endpoint written differently
    k = key()
    r1 = ctx.release("zz", "1.0.0", 0, k=k)
    r2 = c.call("POST", "/releases/", {"package": "zz", "version": "1.0.0", "day": 0}, token=ctx.tok["feed"], key=k)
    if (r2.status, r2.body) != (r1.status, r1.body):
        rec.note("AC-1.37", "same key on '/releases/' after '/releases'", f"got {r2.short()} (spec silent on "
                 "trailing slash)")
    d = ctx.state_diff()
    rec.ok("AC-1.18", "state == model after odd targets/bodies", not d, "equal", d)


GROUPS = [("health_reset", g_health_reset), ("auth", g_auth), ("order", g_order), ("days", g_days),
          ("versions", g_versions), ("ranges", g_ranges), ("names", g_names), ("validation", g_validation),
          ("tokens", g_tokens), ("release_adv", g_release_adv), ("scans_deps", g_scans_deps),
          ("exposure_life", g_exposure_life), ("listing", g_listing), ("plans", g_plans), ("summary", g_summary),
          ("idem", g_idem), ("concurrency", g_concurrency), ("model", g_model), ("export", g_export),
          ("targets", g_targets), ("restart", g_restart), ("baseline", g_baseline)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:18080")
    ap.add_argument("--container")
    ap.add_argument("--baseline-base")
    ap.add_argument("--groups")
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--seeds", type=int, default=4)
    ap.add_argument("--steps", type=int, default=300)
    ap.add_argument("--out")
    ap.add_argument("--stage2-compat", action="store_true",
                    help="run the stage-1 checks against a stage-2 service (ignore ecosystem: plain)")
    ap.add_argument("--stage3-compat", action="store_true",
                    help="also ignore via and requires: [] (stage-3 service)")
    ap.add_argument("--stage4-compat", action="store_true",
                    help="stage-4 service: ignore null amended_day/withdrawn_day/accepted_until; late scans")
    a = ap.parse_args()
    if a.stage4_compat:
        import s1lib as _s1c
        _s1c.STRIP_S4 = True
        _s1c.STAGE4 = True
    if a.stage2_compat:
        import s1lib
        s1lib.STRIP_PLAIN_ECO = True
    if a.stage3_compat:
        import s1lib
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
    for ac in sorted(v, key=lambda x: tuple(int(y) for y in x.split("-")[1].split(".")) if x.startswith("AC") else (999,)):
        print(f"{ac:9} {v[ac]}")
    print(f"\nrows: {cnt}  time {time.time() - t0:.0f}s  transport errors: {len(c.errors)}")
    slow = [(ep, n, med, p95, mx) for ep, n, med, p95, mx in c.latency_table() if mx >= 1000]
    if slow:
        print("requests >= 1 s:", slow)
    if a.out:
        os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
        with open(a.out, "w", newline="\n") as f:
            f.write(f"# s1_ac.py results\n\nbase {a.base}  container {a.container}  rows {cnt}\n\n")
            f.write("## Verdict per AC\n\n| AC | Result |\n|---|---|\n")
            for ac in sorted(v, key=lambda x: tuple(int(y) for y in x.split("-")[1].split(".")) if x.startswith("AC") else (999,)):
                f.write(f"| {ac} | {v[ac]} |\n")
            f.write("\n## Failures and notes\n\n" + rec.markdown(only_failures=True) + "\n")
            f.write("\n## All checks\n\n" + rec.markdown() + "\n")
            f.write("\n## Latency (ms) per endpoint\n\n| endpoint | n | median | p95 | max |\n|---|---|---|---|---|\n")
            for row in c.latency_table():
                f.write("| %s | %d | %s | %s | %s |\n" % row)
    return 1 if cnt["FAIL"] else 0


if __name__ == "__main__":
    sys.exit(main())
