"""s4lib.py - Verifier's independent model of the Exposure stage-4 rules (stdlib only).

Model4 keeps every accepted request in acceptance order and answers each view by replaying:

  knowledge(known)  the requests accepted before the first accepted request with day > known (AC-4.14);
                    no `known`: every accepted request
  moment order      those requests stably sorted by day (same day: acceptance order) (AC-4.7)
  view(as_of)       replay the moment-ordered requests with day <= as_of (no as_of: all) into a Snap
                    (a stage-3 Model3 extended with amendments, withdrawals, `since`, acceptances)

Properties that are not "state at a moment" come from the whole knowledge set:
  exploited_day     `since` or the flag's day (AC-4.6), whatever the flag's own moment
  acceptances       (deployment, advisory, from, until) (AC-4.15/4.16, A29)
  requirements      each release's `requires` (a late scan may name a release of a later day, A28; its
                    requirements are those the release was published with)

After the replay: day read = as_of (or the highest accepted day); every exposure's fix_by = opened_day + the
§9 days of the advisory's severity at that point (AC-4.9); overdue/weight drop accepted exposures (AC-4.16).

Written from stage-1..4.md and the Lead's PLAN.md ACs only. Nothing here is copied from the job's tests or
simulator.
"""
from s2lib import Ver, fix_delta, inside  # noqa: F401
from s3lib import Model3, TooLarge, rng_of  # noqa: F401

LATE = 14   # AC-4.11: a scan may be up to 14 days below the highest accepted day


class Snap(Model3):
    """The fleet at one point of one knowledge set. Built only by Model4.view."""

    def __init__(self, body, xday, accs, reqs):
        super().__init__(body, record=False)
        self.xday = xday        # aid -> exploited_day
        self.accs = {}          # (did, aid) -> [(from, until)]
        for x in accs:
            self.add_acc(*x)
        self.reqs = reqs        # (eco, pkg) -> [(Ver, [(name, rng, raw)])]

    # ---------------------------------------------------------------- replay steps
    def e_release(self, eco, pkg, ver, day, requires):
        self.release(eco, pkg, ver, day)

    def e_yank(self, eco, pkg, ver, day):
        self.yank(eco, pkg, ver, day)

    def e_freeze(self, did, frm, until, day):
        self.freeze(did, frm, until, day)

    def e_change(self, did, day, crit, windows):
        self.change(did, day, crit, windows)

    def e_day(self, day):
        self.day(day)

    def e_plan(self, day, body):
        self.plan(day, body)

    def e_advisory(self, aid, eco, pkg, ranges, sev, lik, day):
        self.advisory(aid, eco, pkg, ranges, sev, lik, day)
        a = self.adv[aid]
        a.update(exploited=self.xday.get(aid), amended=None, withdrawn=None)
        self.__dict__.setdefault("by_pkg", {}).setdefault((eco, pkg), []).append(aid)

    def e_exploited(self, aid, day, since):
        self.day(day)

    def e_accept(self, did, aid, frm, until):
        self.day(frm)

    def e_scan(self, did, day, pkgs):
        self.day(day)
        d = self.deps[did]
        touched = set(d["pkgs"])
        d["pkgs"] = {}
        for p in pkgs:
            eco = p.get("ecosystem", "plain")
            d["pkgs"][(eco, p["package"])] = Ver(eco, p["version"])
        touched |= set(d["pkgs"])
        d["last_scan"] = day if d["last_scan"] is None else max(d["last_scan"], day)
        idx = self.__dict__.get("by_pkg", {})
        for k in touched:                 # only advisories of a package it ran or runs can change
            for aid in idx.get(k, ()):
                self._hold(did, aid, day)

    def e_amend(self, aid, day, ranges, sev):
        self.day(day)
        a = self.adv[aid]
        if ranges is not None:
            a["ranges"] = [rng_of(a["eco"], r) for r in ranges]
            a["raw_ranges"] = ranges
            for did in self.deps:
                self._hold(did, aid, day)
        if sev is not None:
            a["severity"] = sev
        a["amended"] = day

    def e_withdraw(self, aid, day):
        self.day(day)
        self.adv[aid]["withdrawn"] = day
        for k in [k for k in self.exp if k[1] == aid]:
            del self.exp[k]

    def _hold(self, did, aid, day):
        """Rule 2 at this moment for (did, aid): open (opened_day = day), keep (version follows), or close."""
        a = self.adv[aid]
        v = self.deps[did]["pkgs"].get((a["eco"], a["package"]))
        holds = a.get("withdrawn") is None and v is not None and inside(v, a["ranges"])
        k = (did, aid)
        if holds and k not in self.exp:
            self.exp[k] = {"opened": day, "fix_by": None, "version": v}
        elif holds:
            self.exp[k]["version"] = v
        elif k in self.exp:
            del self.exp[k]

    def finish(self, day_read):
        self.H = day_read
        for (_did, aid), e in self.exp.items():
            e["fix_by"] = e["opened"] + fix_delta(self.adv[aid]["severity"])
        return self

    # ---------------------------------------------------------------- acceptances
    def add_acc(self, did, aid, frm, until):
        self.accs.setdefault((did, aid), []).append((frm, until))

    def accepted_until(self, did, aid, d):
        us = [u for (f, u) in self.accs.get((did, aid), ()) if f <= d <= u]
        return max(us) if us else None

    def weight(self, did, aid, d):
        if self.accepted_until(did, aid, d) is not None:
            return 0
        return super().weight(did, aid, d)

    # ---------------------------------------------------------------- views
    def advisory_view(self, aid):
        v = super().advisory_view(aid)
        a = self.adv[aid]
        v["amended_day"] = a.get("amended")
        v["withdrawn_day"] = a.get("withdrawn")
        return v

    def exposures4(self, team=None, dep=None, eco=None):
        d = self.H
        out = []
        for e in self.exposures3(team=team, dep=dep, eco=eco, day=d):
            au = self.accepted_until(e["deployment_id"], e["advisory_id"], d)
            e["accepted_until"] = au
            e["overdue"] = d > e["fix_by"] and au is None
            out.append(e)
        return out

    def summary4(self):
        d = self.H
        ex = list(self.exp.items())
        return {"day": d, "open_exposures": len(ex),
                "overdue": sum(1 for (x, a), e in ex if d > e["fix_by"] and self.accepted_until(x, a, d) is None),
                "exploited_open": sum(1 for (_x, a), _e in ex if self.adv[a]["exploited"] is not None
                                      and self.adv[a]["exploited"] <= d),
                "risk": sum(self.weight(x, a, d) for (x, a), _e in ex)}

    # ---------------------------------------------------------------- plans (AC-4.18, AC-4.21)
    def _hide_accepted(self, day):
        saved = self.exp
        self.exp = {k: v for k, v in saved.items() if self.accepted_until(k[0], k[1], day) is None}
        return saved

    def check_plan4(self, day, slots, ups, sample=None, rnd=None):
        saved = self._hide_accepted(day)
        try:
            return self.check_plan3(day, slots, ups, sample=sample, rnd=rnd)
        finally:
            self.exp = saved

    def start_plan4(self, day, slots):
        saved = self._hide_accepted(day)
        try:
            return self.start_plan3(day, slots)
        finally:
            self.exp = saved


class Model4:
    """Every accepted request, in acceptance order. Feed it with the ev_* methods (only 2xx answers)."""

    def __init__(self, reset_body):
        self.body = reset_body
        self.ev = []            # (day, name, args)
        self.Hd = 0
        self.asof_floor = 0     # AC-3.13 / A27: as_of below it -> 422 (stage-1/2 documents)
        self.scan_floor = 0     # AC-4.19 / A27: a scan below it -> 409 stale_time
        self.known_floor = 0    # AC-4.19 / A27: known below it -> 422
        self._cache = {}        # full replays of (as_of, known) views
        self._live = None       # the "now" view, kept up to date request by request
        self._dirty = True

    # ---------------------------------------------------------------- recording
    def _rec(self, day, name, *args):
        late = day < self.Hd
        self.ev.append((day, name, args))
        self._cache = {}
        live = self._live
        if live is not None:
            if name == "exploited":
                live.xday[args[0]] = args[1] if args[2] is None else args[2]
                if args[0] in live.adv:
                    live.adv[args[0]]["exploited"] = live.xday[args[0]]
            elif name == "accept":
                live.add_acc(*args)
            elif name == "release":
                eco, pkg, ver, _d, requires = args
                live.reqs.setdefault((eco, pkg), []).append(
                    (Ver(eco, ver), [(r["package"], rng_of(eco, r["range"]), r["range"]) for r in (requires or [])]))
            if not late:
                getattr(live, "e_" + name)(*args)          # moment order = acceptance order here
            elif name == "scan":
                self._rebuild_dep(args[0])                  # a late scan: only that deployment's history moves
            else:
                self._live = None
        self.Hd = max(self.Hd, day)
        self._dirty = True

    def _rebuild_dep(self, did):
        """Replay one deployment's scans with every advisory's publication, range amendments and withdrawal, in
        moment order, and put its packages, last scan and exposures into the live view."""
        idx = [i for i, (_d, n, a) in enumerate(self.ev)
               if n in ("advisory", "amend", "withdraw") or (n == "scan" and a[0] == did)]
        idx.sort(key=lambda i: (self.ev[i][0], i))
        body = dict(self.body, deployments=[d for d in self.body["deployments"] if d["deployment_id"] == did])
        mini = Snap(body, {}, [], {})
        for i in idx:
            _d, n, a = self.ev[i]
            getattr(mini, "e_" + n)(*a)
        live = self._live
        live.deps[did]["pkgs"] = mini.deps[did]["pkgs"]
        live.deps[did]["last_scan"] = mini.deps[did]["last_scan"]
        for k in [k for k in live.exp if k[0] == did]:
            del live.exp[k]
        live.exp.update(mini.exp)

    def ev_release(self, eco, pkg, ver, day, requires=None):
        self._rec(day, "release", eco, pkg, ver, day, requires)

    def ev_yank(self, eco, pkg, ver, day):
        text = self.now().released(eco, pkg, ver).text
        self._rec(day, "yank", eco, pkg, ver, day)
        return text

    def ev_freeze(self, did, frm, until, day):
        self._rec(day, "freeze", did, frm, until, day)

    def ev_advisory(self, aid, eco, pkg, ranges, sev, lik, day):
        self._rec(day, "advisory", aid, eco, pkg, ranges, sev, lik, day)

    def ev_exploited(self, aid, day, since=None):
        self._rec(day, "exploited", aid, day, since)

    def ev_change(self, did, day, crit=None, windows=None):
        self._rec(day, "change", did, day, crit, windows)

    def ev_scan(self, did, day, pkgs):
        self._rec(day, "scan", did, day, pkgs)

    def ev_day(self, day):
        self._rec(day, "day", day)

    def ev_plan(self, day, body):
        self._rec(day, "plan", day, body)

    def ev_amend(self, aid, day, ranges=None, sev=None):
        self._rec(day, "amend", aid, day, ranges, sev)

    def ev_withdraw(self, aid, day):
        self._rec(day, "withdraw", aid, day)

    def ev_accept(self, did, aid, day, until):
        self._rec(day, "accept", did, aid, day, until)

    def set_floors(self, asof=None, scan=None, known=None):
        if asof is not None:
            self.asof_floor = asof
        if scan is not None:
            self.scan_floor = scan
        if known is not None:
            self.known_floor = known

    # ---------------------------------------------------------------- views
    @property
    def H(self):
        return self.Hd

    def knowledge(self, known=None):
        if known is None:
            return self.ev
        for i, (d, _n, _a) in enumerate(self.ev):
            if d > known:
                return self.ev[:i]
        return self.ev

    def view(self, as_of=None, known=None):
        if as_of is None and known is None:
            return self.now()
        return self.full_view(as_of, known)

    def full_view(self, as_of=None, known=None):
        """A fresh replay (no incremental state). view(None, None) == full_view(None, None) is a self-test."""
        ck = (as_of, known)
        if ck in self._cache:
            return self._cache[ck]
        evs = self.knowledge(known)
        xday, accs, reqs = {}, [], {}
        for _d, n, a in evs:
            if n == "exploited":
                xday[a[0]] = a[1] if a[2] is None else a[2]
            elif n == "accept":
                accs.append(a)
            elif n == "release":
                eco, pkg, ver, _day, requires = a
                reqs.setdefault((eco, pkg), []).append(
                    (Ver(eco, ver), [(r["package"], rng_of(eco, r["range"]), r["range"]) for r in (requires or [])]))
        s = Snap(self.body, xday, accs, reqs)
        for i in sorted(range(len(evs)), key=lambda j: (evs[j][0], j)):
            d, n, a = evs[i]
            if as_of is not None and d > as_of:
                break
            getattr(s, "e_" + n)(*a)
        s.finish(self.Hd if as_of is None else as_of)
        if len(self._cache) > 64:
            self._cache = {}
        self._cache[ck] = s
        return s

    def now(self):
        if self._live is None:
            self._live = self.full_view(None, None)
            self._cache.pop((None, None), None)     # the live object is mutated from here on
        if self._dirty:
            self._live.finish(self.Hd)
            self._dirty = False
        return self._live

    def __getattr__(self, name):
        # lookups the stage-1..3 helpers use (adv, deps, releases, released, is_yanked, ...) read "now"
        if name.startswith("_") or name in ("body", "ev", "Hd"):
            raise AttributeError(name)
        return getattr(self.now(), name)

    # ---------------------------------------------------------------- request outcomes
    def scan_ok_day(self, day):
        """True when a scan of `day` passes the day rule (AC-4.11, AC-4.19)."""
        return day >= self.Hd - LATE and day >= self.scan_floor

    def open_now(self, did, aid):
        return (did, aid) in self.now().exp
