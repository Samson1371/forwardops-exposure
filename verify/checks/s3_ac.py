#!/usr/bin/env python3
"""s3_ac.py - Verifier's own black-box checks for Exposure stage 3.

Usage (WSL):
  ~/harness-venv/bin/python verify/checks/s3_ac.py --base http://127.0.0.1:18080 \
      [--container NAME]        # SIGKILL/restart checks (AC-3.17)
      [--start-base URL]        # a second instance in the stage-3 starting-policy mode (AC-3.15)
      [--s2-base URL]           # the stage-2 service at tag stage-2-pass (AC-3.13)
      [--s1-base URL]           # the stage-1 service at tag stage-1-pass (AC-3.14, A21 floor)
      [--groups g1,g2] [--seed N] [--seeds N] [--steps N] [--out verify/out/s3_ac.md]

Each group starts with POST /_test/reset. Earlier ACs are rechecked by s1_ac.py --stage2-compat
--stage3-compat and s2_ac.py --stage3-compat. Written from stage-1/2/3.md and PLAN.md only.
"""
import argparse
import copy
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
from s2_ac import Ctx2, E, eco_of, ALLW, q, SetupError, build_state2  # noqa: E402
from s2lib import ECOS, Ver, gen_version, respell, cmpv, vsort, parse  # noqa: E402
from s3lib import Model3, TooLarge  # noqa: E402

NO = object()


def R(p, lo, hi):
    return {"package": p, "range": {"introduced": lo, "fixed": hi}}


def par(n, fn, items):
    with ThreadPoolExecutor(max_workers=n) as ex:
        return list(ex.map(fn, items))


def fetch3(c, token, limit=500, dep=None, eco=None, as_of=None, max_pages=10000):
    out, problems, after = [], [], None
    for _ in range(max_pages):
        qq = {"limit": str(limit)}
        if dep is not None:
            qq["deployment_id"] = dep
        if eco is not None:
            qq["ecosystem"] = eco
        if as_of is not None:
            qq["as_of"] = str(as_of)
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


class Ctx3(Ctx2):
    def __init__(self, c, deps=None, teams=("t1", "t2")):
        super().__init__(c, deps, teams)
        self.m = Model3(self.body)

    def release(self, eco, pkg, ver, day, k=None, who="feed", requires=NO):
        b = {"package": pkg, "version": ver, "day": day}
        if eco is not None:
            b["ecosystem"] = eco
        if requires is not NO:
            b["requires"] = requires
        r = self.post("/releases", b, who, k)
        if r.status == 201:
            self.m.ev_release(eco_of(eco), pkg, ver, day, None if requires is NO else requires)
        return r

    def advisory(self, aid, eco, pkg, ranges, sev=50, lik=100, day=0, k=None):
        b = {"advisory_id": aid, "package": pkg, "ranges": ranges, "severity": sev, "likelihood": lik, "day": day}
        if eco is not None:
            b["ecosystem"] = eco
        r = self.post("/advisories", b, "feed", k)
        if r.status == 201:
            self.m.ev_advisory(aid, eco_of(eco), pkg, ranges, sev, lik, day)
        return r

    def exploited(self, aid, day, k=None):
        r = self.post(f"/advisories/{q(aid)}/exploited", {"day": day}, "feed", k)
        if r.status == 200:
            self.m.ev_exploited(aid, day)
        return r

    def scan(self, did, day, entries, k=None):
        r = self.post(f"/deployments/{q(did)}/scans", {"day": day, "packages": entries}, "scanner", k)
        if r.status == 200:
            self.m.ev_scan(did, day, entries)
        return r

    def change(self, did, day, crit=None, windows=None, k=None):
        b = {"day": day}
        if crit is not None:
            b["criticality"] = crit
        if windows is not None:
            b["windows"] = windows
        r = self.post(f"/deployments/{q(did)}/changes", b, "ops", k)
        if r.status == 200:
            self.m.ev_change(did, day, crit, windows)
        return r

    def yank(self, eco, pkg, ver, day, k=None, who="feed"):
        b = {"package": pkg, "version": ver, "day": day}
        if eco is not None:
            b["ecosystem"] = eco
        r = self.post("/yanks", b, who, k)
        if r.status == 200:
            self.m.ev_yank(eco_of(eco), pkg, ver, day)
        return r

    def freeze(self, did, frm, until, day, who="ops", k=None):
        r = self.post("/freezes", {"deployment_id": did, "from": frm, "until": until, "day": day}, who, k)
        if r.status == 201:
            self.m.ev_freeze(did, frm, until, day)
        return r

    def plan(self, day, slots, k=None):
        r = self.post("/plans", {"day": day, "slots": slots}, "ops", k)
        if r.status == 201:
            self.m.ev_plan(day, r.body)
        return r

    def tokens(self, body, k=None):
        r = self.post("/tokens", body, "ops", k)
        if r.status == 200:
            self.m.ev_day(body["day"])
        return r

    def bump_day(self, day):
        """Move the highest accepted day with a harmless accepted request (a freeze far ahead)."""
        did = next(iter(self.team_of))
        return self.must(self.freeze(did, day + 400, day + 400, day), 201, "bump day")

    # --- reads
    def exps(self, who="ops", as_of=None, dep=None, eco=None, limit=500):
        return fetch3(self.c, self.tok[who], limit=limit, dep=dep, eco=eco, as_of=as_of)

    def read_all(self, as_of=None, teams=True):
        """Everything the three reads show, raw, for history comparisons."""
        sfx = "" if as_of is None else f"?as_of={as_of}"
        out = {"ops": self.exps(as_of=as_of), "summary": self.get("/summary" + sfx).body}
        if teams:
            for t in sorted(set(self.team_of.values())):
                out["team " + t] = self.exps(who=t, as_of=as_of)
        for d in self.team_of:
            r = self.get(f"/deployments/{q(d)}" + sfx)
            out["dep " + d] = (r.status, r.body)
        return out

    def diff3(self, as_of=None, teams=True, ecos=False, deps=True):
        """Service reads (as of a day, or now) against the model."""
        m = self.m if as_of is None else self.m.at(as_of)
        day = None if as_of is None else as_of
        msgs = []
        got, probs = self.exps(as_of=as_of)
        if probs:
            msgs.append("ops listing: " + "; ".join(probs))
        d = diff_lists(got, m.exposures3(day=day))
        if d:
            msgs.append("ops exposures: " + d)
        if teams:
            for t in sorted(set(self.team_of.values())):
                g, p = self.exps(who=t, as_of=as_of)
                d = diff_lists(g, m.exposures3(team=t, day=day))
                if p or d:
                    msgs.append(f"team {t}: {'; '.join(p)} {d}")
        if ecos:
            for e in ECOS:
                g, p = self.exps(eco=e, as_of=as_of)
                d = diff_lists(g, m.exposures3(eco=e, day=day))
                if p or d:
                    msgs.append(f"ecosystem {e}: {'; '.join(p)} {d}")
        sfx = "" if as_of is None else f"?as_of={as_of}"
        r = self.get("/summary" + sfx)
        want = m.summary3(day=day)
        if r.status != 200 or r.body != want:
            msgs.append(f"summary{sfx} got {r.short()} expected {want}")
        if deps:
            for did in self.team_of:
                r = self.get(f"/deployments/{q(did)}" + sfx)
                want = {"deployment": m.deployment_view(did)}
                if r.status != 200 or r.body != want:
                    msgs.append(f"deployment {did}{sfx}: got {r.short()[:200]} want {json.dumps(want)[:200]}")
        return " | ".join(msgs)


def plan_check3(ctx, rec, day, slots, label, start=False, want=None, ac_rules=("AC-3.5", "AC-3.6")):
    r = ctx.plan(day, slots)
    if r.status != 201:
        rec.add("AC-3.7", f"{label}: plan -> 201", "FAIL", 201, r.short())
        return None
    p = r.body.get("plan", {}) if isinstance(r.body, dict) else {}
    ups = p.get("upgrades")
    rec.ok("AC-3.7", f"{label}: plan record shape", p.get("day") == day and p.get("slots") == slots and
           isinstance(ups, list) and all(isinstance(u, dict) and set(u) == {"deployment_id", "ecosystem", "package",
                                                                             "version"} for u in ups),
           "{day, slots, upgrades[{deployment_id, ecosystem, package, version}]}", r.short()[:200])
    if not isinstance(ups, list):
        return None
    v = ctx.m.check_plan3(day, slots, ups)
    r3 = [x for x in v if x.startswith("rule 3")]
    r4 = [x for x in v if x.startswith("rule 4")]
    notes = [x for x in v if x.startswith("note")]
    rec.ok(ac_rules[0], f"{label}: rule 3 incl. requirements", not r3, "no violation", r3[:3])
    rec.ok(ac_rules[1], f"{label}: rule 4 (replaced)", not r4, "no violation", r4[:3])
    for n in notes:
        rec.note(ac_rules[1], label, n)
    got = {(u["deployment_id"], u["ecosystem"], u["package"], u["version"]) for u in ups}
    if want is not None:
        rec.ok(ac_rules[1], f"{label}: plan == {sorted(want)}", got == want, sorted(want), sorted(got))
    if start:
        sp, amb = ctx.m.start_plan3(day, slots)
        if got == sp:
            rec.ok("AC-3.15", f"{label}: == stage-3 starting policy (A24 ruling: slots never stop it)", True,
                   sorted(sp)[:6], "matches")
        elif amb:
            rec.note("AC-3.15", f"{label}: differs from the oracle's choice where the policy leaves the set free",
                     f"oracle {sorted(sp)[:6]} got {sorted(got)[:6]}")
        else:
            rec.add("AC-3.15", f"{label}: == stage-3 starting policy", "FAIL", sorted(sp)[:6],
                    f"missing {sorted(sp - got)[:4]} extra {sorted(got - sp)[:4]}")
    return ups


# ----------------------------------------------------------------------------- AC-3.1 / AC-3.2
def g_req(c, rec, a):
    ctx = Ctx3(c)
    m = ctx.must
    good = [
        ("requires absent", NO),
        ("requires []", []),
        ("one entry, both bounds null", [R("libz", None, None)]),
        ("introduced only", [R("libz", "1.0.0", None)]),
        ("fixed only", [R("libz", None, "2.0.0")]),
        ("both bounds, ordered", [R("libz", "1.0.0", "2.0.0")]),
        ("bounds respelled (build metadata), kept as written", [R("libz", "1.0.0+b.1", "1.0.1-rc.1")]),
        ("names a package with no release", [R("never-released", None, None)]),
        ("10 entries", [R(f"p{i}", None, None) for i in range(10)]),
        ("entries in given order (z before a)", [R("zz", None, None), R("aa", "0.1.0", None), R("mm", None, "9.0.0")]),
        ("name at 64 characters", [R("a" * 64, None, None)]),
    ]
    for i, (what, rq) in enumerate(good):
        ver = f"1.{i}.0"
        k = key()
        r = ctx.release("wren", "app", ver, 1, k=k, requires=rq)
        want = ctx.m.release_view("wren", "app", ver, 1, None if rq is NO else rq)
        rec.ok("AC-3.1", f"valid requires: {what} -> 201", r.status == 201, 201, r.short())
        rec.ok("AC-3.2", f"release record: {what}", r.body == want, want, r.short())
        if what == "10 entries" and r.status == 201:
            r2 = ctx.post("/releases", {"ecosystem": "wren", "package": "app", "version": ver, "day": 1,
                                        "requires": rq}, "feed", k)
            rec.ok("AC-3.2", "repeat of a release with requires: same status, byte-equal body",
                   (r2.status, r2.text) == (r.status, r.text), r.short()[:120], r2.short()[:120])
            r3 = ctx.post("/releases", {"ecosystem": "wren", "package": "app", "version": ver, "day": 1,
                                        "requires": rq[:9]}, "feed", k)
            rec.expect("AC-3.2", "same key, different requires -> idempotency_key_reuse", r3, 409,
                       "idempotency_key_reuse")
    # plain and heron releases: ranges in their own ecosystem's order
    r = ctx.release(None, "papp", "1.0.0", 1, requires=[R("plib", "1.0.0", "1.10.0")])
    rec.ok("AC-3.2", "plain release with requires (ecosystem omitted)", r.status == 201 and r.body ==
           ctx.m.release_view("plain", "papp", "1.0.0", 1, [R("plib", "1.0.0", "1.10.0")]), "201 record", r.short())
    r = ctx.release("heron", "happ", "1.0", 1, requires=[R("hlib", "1.0", "1.0.post1")])
    rec.expect("AC-3.1", "heron range 1.0 < 1.0.post1 -> 201", r, 201)
    bad = [
        ("requires null", None),
        ("requires an object", {"package": "libz", "range": {"introduced": None, "fixed": None}}),
        ("requires a string", "libz"),
        ("11 entries", [R(f"p{i}", None, None) for i in range(11)]),
        ("entry a string", ["libz"]),
        ("entry null", [None]),
        ("entry a list", [["libz"]]),
        ("entry missing package", [{"range": {"introduced": None, "fixed": None}}]),
        ("entry missing range", [{"package": "libz"}]),
        ("entry with ecosystem key", [{"ecosystem": "wren", "package": "libz",
                                       "range": {"introduced": None, "fixed": None}}]),
        ("entry with an unknown key", [{"package": "libz", "range": {"introduced": None, "fixed": None}, "x": 1}]),
        ("package uppercase", [R("Libz", None, None)]),
        ("package empty", [R("", None, None)]),
        ("package starting with '-'", [R("-libz", None, None)]),
        ("package 65 characters", [R("a" * 65, None, None)]),
        ("package an integer", [R(7, None, None)]),
        ("package null", [R(None, None, None)]),
        ("range null", [{"package": "libz", "range": None}]),
        ("range a list", [{"package": "libz", "range": [None, None]}]),
        ("range missing fixed", [{"package": "libz", "range": {"introduced": None}}]),
        ("range missing introduced", [{"package": "libz", "range": {"fixed": None}}]),
        ("range with an unknown key", [{"package": "libz", "range": {"introduced": None, "fixed": None, "x": 1}}]),
        ("introduced not a wren version", [R("libz", "1.0", None)]),
        ("fixed not a wren version", [R("libz", None, "v2")]),
        ("introduced an integer", [R("libz", 1, None)]),
        ("introduced == fixed", [R("libz", "1.0.0", "1.0.0")]),
        ("introduced same version as fixed (build metadata)", [R("libz", "1.0.0+a", "1.0.0+b")]),
        ("introduced newer than fixed", [R("libz", "2.0.0", "1.0.0")]),
        ("package equal to the release's own", [R("app", None, None)]),
        ("same package twice", [R("libz", None, "1.0.0"), R("libz", "2.0.0", None)]),
        ("version 65 characters", [R("libz", "1.0.0-" + "a" * 59, None)]),
    ]
    for i, (what, rq) in enumerate(bad):
        ver = f"2.{i}.0"
        r = ctx.release("wren", "app", ver, 1, requires=rq)
        rec.expect("AC-3.1", f"invalid requires: {what} -> 422", r, 422, "validation_failed")
        r = ctx.release("wren", "app", ver, 1)
        rec.ok("AC-3.1", f"after refused ({what}): same release is still new -> 201", r.status == 201, 201, r.short())
    r = ctx.release(None, "papp", "2.0.0", 1, requires=[R("plib", "1.0", None)])
    rec.expect("AC-3.1", "plain release, range bound 1.0 (not plain) -> 422", r, 422, "validation_failed")
    r = ctx.release("crane", "capp", "1.0", 1, requires=[R("clib", "1.0~rc1", "1.0~beta")])
    rec.expect("AC-3.1", "crane range 1.0~rc1 .. 1.0~beta (introduced newer) -> 422", r, 422, "validation_failed")
    # body check before stale_time
    m(ctx.release("wren", "other", "1.0.0", 5), 201, "move day")
    r = ctx.release("wren", "app", "9.0.0", 2, requires=None)
    rec.expect("AC-3.1", "invalid requires on a stale day -> 422 (body before stale_time)", r, 422,
               "validation_failed")
    # an already released version with different requires keeps the first release's requirements
    r = ctx.release("wren", "app", "1.3.0", 5, requires=[R("zzz", None, None)])
    rec.expect("AC-3.1", "same version again with other requires -> already_released", r, 409, "already_released")


# ----------------------------------------------------------------------------- AC-3.3 / AC-3.4
def via_rows(ctx, did=None, who="ops", as_of=None):
    got, probs = ctx.exps(who=who, as_of=as_of, dep=did)
    return {(e["deployment_id"], e["advisory_id"]): e.get("via", "(missing)") for e in got}, probs


def g_via(c, rec, a):
    ctx = Ctx3(c)
    m = ctx.must
    W = "wren"
    for v in ("1.0.0", "1.1.0", "2.0.0"):
        m(ctx.release(W, "libz", v, 0), 201, "rel")
    m(ctx.release(W, "api", "1.0.0", 0, requires=[R("libz", None, "1.1.0")]), 201, "rel")
    m(ctx.release(W, "worker", "1.0.0", 0, requires=[R("libz", None, "1.1.0")]), 201, "rel")
    m(ctx.release(W, "api", "3.0.0", 0), 201, "rel")
    m(ctx.release(W, "api", "2.0.0", 0, requires=[R("libz", "1.1.0", None), R("not-run", None, None)]), 201, "rel")
    stack = lambda api="1.0.0", worker="1.0.0", libz="1.0.0": [E(W, "libz", libz), E(W, "api", api),  # noqa: E731
                                                               E(W, "worker", worker)]
    m(ctx.scan("d1", 1, stack()), 200, "scan")
    m(ctx.advisory("A-libz", W, "libz", [{"introduced": None, "fixed": "1.1.0"}], 95, 1, 2), 201, "adv")
    m(ctx.advisory("A-api", W, "api", [{"introduced": None, "fixed": "9.0.0"}], 50, 1, 2), 201, "adv")
    m(ctx.advisory("A-worker", W, "worker", [{"introduced": None, "fixed": "9.0.0"}], 50, 1, 2), 201, "adv")
    v, p = via_rows(ctx)
    rec.ok("AC-3.4", "spec example: libz via [api, worker]", v.get(("d1", "A-libz")) == ["api", "worker"],
           ["api", "worker"], v)
    rec.ok("AC-3.4", "spec example: api via [api] (itself, top-level)", v.get(("d1", "A-api")) == ["api"], ["api"], v)
    d = ctx.diff3()
    rec.ok("AC-3.4", "every exposure record == model (with via)", not d, "equal", d)
    # graph changes while the exposure stays open (AC-3.4 last sentence)
    m(ctx.scan("d1", 3, stack(api="3.0.0")), 200, "scan")
    v, _ = via_rows(ctx)
    rec.ok("AC-3.4", "api moved to a release requiring nothing: libz via [worker]", v.get(("d1", "A-libz")) ==
           ["worker"], ["worker"], v)
    m(ctx.scan("d1", 3, [E(W, "libz", "1.0.0"), E(W, "api", "3.0.0")]), 200, "scan")
    v, _ = via_rows(ctx)
    rec.ok("AC-3.4", "nothing running requires libz: libz via [libz]", v.get(("d1", "A-libz")) == ["libz"],
           ["libz"], v)
    # respelled version uses the release it is the same version as; unreleased version requires nothing
    m(ctx.scan("d1", 3, stack(api="1.0.0+build.7", worker="1.0.0+x")), 200, "scan")
    v, _ = via_rows(ctx)
    rec.ok("AC-3.3", "scan writes api 1.0.0+build.7 (same version as 1.0.0): its requires apply",
           v.get(("d1", "A-libz")) == ["api", "worker"], ["api", "worker"], v)
    m(ctx.release(W, "api", "1.0.1", 3), 201, "rel")
    m(ctx.scan("d1", 3, stack(api="1.0.1", worker="1.0.0")), 200, "scan")
    v, _ = via_rows(ctx)
    rec.ok("AC-3.3", "api at 1.0.1 (released without requires) requires nothing: libz via [worker]",
           v.get(("d1", "A-libz")) == ["worker"], ["worker"], v)
    # requirement that does not hold still gives an edge; requirement on a package not run gives none
    m(ctx.scan("d1", 3, stack(api="2.0.0", worker="1.0.0", libz="1.0.0")), 200, "scan")
    v, _ = via_rows(ctx)
    rec.ok("AC-3.3", "api 2.0.0 requires libz >= 1.1.0 (does not hold) and not-run (absent): libz via [api, worker]",
           v.get(("d1", "A-libz")) == ["api", "worker"], ["api", "worker"], v)
    d = ctx.diff3()
    rec.ok("AC-3.4", "after graph changes: records == model", not d, "equal", d)
    # cycles, chains, name order, ecosystems kept apart
    m(ctx.release(None, "a", "1.0.0", 4, requires=[R("b", None, None)]), 201, "rel")
    m(ctx.release(None, "b", "1.0.0", 4, requires=[R("a", None, None)]), 201, "rel")
    m(ctx.release(None, "top", "1.0.0", 4, requires=[R("mid", None, None)]), 201, "rel")
    m(ctx.release(None, "mid", "1.0.0", 4, requires=[R("a", None, None)]), 201, "rel")
    for x in ("a", "b", "top", "mid"):
        m(ctx.advisory(f"P-{x}", None, x, [{"introduced": None, "fixed": "9.0.0"}], 40, 1, 4), 201, "adv")
    m(ctx.scan("d2", 5, [E(None, "a", "1.0.0"), E(None, "b", "1.0.0")]), 200, "scan")
    v, _ = via_rows(ctx, "d2")
    rec.ok("AC-3.4", "requirement cycle a <-> b, nothing else: via [] for both",
           v.get(("d2", "P-a")) == [] and v.get(("d2", "P-b")) == [], "[] and []", v)
    m(ctx.scan("d2", 5, [E(None, x, "1.0.0") for x in ("a", "b", "top", "mid")]), 200, "scan")
    v, _ = via_rows(ctx, "d2")
    rec.ok("AC-3.4", "chain top -> mid -> a <-> b: via [top] for a, b, mid, top",
           all(v.get(("d2", f"P-{x}")) == ["top"] for x in ("a", "b", "top", "mid")), "[top] x4", v)
    for t in ("ab", "a1", "a-b", "zz9"):
        m(ctx.release(W, t, "1.0.0", 5, requires=[R("libz", None, None)]), 201, "rel")
    m(ctx.release("heron", "libz", "1.0", 5), 201, "rel")
    m(ctx.advisory("H-libz", "heron", "libz", [{"introduced": None, "fixed": "2"}], 60, 1, 5), 201, "adv")
    m(ctx.scan("d3", 6, [E(W, "libz", "1.0.0"), E("heron", "libz", "1.0")] +
                        [E(W, t, "1.0.0") for t in ("zz9", "ab", "a1", "a-b")]), 200, "scan")
    v, _ = via_rows(ctx, "d3")
    rec.ok("AC-3.4", "four tops: via sorted by code point (a-b, a1, ab, zz9)",
           v.get(("d3", "A-libz")) == ["a-b", "a1", "ab", "zz9"], ["a-b", "a1", "ab", "zz9"], v)
    rec.ok("AC-3.3", "heron libz is not required by wren packages: via [libz]", v.get(("d3", "H-libz")) == ["libz"],
           ["libz"], v)
    d = ctx.diff3(ecos=True)
    rec.ok("AC-3.4", "all records incl. team views and ecosystem filters == model", not d, "equal", d)
    g, _ = ctx.exps(who="t1", dep="d1")
    rec.ok("AC-3.4", "team view carries via", all(isinstance(e.get("via"), list) for e in g) and g, "via lists", g[:1])


# ----------------------------------------------------------------------------- AC-3.5 .. AC-3.7
def spec_world(c, eco="wren", deps=None, crit=None):
    deps = deps or [("d1", "t1", 3, ALLW())]
    ctx = Ctx3(c, deps=deps)
    m = ctx.must
    for v in ("1.0.0", "1.1.0", "2.0.0"):
        m(ctx.release(eco, "libz", v, 0), 201, "rel")
    m(ctx.release(eco, "api", "1.0.0", 0, requires=[R("libz", None, "1.1.0")]), 201, "rel")
    m(ctx.release(eco, "worker", "1.0.0", 0, requires=[R("libz", None, "1.1.0")]), 201, "rel")
    m(ctx.release(eco, "api", "2.0.0", 0, requires=[R("libz", "1.1.0", None)]), 201, "rel")
    m(ctx.release(eco, "worker", "2.0.0", 0, requires=[R("libz", "1.1.0", "2.0.0")]), 201, "rel")
    for d in ctx.team_of:
        m(ctx.scan(d, 1, [E(eco, p, "1.0.0") for p in ("libz", "api", "worker")]), 200, "scan")
    m(ctx.advisory("A", eco, "libz", [{"introduced": None, "fixed": "1.1.0"}], 95, 100, 2), 201, "adv")
    return ctx


def spec_set(did="d1", eco="wren"):
    return {(did, eco, "api", "2.0.0"), (did, eco, "worker", "2.0.0"), (did, eco, "libz", "1.1.0")}


def rule_worlds(c, rec, start=False):
    tag = "start policy, " if start else ""
    for slots, want in ((3, spec_set()), (1000, spec_set()), (2, set()), (1, set()), (0, set())):
        ctx = spec_world(c)
        plan_check3(ctx, rec, 3, slots, f"{tag}spec example, wren, slots {slots}", start=start, want=want)
    for slots, want in ((3, spec_set(eco="plain")), (2, set())):
        ctx = spec_world(c, eco="plain")
        plan_check3(ctx, rec, 3, slots, f"{tag}spec example, plain, slots {slots}", start=start, want=want)
    # yanked worker 2.0.0: no set; a later worker 2.1.0 makes one again
    ctx = spec_world(c)
    ctx.must(ctx.yank("wren", "worker", "2.0.0", 2), 200, "yank")
    plan_check3(ctx, rec, 3, 3, f"{tag}spec example, worker 2.0.0 yanked, slots 3", start=start, want=set())
    ctx.must(ctx.release("wren", "worker", "2.1.0", 3, requires=[R("libz", "1.1.0", "2.0.0")]), 201, "rel")
    plan_check3(ctx, rec, 4, 3, f"{tag}spec example + worker 2.1.0, slots 3", start=start,
                want={("d1", "wren", "api", "2.0.0"), ("d1", "wren", "worker", "2.1.0"), ("d1", "wren", "libz", "1.1.0")})
    # frozen / out of window: nothing
    ctx = spec_world(c, deps=[("d1", "t1", 3, [5])])
    plan_check3(ctx, rec, 3, 1000, f"{tag}spec example, day outside windows", start=start, want=set())
    ctx = spec_world(c)
    ctx.must(ctx.freeze("d1", 3, 3, 2), 201, "freeze")
    plan_check3(ctx, rec, 3, 1000, f"{tag}spec example, frozen", start=start, want=set())
    # two deployments share the wren slots: with 4 slots the second set costs nothing, so rule 4 wants it too
    ctx = spec_world(c, deps=[("d1", "t1", 3, ALLW()), ("d2", "t2", 1, ALLW())])
    plan_check3(ctx, rec, 3, 4, f"{tag}spec example x2 deployments (wren, shared slots), slots 4", start=start,
                want=spec_set("d1") | spec_set("d2"))
    ctx = spec_world(c, eco="plain", deps=[("d1", "t1", 1, ALLW()), ("d2", "t2", 5, ALLW())])
    plan_check3(ctx, rec, 3, 3, f"{tag}spec example x2 (plain), slots 3: one deployment", start=start,
                want=spec_set("d2", "plain") if start else None)
    ctx = spec_world(c, eco="plain", deps=[("d1", "t1", 1, ALLW()), ("d2", "t2", 5, ALLW())])
    plan_check3(ctx, rec, 3, 5, f"{tag}spec example x2 (plain), slots 5: one deployment (2 slots left, no set fits)",
                start=start, want=spec_set("d2", "plain") if start else None)
    # (b) requirement ON an upgraded package from a package not upgraded
    ctx = Ctx3(c, deps=[("d1", "t1", 3, ALLW())])
    m = ctx.must
    for v in ("1.0.0", "1.5.0", "2.5.0"):
        m(ctx.release(None, "libz", v, 0), 201, "rel")
    m(ctx.release(None, "app", "1.0.0", 0, requires=[R("libz", "1.0.0", "2.0.0")]), 201, "rel")
    m(ctx.scan("d1", 1, [E(None, "libz", "1.0.0"), E(None, "app", "1.0.0")]), 200, "scan")
    m(ctx.advisory("A", None, "libz", [{"introduced": None, "fixed": "1.5.0"}], 95, 1, 2), 201, "adv")
    plan_check3(ctx, rec, 3, 1, f"{tag}requirement on libz from app [1.0.0, 2.0.0): libz -> 1.5.0 only",
                start=start, want={("d1", "plain", "libz", "1.5.0")})
    ctx = Ctx3(c, deps=[("d1", "t1", 3, ALLW())])
    m = ctx.must
    for v in ("1.0.0", "2.5.0"):
        m(ctx.release(None, "libz", v, 0), 201, "rel")
    m(ctx.release(None, "app", "1.0.0", 0, requires=[R("libz", "1.0.0", "2.0.0")]), 201, "rel")
    m(ctx.release(None, "app", "2.0.0", 0, requires=[R("libz", "2.0.0", None)]), 201, "rel")
    m(ctx.scan("d1", 1, [E(None, "libz", "1.0.0"), E(None, "app", "1.0.0")]), 200, "scan")
    m(ctx.advisory("A", None, "libz", [{"introduced": None, "fixed": "1.5.0"}], 95, 1, 2), 201, "adv")
    plan_check3(ctx, rec, 3, 1, f"{tag}only libz 2.5.0 closes, app must move: 1 slot -> nothing", start=start,
                want=set())
    ctx = Ctx3(c, deps=[("d1", "t1", 3, ALLW())])
    m = ctx.must
    for v in ("1.0.0", "2.5.0"):
        m(ctx.release(None, "libz", v, 0), 201, "rel")
    m(ctx.release(None, "app", "1.0.0", 0, requires=[R("libz", "1.0.0", "2.0.0")]), 201, "rel")
    m(ctx.release(None, "app", "2.0.0", 0, requires=[R("libz", "2.0.0", None)]), 201, "rel")
    m(ctx.scan("d1", 1, [E(None, "libz", "1.0.0"), E(None, "app", "1.0.0")]), 200, "scan")
    m(ctx.advisory("A", None, "libz", [{"introduced": None, "fixed": "1.5.0"}], 95, 1, 2), 201, "adv")
    plan_check3(ctx, rec, 3, 2, f"{tag}only libz 2.5.0 closes: 2 slots -> {{libz 2.5.0, app 2.0.0}}", start=start,
                want={("d1", "plain", "libz", "2.5.0"), ("d1", "plain", "app", "2.0.0")})
    # target release requires a package the deployment does not run: never allowed
    ctx = Ctx3(c, deps=[("d1", "t1", 3, ALLW())])
    m = ctx.must
    m(ctx.release("heron", "libz", "1.0", 0), 201, "rel")
    m(ctx.release("heron", "libz", "1.5", 0, requires=[R("zlib", None, None)]), 201, "rel")
    m(ctx.release("heron", "libz", "1.6", 0), 201, "rel")
    m(ctx.scan("d1", 1, [E("heron", "libz", "1.0")]), 200, "scan")
    m(ctx.advisory("A", "heron", "libz", [{"introduced": None, "fixed": "1.5"}], 95, 1, 2), 201, "adv")
    plan_check3(ctx, rec, 3, 5, f"{tag}libz 1.5 requires zlib (not run): oldest allowed closer 1.6", start=start,
                want={("d1", "heron", "libz", "1.6")})
    # a requirement cycle where both must move together
    ctx = Ctx3(c, deps=[("d1", "t1", 3, ALLW())])
    m = ctx.must
    m(ctx.release("crane", "a", "1", 0, requires=[R("b", "1", "2")]), 201, "rel")
    m(ctx.release("crane", "b", "1", 0, requires=[R("a", "1", "2")]), 201, "rel")
    m(ctx.release("crane", "a", "2", 0, requires=[R("b", "2", "3")]), 201, "rel")
    m(ctx.release("crane", "b", "2", 0, requires=[R("a", "2", "3")]), 201, "rel")
    m(ctx.scan("d1", 1, [E("crane", "a", "1"), E("crane", "b", "1")]), 200, "scan")
    m(ctx.advisory("A", "crane", "a", [{"introduced": None, "fixed": "2"}], 95, 1, 2), 201, "adv")
    plan_check3(ctx, rec, 3, 2, f"{tag}cycle a <-> b must move together, 2 slots", start=start,
                want={("d1", "crane", "a", "2"), ("d1", "crane", "b", "2")})
    # a requirement already broken and not touched does not block an unrelated upgrade
    ctx = Ctx3(c, deps=[("d1", "t1", 3, ALLW())])
    m = ctx.must
    m(ctx.release(None, "app", "1.0.0", 0, requires=[R("libz", "2.0.0", None)]), 201, "rel")
    for v in ("1.0.0", "1.2.0"):
        m(ctx.release(None, "libz", v, 0), 201, "rel")
        m(ctx.release(None, "other", v, 0), 201, "rel")
    m(ctx.scan("d1", 1, [E(None, "app", "1.0.0"), E(None, "libz", "1.0.0"), E(None, "other", "1.0.0")]), 200, "scan")
    m(ctx.advisory("A", None, "other", [{"introduced": None, "fixed": "1.2.0"}], 95, 1, 2), 201, "adv")
    m(ctx.advisory("B", None, "libz", [{"introduced": None, "fixed": "1.2.0"}], 95, 1, 2), 201, "adv")
    plan_check3(ctx, rec, 3, 5, f"{tag}broken app->libz untouched: other -> 1.2.0 allowed, libz -> 1.2.0 not",
                start=start, want={("d1", "plain", "other", "1.2.0")})


def g_rules(c, rec, a):
    rule_worlds(c, rec)
    ctx = spec_world(c)
    plan_check3(ctx, rec, 3, 3, "AC-3.7 first plan")
    rec.expect("AC-3.7", "second plan the same day -> already_planned", ctx.plan(3, 3), 409, "already_planned")


# ----------------------------------------------------------------------------- AC-3.8 .. AC-3.12
def history_world(c):
    deps = [("d1", "t1", 3, ALLW()), ("d2", "t1", 2, [1, 3]), ("d3", "t2", 5, ALLW())]
    ctx = Ctx3(c, deps=deps)
    m = ctx.must
    for v in ("1.0.0", "2.0.0", "3.0.0"):
        m(ctx.release(None, "libz", v, 0), 201, "rel")
    m(ctx.release(None, "app", "1.0.0", 0, requires=[R("libz", None, "2.0.0")]), 201, "rel")
    m(ctx.release(None, "app", "2.0.0", 0, requires=[R("libz", "2.0.0", None)]), 201, "rel")
    m(ctx.release("heron", "hz", "1.0", 0), 201, "rel")
    m(ctx.scan("d1", 1, [E(None, "libz", "1.0.0"), E(None, "app", "1.0.0")]), 200, "scan")
    m(ctx.scan("d2", 1, [E(None, "libz", "1.0.0")]), 200, "scan")
    m(ctx.advisory("A", None, "libz", [{"introduced": None, "fixed": "2.0.0"}], 95, 500, 2), 201, "adv")
    m(ctx.advisory("B", "heron", "hz", [{"introduced": None, "fixed": "2"}], 30, 1, 2), 201, "adv")
    m(ctx.change("d1", 3, crit=5, windows=[1]), 200, "change")
    m(ctx.exploited("A", 4), 200, "exploited")
    m(ctx.scan("d1", 5, [E(None, "libz", "2.0.0"), E(None, "app", "2.0.0")]), 200, "close")
    m(ctx.scan("d3", 6, [E("heron", "hz", "1.0"), E(None, "libz", "1.0.0")]), 200, "scan")
    m(ctx.scan("d1", 7, [E(None, "libz", "1.0.0"), E(None, "app", "1.0.0")]), 200, "reopen")
    m(ctx.change("d2", 8, crit=4), 200, "change")
    m(ctx.freeze("d2", 9, 9, 9), 201, "freeze")
    m(ctx.plan(10, 1), 201, "plan")
    m(ctx.scan("d2", 12, [E(None, "libz", "3.0.0")]), 200, "scan")
    ctx.bump_day(20)
    return ctx


def g_asof(c, rec, a):
    ctx = history_world(c)
    H = ctx.m.H
    bad = []
    for d in range(0, H + 1):
        dd = ctx.diff3(as_of=d, ecos=d % 5 == 0)
        if dd:
            bad.append(f"as_of {d}: {dd[:400]}")
    rec.ok("AC-3.9", f"every day 0..{H}: exposures (ops, teams, ecosystems), summary, deployments == model as of "
           "that day", not bad, "equal", bad[:3])
    for ac in ("AC-3.10", "AC-3.11"):
        rec.ok(ac, f"every day 0..{H} == model as of that day", not bad, "equal", bad[:3])
    ex = lambda d: {e["advisory_id"]: e for e in ctx.exps(as_of=d, dep="d1")[0]}  # noqa: E731
    rec.ok("AC-3.9", "as_of 3: A open on d1 since day 2, not exploited yet", (ex(3).get("A") or {}).get("exploited") is
           False and ex(3)["A"]["opened_day"] == 2, "opened 2, exploited false", ex(3))
    rec.ok("AC-3.9", "as_of 4: exploited true (exploited_day 4)", (ex(4).get("A") or {}).get("exploited") is True,
           True, ex(4))
    rec.ok("AC-3.9", "as_of 5: closed by the day-5 scan", "A" not in ex(5), "absent", ex(5))
    rec.ok("AC-3.9", "as_of 7: the reopened instance (opened 7, fix_by 14)", (ex(7).get("A") or {}).get("opened_day")
           == 7 and ex(7)["A"]["fix_by"] == 14, "7/14", ex(7))
    rec.ok("AC-3.9", "as_of 14 not overdue, as_of 15 overdue", ex(14)["A"]["overdue"] is False and
           ex(15)["A"]["overdue"] is True, "false/true", (ex(14).get("A"), ex(15).get("A")))
    rec.ok("AC-3.9", "via as of the day (app requires libz on d1)", ex(2)["A"].get("via") == ["app"], ["app"], ex(2))
    r = ctx.get("/summary?as_of=2")
    rec.ok("AC-3.10", "summary as_of 2: day 2, criticality 3 then", r.body == ctx.m.at(2).summary3(day=2) and
           r.body.get("day") == 2, ctx.m.at(2).summary3(day=2), r.short())
    r = ctx.get("/deployments/d1?as_of=0")
    rec.ok("AC-3.11", "deployment as_of 0: no scan -> packages [], last_scan_day null",
           r.status == 200 and r.body["deployment"]["packages"] == [] and r.body["deployment"]["last_scan_day"] is None,
           "[] / null", r.short())
    r = ctx.get("/deployments/d1?as_of=4")
    rec.ok("AC-3.11", "deployment as_of 4: criticality 5, windows [1], last scan day 1",
           r.status == 200 and r.body["deployment"]["criticality"] == 5 and r.body["deployment"]["windows"] == [1]
           and r.body["deployment"]["last_scan_day"] == 1, "5/[1]/1", r.short())
    rec.expect("AC-3.11", "team t1 reads its deployment as of a day", ctx.get("/deployments/d1?as_of=3", "t1"), 200)
    rec.expect("AC-3.11", "team t2 reads t1's deployment as of a day -> 404", ctx.get("/deployments/d1?as_of=3", "t2"),
               404, "not_found")
    # paging with as_of
    g, p = ctx.exps(as_of=7, limit=1)
    rec.ok("AC-3.9", "as_of 7 paged with limit 1 == model", not p and g == ctx.m.at(7).exposures3(day=7), "equal",
           p or diff_lists(g, ctx.m.at(7).exposures3(day=7)))
    g, p = ctx.exps(as_of=6, dep="d3", eco="heron")
    rec.ok("AC-3.9", "as_of 6 with deployment_id and ecosystem filters", not p and g ==
           ctx.m.at(6).exposures3(dep="d3", eco="heron", day=6), "equal", g)
    # validation (AC-3.8) and error order (A20)
    for v in ("", "x", "-1", "1.5", "1e1", " 1", "+1", "0x1", str(H + 1), "99999999999999999999", "null"):
        qv = urllib.parse.quote(v, safe="")
        for path, who in (("/exposures", "ops"), ("/exposures", "t1"), ("/summary", "ops"), ("/deployments/d1", "ops"),
                          ("/deployments/d1", "t1")):
            r = ctx.get(f"{path}?as_of={qv}", who)
            rec.expect("AC-3.8", f"{path}?as_of={v!r} ({who}) -> 422", r, 422, "validation_failed")
    for v in ("0", str(H)):
        for path in ("/exposures", "/summary", "/deployments/d1"):
            rec.expect("AC-3.8", f"{path}?as_of={v} -> 200", ctx.get(f"{path}?as_of={v}"), 200)
    rec.expect("AC-3.8", "as_of bad and limit 0 -> 422", ctx.get("/exposures?limit=0&as_of=x"), 422,
               "validation_failed")
    rec.expect("AC-3.8", "as_of bad with unknown deployment_id -> 422 (A20: query before 404)",
               ctx.get("/exposures?deployment_id=nope&as_of=x"), 422, "validation_failed")
    rec.expect("AC-3.8", "team t1, as_of bad, t2's deployment_id -> 422 (A20)",
               ctx.get("/exposures?deployment_id=d3&as_of=x", "t1"), 422, "validation_failed")
    rec.expect("AC-3.8", "as_of good, unknown deployment_id -> 404", ctx.get("/exposures?deployment_id=nope&as_of=1"),
               404, "not_found")
    rec.expect("AC-3.8", "/deployments/nope?as_of=x -> 404 (path before query, A20)",
               ctx.get("/deployments/nope?as_of=x"), 404, "not_found")
    rec.expect("AC-3.8", "t1 reads t2's /deployments/d3?as_of=x -> 404", ctx.get("/deployments/d3?as_of=x", "t1"), 404,
               "not_found")
    rec.expect("AC-3.8", "team on /summary?as_of=x -> 403 first", ctx.get("/summary?as_of=x", "t1"), 403)
    r = c.call("GET", "/summary?as_of=x")
    rec.expect("AC-3.8", "no token, /summary?as_of=x -> 401 first", r, 401, "unauthenticated")
    r = c.call("GET", "/exposures?as_of=x", token="nope")
    rec.expect("AC-3.8", "bad token, /exposures?as_of=x -> 401 first", r, 401, "unauthenticated")
    # AC-3.12: no as_of == as_of H; past reads never change
    now = ctx.read_all()
    at_h = ctx.read_all(as_of=H)
    rec.ok("AC-3.12", f"no as_of == as_of {H} (H)", now == at_h, "equal",
           [k for k in now if now[k] != at_h.get(k)])
    d0 = ctx.diff3()
    rec.ok("AC-3.12", "without as_of: == stage-2 behaviour (model) plus via", not d0, "equal", d0)
    past = {d: ctx.read_all(as_of=d) for d in range(H)}
    m = ctx.must
    m(ctx.scan("d1", H, [E(None, "libz", "3.0.0")]), 200, "scan")
    m(ctx.advisory("C", None, "libz", [{"introduced": None, "fixed": None}], 95, 1, H), 201, "adv")
    m(ctx.change("d3", H + 1, crit=1, windows=[0]), 200, "change")
    m(ctx.exploited("B", H + 1), 200, "exploited")
    m(ctx.release(None, "app", "3.0.0", H + 2, requires=[R("libz", "3.0.0", None)]), 201, "rel")
    m(ctx.scan("d2", H + 2, [E(None, "libz", "1.0.0"), E(None, "app", "3.0.0")]), 200, "scan")
    plan_check3(ctx, rec, H + 3, 5, "plan after history")
    changed = [d for d in range(H) if ctx.read_all(as_of=d) != past[d]]
    rec.ok("AC-3.12", f"reads as of days 0..{H - 1} unchanged after later requests", not changed, "none changed",
           changed)
    dd = ctx.diff3(as_of=H) + ctx.diff3(as_of=H + 1) + ctx.diff3()
    rec.ok("AC-3.9", "the day of the later requests and after == model", not dd, "equal", dd)


# ----------------------------------------------------------------------------- random worlds with requires
def random_world3(c, rec, seed, steps, start=False):
    rnd = random.Random(seed)
    ids = ["B", "Z", "_d", "a", "a-1", "a1", "d.9"]
    deps = [(d, "t1" if i % 2 else "t2", rnd.randint(1, 5), sorted(rnd.sample(range(7), rnd.randint(2, 5))))
            for i, d in enumerate(ids)]
    ctx = Ctx3(c, deps=deps)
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
    tag = "AC-3.15" if start else "AC-3.9"
    day, planned, advn = 0, set(), 0
    stats = {"compare": 0, "plans": 0, "asof": 0, "unexpected": 0, "skipped_search": 0, "requires": 0}
    fails = []
    hist = {}

    def spell(e, v):
        if rnd.random() < 0.3:
            s = respell(e, v, rnd)
            if s:
                return s
        return v

    def rand_requires(e, n):
        out = []
        for o in rnd.sample([x for x in names if x != n], rnd.choice([0, 0, 1, 1, 2, 3])):
            pool = pools[e]
            i, j = sorted(rnd.sample(range(len(pool)), 2))
            out.append(R(o, None if rnd.random() < 0.4 else spell(e, pool[i].text),
                         None if rnd.random() < 0.3 else spell(e, pool[j].text)))
        return out

    def unexpected(what, r, want):
        stats["unexpected"] += 1
        if stats["unexpected"] <= 6:
            rec.add(tag, f"seed {seed}: {what}", "FAIL", want, r.short())

    for e, n in pkgs:
        for v in rnd.sample(pools[e], 3):
            rq = rand_requires(e, n)
            stats["requires"] += bool(rq)
            ctx.must(ctx.release(e if e != "plain" or rnd.random() < 0.5 else None, n, v.text, 0, requires=rq), 201,
                     "rel")
    for step in range(steps):
        day += rnd.choice([0, 0, 0, 1, 1, 2])
        op = rnd.choices(["release", "scan", "adv", "exploit", "change", "plan", "yank", "freeze"],
                         [3, 6, 2, 1, 1, 3, 1, 1])[0]
        if op == "release":
            e, n = rnd.choice(pkgs)
            v = rnd.choice(pools[e])
            txt = spell(e, v.text)
            exists = ctx.m.released(e, n, Ver(e, txt))
            rq = rand_requires(e, n)
            r = ctx.release(e, n, txt, day, requires=rq)
            want = (409, "already_released") if exists else (201, None)
            if r.status != want[0] or (want[1] and r.code() != want[1]):
                unexpected(f"release {e} {n} {txt}", r, want)
            elif r.status == 201 and r.body != ctx.m.release_view(e, n, txt, day, rq):
                unexpected("release record", r, ctx.m.release_view(e, n, txt, day, rq))
        elif op == "scan":
            did = rnd.choice(ids)
            ent = []
            for e, n in rnd.sample(pkgs, rnd.randint(0, 7)):
                rels = ctx.m.releases.get((e, n))
                if rels:
                    ent.append(E(e if e != "plain" or rnd.random() < 0.5 else None, n, spell(e, rnd.choice(rels).text)))
            r = ctx.scan(did, day, ent)
            if r.status != 200:
                unexpected(f"scan {did}", r, 200)
        elif op == "adv":
            advn += 1
            e, n = rnd.choice(pkgs)
            pool = pools[e]
            rg = []
            for _ in range(rnd.randint(1, 2)):
                i, j = sorted(rnd.sample(range(len(pool)), 2))
                rg.append({"introduced": None if rnd.random() < 0.4 else spell(e, pool[i].text),
                           "fixed": None if rnd.random() < 0.15 else spell(e, pool[j].text)})
            r = ctx.advisory(f"R{advn:03d}", e, n, rg, rnd.choice([10, 40, 70, 90, 100]), rnd.randint(0, 1000), day)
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
            r = ctx.change(did, day, crit=rnd.randint(1, 5), windows=sorted(rnd.sample(range(7), rnd.randint(2, 5))))
            if r.status != 200:
                unexpected("change", r, 200)
        elif op == "yank":
            e, n = rnd.choice(pkgs)
            rels = [v for v in ctx.m.releases.get((e, n), ()) if not ctx.m.is_yanked(e, n, v)]
            if rels:
                r = ctx.yank(e, n, rnd.choice(rels).text, day)
                if r.status != 200:
                    unexpected("yank", r, 200)
        elif op == "freeze":
            did = rnd.choice(ids)
            frm = day + rnd.choice([0, 1, 2])
            r = ctx.freeze(did, frm, frm + rnd.choice([0, 1]), day)
            if r.status != 201:
                unexpected("freeze", r, 201)
        elif op == "plan":
            if day in planned:
                continue
            slots = rnd.choice([0, 1, 2, 3, 4, 6, 1000])
            r = ctx.plan(day, slots)
            if r.status != 201:
                unexpected("plan", r, 201)
                continue
            planned.add(day)
            stats["plans"] += 1
            ups = r.body["plan"]["upgrades"]
            viol = ctx.m.check_plan3(day, slots, ups)
            stats["skipped_search"] += sum(1 for x in viol if x.startswith("note"))
            viol = [x for x in viol if not x.startswith("note")]
            if viol:
                fails.append(("AC-3.5" if any(x.startswith("rule 3") for x in viol) else "AC-3.6",
                              f"seed {seed} plan day {day} slots {slots}", viol[:3]))
            if start and not viol:
                sp, amb = ctx.m.start_plan3(day, slots)
                got = {(u["deployment_id"], u["ecosystem"], u["package"], u["version"]) for u in ups}
                if got != sp:
                    if amb:
                        rec.note("AC-3.15", f"seed {seed} day {day} slots {slots}: free choice differs",
                                 f"oracle {sorted(sp)[:4]} got {sorted(got)[:4]}")
                    else:
                        fails.append(("AC-3.15", f"seed {seed} day {day} slots {slots} != starting policy",
                                      f"missing {sorted(sp - got)[:3]} extra {sorted(got - sp)[:3]}"))
            if not viol and rnd.random() < 0.8:
                by = {}
                for u in ups:
                    by.setdefault(u["deployment_id"], {})[(u["ecosystem"], u["package"])] = u["version"]
                for did, chg in by.items():
                    pk = {k: v.text for k, v in ctx.m.deps[did]["pkgs"].items()}
                    pk.update(chg)
                    r = ctx.scan(did, day, [E(e, n, v) for (e, n), v in pk.items()])
                    if r.status != 200:
                        unexpected("scan carrying out plan", r, 200)
        if step % 10 == 0 or step == steps - 1:
            stats["compare"] += 1
            d = ctx.diff3(teams=step % 30 == 0, ecos=step % 20 == 0, deps=step % 20 == 0)
            if d:
                fails.append(("AC-3.4" if "via" in d else tag, f"seed {seed} step {step} day {day} ({op})", d[:600]))
                break
            hd = ctx.m.H   # the highest accepted day (refused requests do not move it)
            for pd in sorted(rnd.sample(range(hd + 1), min(2, hd + 1))):
                stats["asof"] += 1
                d = ctx.diff3(as_of=pd, teams=False, deps=rnd.random() < 0.3)
                if d:
                    fails.append(("AC-3.9", f"seed {seed} step {step}: as_of {pd} (H {day})", d[:600]))
                    break
                if pd < ctx.m.H and pd not in hist:
                    hist[pd] = ctx.read_all(as_of=pd, teams=False)
    changed = [d for d, snap in hist.items() if ctx.read_all(as_of=d, teams=False) != snap]
    if changed:
        fails.append(("AC-3.12", f"seed {seed}: reads of past days changed later", changed[:5]))
    for ac, what, got in fails[:8]:
        rec.add(ac, what, "FAIL", "legal, full, == model", got)
    if not fails:
        rec.ok(tag, f"seed {seed}: {steps} random ops with requires ({stats}): state, via, as_of == model; plans "
               "legal and full", True, "", "")
        if not start:
            for ac in ("AC-3.3", "AC-3.4", "AC-3.5", "AC-3.6", "AC-3.10", "AC-3.11", "AC-3.12"):
                rec.ok(ac, f"seed {seed}: {stats['plans']} plans, {stats['asof']} as_of reads, {len(hist)} past days "
                       "re-read, as the oracle", True, "", "")
    if stats["skipped_search"]:
        rec.note("AC-3.6", f"seed {seed}: rule-4 searches skipped (too large)", stats["skipped_search"])
    return ctx


def g_model(c, rec, a):
    for s in range(a.seed, a.seed + a.seeds):
        random_world3(c, rec, s, a.steps)


def g_start(c, rec, a):
    if not a.start_base:
        rec.note("AC-3.15", "starting policy comparison", "skipped: no --start-base given")
        return
    cb = Client(a.start_base)
    rule_worlds(cb, rec, start=True)
    for s in range(a.seed, a.seed + a.seeds):
        random_world3(cb, rec, 2000 + s, a.steps, start=True)


# ----------------------------------------------------------------------------- AC-3.13 (stage-2 documents)
def m3_from_m2(m2, body, floor):
    m3 = Model3(body)
    for k in ("H", "releases", "yanked", "adv", "deps", "exp", "freezes", "plans"):
        setattr(m3, k, copy.deepcopy(getattr(m2, k)))
    m3.set_base(floor)
    return m3


def floor_checks(ctx, rec, ac, H, label):
    for path in ("/exposures", "/summary", "/deployments/d1"):
        for d in (0, H - 1):
            rec.expect(ac, f"{label}: {path}?as_of={d} below the imported highest day {H} -> 422",
                       ctx.get(f"{path}?as_of={d}"), 422, "validation_failed")
        r = ctx.get(f"{path}?as_of={H}")
        r0 = ctx.get(path)
        rec.ok(ac, f"{label}: {path}?as_of={H} (the floor) -> 200, same as no as_of",
               r.status == 200 and r.body == r0.body, r0.short()[:150], r.short()[:150])


def every_day(ctx):
    """(status, text) of the three reads as of every day 0..H (refusals included)."""
    out = {}
    for d in range(0, ctx.m.H + 1):
        out[d] = [(r.status, r.text) for r in (ctx.get(f"{p}?as_of={d}") for p in
                                               ("/exposures", "/summary", "/deployments/d3"))]
    return out


def g_import2(c, rec, a):
    if not a.s2_base:
        rec.note("AC-3.13", "stage-2 import", "skipped: no --s2-base given")
        return
    c2 = Client(a.s2_base)
    if c2.health_wait(30) is None:
        rec.add("AC-3.13", "stage-2 service healthy", "FAIL", 200, a.s2_base)
        return
    ctx2 = Ctx2(c2)
    log = []
    orig = ctx2.post

    def rec_post(path, body, who, k=None, nokey=False, raw=None):
        kk = k or key()
        r = orig(path, body, who, k=kk, nokey=nokey, raw=raw)
        if not nokey and raw is None:
            log.append((path, who, kk, body, r))
        return r
    ctx2.post = rec_post
    keys_ = build_state2(ctx2)
    ctx2.release("heron", "libz", "1.0", 9)                 # refused: already_released
    ctx2.release("heron", "libz", "5.0", 3)                 # refused: stale_time
    ctx2.must(ctx2.release("wren", "api", "1.0.0", 9), 201, "rel")
    ctx2.must(ctx2.scan("d2", 9, [E("wren", "api", "1.0.0"), E("heron", "libz", "1.0")]), 200, "scan")
    ctx2.must(ctx2.advisory("AA", "wren", "api", [{"introduced": None, "fixed": "2.0.0"}], 75, 1, 9), 201, "adv")
    ctx2.must(ctx2.plan(10, 5), 201, "plan")
    H = ctx2.m.H
    snap2 = ctx2.snapshot()
    r = c2.call("GET", "/_test/export", timeout=30)
    if r.status != 200:
        rec.add("AC-3.13", "stage-2 export", "FAIL", 200, r.short())
        return
    doc2 = r.text
    s2_rep = []
    for path, who, kk, body, r0 in log:
        s2_rep.append(c2.call("POST", path, body, token=ctx2.tok[who], key=kk))
    other = Ctx3(c)
    other.must(other.release("wren", "x", "1.0.0", 1, requires=[R("y", None, None)]), 201, "other")
    other_snap = other.read_all()
    import s1_ac
    for desc, raw in s1_ac.tamper_variants(json.loads(doc2)):
        rr = c.call("POST", "/_test/import", raw=raw, timeout=30)
        rec.expect("AC-3.14", f"tampered stage-2 document ({desc}) -> 422", rr, 422, "validation_failed")
    rec.ok("AC-3.14", "refused documents changed nothing", other.read_all() == other_snap, "unchanged", "changed")
    ri = c.call("POST", "/_test/import", raw=doc2, timeout=30)
    if not rec.expect("AC-3.13", "stage-3 imports the stage-2 export (stage-2-pass) -> 204", ri, 204):
        return
    rec.ok("AC-3.13", "import within 10 s", ri.ms < 10000, "< 10 s", f"{ri.ms:.0f} ms")
    tok = ctx2.tok
    ctx = Ctx3.__new__(Ctx3)
    ctx.c, ctx.body, ctx.tok, ctx.team_of = c, ctx2.body, dict(tok), dict(ctx2.team_of)
    ctx.m = m3_from_m2(ctx2.m, ctx2.body, H)
    exps, probs = fetch3(c, tok["ops"])
    stripped = [{k: v for k, v in e.items() if k != "via"} for e in exps]
    snap3 = {"exposures": stripped, "probs": probs, "summary": ctx.get("/summary").body,
             "deployments": {d: ctx.get(f"/deployments/{q(d)}").body for d in ctx.team_of},
             "advisories": {x: ctx.get(f"/advisories/{q(x)}").body for x in ctx2.m.adv}}
    rec.ok("AC-3.13", "exposures (via aside), summary, deployments, advisories == stage-2 service", snap3 == snap2,
           "equal", diff_lists(stripped, snap2["exposures"]) or [k for k in ("summary", "deployments", "advisories")
                                                                 if snap3[k] != snap2[k]])
    rec.ok("AC-3.13", "imported releases require nothing: every via is the exposure's own package",
           all(e.get("via") == [e["package"]] for e in exps) and exps, "via [own name]", exps[:2])
    d = ctx.diff3(ecos=True)
    rec.ok("AC-3.13", "imported state == model (stage-2 state, no requires)", not d, "equal", d)
    bad = []
    for (path, who, kk, body, _r0), r0 in zip(log, s2_rep):
        rr = c.call("POST", path, body, token=tok[who], key=kk)
        if rr.status != r0.status or rr.text != r0.text:
            bad.append(f"{path} {who}: stage-2 {r0.status} {r0.text[:100]!r} / stage-3 {rr.status} {rr.text[:100]!r}")
    rec.ok("AC-3.13", f"{len(log)} repeats of stage-2 requests (incl. refusals): same status, byte-equal body",
           not bad, "all equal", bad[:5])
    floor_checks(ctx, rec, "AC-3.13", H, "after stage-2 import")
    rec.expect("AC-3.13", "imported plan day 10 -> already_planned", ctx.plan(10, 1), 409, "already_planned")
    rec.expect("AC-3.13", "day below the imported highest day -> stale_time", ctx.release("wren", "q", "1.0.0", H - 1),
               409, "stale_time")
    rec.expect("AC-3.13", "imported yank kept", ctx.yank("heron", "libz", "2", H), 409, "already_yanked")
    rec.expect("AC-3.13", "ever-held token still taken", ctx.tokens({"team_id": "t2", "token": keys_["old_t1"],
                                                                     "day": H}), 409, "token_taken")
    # the quarter continues with requirements on top of imported releases
    m = ctx.must
    m(ctx.release("wren", "api", "2.0.0", H, requires=[R("w", "1.0.0", None)]), 201, "rel")
    m(ctx.scan("d3", H + 1, [E("wren", "w", "1.0.0-rc.1+b"), E("wren", "api", "2.0.0"), E(None, "libz", "1.0.0")]),
      200, "scan")
    d = ctx.diff3(ecos=True)
    rec.ok("AC-3.13", "after import, stage-3 requests: state, via == model", not d, "equal", d)
    d = ctx.diff3(as_of=H)
    rec.ok("AC-3.13", f"as_of {H} (import floor) == model", not d, "equal", d)
    plan_check3(ctx, rec, H + 1, 1000, "first plan after stage-2 import")
    # a stage-3 round trip keeps the floor and every answer (AC-3.14)
    before = every_day(ctx)
    r = c.call("GET", "/_test/export", timeout=30)
    Ctx3(c)
    ri = c.call("POST", "/_test/import", raw=r.text, timeout=30)
    after = every_day(ctx)
    rec.ok("AC-3.14", "stage-3 round trip of stage-2-imported state: every as_of answer (incl. 422 below the floor) "
           "unchanged", ri.status == 204 and before == after, "equal", [d for d in before if before[d] != after.get(d)])
    path, who, kk, body, _ = log[0]
    rr = c.call("POST", path, body, token=tok[who], key=kk)
    rec.ok("AC-3.13", "stage-2 repeat still byte-equal after a stage-3 round trip", (rr.status, rr.text) ==
           (s2_rep[0].status, s2_rep[0].text), s2_rep[0].short(), rr.short())


def g_import1(c, rec, a):
    """AC-3.14: stage-1 documents still accepted; A21 floor after a stage-1 import."""
    if not a.s1_base:
        rec.note("AC-3.14", "stage-1 import", "skipped: no --s1-base given")
        return
    import s1_ac
    c1 = Client(a.s1_base)
    if c1.health_wait(30) is None:
        rec.add("AC-3.14", "stage-1 service healthy", "FAIL", 200, a.s1_base)
        return
    ctx1 = s1_ac.Ctx(c1)
    s1_ac.build_state(ctx1)
    H = ctx1.m.H
    r = c1.call("GET", "/_test/export", timeout=30)
    ri = c.call("POST", "/_test/import", raw=r.text, timeout=30)
    if not rec.expect("AC-3.14", "stage-3 imports a stage-1 export -> 204", ri, 204):
        return
    ctx = Ctx3.__new__(Ctx3)
    ctx.c, ctx.body, ctx.tok, ctx.team_of = c, ctx1.body, dict(ctx1.tok), dict(ctx1.team_of)
    exps, probs = fetch3(c, ctx.tok["ops"])
    rec.ok("AC-3.14", "stage-1 import: exposures in plain, via [own package]", not probs and exps and
           all(e.get("ecosystem") == "plain" and e.get("via") == [e["package"]] for e in exps), "plain, via [own]",
           exps[:2])
    floor_checks(ctx, rec, "AC-3.8", H, "after stage-1 import (A21)")


# ----------------------------------------------------------------------------- AC-3.14 / 3.17 (stage-3 state)
def build_state3(ctx):
    """History over several days with requires, closing/reopening, yanks, freezes; returns keyed requests."""
    m = ctx.must
    keyed = {}

    def kpost(name, path, body, who):
        k = key()
        r = ctx.post(path, body, who, k)
        keyed[name] = (path, who, body, k, r)
        return r
    for v in ("1.0.0", "1.1.0", "2.0.0"):
        m(ctx.release("wren", "libz", v, 0), 201, "rel")
    r = kpost("rel_api1", "/releases", {"ecosystem": "wren", "package": "api", "version": "1.0.0", "day": 0,
                                        "requires": [R("libz", None, "1.1.0")]}, "feed")
    ctx.m.ev_release("wren", "api", "1.0.0", 0, [R("libz", None, "1.1.0")])
    m(r, 201, "rel")
    r = kpost("rel_api2", "/releases", {"ecosystem": "wren", "package": "api", "version": "2.0.0+b.1", "day": 0,
                                        "requires": [R("libz", "1.1.0", None), R("zz", "0.1.0-a", "3.0.0")]}, "feed")
    ctx.m.ev_release("wren", "api", "2.0.0+b.1", 0, [R("libz", "1.1.0", None), R("zz", "0.1.0-a", "3.0.0")])
    m(r, 201, "rel")
    kpost("rel_refused", "/releases", {"ecosystem": "wren", "package": "api", "version": "3.0.0", "day": 0,
                                       "requires": [R("api", None, None)]}, "feed")
    m(ctx.release("wren", "worker", "1.0.0", 0, requires=[R("libz", None, "1.1.0")]), 201, "rel")
    m(ctx.release("wren", "worker", "2.0.0", 0, requires=[R("libz", "1.1.0", "2.0.0")]), 201, "rel")
    m(ctx.release(None, "p", "1.0.0", 0, requires=[R("q", None, None)]), 201, "rel")
    m(ctx.release(None, "q", "1.0.0", 0), 201, "rel")
    m(ctx.scan("d1", 1, [E("wren", x, "1.0.0") for x in ("libz", "api", "worker")]), 200, "scan")
    m(ctx.scan("d3", 1, [E(None, "p", "1.0.0"), E(None, "q", "1.0.0"), E("wren", "libz", "1.0.0")]), 200, "scan")
    m(ctx.advisory("A", "wren", "libz", [{"introduced": None, "fixed": "1.1.0"}], 95, 900, 2), 201, "adv")
    m(ctx.advisory("Q", None, "q", [{"introduced": None, "fixed": "2.0.0"}], 50, 1, 2), 201, "adv")
    m(ctx.change("d1", 3, crit=5), 200, "change")
    m(ctx.exploited("A", 4), 200, "exploited")
    r = kpost("plan5", "/plans", {"day": 5, "slots": 3}, "ops")
    m(r, 201, "plan")
    ctx.m.ev_plan(5, r.body)
    m(ctx.scan("d1", 5, [E("wren", "libz", "1.1.0"), E("wren", "api", "2.0.0"), E("wren", "worker", "2.0.0")]), 200,
      "carry out")
    m(ctx.yank("wren", "libz", "2.0.0", 6), 200, "yank")
    m(ctx.freeze("d2", 8, 9, 7), 201, "freeze")
    m(ctx.scan("d1", 8, [E("wren", "libz", "1.0.0"), E("wren", "api", "1.0.0")]), 200, "reopen")
    ctx.bump_day(11)
    return keyed


def all_asof(ctx):
    return {d: ctx.read_all(as_of=d) for d in range(ctx.m.H + 1)} | {"now": ctx.read_all()}


def replays3(ctx, rec, ac, keyed, label):
    bad = []
    for name, (path, who, body, k, r0) in keyed.items():
        r = ctx.post(path, body, who, k)
        if (r.status, r.text) != (r0.status, r0.text):
            bad.append(f"{name}: {r0.short()[:120]} -> {r.short()[:120]}")
    rec.ok(ac, f"{label}: repeats of releases with requires (incl. a refusal) and a plan: byte-equal", not bad,
           "equal", bad)


def g_export3(c, rec, a):
    ctx = Ctx3(c)
    keyed = build_state3(ctx)
    d = " ".join(ctx.diff3(as_of=x) for x in range(ctx.m.H + 1)).strip()
    rec.ok("AC-3.9", "history world (requires, close, reopen, yank, freeze): every day == model", not d, "equal", d)
    before = all_asof(ctx)
    r = c.call("GET", "/_test/export", timeout=30)
    if r.status != 200:
        rec.add("AC-3.14", "stage-3 export", "FAIL", 200, r.short())
        return
    import s1_ac
    for desc, raw in s1_ac.tamper_variants(json.loads(r.text)):
        rr = c.call("POST", "/_test/import", raw=raw, timeout=30)
        rec.expect("AC-3.14", f"tampered stage-3 document ({desc}) -> 422", rr, 422, "validation_failed")
    rec.ok("AC-3.14", "refused documents changed nothing", all_asof(ctx) == before, "unchanged", "changed")
    Ctx3(c)
    ri = c.call("POST", "/_test/import", raw=r.text, timeout=30)
    rec.expect("AC-3.14", "stage-3 round trip -> 204", ri, 204)
    after = all_asof(ctx)
    rec.ok("AC-3.14", f"round trip: every as_of 0..{ctx.m.H} and the current reads unchanged", after == before, "equal",
           [x for x in before if before[x] != after.get(x)])
    replays3(ctx, rec, "AC-3.14", keyed, "after stage-3 round trip")
    rec.expect("AC-3.14", "requires kept: api 2.0.0 again -> already_released",
               ctx.release("wren", "api", "2.0.0", ctx.m.H), 409, "already_released")
    ctx.must(ctx.release("wren", "zz", "1.0.0", ctx.m.H), 201, "rel")
    ctx.must(ctx.scan("d2", ctx.m.H, [E("wren", "api", "2.0.0"), E("wren", "libz", "1.0.0"),
                                      E("wren", "zz", "1.0.0")]), 200, "scan")
    d = ctx.diff3() + ctx.diff3(as_of=ctx.m.H - 1)
    rec.ok("AC-3.14", "requires in effect after the round trip (via after a new scan) == model", not d, "equal", d)


def docker(*args, timeout=120):
    return subprocess.run(["docker", *args], capture_output=True, text=True, timeout=timeout)


def kill_start(c, name):
    docker("kill", name)
    docker("start", name)
    return c.health_wait(60)


def g_restart(c, rec, a):
    if not a.container:
        rec.note("AC-3.17", "restart checks", "skipped: no --container given")
        return
    ctx = Ctx3(c)
    keyed = build_state3(ctx)
    before = all_asof(ctx)
    t = kill_start(c, a.container)
    rec.ok("AC-3.17", "healthy after SIGKILL within 60 s", t is not None and t <= 60, "<= 60 s", t)
    after = all_asof(ctx)
    rec.ok("AC-3.17", f"after SIGKILL: every as_of 0..{ctx.m.H} read and the current reads unchanged", after == before,
           "equal", [x for x in before if before[x] != after.get(x)])
    replays3(ctx, rec, "AC-3.17", keyed, "after SIGKILL")
    for i in range(2):
        kk = key()
        H = ctx.m.H
        body = {"ecosystem": "wren", "package": "api", "version": f"4.{i}.0", "day": H,
                "requires": [R("libz", "1.0.0", None), R("worker", None, "9.0.0")]}
        r = ctx.post("/releases", body, "feed", kk)
        if r.status == 201:
            ctx.m.ev_release("wren", "api", f"4.{i}.0", H, body["requires"])
        kill_start(c, a.container)
        r2 = ctx.post("/releases", body, "feed", kk)
        rec.ok("AC-3.17", f"kill right after a release with requires #{i}: repeat returns the first response",
               (r2.status, r2.text) == (r.status, r.text) and r.status == 201, r.short()[:150], r2.short()[:150])
    ctx.must(ctx.scan("d1", ctx.m.H, [E("wren", "api", "4.1.0"), E("wren", "libz", "1.0.0"),
                                      E("wren", "worker", "1.0.0")]), 200, "scan")
    d = ctx.diff3(ecos=True) + ctx.diff3(as_of=ctx.m.H - 1)
    rec.ok("AC-3.17", "after kills: state, via, history == model", not d, "equal", d)


# ----------------------------------------------------------------------------- AC-3.18
def g_conc(c, rec, a):
    deps = [(f"d{i:02d}", "t1" if i % 2 else "t2", 1 + i % 5, ALLW()) for i in range(20)]
    ctx = spec_world(c, deps=deps)
    H = ctx.m.H
    rq = [R("libz", "1.1.0", None), R("worker", None, None)]
    b = {"ecosystem": "wren", "package": "api", "version": "5.0.0", "day": H, "requires": rq}
    kk = key()
    rs = par(50, lambda _: ctx.post("/releases", b, "feed", kk), range(50))
    texts = {(r.status, r.text) for r in rs}
    rec.ok("AC-3.18", "50 concurrent releases with requires, one key: identical 201", len(texts) == 1 and
           rs[0].status == 201, "1 distinct 201", [t[:2] for t in list(texts)[:3]])
    if rs[0].status == 201:
        ctx.m.ev_release("wren", "api", "5.0.0", H, rq)
    rs = par(50, lambda i: ctx.post("/releases", dict(b, version="6.0.0" if i % 2 else "6.0.0+x"), "feed"), range(50))
    st = sorted((r.status, r.code()) for r in rs)
    rec.ok("AC-3.18", "50 concurrent releases of one version with requires, different keys: one 201, 49 "
           "already_released", st.count((201, None)) == 1 and st.count((409, "already_released")) == 49, "1 + 49",
           st[:2] + st[-2:])
    first = next((i for i, r in enumerate(rs) if r.status == 201), None)
    if first is not None:
        ctx.m.ev_release("wren", "api", "6.0.0" if first % 2 else "6.0.0+x", H, rq)
    rs = par(50, lambda i: ctx.post("/releases", {"ecosystem": "wren", "package": f"c{i:02d}", "version": "1.0.0",
                                                  "day": H, "requires": [R("libz", None, None)]}, "feed"), range(50))
    ok = all(r.status == 201 and r.body == ctx.m.release_view("wren", f"c{i:02d}", "1.0.0", H, [R("libz", None, None)])
             for i, r in enumerate(rs))
    rec.ok("AC-3.18", "50 concurrent different releases with requires -> all 201 with their records", ok, "201 x50",
           [r.short()[:80] for r in rs if r.status != 201][:3])
    for i, r in enumerate(rs):
        if r.status == 201:
            ctx.m.ev_release("wren", f"c{i:02d}", "1.0.0", H, [R("libz", None, None)])
    # plans: one per day, under the new rules
    day = H + 1
    kk = key()
    rs = par(50, lambda _: ctx.post("/plans", {"day": day, "slots": 4}, "ops", kk), range(50))
    texts = {(r.status, r.text) for r in rs}
    rec.ok("AC-3.18", "50 concurrent plans, one key: identical 201", len(texts) == 1 and rs[0].status == 201,
           "1 distinct 201", [t[:2] for t in list(texts)[:3]])
    if rs[0].status == 201:
        v = ctx.m.check_plan3(day, 4, rs[0].body["plan"]["upgrades"])
        rec.ok("AC-3.18", "that plan meets rules 3 and 4 (20 deployments, shared wren slots)",
               not [x for x in v if not x.startswith("note")], "no violation", v[:3])
        ctx.m.ev_plan(day, rs[0].body)
    rs = par(50, lambda _: ctx.post("/plans", {"day": day + 1, "slots": 3}, "ops"), range(50))
    st = sorted((r.status, r.code()) for r in rs)
    rec.ok("AC-3.18", "50 concurrent plans for one day, different keys: one 201, 49 already_planned",
           st.count((201, None)) == 1 and st.count((409, "already_planned")) == 49, "1 + 49", st[:2] + st[-2:])
    one = next((r for r in rs if r.status == 201), None)
    if one is not None:
        v = ctx.m.check_plan3(day + 1, 3, one.body["plan"]["upgrades"])
        rec.ok("AC-3.18", "the one concurrent plan meets rules 3 and 4", not [x for x in v if not x.startswith("note")],
               "no violation", v[:3])
        ctx.m.ev_plan(day + 1, one.body)
    # as_of reads concurrent with writes
    H = ctx.m.H
    past = {d: (ctx.get(f"/summary?as_of={d}").text, ctx.exps(as_of=d)[0]) for d in range(H)}
    ops = []
    for i in range(50):
        k = i % 5
        if k == 0:
            ops.append(("POST", f"/deployments/d{i // 5:02d}/scans",
                        {"day": H, "packages": [E("wren", "libz", "1.1.0"), E("wren", "api", "5.0.0"),
                                                E("wren", "worker", "1.0.0")]}, "scanner"))
        elif k == 1:
            ops.append(("POST", "/releases", {"ecosystem": "wren", "package": f"n{i:02d}", "version": "1.0.0", "day": H,
                                              "requires": [R("api", None, None)]}, "feed"))
        elif k == 2:
            ops.append(("GET", f"/summary?as_of={i % H}", None, "ops"))
        elif k == 3:
            ops.append(("GET", f"/exposures?limit=500&as_of={i % H}", None, "ops"))
        else:
            ops.append(("GET", f"/deployments/d{i // 5:02d}?as_of={i % H}", None, "ops"))
    before_dep = {i: ctx.get(f"/deployments/d{i // 5:02d}?as_of={i % H}").text for i in range(50) if i % 5 == 4}

    def do(o):
        meth, path, body, who = o
        return ctx.post(path, body, who) if meth == "POST" else ctx.get(path, who)
    rs = par(50, do, ops)
    rec.ok("AC-3.18", "50 mixed requests in flight (scans, releases with requires, as_of reads) -> all 2xx",
           all(200 <= r.status < 300 for r in rs), "2xx", [r.short()[:80] for r in rs if not 200 <= r.status < 300][:3])
    stale = []
    for i, (o, r) in enumerate(zip(ops, rs)):
        if i % 5 == 2 and r.text != past[i % H][0]:
            stale.append(o[1])
        elif i % 5 == 3 and r.status == 200 and r.body.get("exposures") != past[i % H][1][:500]:
            stale.append(o[1])
        elif i % 5 == 4 and r.text != before_dep[i]:
            stale.append(o[1])
    rec.ok("AC-3.18", "as_of reads of past days during concurrent writes == the same reads before", not stale,
           "unchanged", stale[:4])
    for o, r in zip(ops, rs):
        if r.status in (200, 201) and o[0] == "POST":
            if o[1] == "/releases":
                ctx.m.ev_release("wren", o[2]["package"], "1.0.0", H, o[2]["requires"])
            else:
                ctx.m.ev_scan(o[1].split("/")[2], H, o[2]["packages"])
    d = ctx.diff3()
    rec.ok("AC-3.18", "state after concurrency == model", not d, "equal", d)


GROUPS = [("req", g_req), ("via", g_via), ("rules", g_rules), ("asof", g_asof), ("model", g_model),
          ("start", g_start), ("import2", g_import2), ("import1", g_import1), ("export3", g_export3),
          ("restart", g_restart), ("conc", g_conc)]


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
    ap.add_argument("--s2-base")
    ap.add_argument("--s1-base")
    ap.add_argument("--groups")
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--seeds", type=int, default=4)
    ap.add_argument("--steps", type=int, default=250)
    ap.add_argument("--out")
    ap.add_argument("--fake", action="store_true", help="self-check of this script against s3_fake (not evidence)")
    ap.add_argument("--stage4-compat", action="store_true",
                    help="stage-4 service: ignore null amended_day/withdrawn_day/accepted_until; late scans")
    a = ap.parse_args()
    if a.stage4_compat:
        import s1lib as _s1c
        _s1c.STRIP_S4 = True
        _s1c.STAGE4 = True
    if a.fake:
        from s3_fake import FakeClient
        global Client
        c = FakeClient()
        Client = lambda _base: c  # noqa: E731
    else:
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
            f.write(f"# s3_ac.py results\n\nbase {a.base}  container {a.container}  start {a.start_base}  "
                    f"s2 {a.s2_base}  s1 {a.s1_base}  rows {cnt}\n\n## Verdict per AC\n\n| AC | Result |\n|---|---|\n")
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
