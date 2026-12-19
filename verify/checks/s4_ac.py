#!/usr/bin/env python3
"""s4_ac.py - Verifier's own black-box checks for Exposure stage 4.

Usage (WSL):
  ~/harness-venv/bin/python verify/checks/s4_ac.py --base http://127.0.0.1:18080 \
      [--container NAME]        # SIGKILL/restart checks (AC-4.23)
      [--start-base URL]        # a second instance in the stage-4 starting-policy mode (AC-4.21)
      [--s3-base URL]           # the stage-3 service at tag stage-3-pass (AC-4.19)
      [--s2-base URL]           # the stage-2 service at tag stage-2-pass (AC-4.20, A27)
      [--s1-base URL]           # the stage-1 service at tag stage-1-pass (AC-4.20, A27)
      [--groups g1,g2] [--seed N] [--seeds N] [--steps N] [--out verify/out/s4_ac.md]

Each group starts with POST /_test/reset. The oracle is s4lib.Model4 (moment-ordered replay of every accepted
request). Earlier ACs are rechecked by s1_ac/s2_ac/s3_ac --stage4-compat. Written from stage-1..4.md and PLAN.md
only; nothing is copied from the job's tests.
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
from s1lib import Client, Rec, key, diff_lists  # noqa: E402
from s2_ac import E, eco_of, ALLW, q, SetupError  # noqa: E402
from s2lib import Ver, gen_version, respell, cmpv, vsort  # noqa: E402
from s3_ac import Ctx3, R  # noqa: E402
from s4lib import Model4, LATE  # noqa: E402

NO = object()
W = "wren"


def rg(lo, hi):
    return {"introduced": lo, "fixed": hi}


def par(n, fn, items):
    with ThreadPoolExecutor(max_workers=n) as ex:
        return list(ex.map(fn, items))


def qs(**kw):
    return urllib.parse.urlencode({k: str(v) for k, v in kw.items() if v is not None})


def fetch4(c, token, limit=500, dep=None, eco=None, as_of=None, known=None, max_pages=10000):
    out, problems, after = [], [], None
    for _ in range(max_pages):
        r = c.call("GET", "/exposures?" + qs(limit=limit, deployment_id=dep, ecosystem=eco, as_of=as_of, known=known,
                                             after=after), token=token)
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


class Ctx4(Ctx3):
    def __init__(self, c, deps=None, teams=("t1", "t2")):
        super().__init__(c, deps, teams)
        self.m = Model4(self.body)
        self.keyed = []         # (path, who, key, body, R) of every keyed POST made through post()

    def post(self, path, body, who, k=None, nokey=False, raw=None):
        kk = None if nokey else (key() if k is None else k)     # k="" sends an empty header
        if raw is not None:
            return self.c.call("POST", path, token=self.tok[who], key=kk, raw=raw)
        r = self.c.call("POST", path, body, token=self.tok[who], key=kk)
        if kk is not None:
            self.keyed.append((path, who, kk, body, r))
        return r

    # ---- new requests
    def exploited(self, aid, day, k=None, since=NO):
        b = {"day": day}
        if since is not NO:
            b["since"] = since
        r = self.post(f"/advisories/{q(aid)}/exploited", b, "feed", k)
        if r.status == 200:
            self.m.ev_exploited(aid, day, None if since is NO else since)
        return r

    def amend(self, aid, day, ranges=NO, sev=NO, k=None, who="feed"):
        b = {"day": day}
        if ranges is not NO:
            b["ranges"] = ranges
        if sev is not NO:
            b["severity"] = sev
        r = self.post(f"/advisories/{q(aid)}/amendments", b, who, k)
        if r.status == 200:
            self.m.ev_amend(aid, day, None if ranges is NO else ranges, None if sev is NO else sev)
        return r

    def withdraw(self, aid, day, k=None, who="feed"):
        r = self.post(f"/advisories/{q(aid)}/withdrawal", {"day": day}, who, k)
        if r.status == 200:
            self.m.ev_withdraw(aid, day)
        return r

    def accept(self, did, aid, until, day, who="ops", k=None):
        r = self.post("/acceptances", {"deployment_id": did, "advisory_id": aid, "until": until, "day": day}, who, k)
        if r.status == 201:
            self.m.ev_accept(did, aid, day, until)
        return r

    # ---- reads
    def exps4(self, who="ops", as_of=None, known=None, dep=None, eco=None, limit=500):
        return fetch4(self.c, self.tok[who], limit=limit, dep=dep, eco=eco, as_of=as_of, known=known)

    def summ(self, as_of=None, known=None, who="ops"):
        return self.get("/summary" + ("?" + qs(as_of=as_of, known=known) if as_of is not None else ""), who)

    def diff4(self, as_of=None, known=None, teams=True, ecos=False, deps=True):
        s = self.m.view(as_of, known)
        msgs = []
        got, probs = self.exps4(as_of=as_of, known=known)
        if probs:
            msgs.append("ops listing: " + "; ".join(probs))
        d = diff_lists(got, s.exposures4())
        if d:
            msgs.append("ops exposures: " + d)
        if teams:
            for t in sorted(set(self.team_of.values())):
                g, p = self.exps4(who=t, as_of=as_of, known=known)
                d = diff_lists(g, s.exposures4(team=t))
                if p or d:
                    msgs.append(f"team {t}: {'; '.join(p)} {d}")
        if ecos:
            for e in ("plain", "wren", "heron"):
                g, p = self.exps4(eco=e, as_of=as_of, known=known)
                d = diff_lists(g, s.exposures4(eco=e))
                if p or d:
                    msgs.append(f"ecosystem {e}: {'; '.join(p)} {d}")
        r = self.summ(as_of, known)
        want = s.summary4()
        if r.status != 200 or r.body != want:
            msgs.append(f"summary as_of={as_of} known={known}: got {r.short()} expected {want}")
        if deps and known is None:
            sfx = "" if as_of is None else f"?as_of={as_of}"
            for did in self.team_of:
                r = self.get(f"/deployments/{q(did)}" + sfx)
                want = {"deployment": s.deployment_view(did)}
                if r.status != 200 or r.body != want:
                    msgs.append(f"deployment {did}{sfx}: got {r.short()[:200]} want {json.dumps(want)[:200]}")
        return " | ".join(msgs)

    def raw_reads(self, as_of=None, known=None, deps=True):
        """Raw (status, text) of the reads of one (as_of, known) view, for before/after comparisons."""
        out = [(r.status, r.text) for r in (
            self.c.call("GET", "/exposures?" + qs(limit=500, as_of=as_of, known=known), token=self.tok["ops"]),
            self.summ(as_of, known))]
        for t in sorted(set(self.team_of.values())):
            r = self.c.call("GET", "/exposures?" + qs(limit=500, as_of=as_of, known=known), token=self.tok[t])
            out.append((r.status, r.text))
        if deps and known is None:
            sfx = "" if as_of is None else f"?as_of={as_of}"
            for did in sorted(self.team_of):
                r = self.get(f"/deployments/{q(did)}" + sfx)
                out.append((r.status, r.text))
        return out

    def all_views(self, lo=0):
        """Raw reads now, as_of every day lo..H and every (as_of, known) pair lo <= as_of <= known <= H."""
        H = self.m.H
        out = {"now": self.raw_reads(), "adv": {a: self.get(f"/advisories/{q(a)}").text for a in self.m.adv}}
        for d in range(lo, H + 1):
            out[("as_of", d)] = self.raw_reads(as_of=d)
            for kn in range(d, H + 1):
                out[(d, kn)] = self.raw_reads(as_of=d, known=kn, deps=False)
        return out


def ctx_like(c, other):
    """A Ctx4 that talks to service `c` with `other`'s reset body, tokens and model (after an import)."""
    ctx = Ctx4.__new__(Ctx4)
    ctx.c, ctx.body, ctx.tok, ctx.team_of = c, other.body, dict(other.tok), dict(other.team_of)
    ctx.m, ctx.keyed, ctx.sfx = other.m, [], other.sfx
    return ctx


def base_world(c, deps=None, vers=("1.0.0", "1.2.0", "1.5.0", "2.0.0")):
    ctx = Ctx4(c, deps=deps)
    for v in vers:
        ctx.must(ctx.release(W, "libz", v, 0), 201, f"release libz {v}")
    return ctx


def adv_shape(rec, ac, what, r, view):
    rec.ok(ac, what, r.status in (200, 201) and r.body == {"advisory": view}, {"advisory": view}, r.short()[:300])


def replays(ctx, rec, ac, label, items=None):
    bad = []
    for path, who, kk, body, r0 in (ctx.keyed if items is None else items):
        r = ctx.c.call("POST", path, body, token=ctx.tok[who], key=kk)
        if (r.status, r.text) != (r0.status, r0.text):
            bad.append(f"{path} {who}: first {r0.status} {r0.text[:90]!r} / now {r.status} {r.text[:90]!r}")
    n = len(ctx.keyed if items is None else items)
    rec.ok(ac, f"{label}: {n} keyed requests repeated -> first status and byte-equal body", not bad, "all equal",
           bad[:4])


# ----------------------------------------------------------------------------- AC-4.1, 4.3, 4.4, 4.5
def g_amend(c, rec, a):
    ctx = base_world(c)
    m = ctx.must
    m(ctx.scan("d1", 1, [E(W, "libz", "1.2.0")]), 200, "scan")
    m(ctx.scan("d2", 1, [E(W, "libz", "2.0.0")]), 200, "scan")
    m(ctx.scan("d3", 1, [E(W, "libz", "1.0.0")]), 200, "scan")
    r = ctx.advisory("A1", W, "libz", [rg(None, "1.5.0")], sev=50, lik=300, day=2)
    adv_shape(rec, "AC-4.4", "POST /advisories record has amended_day null, withdrawn_day null", r,
              ctx.m.advisory_view("A1"))
    rec.ok("AC-4.4", "record keys exactly the stage-3 fields + amended_day, withdrawn_day",
           r.status == 201 and set(r.body["advisory"]) == {"advisory_id", "ecosystem", "package", "ranges", "severity",
                                                           "likelihood", "published_day", "exploited_day",
                                                           "amended_day", "withdrawn_day"}, "10 keys", r.short()[:300])
    for who in ("scanner", "ops", "t1"):
        rec.expect("AC-4.1", f"amendment by {who} -> 403", ctx.post("/advisories/A1/amendments",
                                                                     {"day": 2, "severity": 60}, who), 403,
                   "forbidden")
    rec.expect("AC-4.1", "unknown advisory -> 404", ctx.post("/advisories/NOPE/amendments", {"day": 2, "severity": 60},
                                                             "feed"), 404, "not_found")
    rec.expect("AC-4.1", "unknown advisory + invalid body -> 404 first", ctx.post("/advisories/NOPE/amendments",
                                                                                  {"x": 1}, "feed"), 404, "not_found")
    snap = ctx.raw_reads()
    advt = ctx.get("/advisories/A1").text
    eleven = [rg(f"1.{i}.0", f"1.{i}.1") for i in range(11)]
    bad = [("neither ranges nor severity", {"day": 2}),
           ("unnamed field", {"day": 2, "severity": 60, "likelihood": 5}),
           ("no day", {"severity": 60}), ("day -1", {"day": -1, "severity": 60}),
           ("day 2.5", {"day": 2.5, "severity": 60}), ("day true", {"day": True, "severity": 60}),
           ("day '2'", {"day": "2", "severity": 60}),
           ("severity -1", {"day": 2, "severity": -1}), ("severity 101", {"day": 2, "severity": 101}),
           ("severity 50.5", {"day": 2, "severity": 50.5}), ("severity true", {"day": 2, "severity": True}),
           ("severity '50'", {"day": 2, "severity": "50"}), ("severity null", {"day": 2, "severity": None}),
           ("ranges []", {"day": 2, "ranges": []}), ("11 ranges", {"day": 2, "ranges": eleven}),
           ("ranges null", {"day": 2, "ranges": None}), ("ranges 'x'", {"day": 2, "ranges": "x"}),
           ("range missing fixed", {"day": 2, "ranges": [{"introduced": None}]}),
           ("range extra key", {"day": 2, "ranges": [{"introduced": None, "fixed": None, "x": 1}]}),
           ("range bound not a wren version", {"day": 2, "ranges": [rg("not a version!", None)]}),
           ("introduced not older than fixed", {"day": 2, "ranges": [rg("2.0.0", "1.0.0")]}),
           ("valid severity + invalid ranges", {"day": 2, "severity": 60, "ranges": []}),
           ("body is a list", [{"day": 2, "severity": 60}])]
    for desc, b in bad:
        rec.expect("AC-4.1", f"amendment {desc} -> 422", ctx.post("/advisories/A1/amendments", b, "feed"), 422,
                   "validation_failed")
    rec.expect("AC-4.1", "amendment not JSON -> 422", ctx.post("/advisories/A1/amendments", None, "feed", raw="{x"),
               422, "validation_failed")
    rec.expect("AC-4.5", "amendment without Idempotency-Key -> 422", ctx.post("/advisories/A1/amendments",
                                                                              {"day": 2, "severity": 60}, "feed",
                                                                              nokey=True), 422, "validation_failed")
    rec.expect("AC-4.5", "amendment with empty key -> 422", ctx.post("/advisories/A1/amendments",
                                                                     {"day": 2, "severity": 60}, "feed", k=""),
               422, "validation_failed")
    rec.expect("AC-4.5", "amendment with 201-char key -> 422", ctx.post("/advisories/A1/amendments",
                                                                        {"day": 2, "severity": 60}, "feed",
                                                                        k="k" * 201), 422, "validation_failed")
    rec.ok("AC-4.1", "refused amendments changed nothing", ctx.raw_reads() == snap and
           ctx.get("/advisories/A1").text == advt, "unchanged", "changed")
    r = ctx.amend("A1", 2, sev=60, k="k" * 200)
    rec.expect("AC-4.5", "amendment with 200-char key -> 200", r, 200)
    adv_shape(rec, "AC-4.1", "severity-only amendment record: severity 60, ranges kept, amended_day 2", r,
              ctx.m.advisory_view("A1"))
    m(ctx.release(W, "libz", "3.0.0", 3), 201, "day 3")
    rec.expect("AC-4.1", "amendment at a day below the highest -> 409 stale_time", ctx.amend("A1", 2, sev=70), 409,
               "stale_time")
    rec.expect("AC-4.1", "stale + unknown advisory -> 404 first", ctx.post("/advisories/NOPE/amendments",
                                                                         {"day": 0, "severity": 70}, "feed"), 404)
    r = ctx.amend("A1", 3, sev=95)
    adv_shape(rec, "AC-4.1", "amendment severity 95 day 3 -> 200 with new values", r, ctx.m.advisory_view("A1"))
    rec.ok("AC-4.4", "GET /advisories/A1 shows current ranges/severity and amended_day",
           ctx.get("/advisories/A1").body == {"advisory": ctx.m.advisory_view("A1")}, ctx.m.advisory_view("A1"),
           ctx.get("/advisories/A1").short()[:300])
    for d in (None, 2, 3):
        dd = ctx.diff4(as_of=d)
        rec.ok("AC-4.9", f"fix_by by severity of the day read (as_of {d}) == model", not dd, "equal", dd)
    r = ctx.amend("A1", 4, ranges=[rg("1.5.0", None)])
    adv_shape(rec, "AC-4.1", "ranges-only amendment: ranges replaced, severity kept", r, ctx.m.advisory_view("A1"))
    for d in (None, 3, 4):
        dd = ctx.diff4(as_of=d)
        rec.ok("AC-4.8", f"amended ranges close d1/d3 and open d2 at day 4 (as_of {d}) == model", not dd, "equal", dd)
    g, _ = ctx.exps4()
    rec.ok("AC-4.8", "after ranges [1.5.0, inf): only d2 (2.0.0) exposed, opened_day 4",
           [(e["deployment_id"], e["opened_day"]) for e in g] == [("d2", 4)], [("d2", 4)],
           [(e["deployment_id"], e["opened_day"]) for e in g])
    m(ctx.amend("A1", 5, ranges=[rg(None, "1.5.0")], sev=95), 200, "amend back")
    g, _ = ctx.exps4()
    rec.ok("AC-4.8", "ranges back: d1, d3 exposed again as new exposures (opened_day 5)",
           sorted((e["deployment_id"], e["opened_day"]) for e in g) == [("d1", 5), ("d3", 5)], [("d1", 5), ("d3", 5)],
           [(e["deployment_id"], e["opened_day"]) for e in g])
    r = ctx.amend("A1", 5, sev=95)
    rec.ok("AC-4.1", "A31: amendment equal to the current values -> 200, amended_day set", r.status == 200 and
           r.body == {"advisory": ctx.m.advisory_view("A1")}, "200 amended_day 5", r.short()[:200])
    m(ctx.release(W, "libz", "3.1.0", 14), 201, "day 14")
    dd = ctx.diff4()
    rec.ok("AC-4.9", "day 14: d1/d3 opened 5 at severity 95 -> fix_by 12, overdue", not dd, "equal", dd)
    m(ctx.amend("A1", 14, sev=10), 200, "severity 10")
    for d in (None, 12, 13, 14):
        dd = ctx.diff4(as_of=d)
        rec.ok("AC-4.9", f"severity 10 from day 14: fix_by 185 on reads of day 14, 12 before (as_of {d})", not dd,
               "equal", dd)
    g, _ = ctx.exps4(as_of=13)
    rec.ok("AC-4.9", "as_of 13 still fix_by 12, overdue true (amendment later than the day read)",
           all(e["fix_by"] == 12 and e["overdue"] for e in g) and g, "fix_by 12 overdue", g[:1])
    g, _ = ctx.exps4()
    rec.ok("AC-4.9", "now fix_by 185, not overdue", all(e["fix_by"] == 185 and not e["overdue"] for e in g) and g,
           "fix_by 185", g[:1])
    # idempotency
    k = key()
    r1 = ctx.amend("A1", 14, sev=20, k=k)
    r2 = ctx.post("/advisories/A1/amendments", {"day": 14, "severity": 20}, "feed", k)
    rec.ok("AC-4.5", "same key + same body -> first response, byte-equal", (r1.status, r1.text) == (r2.status, r2.text)
           and r1.status == 200, r1.short()[:120], r2.short()[:120])
    rec.expect("AC-4.5", "same key + different body -> 409 idempotency_key_reuse",
               ctx.post("/advisories/A1/amendments", {"day": 14, "severity": 21}, "feed", k), 409,
               "idempotency_key_reuse")
    rec.expect("AC-4.5", "same key on the withdrawal path -> 409 idempotency_key_reuse",
               ctx.post("/advisories/A1/withdrawal", {"day": 14}, "feed", k), 409, "idempotency_key_reuse")
    rec.expect("AC-4.5", "same key by another caller (ops freeze) -> its own request", ctx.freeze("d1", 99, 99, 14,
                                                                                                k=k), 201)
    m(ctx.release(W, "libz", "3.2.0", 15), 201, "day 15")
    r3 = ctx.post("/advisories/A1/amendments", {"day": 14, "severity": 20}, "feed", k)
    rec.ok("AC-4.5", "repeat after the day moved on -> first response (before stale_time)",
           (r3.status, r3.text) == (r1.status, r1.text), r1.short()[:120], r3.short()[:120])
    k2 = key()
    r1 = ctx.amend("A1", 14, sev=30, k=k2)
    r2 = ctx.post("/advisories/A1/amendments", {"day": 14, "severity": 30}, "feed", k2)
    rec.ok("AC-4.5", "a refusal (409 stale_time) is replayed as it was", r1.status == 409 and
           (r1.status, r1.text) == (r2.status, r2.text), r1.short()[:120], r2.short()[:120])
    dd = ctx.diff4()
    rec.ok("AC-4.1", "state after amendments == model", not dd, "equal", dd)


# ----------------------------------------------------------------------------- AC-4.2, 4.3
def g_withdraw(c, rec, a):
    ctx = base_world(c)
    m = ctx.must
    m(ctx.scan("d1", 1, [E(W, "libz", "1.2.0")]), 200, "scan")
    m(ctx.scan("d3", 1, [E(W, "libz", "1.0.0")]), 200, "scan")
    m(ctx.advisory("A1", W, "libz", [rg(None, "1.5.0")], sev=50, day=2), 201, "A1")
    m(ctx.advisory("A2", W, "libz", [rg(None, None)], sev=50, day=2), 201, "A2")
    for who in ("scanner", "ops", "t2"):
        rec.expect("AC-4.2", f"withdrawal by {who} -> 403", ctx.post("/advisories/A1/withdrawal", {"day": 3}, who),
                   403, "forbidden")
    rec.expect("AC-4.2", "unknown advisory -> 404", ctx.post("/advisories/NOPE/withdrawal", {"day": 3}, "feed"), 404,
               "not_found")
    for desc, b in [("extra field", {"day": 3, "reason": "x"}), ("severity field", {"day": 3, "severity": 5}),
                    ("empty body", {}), ("day -1", {"day": -1}), ("day 'x'", {"day": "x"}), ("day null", {"day": None}),
                    ("list body", [3])]:
        rec.expect("AC-4.2", f"withdrawal {desc} -> 422", ctx.post("/advisories/A1/withdrawal", b, "feed"), 422,
                   "validation_failed")
    rec.expect("AC-4.5", "withdrawal without key -> 422", ctx.post("/advisories/A1/withdrawal", {"day": 3}, "feed",
                                                                   nokey=True), 422, "validation_failed")
    r = ctx.withdraw("A1", 3)
    adv_shape(rec, "AC-4.2", "withdrawal -> 200 record withdrawn_day 3", r, ctx.m.advisory_view("A1"))
    g, _ = ctx.exps4()
    rec.ok("AC-4.2", "every exposure to A1 closed now", not [e for e in g if e["advisory_id"] == "A1"],
           "none", [e for e in g if e["advisory_id"] == "A1"][:2])
    g, _ = ctx.exps4(as_of=2)
    rec.ok("AC-4.2", "as_of 2 (before the withdrawal) still shows d1, d3 on A1",
           sorted(e["deployment_id"] for e in g if e["advisory_id"] == "A1") == ["d1", "d3"], ["d1", "d3"], g[:2])
    rec.expect("AC-4.2", "withdrawal at a stale day -> 409 stale_time", ctx.withdraw("A2", 2), 409, "stale_time")
    m(ctx.scan("d2", 4, [E(W, "libz", "1.0.0")]), 200, "scan d2 vulnerable")
    g, _ = ctx.exps4(dep="d2")
    rec.ok("AC-4.2", "a later scan never reopens an exposure to the withdrawn advisory",
           [e["advisory_id"] for e in g] == ["A2"], ["A2"], [e["advisory_id"] for e in g])
    m(ctx.scan("d2", 2, [E(W, "libz", "1.0.0")]), 200, "late scan d2 day 2")
    for d in (None, 2, 3, 4):
        dd = ctx.diff4(as_of=d)
        rec.ok("AC-4.2", f"late scan of day 2 shows A1 open on day 2 only, closed by the withdrawal (as_of {d})",
               not dd, "equal", dd)
    snap, advt = ctx.raw_reads(), ctx.get("/advisories/A1").text
    rec.expect("AC-4.3", "amend a withdrawn advisory -> 409 withdrawn", ctx.amend("A1", 4, sev=99), 409, "withdrawn")
    rec.expect("AC-4.3", "withdraw a withdrawn advisory -> 409 withdrawn", ctx.withdraw("A1", 4), 409, "withdrawn")
    rec.expect("AC-4.3", "flag a withdrawn advisory -> 409 withdrawn", ctx.exploited("A1", 4), 409, "withdrawn")
    rec.expect("AC-4.3", "flag a withdrawn advisory with since -> 409 withdrawn", ctx.exploited("A1", 4, since=3), 409,
               "withdrawn")
    rec.expect("AC-4.3", "A25: stale day on a withdrawn advisory -> stale_time first", ctx.amend("A1", 3, sev=99), 409,
               "stale_time")
    rec.expect("AC-4.3", "invalid body on a withdrawn advisory -> 422 first", ctx.post("/advisories/A1/amendments",
                                                                                       {"day": 4}, "feed"), 422)
    rec.ok("AC-4.3", "nothing changed", ctx.raw_reads() == snap and ctx.get("/advisories/A1").text == advt,
           "unchanged", "changed")
    rec.expect("AC-4.15", "acceptance of a withdrawn advisory -> 409 not_exposed", ctx.accept("d1", "A1", 9, 4), 409,
               "not_exposed")
    m(ctx.exploited("A2", 4), 200, "flag A2")
    r = ctx.withdraw("A2", 4)
    adv_shape(rec, "AC-4.4", "withdrawal of an exploited advisory keeps exploited_day", r, ctx.m.advisory_view("A2"))
    rec.expect("AC-4.3", "A25: flag a withdrawn + already exploited advisory -> withdrawn first",
               ctx.exploited("A2", 4), 409, "withdrawn")
    dd = ctx.diff4()
    rec.ok("AC-4.2", "state == model", not dd, "equal", dd)


# ----------------------------------------------------------------------------- AC-4.6
def g_since(c, rec, a):
    ctx = base_world(c)
    m = ctx.must
    m(ctx.scan("d1", 1, [E(W, "libz", "1.2.0")]), 200, "scan")
    m(ctx.scan("d3", 1, [E(W, "libz", "1.0.0")]), 200, "scan")
    for x in ("A1", "A2", "A3"):
        m(ctx.advisory(x, W, "libz", [rg(None, "1.5.0")], sev=50, day=5), 201, x)
    m(ctx.release(W, "libz", "3.0.0", 20), 201, "day 20")
    snap = ctx.raw_reads()
    for desc, s in [("-1", -1), ("21 (above day)", 21), ("1.5", 1.5), ("true", True), ("null (A26)", None),
                    ("'10'", "10"), ("[]", [])]:
        rec.expect("AC-4.6", f"since {desc} -> 422", ctx.exploited("A1", 20, since=s), 422, "validation_failed")
    rec.expect("AC-4.6", "since 4 < published_day 5 -> 409 before_publication", ctx.exploited("A1", 20, since=4), 409,
               "before_publication")
    rec.expect("AC-4.6", "since above day + stale day -> 422 first", ctx.exploited("A1", 19, since=25), 422)
    rec.expect("AC-4.6", "valid since + stale day -> stale_time", ctx.exploited("A1", 19, since=10), 409, "stale_time")
    rec.ok("AC-4.6", "refusals changed nothing", ctx.raw_reads() == snap and
           ctx.get("/advisories/A1").body["advisory"]["exploited_day"] is None, "unchanged", "changed")
    r = ctx.exploited("A1", 20, since=12)
    adv_shape(rec, "AC-4.6", "flag day 20 since 12 -> exploited_day 12", r, ctx.m.advisory_view("A1"))
    rec.ok("AC-4.6", "exploited_day is 12", r.status == 200 and r.body["advisory"]["exploited_day"] == 12, 12,
           r.short()[:200])
    r = ctx.exploited("A2", 20)
    rec.ok("AC-4.6", "flag without since -> exploited_day = day 20", r.status == 200 and
           r.body["advisory"]["exploited_day"] == 20, 20, r.short()[:200])
    r = ctx.exploited("A3", 20, since=5)
    rec.ok("AC-4.6", "since == published_day -> 200 exploited_day 5", r.status == 200 and
           r.body["advisory"]["exploited_day"] == 5, 5, r.short()[:200])
    rec.expect("AC-4.6", "A25: already exploited + since before publication -> already_exploited",
               ctx.exploited("A1", 20, since=2), 409, "already_exploited")
    m(ctx.advisory("A4", W, "libz", [rg(None, None)], sev=50, day=20), 201, "A4")
    r = ctx.exploited("A4", 20, since=20)
    rec.ok("AC-4.6", "since == day -> 200", r.status == 200 and r.body["advisory"]["exploited_day"] == 20, 20,
           r.short()[:150])
    for d in range(5, 21):
        dd = ctx.diff4(as_of=d, teams=d % 5 == 0, deps=False)
        if dd:
            rec.add("AC-4.6", f"as_of {d}: exploited / exploited_open / risk use exploited_day <= day", "FAIL",
                    "== model", dd)
            break
    else:
        rec.ok("AC-4.6", "as_of 5..20: exploited, exploited_open, risk (x10) follow exploited_day <= day", True)
    g, _ = ctx.exps4(as_of=11, dep="d1")
    g2, _ = ctx.exps4(as_of=12, dep="d1")
    rec.ok("AC-4.6", "d1/A1 exploited false as_of 11, true as_of 12",
           [e["exploited"] for e in g if e["advisory_id"] == "A1"] == [False] and
           [e["exploited"] for e in g2 if e["advisory_id"] == "A1"] == [True], "False, True", (g[:1], g2[:1]))
    m(ctx.release(W, "libz", "3.3.0", 21), 201, "day 21")
    for kn in (19, 20, 21):
        dd = ctx.diff4(as_of=13, known=kn, deps=False)
        rec.ok("AC-4.14", f"as_of 13 known {kn}: the late since counts only once its flag is known", not dd, "equal",
               dd)
    g, _ = ctx.exps4(as_of=13, known=19, dep="d1")
    rec.ok("AC-4.14", "as_of 13 known 19: d1/A1 not exploited (flag of day 20 not yet known)",
           all(not e["exploited"] for e in g) and g, "exploited false", g[:1])


# ----------------------------------------------------------------------------- AC-4.11, 4.12
def g_late(c, rec, a):
    deps = [(d, "t1" if i % 2 == 0 else "t2", 1 + i, ALLW()) for i, d in enumerate(["d1", "d2", "d3", "d4", "d5"])]
    ctx = base_world(c, deps=deps)
    m = ctx.must
    m(ctx.advisory("A1", W, "libz", [rg(None, "1.5.0")], sev=50, day=5), 201, "A1")
    m(ctx.scan("d1", 10, [E(W, "libz", "2.0.0")]), 200, "d1@10")
    m(ctx.scan("d2", 10, [E(W, "libz", "2.0.0")]), 200, "d2@10")
    m(ctx.scan("d3", 10, [E(W, "libz", "1.2.0")]), 200, "d3@10")
    m(ctx.scan("d1", 20, [E(W, "libz", "2.0.0")]), 200, "d1@20")
    m(ctx.release(W, "libz", "3.0.0", 30), 201, "day 30")
    before = {d: ctx.raw_reads(as_of=d) for d in (14, 15, 16, 30)}
    before["now"] = ctx.raw_reads()
    rec.expect("AC-4.11", "scan of day H-15 (15) -> 409 stale_time", ctx.scan("d4", 15, [E(W, "libz", "1.0.0")]), 409,
               "stale_time")
    rec.expect("AC-4.11", "scan of day 0 -> 409 stale_time", ctx.scan("d4", 0, []), 409, "stale_time")
    after = {d: ctx.raw_reads(as_of=d) for d in (14, 15, 16, 30)}
    after["now"] = ctx.raw_reads()
    rec.ok("AC-4.11", "refused late scan changed nothing (now and as_of 14/15/16/30)", before == after, "unchanged",
           [k for k in before if before[k] != after[k]])
    rec.expect("AC-4.11", "scan of day -1 -> 422", ctx.scan("d4", -1, []), 422, "validation_failed")
    rec.expect("AC-4.11", "scan of day H-14 (16) -> 200", ctx.scan("d4", 16, [E(W, "libz", "1.0.0")]), 200)
    s = ctx.summ().body
    rec.ok("AC-4.11", "a late scan does not change the highest accepted day (summary day 30)", s and s["day"] == 30, 30,
           s)
    rec.expect("AC-4.11", "as_of 31 still above the highest day -> 422", ctx.summ(as_of=31), 422, "validation_failed")
    stale = [("release", lambda: ctx.release(W, "libz", "9.0.0", 29)),
             ("advisory", lambda: ctx.advisory("A9", W, "libz", [rg(None, None)], day=29)),
             ("amendment", lambda: ctx.amend("A1", 29, sev=60)),
             ("withdrawal", lambda: ctx.withdraw("A1", 29)),
             ("exploited", lambda: ctx.exploited("A1", 29)),
             ("exploited with since", lambda: ctx.exploited("A1", 29, since=10)),
             ("acceptance", lambda: ctx.accept("d3", "A1", 40, 29)),
             ("change", lambda: ctx.change("d1", 29, crit=2)),
             ("freeze", lambda: ctx.freeze("d1", 40, 41, 29)),
             ("tokens", lambda: ctx.tokens({"team_id": "t1", "token": "n-" + key(), "day": 29})),
             ("plan", lambda: ctx.plan(29, 3)),
             ("yank", lambda: ctx.yank(W, "libz", "1.0.0", 29))]
    snap = ctx.raw_reads()
    for desc, f in stale:
        rec.expect("AC-4.11", f"{desc} one day back -> 409 stale_time (only scans may be late)", f(), 409, "stale_time")
    rec.ok("AC-4.11", "those refusals changed nothing", ctx.raw_reads() == snap, "unchanged", "changed")
    # effects
    m(ctx.scan("d1", 16, [E(W, "libz", "1.2.0")]), 200, "late d1@16 vulnerable")
    m(ctx.scan("d2", 18, [E(W, "libz", "1.2.0")]), 200, "late d2@18 after its last scan")
    m(ctx.scan("d3", 28, [E(W, "libz", "1.0.0")]), 200, "late d3@28")
    m(ctx.scan("d3", 26, [E(W, "libz", "1.0.0")]), 200, "late d3@26 (exposure since 10 continues)")
    m(ctx.scan("d5", 20, [E(W, "libz", "1.0.0")]), 200, "late d5@20")
    m(ctx.scan("d5", 17, [E(W, "libz", "1.0.0")]), 200, "late d5@17 (opened_day moves to 17)")
    m(ctx.scan("d5", 18, [E(W, "libz", "2.0.0")]), 200, "late d5@18 safe (opened_day back to 20)")
    dep = ctx.get("/deployments/d1").body
    rec.ok("AC-4.12", "d1: last_scan_day 20 (highest), packages of the day-20 scan (2.0.0)",
           dep == {"deployment": ctx.m.deployment_view("d1")} and dep["deployment"]["last_scan_day"] == 20 and
           dep["deployment"]["packages"][0]["version"] == "2.0.0", ctx.m.deployment_view("d1"), str(dep)[:200])
    dep = ctx.get("/deployments/d2").body
    rec.ok("AC-4.12", "d2: late scan after its last scan -> runs it now, last_scan_day 18",
           dep == {"deployment": ctx.m.deployment_view("d2")} and dep["deployment"]["last_scan_day"] == 18,
           ctx.m.deployment_view("d2"), str(dep)[:200])
    g, _ = ctx.exps4()
    got = sorted((e["deployment_id"], e["opened_day"]) for e in g)
    rec.ok("AC-4.12", "open now: d2 (opened 18), d3 (opened 10), d4 (opened 16), d5 (opened 20); not d1",
           got == [("d2", 18), ("d3", 10), ("d4", 16), ("d5", 20)], [("d2", 18), ("d3", 10), ("d4", 16), ("d5", 20)],
           got)
    g, _ = ctx.exps4(as_of=17, dep="d1")
    rec.ok("AC-4.12", "d1 as_of 17: exposed since 16 (between its scans of 10 and 20), version 1.2.0",
           [(e["opened_day"], e["version"], e["fix_by"]) for e in g] == [(16, "1.2.0", 106)], [(16, "1.2.0", 106)],
           g[:1])
    for d in range(0, 31):
        dd = ctx.diff4(as_of=d, teams=d % 5 == 0)
        if dd:
            rec.add("AC-4.12", f"as_of {d} after late scans == model", "FAIL", "equal", dd)
            break
    else:
        rec.ok("AC-4.12", "as_of 0..30 after late scans (rewritten opened_day/fix_by/version/open-closed) == model",
               True)
    # same day as the latest scan: later acceptance = later moment
    m(ctx.scan("d1", 20, [E(W, "libz", "1.0.0")]), 200, "late d1@20 (same day as its last scan)")
    dep = ctx.get("/deployments/d1").body
    rec.ok("AC-4.12", "same-day scan accepted later is the latest moment: d1 runs 1.0.0 now, exposure opened 20",
           dep == {"deployment": ctx.m.deployment_view("d1")} and dep["deployment"]["packages"][0]["version"] == "1.0.0",
           "1.0.0", str(dep)[:200])
    dd = ctx.diff4() or ctx.diff4(as_of=20)
    rec.ok("AC-4.12", "same-day late scan == model", not dd, "equal", dd)
    # requirements of a release of a later day (A28)
    m(ctx.release(W, "api", "1.0.0", 30, requires=[R("libz", None, None)]), 201, "api with requires")
    m(ctx.scan("d2", 22, [E(W, "api", "1.0.0"), E(W, "libz", "1.0.0")]), 200, "late scan names a later release")
    dd = ctx.diff4(as_of=22) or ctx.diff4()
    rec.ok("AC-4.12", "A28: late scan naming a release of a later day; via from its requires (as_of 22, now)", not dd,
           "equal", dd)
    g, _ = ctx.exps4(as_of=22, dep="d2")
    rec.note("AC-4.12", "d2 as_of 22 via (release of day 30 named by a scan of day 22)", [e.get("via") for e in g])
    m(ctx.release(W, "libz", "3.1.0", 31), 201, "day 31")
    rec.expect("AC-4.11", "after day 31: scan of day 16 -> 409 stale_time", ctx.scan("d4", 16, []), 409, "stale_time")
    rec.expect("AC-4.11", "after day 31: scan of day 17 -> 200", ctx.scan("d4", 17, [E(W, "libz", "1.0.0")]), 200)
    k = key()
    r1 = ctx.scan("d4", 18, [E(W, "libz", "2.0.0")], k=k)
    r2 = ctx.post("/deployments/d4/scans", {"day": 18, "packages": [E(W, "libz", "2.0.0")]}, "scanner", k)
    rec.ok("AC-4.12", "late scan repeat -> first response", (r1.status, r1.text) == (r2.status, r2.text), r1.short(),
           r2.short())
    dd = ctx.diff4()
    rec.ok("AC-4.12", "final state == model", not dd, "equal", dd)


# ----------------------------------------------------------------------------- AC-4.13, 4.14
def g_known(c, rec, a):
    ctx = base_world(c)
    m = ctx.must
    m(ctx.scan("d1", 10, [E(W, "libz", "2.0.0")]), 200, "#1")
    m(ctx.advisory("A1", W, "libz", [rg(None, "1.5.0")], sev=50, day=12), 201, "#2")
    m(ctx.release(W, "libz", "3.0.0", 15), 201, "#3")
    m(ctx.scan("d1", 13, [E(W, "libz", "1.2.0")]), 200, "#4 late")
    m(ctx.release(W, "libz", "3.1.0", 16), 201, "#5")
    m(ctx.amend("A1", 17, sev=95), 200, "#6")
    m(ctx.accept("d1", "A1", 40, 17), 201, "#7")
    m(ctx.exploited("A1", 18, since=13), 200, "#8")
    m(ctx.release(W, "libz", "3.2.0", 19), 201, "#9")
    m(ctx.scan("d2", 14, [E(W, "libz", "1.0.0")]), 200, "#10 late")
    m(ctx.release(W, "libz", "3.3.0", 20), 201, "#11")
    H = 20
    for path in ("/exposures", "/summary"):
        sep = "&" if "?" in path else "?"
        for desc, qq in [("known without as_of", "known=15"), ("known empty", "as_of=13&known="),
                         ("known 'x'", "as_of=13&known=x"), ("known 14.5", "as_of=13&known=14.5"),
                         ("known -1", "as_of=13&known=-1"), ("known < as_of", "as_of=14&known=13"),
                         ("known above highest", f"as_of=13&known={H + 1}"),
                         ("as_of invalid with known", "as_of=x&known=15")]:
            rec.expect("AC-4.13", f"{path} {desc} -> 422", ctx.get(path + sep + qq), 422, "validation_failed")
        rec.expect("AC-4.13", f"{path} known = as_of -> 200", ctx.get(path + sep + "as_of=13&known=13"), 200)
        rec.expect("AC-4.13", f"{path} known = highest -> 200", ctx.get(path + sep + f"as_of=13&known={H}"), 200)
    r1, r2 = ctx.get("/deployments/d1?as_of=13&known=10"), ctx.get("/deployments/d1?as_of=13")
    rec.ok("AC-4.13", "A30: known on GET /deployments/{id} is ignored", (r1.status, r1.text) == (r2.status, r2.text),
           r2.short()[:150], r1.short()[:150])
    bad = []
    for d in range(10, H + 1):
        for kn in range(d, H + 1):
            dd = ctx.diff4(as_of=d, known=kn, teams=(d + kn) % 4 == 0, ecos=(d + kn) % 7 == 0, deps=False)
            if dd:
                bad.append(f"({d},{kn}): {dd[:300]}")
    rec.ok("AC-4.14", f"every (as_of, known) pair 10 <= as_of <= known <= {H} == model (ops, teams, filters)", not bad,
           "equal", bad[:3])
    g13, _ = ctx.exps4(as_of=13, known=14)
    g15, _ = ctx.exps4(as_of=13, known=15)
    rec.ok("AC-4.14", "late scan of day 13 accepted after a day-15 request: unknown at known 14, known at 15",
           not g13 and [(e["deployment_id"], e["opened_day"]) for e in g15] == [("d1", 13)], "[] then d1 opened 13",
           (g13, g15[:1]))
    g, _ = ctx.exps4(as_of=17, known=17)
    rec.ok("AC-4.14", "(17,17): severity 95 -> fix_by 20, accepted_until 40, not overdue, not exploited (flag day 18)",
           [(e["fix_by"], e.get("accepted_until", "missing"), e["overdue"], e["exploited"]) for e in g] == [(20, 40, False, False)],
           [(20, 40, False, False)], g[:1])
    g18, _ = ctx.exps4(as_of=14, known=18)
    g19, _ = ctx.exps4(as_of=14, known=19)
    rec.ok("AC-4.14", "late scan of day 14 accepted after a day-19 request: d2 absent at known 18, present at 19",
           "d2" not in [e["deployment_id"] for e in g18] and "d2" in [e["deployment_id"] for e in g19],
           "absent / present", ([e["deployment_id"] for e in g18], [e["deployment_id"] for e in g19]))
    rec.ok("AC-4.14", "(14,18): d1 exploited (since 13 known from the day-18 flag)",
           [e["exploited"] for e in g18 if e["deployment_id"] == "d1"] == [True], [True], g18[:1])
    s = ctx.summ(as_of=14, known=19).body
    rec.ok("AC-4.14", "summary with known: day = as_of", s and s.get("day") == 14, 14, s)
    full, _ = ctx.exps4(as_of=14, known=19)
    paged, pp = ctx.exps4(as_of=14, known=19, limit=1)
    rec.ok("AC-4.14", "paging limit 1 with known == the full list", paged == full and not pp, len(full), (len(paged),
                                                                                                         pp))
    stored = {(d, kn): ctx.raw_reads(as_of=d, known=kn, deps=False) for d in range(10, H) for kn in range(d, H)}
    m(ctx.scan("d3", 12, [E(W, "libz", "1.0.0")]), 200, "late d3@12")
    m(ctx.scan("d1", 11, [E(W, "libz", "1.0.0")]), 200, "late d1@11")
    m(ctx.amend("A1", 20, sev=10), 200, "amend")
    m(ctx.accept("d2", "A1", 30, 20), 201, "accept")
    m(ctx.release(W, "libz", "3.4.0", 21), 201, "day 21")
    m(ctx.scan("d3", 9, [E(W, "libz", "1.2.0")]), 200, "late d3@9 (21-12)")
    changed = [p for p, v in stored.items() if ctx.raw_reads(as_of=p[0], known=p[1], deps=False) != v]
    rec.ok("AC-4.14", f"{len(stored)} (as_of, known) reads with known < the highest day unchanged after late scans, "
           "amendment, acceptance", not changed, "unchanged", changed[:5])
    dd = ctx.diff4(as_of=12) + ctx.diff4(as_of=12, known=21, deps=False)
    rec.ok("AC-4.10", "as_of 12 (as known now) shows the later late scans; (12, 21) the same", not dd, "equal", dd)


# ----------------------------------------------------------------------------- AC-4.15, 4.16, 4.18
def g_accept(c, rec, a):
    ctx = base_world(c)
    m = ctx.must
    m(ctx.scan("d1", 1, [E(W, "libz", "1.2.0")]), 200, "d1")
    m(ctx.scan("d2", 1, [E(W, "libz", "2.0.0")]), 200, "d2")
    m(ctx.scan("d3", 1, [E(W, "libz", "1.0.0")]), 200, "d3")
    m(ctx.advisory("A1", W, "libz", [rg(None, "1.5.0")], sev=95, day=2), 201, "A1")
    m(ctx.advisory("A2", W, "libz", [rg(None, "1.1.0")], sev=50, day=2), 201, "A2")
    m(ctx.release(W, "libz", "3.0.0", 12), 201, "day 12")
    good = {"deployment_id": "d1", "advisory_id": "A1", "until": 14, "day": 12}
    for who in ("feed", "scanner"):
        rec.expect("AC-4.15", f"acceptance by {who} -> 403", ctx.post("/acceptances", good, who), 403, "forbidden")
    snap = ctx.raw_reads()
    for desc, b in [("missing until", {k: v for k, v in good.items() if k != "until"}),
                    ("missing day", {k: v for k, v in good.items() if k != "day"}),
                    ("extra field", dict(good, reason="x")), ("from field", dict(good, **{"from": 12})),
                    ("until < day", dict(good, until=11)), ("until '14'", dict(good, until="14")),
                    ("until 14.5", dict(good, until=14.5)), ("until true", dict(good, until=True)),
                    ("until null", dict(good, until=None)), ("until -1", dict(good, until=-1)),
                    ("deployment_id ''", dict(good, deployment_id="")),
                    ("deployment_id 'a b'", dict(good, deployment_id="a b")),
                    ("deployment_id 65 chars", dict(good, deployment_id="d" * 65)),
                    ("advisory_id ''", dict(good, advisory_id="")), ("advisory_id 7", dict(good, advisory_id=7)),
                    ("day -1", dict(good, day=-1)), ("list body", [good])]:
        rec.expect("AC-4.15", f"acceptance {desc} -> 422", ctx.post("/acceptances", b, "ops"), 422,
                   "validation_failed")
    rec.expect("AC-4.5", "acceptance without key -> 422", ctx.post("/acceptances", good, "ops", nokey=True), 422,
               "validation_failed")
    rec.expect("AC-4.15", "unknown deployment -> 404", ctx.accept("zz", "A1", 14, 12), 404, "not_found")
    rec.expect("AC-4.15", "A25: unknown deployment + unknown advisory -> 404", ctx.accept("zz", "NOPE", 14, 12), 404,
               "not_found")
    rec.expect("AC-4.15", "team t2 for t1's d1 -> 404", ctx.accept("d1", "A1", 14, 12, who="t2"), 404, "not_found")
    rec.expect("AC-4.15", "team t1 for t2's d3 (not exposed either) -> 404 first", ctx.accept("d3", "NOPE", 14, 12,
                                                                                               who="t1"), 404)
    rec.expect("AC-4.15", "unknown advisory -> 409 not_exposed", ctx.accept("d1", "NOPE", 14, 12), 409, "not_exposed")
    rec.expect("AC-4.15", "advisory with no exposure of d2 -> 409 not_exposed", ctx.accept("d2", "A1", 14, 12), 409,
               "not_exposed")
    rec.expect("AC-4.15", "d1 not exposed to A2 -> 409 not_exposed", ctx.accept("d1", "A2", 14, 12), 409,
               "not_exposed")
    rec.expect("AC-4.15", "stale day -> 409 stale_time", ctx.accept("d1", "A1", 14, 11), 409, "stale_time")
    rec.expect("AC-4.15", "stale day + not exposed -> stale_time first", ctx.accept("d2", "A1", 14, 11), 409,
               "stale_time")
    rec.ok("AC-4.15", "refusals changed nothing", ctx.raw_reads() == snap, "unchanged", "changed")
    g, _ = ctx.exps4(dep="d1")
    rec.ok("AC-4.16", "before: d1/A1 overdue (fix_by 9 < 12), accepted_until null",
           [(e["overdue"], e.get("accepted_until", "missing")) for e in g] == [(True, None)], [(True, None)], g[:1])
    k = key()
    r = ctx.accept("d1", "A1", 14, 12, k=k)
    rec.ok("AC-4.15", "ops acceptance -> 201 exact record", r.status == 201 and r.body == {
        "acceptance": {"deployment_id": "d1", "advisory_id": "A1", "from": 12, "until": 14}},
        '{"acceptance": {d1, A1, from 12, until 14}}', r.short())
    r2 = ctx.post("/acceptances", good, "ops", k)
    rec.ok("AC-4.15", "same key + same body -> first response", (r.status, r.text) == (r2.status, r2.text),
           r.short(), r2.short())
    rec.expect("AC-4.15", "same key + different body -> 409 idempotency_key_reuse",
               ctx.post("/acceptances", dict(good, until=15), "ops", k), 409, "idempotency_key_reuse")
    r = ctx.accept("d3", "A1", 12, 12, who="t2", k=k)
    rec.ok("AC-4.15", "team t2 for own d3, until == day, same key string as ops (caller-scoped) -> 201",
           r.status == 201 and r.body["acceptance"]["until"] == 12, "201", r.short())
    g, _ = ctx.exps4()
    by = {(e["deployment_id"], e["advisory_id"]): e for e in g}
    rec.ok("AC-4.16", "now: d1/A1 accepted_until 14, overdue false; d3/A1 accepted_until 12",
           by[("d1", "A1")].get("accepted_until", "missing") == 14 and not by[("d1", "A1")]["overdue"] and
           by[("d3", "A1")].get("accepted_until", "missing") == 12, "14 / 12", (by.get(("d1", "A1")), by.get(("d3", "A1"))))
    s = ctx.summ().body
    rec.ok("AC-4.16", "summary: accepted exposures still open/exploited-counted, not overdue, weight 0",
           s == ctx.m.now().summary4(), ctx.m.now().summary4(), s)
    for d in (None, 11, 12):
        dd = ctx.diff4(as_of=d)
        rec.ok("AC-4.16", f"accepted view (as_of {d}) == model", not dd, "equal", dd)
    m(ctx.accept("d1", "A1", 20, 12), 201, "overlapping acceptance")
    m(ctx.exploited("A1", 15), 200, "day 15 flag")
    g, _ = ctx.exps4()
    by = {(e["deployment_id"], e["advisory_id"]): e for e in g}
    rec.ok("AC-4.16", "day 15: d1 accepted_until 20 (highest covering); d3 acceptance ended -> null, overdue",
           by[("d1", "A1")].get("accepted_until", "missing") == 20 and by[("d3", "A1")].get("accepted_until", "missing") is None and
           by[("d3", "A1")]["overdue"], "20 / null overdue", (by.get(("d1", "A1")), by.get(("d3", "A1"))))
    m(ctx.scan("d1", 15, [E(W, "libz", "2.0.0")]), 200, "d1 safe")
    m(ctx.scan("d1", 16, [E(W, "libz", "1.0.0")]), 200, "d1 reopens")
    g, _ = ctx.exps4(dep="d1")
    rec.ok("AC-4.16", "A29: a reopened exposure of the pair is covered (opened 16, accepted_until 20)",
           [(e["advisory_id"], e["opened_day"], e.get("accepted_until", "missing")) for e in g if e["advisory_id"] == "A1"] ==
           [("A1", 16, 20)], [("A1", 16, 20)], g)
    for d in range(0, 17):
        dd = ctx.diff4(as_of=d, teams=d % 4 == 0, deps=False)
        if dd:
            rec.add("AC-4.16", f"as_of {d} == model", "FAIL", "equal", dd)
            break
    else:
        rec.ok("AC-4.16", "as_of 0..16 (accepted_until, overdue, risk) == model", True)
    m(ctx.scan("d3", 16, [E(W, "libz", "2.0.0")]), 200, "d3 safe: its A1/A2 exposures are past only")
    rec.expect("AC-4.15", "acceptance for an exposure only open in the past -> 409 not_exposed",
               ctx.accept("d3", "A2", 20, 16), 409, "not_exposed")
    # rule 4 without accepted exposures (AC-4.18)
    c2 = base_world(c, deps=[("d1", "t1", 3, ALLW()), ("d2", "t2", 3, ALLW())])
    c2.must(c2.release(W, "core", "1.0.0", 0), 201, "core")
    c2.must(c2.release(W, "core", "2.0.0", 0), 201, "core")
    c2.must(c2.scan("d1", 1, [E(W, "libz", "1.0.0"), E(W, "core", "1.0.0")]), 200, "d1")
    c2.must(c2.scan("d2", 1, [E(W, "libz", "1.0.0")]), 200, "d2")
    c2.must(c2.advisory("L", W, "libz", [rg(None, "2.0.0")], sev=95, day=1), 201, "L")
    c2.must(c2.advisory("C", W, "core", [rg(None, "2.0.0")], sev=40, day=1), 201, "C")
    c2.must(c2.accept("d1", "L", 5, 2), 201, "accept d1/L")
    c2.must(c2.accept("d2", "L", 2, 2), 201, "accept d2/L for day 2 only")
    plan_check4(c2, rec, 3, 1000, "plan day 3 with d1/L accepted, d2/L acceptance over")
    c2.must(c2.accept("d1", "C", 9, 3), 201, "accept d1/C")
    c2.must(c2.accept("d2", "L", 9, 3), 201, "accept d2/L")
    ups = plan_check4(c2, rec, 4, 2, "plan day 4 with every open exposure accepted")
    rec.ok("AC-4.18", "every open exposure accepted: an empty plan is legal (model has no rule-4 demand)",
           ups is not None, "legal", ups)


def plan_check4(ctx, rec, day, slots, label, start=False, want=None):
    r = ctx.plan(day, slots)
    if r.status != 201:
        rec.add("AC-4.18", f"{label}: plan -> 201", "FAIL", 201, r.short())
        return None
    ups = r.body.get("plan", {}).get("upgrades") if isinstance(r.body, dict) else None
    if not isinstance(ups, list):
        rec.add("AC-4.18", f"{label}: plan shape", "FAIL", "upgrades list", r.short())
        return None
    s = ctx.m.view()   # the plan changes nothing a deployment runs (AC-4.17); its own event only moves the day
    v = s.check_plan4(day, slots, ups)
    r3 = [x for x in v if x.startswith("rule 3")]
    r4 = [x for x in v if x.startswith("rule 4")]
    rec.ok("AC-4.18", f"{label}: rule 3 (stage-3 rules on what runs now)", not r3, "no violation", r3[:3])
    rec.ok("AC-4.18", f"{label}: rule 4 (open, not accepted on the plan's day, current ranges)", not r4,
           "no violation", r4[:3])
    for n in [x for x in v if x.startswith("note")]:
        rec.note("AC-4.18", label, n)
    got = {(u["deployment_id"], u["ecosystem"], u["package"], u["version"]) for u in ups}
    if want is not None:
        rec.ok("AC-4.18", f"{label}: plan == {sorted(want)}", got == want, sorted(want), sorted(got))
    if start:
        sp, amb = s.start_plan4(day, slots)
        if got == sp:
            rec.ok("AC-4.21", f"{label}: == stage-4 starting policy", True, sorted(sp)[:6], "matches")
        elif amb:
            rec.note("AC-4.21", f"{label}: differs where the policy leaves the set free",
                     f"oracle {sorted(sp)[:6]} got {sorted(got)[:6]}")
        else:
            rec.add("AC-4.21", f"{label}: == stage-4 starting policy", "FAIL", sorted(sp)[:6],
                    f"missing {sorted(sp - got)[:4]} extra {sorted(got - sp)[:4]}")
    return ups


# ----------------------------------------------------------------------------- AC-4.17
def g_failup(c, rec, a):
    ctx = base_world(c, deps=[("d1", "t1", 3, ALLW()), ("d2", "t2", 2, ALLW())])
    m = ctx.must
    m(ctx.scan("d1", 1, [E(W, "libz", "1.2.0")]), 200, "d1")
    m(ctx.scan("d2", 1, [E(W, "libz", "1.0.0")]), 200, "d2")
    m(ctx.advisory("A1", W, "libz", [rg(None, "1.5.0")], sev=70, day=1), 201, "A1")
    want = {("d1", W, "libz"), ("d2", W, "libz")}     # any closing release (1.5.0 or 2.0.0) is legal
    ups = plan_check4(ctx, rec, 2, 1, "plan day 2, 1 slot")
    before = ctx.raw_reads()
    m(ctx.release(W, "zz", "1.0.0", 3), 201, "day 3, no scan carries the plan out")
    after = ctx.raw_reads()
    rec.ok("AC-4.17", "planned upgrade not carried out: exposures, summary risk aside, deployments unchanged",
           [x for i, x in enumerate(after) if i != 1] == [x for i, x in enumerate(before) if i != 1], "unchanged",
           "changed")
    dd = ctx.diff4()
    rec.ok("AC-4.17", "state == model (the plan assumed nothing)", not dd, "equal", dd)
    ups2 = plan_check4(ctx, rec, 3, 1, "plan day 3, 1 slot: may plan the same upgrade again")
    rec.ok("AC-4.17", "the next plan plans the not-carried-out upgrade again (one wren slot, rule 4)",
           ups and ups2 and {(u["deployment_id"], u["ecosystem"], u["package"]) for u in ups} == want ==
           {(u["deployment_id"], u["ecosystem"], u["package"]) for u in ups2} and
           all(u["version"] in ("1.5.0", "2.0.0") for u in ups + ups2), sorted(want), (ups, ups2))
    m(ctx.scan("d2", 4, [E(W, "libz", "1.0.0")]), 200, "scanner reports no change")
    dd = ctx.diff4()
    rec.ok("AC-4.17", "a scan that reports no change keeps the exposure (opened_day 1)", not dd, "equal", dd)


# ----------------------------------------------------------------------------- random worlds (AC-4.7..4.18)
def random_world4(c, rec, seed, steps, start=False):
    rnd = random.Random(seed)
    ids = ["B", "Z", "_d", "a", "a-1", "a1", "d.9"]
    deps = [(d, "t1" if i % 2 else "t2", rnd.randint(1, 5), sorted(rnd.sample(range(7), rnd.randint(2, 5))))
            for i, d in enumerate(ids)]
    ctx = Ctx4(c, deps=deps)
    ecos = ["plain", "wren", "heron"]
    names = ["a-b", "core", "libz", "net", "z9"]
    pkgs = [(e, n) for e in ecos for n in names]
    pools = {}
    for e in ecos:
        pool = []
        while len(pool) < 6:
            v = gen_version(e, rnd)
            if not any(cmpv(e, v, p) == 0 for p in pool):
                pool.append(v)
        pools[e] = vsort([Ver(e, v) for v in pool])
    tag = "AC-4.21" if start else "AC-4.8"
    day, planned, advn = 0, set(), 0
    stats = {k: 0 for k in ("compare", "asof", "known", "plans", "late", "late_refused", "amend", "withdraw",
                            "since", "accept", "unexpected", "kept")}
    fails, hist = [], {}

    def spell(e, v):
        if rnd.random() < 0.3:
            s = respell(e, v, rnd)
            if s:
                return s
        return v

    def rand_requires(e, n):
        out = []
        for o in rnd.sample([x for x in names if x != n], rnd.choice([0, 0, 1, 1, 2])):
            pool = pools[e]
            i, j = sorted(rnd.sample(range(len(pool)), 2))
            out.append(R(o, None if rnd.random() < 0.4 else spell(e, pool[i].text),
                         None if rnd.random() < 0.3 else spell(e, pool[j].text)))
        return out

    def rand_ranges(e):
        pool = pools[e]
        out = []
        for _ in range(rnd.randint(1, 2)):
            i, j = sorted(rnd.sample(range(len(pool)), 2))
            out.append(rg(None if rnd.random() < 0.4 else spell(e, pool[i].text),
                          None if rnd.random() < 0.15 else spell(e, pool[j].text)))
        return out

    def unexpected(what, r, want):
        stats["unexpected"] += 1
        if stats["unexpected"] <= 6:
            fails.append((tag, f"seed {seed}: {what}", f"expected {want} got {r.short()}"))

    def check(what, r, want_status, want_code=None):
        if r.status != want_status or (want_code and r.code() != want_code):
            unexpected(what, r, (want_status, want_code))
            return False
        return True

    def entries(did_pkgs=None):
        ent = []
        for e, n in rnd.sample(pkgs, rnd.randint(0, 7)):
            rels = ctx.m.releases.get((e, n))
            if rels:
                ent.append(E(e if e != "plain" or rnd.random() < 0.5 else None, n, spell(e, rnd.choice(rels).text)))
        return ent

    for e, n in pkgs:
        for v in rnd.sample(pools[e], 3):
            ctx.must(ctx.release(e if e != "plain" or rnd.random() < 0.5 else None, n, v.text, 0,
                                 requires=rand_requires(e, n)), 201, "rel")
    for step in range(steps):
        day += rnd.choice([0, 0, 0, 1, 1, 2, 3])
        op = rnd.choices(["release", "scan", "late", "adv", "exploit", "amend", "withdraw", "accept", "change", "plan",
                          "yank", "freeze"], [3, 5, 4, 2, 1, 2, 0.4, 2, 1, 3, 1, 1])[0]
        H = ctx.m.H
        if op == "release":
            e, n = rnd.choice(pkgs)
            v = rnd.choice(pools[e])
            txt = spell(e, v.text)
            exists = ctx.m.released(e, n, Ver(e, txt))
            r = ctx.release(e, n, txt, day, requires=rand_requires(e, n))
            check(f"release {e} {n} {txt}", r, 409 if exists else 201, "already_released" if exists else None)
        elif op == "scan":
            check("scan", ctx.scan(rnd.choice(ids), day, entries()), 200)
        elif op == "late":
            dd = max(0, H - rnd.randint(1, LATE + 2))
            ok = ctx.m.scan_ok_day(dd)
            r = ctx.scan(rnd.choice(ids), dd, entries())
            if check(f"late scan day {dd} (H {H})", r, 200 if ok else 409, None if ok else "stale_time"):
                stats["late" if ok else "late_refused"] += 1
        elif op == "adv":
            advn += 1
            e, n = rnd.choice(pkgs)
            check("advisory", ctx.advisory(f"R{advn:03d}", e, n, rand_ranges(e), rnd.choice([10, 40, 70, 90, 100]),
                                           rnd.randint(0, 1000), day), 201)
        elif op == "exploit":
            cand = [x for x, v in ctx.m.adv.items() if v["exploited"] is None and v.get("withdrawn") is None]
            if cand:
                aid = rnd.choice(cand)
                pub = ctx.m.adv[aid]["published"]
                ch = rnd.random()
                if ch < 0.3:
                    check("exploited", ctx.exploited(aid, day), 200)
                elif ch < 0.4 and pub > 0:
                    check("exploited since < published", ctx.exploited(aid, day, since=pub - 1), 409,
                          "before_publication")
                else:
                    if check("exploited since", ctx.exploited(aid, day, since=rnd.randint(pub, day)), 200):
                        stats["since"] += 1
        elif op == "amend":
            if ctx.m.adv:
                aid = rnd.choice(sorted(ctx.m.adv))
                av = ctx.m.adv[aid]
                rr = rand_ranges(av["eco"]) if rnd.random() < 0.6 else NO
                sv = rnd.choice([10, 40, 70, 90, 100]) if rr is NO or rnd.random() < 0.4 else NO
                r = ctx.amend(aid, day, ranges=rr, sev=sv)
                if av.get("withdrawn") is not None:
                    check("amend withdrawn", r, 409, "withdrawn")
                elif check("amend", r, 200):
                    stats["amend"] += 1
                    if r.body != {"advisory": ctx.m.advisory_view(aid)}:
                        unexpected("amendment record", r, ctx.m.advisory_view(aid))
        elif op == "withdraw":
            cand = [x for x, v in ctx.m.adv.items() if v.get("withdrawn") is None]
            if cand and check("withdraw", ctx.withdraw(rnd.choice(cand), day), 200):
                stats["withdraw"] += 1
        elif op == "accept":
            now = ctx.m.now()
            if now.exp and rnd.random() < 0.75:
                did, aid = rnd.choice(sorted(now.exp))
            else:
                did, aid = rnd.choice(ids), rnd.choice(sorted(ctx.m.adv) or ["NONE"])
            who = rnd.choice(["ops", ctx.team_of[did]])
            r = ctx.accept(did, aid, day + rnd.randint(0, 12), day, who=who)
            if (did, aid) in now.exp:
                if check("acceptance", r, 201):
                    stats["accept"] += 1
            else:
                check("acceptance without open exposure", r, 409, "not_exposed")
        elif op == "change":
            check("change", ctx.change(rnd.choice(ids), day, crit=rnd.randint(1, 5),
                                       windows=sorted(rnd.sample(range(7), rnd.randint(2, 5)))), 200)
        elif op == "yank":
            e, n = rnd.choice(pkgs)
            rels = [v for v in ctx.m.releases.get((e, n), ()) if not ctx.m.is_yanked(e, n, v)]
            if rels:
                check("yank", ctx.yank(e, n, rnd.choice(rels).text, day), 200)
        elif op == "freeze":
            frm = day + rnd.choice([0, 1, 2])
            check("freeze", ctx.freeze(rnd.choice(ids), frm, frm + rnd.choice([0, 1]), day), 201)
        elif op == "plan":
            if day in planned:
                continue
            slots = rnd.choice([0, 1, 2, 3, 4, 6, 1000])
            s = ctx.m.view()
            r = ctx.plan(day, slots)
            if not check("plan", r, 201):
                continue
            planned.add(day)
            stats["plans"] += 1
            ups = r.body["plan"]["upgrades"]
            viol = [x for x in s.check_plan4(day, slots, ups) if not x.startswith("note")]
            if viol:
                fails.append(("AC-4.18", f"seed {seed} plan day {day} slots {slots}", viol[:3]))
            if start and not viol:
                sp, amb = s.start_plan4(day, slots)
                got = {(u["deployment_id"], u["ecosystem"], u["package"], u["version"]) for u in ups}
                if got != sp:
                    if amb:
                        rec.note("AC-4.21", f"seed {seed} day {day}: free choice differs", f"{sorted(sp)[:3]}")
                    else:
                        fails.append(("AC-4.21", f"seed {seed} day {day} slots {slots} != starting policy",
                                      f"missing {sorted(sp - got)[:3]} extra {sorted(got - sp)[:3]}"))
            if not viol and rnd.random() < 0.6:     # the rest: upgrades that fail (AC-4.17)
                by = {}
                for u in ups:
                    by.setdefault(u["deployment_id"], {})[(u["ecosystem"], u["package"])] = u["version"]
                for did, chg in by.items():
                    pk = {k: v.text for k, v in s.deps[did]["pkgs"].items()}
                    pk.update(chg)
                    check("scan carrying out plan", ctx.scan(did, day, [E(e, n, v) for (e, n), v in pk.items()]), 200)
        if step % 10 == 0 or step == steps - 1:
            stats["compare"] += 1
            dd = ctx.diff4(teams=step % 30 == 0, ecos=step % 20 == 0, deps=step % 20 == 0)
            if dd:
                fails.append(("AC-4.12" if "deployment" in dd else tag, f"seed {seed} step {step} day {day} ({op})",
                              dd[:600]))
                break
            hd = ctx.m.H
            for pd in sorted(rnd.sample(range(hd + 1), min(2, hd + 1))):
                stats["asof"] += 1
                dd = ctx.diff4(as_of=pd, teams=False, deps=rnd.random() < 0.3)
                if dd:
                    fails.append(("AC-4.10", f"seed {seed} step {step}: as_of {pd} (H {hd})", dd[:600]))
                    break
                kn = rnd.randint(pd, hd)
                stats["known"] += 1
                dd = ctx.diff4(as_of=pd, known=kn, teams=rnd.random() < 0.3, deps=False)
                if dd:
                    fails.append(("AC-4.14", f"seed {seed} step {step}: as_of {pd} known {kn} (H {hd})", dd[:600]))
                    break
                if kn < hd and (pd, kn) not in hist:
                    hist[(pd, kn)] = ctx.raw_reads(as_of=pd, known=kn, deps=False)
            if fails and fails[-1][0] in ("AC-4.10", "AC-4.14"):
                break
    changed = [p for p, v in hist.items() if ctx.raw_reads(as_of=p[0], known=p[1], deps=False) != v]
    stats["kept"] = len(hist)
    if changed:
        fails.append(("AC-4.14", f"seed {seed}: (as_of, known) reads changed after later requests", changed[:5]))
    for ac, what, got in fails[:8]:
        rec.add(ac, what, "FAIL", "legal, == model", got)
    if not fails:
        rec.ok(tag, f"seed {seed}: {steps} random ops ({stats}): now, as_of, (as_of, known) == model; plans legal",
               True)
        if not start:
            for ac in ("AC-4.7", "AC-4.9", "AC-4.10", "AC-4.11", "AC-4.12", "AC-4.14", "AC-4.16", "AC-4.17",
                       "AC-4.18"):
                rec.ok(ac, f"seed {seed}: random world == model ({stats['late']} late scans, {stats['amend']} "
                       f"amendments, {stats['accept']} acceptances, {stats['known']} known reads)", True)
    return ctx


def g_model(c, rec, a):
    for s in range(a.seed, a.seed + a.seeds):
        random_world4(c, rec, s, a.steps)


def g_start(c, rec, a):
    if not a.start_base:
        rec.note("AC-4.21", "starting policy", "skipped: no --start-base given")
        return
    cb = Client(a.start_base)
    for label, cc in (("starting policy", cb), ("default policy", c)):
        ctx = base_world(cc, deps=[("d1", "t1", 3, ALLW()), ("d2", "t2", 5, ALLW())])
        m = ctx.must
        m(ctx.release(W, "core", "1.0.0", 0), 201, "core")
        m(ctx.release(W, "core", "2.0.0", 0), 201, "core")
        m(ctx.scan("d1", 1, [E(W, "libz", "1.0.0"), E(W, "core", "1.0.0")]), 200, "d1")
        m(ctx.scan("d2", 1, [E(W, "libz", "1.0.0")]), 200, "d2")
        m(ctx.advisory("L", W, "libz", [rg(None, "2.0.0")], sev=95, day=1), 201, "L")
        m(ctx.advisory("C", W, "core", [rg(None, "2.0.0")], sev=40, day=1), 201, "C")
        m(ctx.accept("d1", "L", 5, 2), 201, "accept d1/L")
        ups = plan_check4(ctx, rec, 2, 1000, f"{label}: d1/L accepted", start=cc is cb)
        if cc is cb and ups is not None:
            got = {(u["deployment_id"], u["package"]) for u in ups}
            rec.ok("AC-4.21", "starting policy leaves the accepted d1/L off the list (d1 core, d2 libz planned)",
                   ("d1", "libz") not in got and {("d1", "core"), ("d2", "libz")} <= got, "d1 core + d2 libz",
                   sorted(got))
    for s in range(a.seed, a.seed + a.seeds):
        random_world4(cb, rec, 2000 + s, a.steps, start=True)


# ----------------------------------------------------------------------------- AC-4.19, 4.20 (imports)
def old_state(cx, with_plan=True):
    """Stage-1/2/3-valid requests on service cx (eco None = plain for stage 1). Returns H."""
    m = cx.must
    stage1 = getattr(cx, "_stage1", False)
    eco = None if stage1 else W
    vs = ("1.0.0", "1.2.0", "2.0.0")
    for v in vs:
        m(cx.release(eco, "libz", v, 0), 201, "rel")
    m(cx.release(eco, "core", "1.0.0", 1), 201, "rel")
    m(cx.scan("d1", 1, [E(eco, "libz", "1.0.0"), E(eco, "core", "1.0.0")]), 200, "scan")
    m(cx.scan("d3", 2, [E(eco, "libz", "1.2.0")]), 200, "scan")
    m(cx.advisory("A1", eco, "libz", [rg(None, "2.0.0")], sev=70, lik=10, day=3), 201, "adv")
    m(cx.advisory("A2", eco, "core", [rg(None, None)], sev=95, lik=5, day=4), 201, "adv")
    m(cx.exploited("A1", 5), 200, "flag")
    m(cx.scan("d2", 6, [E(eco, "libz", "1.0.0")]), 200, "scan")
    cx.release(eco, "libz", "1.0.0", 6)            # refused: already_released (replayed later)
    cx.release(eco, "libz", "5.0.0", 2)            # refused: stale_time
    m(cx.change("d2", 7, crit=4), 200, "change")
    m(cx.scan("d3", 8, [E(eco, "libz", "2.0.0")]), 200, "scan")
    if with_plan:
        m(cx.plan(9, 2), 201, "plan")
    else:
        m(cx.release(eco, "zz", "1.0.0", 9), 201, "day 9")
    return cx.m.H


def import_case(c, rec, a, ac, base, label, stage1=False, has_history=False):
    co = Client(base)
    if co.health_wait(30) is None:
        rec.add(ac, f"{label} service healthy", "FAIL", 200, base)
        return
    cx = Ctx4(co)
    cx._stage1 = stage1
    H = old_state(cx)
    exp_old = co.call("GET", "/_test/export", timeout=30)
    if exp_old.status != 200:
        rec.add(ac, f"{label} export", "FAIL", 200, exp_old.short())
        return
    reads_old = {d: [co.call("GET", p + ("?as_of=%d" % d if d is not None else ""), token=cx.tok["ops"]).text
                     for p in ("/exposures", "/summary")]
                 for d in ([None] + (list(range(H + 1)) if has_history else []))}
    old_rep = [(p, w, k, b, co.call("POST", p, b, token=cx.tok[w], key=k)) for p, w, k, b, _r in cx.keyed]
    other = Ctx4(c)
    other.must(other.release(W, "x", "1.0.0", 1), 201, "other")
    other_snap = other.raw_reads()
    import s1_ac
    for desc, raw in s1_ac.tamper_variants(json.loads(exp_old.text)) + [("not a document", '{"foo": 1}'),
                                                                        ("empty object", "{}")]:
        rr = c.call("POST", "/_test/import", raw=raw, timeout=30)
        rec.expect("AC-4.20", f"{label}: altered document ({desc}) -> 422", rr, 422, "validation_failed")
    rec.ok("AC-4.20", f"{label}: refused documents changed nothing", other.raw_reads() == other_snap, "unchanged",
           "changed")
    ri = c.call("POST", "/_test/import", raw=exp_old.text, timeout=30)
    if not rec.expect(ac, f"stage 4 imports the {label} export -> 204", ri, 204):
        return
    rec.ok("AC-4.22", f"{label} import within 10 s", ri.ms < 10000, "< 10 s", f"{ri.ms:.0f} ms")
    ctx = ctx_like(c, cx)
    # A27 (73d9e6a): stage-3 document -> scan and known floors, no as_of floor; stage-1/2 -> as_of floor (so known),
    # scan floor unspecified
    ctx.m.set_floors(asof=None if has_history else H, scan=H if has_history else None, known=H)
    import s1lib

    def norm(text):
        try:
            b = json.loads(text)
        except ValueError:
            return text
        b = s1lib.strip_s4(b)
        if stage1:
            b = s1lib.strip_plain_eco(b)
        return s1lib.strip_s3(b) if not has_history else b
    bad = []
    for d, (t_exp, t_sum) in reads_old.items():
        sfx = "" if d is None else f"?as_of={d}"
        n_exp = ctx.c.call("GET", "/exposures" + sfx, token=ctx.tok["ops"]).text
        n_sum = ctx.get("/summary" + sfx).text
        if norm(n_exp) != norm(t_exp) or norm(n_sum) != norm(t_sum):
            bad.append((d, n_exp[:150], t_exp[:150]))
    rec.ok(ac, f"{label}: reads ({'now and every as_of 0..%d' % H if has_history else 'now'}) == the {label} "
           "service's, new null fields aside", not bad, "equal", bad[:2])
    g, _ = ctx.exps4()
    rec.ok(ac, f"{label}: no acceptances (accepted_until null everywhere)", all(e.get("accepted_until", 0) is None
                                                                               for e in g) and g, "null", g[:1])
    advs = [ctx.get(f"/advisories/{x}").body for x in ("A1", "A2")]
    rec.ok(ac, f"{label}: advisories never amended or withdrawn (amended_day, withdrawn_day null)",
           all(isinstance(b, dict) and b["advisory"].get("amended_day", 0) is None and
               b["advisory"].get("withdrawn_day", 0) is None for b in advs), "null", advs)
    replays(ctx, rec, ac, f"{label} repeats after import (byte-equal to the {label} service)",
            [(p, w, k, b, r) for p, w, k, b, r in old_rep])
    def scan_below_floor(what, did):
        r = ctx.scan(did, H - 1, [])
        if has_history:
            rec.expect(ac, f"{label}: {what} -> 409 stale_time", r, 409, "stale_time")
        else:   # A27 (73d9e6a): unspecified for stage-1/2 documents; either answer, the model follows a 200
            rec.ok(ac, f"{label}: {what} -> 200 or 409 stale_time (A27: either)", r.status == 200 or
                   (r.status == 409 and r.code() == "stale_time"), "200 | 409 stale_time", r.short())
            rec.note(ac, f"{label}: {what}", r.short())
    scan_below_floor(f"scan of day H-1 ({H - 1}, before the document's highest day)", "d1")
    rec.expect(ac, f"{label}: known {H - 1} below the document's highest day -> 422",
               ctx.get(f"/exposures?as_of={H - 1 if has_history else H}&known={H - 1}"), 422, "validation_failed")
    if has_history:
        r = ctx.get(f"/exposures?as_of={H - 3}")
        rec.expect(ac, f"{label}: A27 no as_of floor after a stage-3 document (as_of {H - 3})", r, 200)
        dd = ctx.diff4(as_of=H - 3, known=H, deps=False)
        rec.ok(ac, f"{label}: (as_of {H - 3}, known {H}) == model", not dd, "equal", dd)
    else:
        rec.expect("AC-4.20", f"{label}: A27 as_of below the document's highest day -> 422",
                   ctx.get(f"/summary?as_of={H - 1}"), 422, "validation_failed")
    eco = None if stage1 else W
    ctx.must(ctx.release(eco, "libz", "3.0.0", H + 5), 201, "continue")
    scan_below_floor(f"after day {H + 5}, scan of day {H - 1} (below the document's highest day)", "d3")
    rec.expect(ac, f"{label}: scan of day {H} (the floor) -> 200", ctx.scan("d2", H, [E(eco, "libz", "1.2.0")]), 200)
    ctx.must(ctx.amend("A1", H + 5, sev=95), 200, "amend after import")
    ctx.must(ctx.accept("d2", "A1", H + 9, H + 5), 201, "accept after import")
    dd = ctx.diff4() + ctx.diff4(as_of=H, known=H + 5, deps=False)
    rec.ok(ac, f"{label}: the quarter continues with stage-4 requests == model", not dd, "equal", dd)
    plan_check4(ctx, rec, H + 6, 1000, f"first plan after {label} import")


def g_import3(c, rec, a):
    if not a.s3_base:
        rec.note("AC-4.19", "stage-3 import", "skipped: no --s3-base given")
        return
    import_case(c, rec, a, "AC-4.19", a.s3_base, "stage-3", has_history=True)


def g_import12(c, rec, a):
    if a.s2_base:
        import_case(c, rec, a, "AC-4.20", a.s2_base, "stage-2")
    else:
        rec.note("AC-4.20", "stage-2 import", "skipped: no --s2-base given")
    if a.s1_base:
        import_case(c, rec, a, "AC-4.20", a.s1_base, "stage-1", stage1=True)
    else:
        rec.note("AC-4.20", "stage-1 import", "skipped: no --s1-base given")


def rich_state(c):
    """Every stage-4 kind of state on a small fleet, with keyed requests recorded."""
    ctx = base_world(c)
    m = ctx.must
    m(ctx.release(W, "api", "1.0.0", 0, requires=[R("libz", None, None)]), 201, "api")
    m(ctx.scan("d1", 1, [E(W, "libz", "1.2.0"), E(W, "api", "1.0.0")]), 200, "d1")
    m(ctx.scan("d3", 1, [E(W, "libz", "1.0.0")]), 200, "d3")
    m(ctx.advisory("A1", W, "libz", [rg(None, "1.5.0")], sev=50, day=2), 201, "A1")
    m(ctx.advisory("A2", W, "libz", [rg(None, None)], sev=40, day=2), 201, "A2")
    m(ctx.advisory("A3", W, "api", [rg(None, None)], sev=90, day=3), 201, "A3")
    m(ctx.amend("A1", 4, sev=95), 200, "amend")
    m(ctx.release(W, "libz", "3.0.0", 8), 201, "day 8")
    m(ctx.scan("d2", 5, [E(W, "libz", "1.0.0")]), 200, "late scan")
    m(ctx.accept("d1", "A1", 12, 8), 201, "accept")
    m(ctx.exploited("A1", 9, since=3), 200, "since")
    m(ctx.withdraw("A2", 10), 200, "withdraw")
    m(ctx.amend("A3", 10, ranges=[rg("0.5.0", "1.1.0")]), 200, "amend ranges")
    m(ctx.release(W, "libz", "3.1.0", 12), 201, "day 12")
    m(ctx.scan("d3", 6, [E(W, "libz", "2.0.0")]), 200, "late scan 2")
    m(ctx.scan("d1", 11, [E(W, "libz", "1.0.0"), E(W, "api", "1.0.0")]), 200, "late scan 3")
    ctx.amend("A2", 12, sev=10)                         # refused: withdrawn (replayed)
    ctx.accept("d2", "A3", 20, 12)                      # refused: not_exposed
    ctx.scan("d2", -1, [])                              # refused: 422 (replayed)
    m(ctx.scan("d2", 0, []), 200, "late scan of day 0 (12 - 14 < 0), before d2's day-5 scan")
    m(ctx.plan(12, 2), 201, "plan")
    return ctx


def g_export4(c, rec, a):
    ctx = rich_state(c)
    before = ctx.all_views()
    r = c.call("GET", "/_test/export", timeout=30)
    if not rec.expect("AC-4.20", "stage-4 export -> 200", r, 200):
        return
    doc = r.text
    Ctx4(c).must(Ctx4(c).release(W, "q", "1.0.0", 3), 201, "other state")
    ri = c.call("POST", "/_test/import", raw=doc, timeout=30)
    rec.expect("AC-4.20", "stage-4 document re-imported -> 204", ri, 204)
    rec.ok("AC-4.22", "import within 10 s", ri.ms < 10000, "< 10 s", f"{ri.ms:.0f} ms")
    after = ctx.all_views()
    rec.ok("AC-4.20", f"round trip: now, every as_of and every (as_of, known) pair ({len(before)} views) unchanged",
           before == after, "equal", [k for k in before if before[k] != after.get(k)][:5])
    replays(ctx, rec, "AC-4.20", "after a stage-4 round trip")
    rec.expect("AC-4.20", "after round trip: amend withdrawn A2 -> 409 withdrawn", ctx.amend("A2", 12, sev=20), 409,
               "withdrawn")
    rec.expect("AC-4.20", "after round trip: flag A1 again -> 409 already_exploited", ctx.exploited("A1", 12), 409,
               "already_exploited")
    dd = ctx.diff4()
    rec.ok("AC-4.20", "after round trip == model", not dd, "equal", dd)
    import s1_ac
    for desc, raw in s1_ac.tamper_variants(json.loads(doc)):
        rr = c.call("POST", "/_test/import", raw=raw, timeout=30)
        rec.expect("AC-4.20", f"altered stage-4 document ({desc}) -> 422", rr, 422, "validation_failed")
    rec.ok("AC-4.20", "refused documents changed nothing", ctx.all_views() == before, "unchanged", "changed")


def docker(*args, timeout=120):
    return subprocess.run(["docker", *args], capture_output=True, text=True, timeout=timeout)


def kill_start(c, name):
    docker("kill", name)
    docker("start", name)
    return c.health_wait(60)


def g_restart(c, rec, a):
    if not a.container:
        rec.note("AC-4.23", "restart checks", "skipped: no --container given")
        return
    ctx = rich_state(c)
    before = ctx.all_views()
    t = kill_start(c, a.container)
    rec.ok("AC-4.23", "healthy after SIGKILL within 60 s", t is not None and t <= 60, "<= 60 s", t)
    after = ctx.all_views()
    rec.ok("AC-4.23", f"after SIGKILL: now, every as_of, every (as_of, known) ({len(before)} views) unchanged",
           before == after, "equal", [k for k in before if before[k] != after.get(k)][:5])
    replays(ctx, rec, "AC-4.23", "after SIGKILL")
    H = ctx.m.H
    ctx.must(ctx.advisory("A5", W, "libz", [rg(None, None)], sev=70, day=H), 201, "A5")
    steps = [("amendment", "/advisories/A5/amendments", {"day": H, "severity": 99}, "feed"),
             ("exploited with since", "/advisories/A5/exploited", {"day": H, "since": H}, "feed"),
             ("late scan", "/deployments/d2/scans", {"day": H - 3, "packages": [E(W, "libz", "1.2.0")]}, "scanner"),
             ("acceptance", "/acceptances", {"deployment_id": "d3", "advisory_id": "A5", "until": H + 3, "day": H},
              "t2"),
             ("withdrawal", "/advisories/A5/withdrawal", {"day": H}, "feed")]
    for desc, path, body, who in steps:
        kk = key()
        r = ctx.c.call("POST", path, body, token=ctx.tok[who], key=kk)
        if 200 <= r.status < 300:
            if desc == "amendment":
                ctx.m.ev_amend("A5", H, None, 99)
            elif desc.startswith("exploited"):
                ctx.m.ev_exploited("A5", H, H)
            elif desc == "late scan":
                ctx.m.ev_scan("d2", H - 3, body["packages"])
            elif desc == "acceptance":
                ctx.m.ev_accept("d3", "A5", H, H + 3)
            else:
                ctx.m.ev_withdraw("A5", H)
        v_before = ctx.all_views(lo=max(0, H - 4))
        kill_start(c, a.container)
        r2 = ctx.c.call("POST", path, body, token=ctx.tok[who], key=kk)
        rec.ok("AC-4.23", f"kill right after a {desc}: repeat returns the first response",
               (r2.status, r2.text) == (r.status, r.text) and 200 <= r.status < 300, r.short()[:150], r2.short()[:150])
        v_after = ctx.all_views(lo=max(0, H - 4))
        rec.ok("AC-4.23", f"kill right after a {desc}: reads (now, as_of, known) unchanged", v_before == v_after,
               "equal", [k for k in v_before if v_before[k] != v_after.get(k)][:4])
    dd = ctx.diff4() + ctx.diff4(as_of=H - 3) + ctx.diff4(as_of=H - 3, known=H, deps=False)
    rec.ok("AC-4.23", "after kills == model", not dd, "equal", dd)


# ----------------------------------------------------------------------------- AC-4.24
def g_conc(c, rec, a):
    deps = [(f"d{i:02d}", "t1" if i % 2 else "t2", 1 + i % 5, ALLW()) for i in range(20)]
    ctx = base_world(c, deps=deps)
    m = ctx.must
    for i in range(20):
        m(ctx.scan(f"d{i:02d}", 1, [E(W, "libz", "1.0.0" if i % 2 else "1.2.0")]), 200, "scan")
    for j in range(12):
        m(ctx.advisory(f"A{j:02d}", W, "libz", [rg(None, "1.5.0" if j % 3 else "1.1.0")], sev=30 + 5 * j, day=2),
          201, "adv")
    m(ctx.release(W, "libz", "3.0.0", 20), 201, "day 20")
    H = 20

    def same_key(desc, path, body, who, ok_status, apply):
        kk = key()
        rs = par(50, lambda _: ctx.c.call("POST", path, body, token=ctx.tok[who], key=kk), range(50))
        texts = {(r.status, r.text) for r in rs}
        good = len(texts) == 1 and rs[0].status == ok_status
        rec.ok("AC-4.24", f"50 concurrent {desc}, one key: identical {ok_status}", good, f"1 distinct {ok_status}",
               [t[0] for t in texts][:4])
        if rs[0].status == ok_status:
            apply()
    same_key("amendments", "/advisories/A01/amendments", {"day": H, "severity": 99}, "feed", 200,
             lambda: ctx.m.ev_amend("A01", H, None, 99))
    same_key("acceptances", "/acceptances", {"deployment_id": "d01", "advisory_id": "A01", "until": 30, "day": H},
             "t1", 201, lambda: ctx.m.ev_accept("d01", "A01", H, 30))
    same_key("late scans", "/deployments/d02/scans", {"day": 12, "packages": [E(W, "libz", "2.0.0")]}, "scanner", 200,
             lambda: ctx.m.ev_scan("d02", 12, [E(W, "libz", "2.0.0")]))
    same_key("flags with since", "/advisories/A02/exploited", {"day": H, "since": 4}, "feed", 200,
             lambda: ctx.m.ev_exploited("A02", H, 4))
    same_key("withdrawals", "/advisories/A03/withdrawal", {"day": H}, "feed", 200,
             lambda: ctx.m.ev_withdraw("A03", H))
    rs = par(50, lambda i: ctx.post("/advisories/A04/withdrawal", {"day": H}, "feed"), range(50))
    st = sorted((r.status, r.code()) for r in rs)
    rec.ok("AC-4.24", "50 concurrent withdrawals of one advisory, different keys: one 200, 49 withdrawn",
           st.count((200, None)) == 1 and st.count((409, "withdrawn")) == 49, "1 + 49", st[:2] + st[-2:])
    if st.count((200, None)) == 1:
        ctx.m.ev_withdraw("A04", H)
    rs = par(50, lambda i: ctx.post("/advisories/A05/exploited", {"day": H, "since": 2 + i % 10}, "feed"), range(50))
    st = sorted((r.status, r.code()) for r in rs)
    one = [i for i, r in enumerate(rs) if r.status == 200]
    rec.ok("AC-4.24", "50 concurrent flags with since, different keys: one 200, 49 already_exploited",
           len(one) == 1 and st.count((409, "already_exploited")) == 49, "1 + 49", st[:2] + st[-2:])
    if len(one) == 1:
        ctx.m.ev_exploited("A05", H, 2 + one[0] % 10)
    rs = par(50, lambda i: ctx.post("/acceptances", {"deployment_id": "d03", "advisory_id": "A06", "until": 21 + i,
                                                     "day": H}, "ops"), range(50))
    rec.ok("AC-4.24", "50 concurrent acceptances of one pair, different keys -> all 201 (A29: overlapping count)",
           all(r.status == 201 for r in rs), "201 x50", [r.short()[:80] for r in rs if r.status != 201][:3])
    for i, r in enumerate(rs):
        if r.status == 201:
            ctx.m.ev_accept("d03", "A06", H, 21 + i)
    # late scans of different deployments and days, amendments, known/as_of reads, all at once
    past = {(d, kn): ctx.raw_reads(as_of=d, known=kn, deps=False) for d in (5, 10, 15) for kn in (15, 19)}
    ops = []
    for i in range(50):
        k = i % 5
        if k in (0, 1):
            did = f"d{(i // 5) * 2 + k:02d}"
            ops.append(("scan", did, 6 + (i % 14), [E(W, "libz", "1.0.0" if i % 3 else "2.0.0")]))
        elif k == 2:
            ops.append(("amend", f"A{(i // 5) % 3 + 7:02d}", i))
        else:
            ops.append(("read", (5, 10, 15)[i % 3], (15, 19)[i % 2]))

    def do(o):
        if o[0] == "scan":
            return ctx.post(f"/deployments/{o[1]}/scans", {"day": o[2], "packages": o[3]}, "scanner")
        if o[0] == "amend":
            return ctx.post(f"/advisories/{o[1]}/amendments", {"day": H, "severity": 40 + o[2]}, "feed")
        return ctx.raw_reads(as_of=o[1], known=o[2], deps=False)
    rs = par(50, do, ops)
    wr = [(o, r) for o, r in zip(ops, rs) if o[0] != "read"]
    rec.ok("AC-4.24", "50 in flight: late scans (days 6..19, 20 deployments), amendments, known reads -> writes 2xx",
           all(200 <= r.status < 300 for _o, r in wr), "2xx", [r.short()[:80] for _o, r in wr if r.status >= 300][:3])
    stale = [o for o, r in zip(ops, rs) if o[0] == "read" and r != past[(o[1], o[2])]]
    rec.ok("AC-4.24", "(as_of, known < highest) reads during concurrent writes == the same reads before", not stale,
           "unchanged", stale[:4])
    # model: per-deployment late scans are on distinct (deployment) keys; same-advisory amendments set severity in
    # an order the service chose -> read the resulting severity back for those advisories
    for o, r in wr:
        if o[0] == "scan" and r.status == 200:
            ctx.m.ev_scan(o[1], o[2], o[3])
    order = {}
    for o, r in wr:
        if o[0] == "amend" and r.status == 200:
            order.setdefault(o[1], []).append(o[2])
    for aid, vals in order.items():
        cur = ctx.get(f"/advisories/{aid}").body["advisory"]["severity"]
        rest = [v for v in vals if 40 + v != cur]
        for v in rest + [cur - 40]:
            ctx.m.ev_amend(aid, H, None, 40 + v)
    # two concurrent scans of the same deployment and day have no defined order; none are sent above
    dd = ctx.diff4() + ctx.diff4(as_of=12) + ctx.diff4(as_of=12, known=H, deps=False)
    rec.ok("AC-4.24", "state, as_of and known after concurrency == model", not dd, "equal", dd)


GROUPS = [("amend", g_amend), ("withdraw", g_withdraw), ("since", g_since), ("late", g_late), ("known", g_known),
          ("accept", g_accept), ("failup", g_failup), ("model", g_model), ("start", g_start),
          ("import3", g_import3), ("import12", g_import12), ("export4", g_export4), ("restart", g_restart),
          ("conc", g_conc)]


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
    ap.add_argument("--s3-base")
    ap.add_argument("--s2-base")
    ap.add_argument("--s1-base")
    ap.add_argument("--groups")
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--seeds", type=int, default=4)
    ap.add_argument("--steps", type=int, default=250)
    ap.add_argument("--out")
    a = ap.parse_args()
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
            f.write(f"# s4_ac.py results\n\nbase {a.base}  container {a.container}  start {a.start_base}  "
                    f"s3 {a.s3_base}  s2 {a.s2_base}  s1 {a.s1_base}  rows {cnt}\n\n## Verdict per AC\n\n"
                    "| AC | Result |\n|---|---|\n")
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
