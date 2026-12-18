"""s3lib.py - Verifier's independent model of the Exposure stage-3 rules (stdlib only).

Extends s2lib.Model2 with:
  requirements    - each release's `requires`, looked up by "same version" (AC-3.3)
  via             - top-level packages reaching each running package (AC-3.4)
  history         - every accepted request with its day; at(d) replays the prefix with day <= d,
                    so the fleet "as of the end of day d" (AC-3.9..3.11) is recomputed, not stored
  rule 3          - requirements of and on upgraded packages hold after a deployment's upgrades
                    are carried out together (AC-3.5)
  rule 4          - exact search for a set of upgrades of one deployment that rule 3 allows to be
                    added together and that closes an open exposure (AC-3.6)
  start_plan3     - the stage-3 starting policy (AC-3.15, A24)

Written from stage-1.md, stage-2.md, stage-3.md and the Lead's PLAN.md ACs only. Nothing here is
copied from the job's tests or simulator.
"""
import copy
import itertools

from s2lib import ECOS, Model2, Ver, inside, parse, vsort  # noqa: F401


def rng_of(eco, r):
    """A range dict {"introduced", "fixed"} -> (Ver|None, Ver|None)."""
    return (None if r["introduced"] is None else Ver(eco, r["introduced"]),
            None if r["fixed"] is None else Ver(eco, r["fixed"]))


class TooLarge(Exception):
    pass


class Model3(Model2):
    """Stage-3 state, fed only with accepted requests. Use the ev_* methods so the history is kept."""

    SEARCH_CAP = 400000

    def __init__(self, reset_body, record=True):
        super().__init__(reset_body)
        self.reset_body = reset_body
        self.reqs = {}          # (eco, pkg) -> list of (Ver, [(dep name, (Ver|None, Ver|None), raw range)])
        self.log = [] if record else None
        self.floor = 0          # as_of import floor (AC-3.13, A21)

    # ------------------------------------------------------------------ history
    def _rec(self, day, name, *args):
        if self.log is not None:
            self.log.append((day, name, args))

    STATE = ("H", "releases", "yanked", "adv", "deps", "exp", "freezes", "plans", "reqs")

    def set_base(self, floor):
        """The current state becomes the start of the history (after a stage-1/2 import): days below
        `floor` have no history (as_of there is refused, AC-3.13)."""
        self.base = copy.deepcopy({k: getattr(self, k) for k in self.STATE})
        self.floor = floor
        self.log = []

    def at(self, d):
        """A model of the fleet at the end of day d (every accepted request with day <= d)."""
        m = Model3(self.reset_body, record=False)
        if getattr(self, "base", None) is not None:
            for k, v in copy.deepcopy(self.base).items():
                setattr(m, k, v)
        for day, name, args in self.log:
            if day > d:
                break
            getattr(m, name)(*args)
        return m

    def ev_release(self, eco, pkg, ver, day, requires=None):
        self._rec(day, "ev_release", eco, pkg, ver, day, requires)
        self.release(eco, pkg, ver, day)
        rq = [(r["package"], rng_of(eco, r["range"]), r["range"]) for r in (requires or [])]
        self.reqs.setdefault((eco, pkg), []).append((Ver(eco, ver), rq))

    def ev_yank(self, eco, pkg, ver, day):
        self._rec(day, "ev_yank", eco, pkg, ver, day)
        return self.yank(eco, pkg, ver, day)

    def ev_freeze(self, did, frm, until, day):
        self._rec(day, "ev_freeze", did, frm, until, day)
        self.freeze(did, frm, until, day)

    def ev_advisory(self, aid, eco, pkg, ranges, sev, lik, day):
        self._rec(day, "ev_advisory", aid, eco, pkg, ranges, sev, lik, day)
        self.advisory(aid, eco, pkg, ranges, sev, lik, day)

    def ev_exploited(self, aid, day):
        self._rec(day, "ev_exploited", aid, day)
        self.exploited(aid, day)

    def ev_change(self, did, day, crit=None, windows=None):
        self._rec(day, "ev_change", did, day, crit, windows)
        self.change(did, day, crit, windows)

    def ev_scan(self, did, day, pkgs):
        self._rec(day, "ev_scan", did, day, pkgs)
        self.scan(did, day, pkgs)

    def ev_day(self, day):
        """Any other accepted request (tokens, plans): only the highest accepted day moves."""
        self._rec(day, "ev_day", day)
        self.day(day)

    def ev_plan(self, day, body):
        self._rec(day, "ev_day", day)
        self.plan(day, body)

    # ------------------------------------------------------------------ requirements
    def needs(self, eco, pkg, v):
        """Requirements of the release of (eco, pkg) that v is the same version as: [(name, rng)]."""
        for rv, rq in self.reqs.get((eco, pkg), ()):
            if rv.same(v):
                return [(n, r) for n, r, _raw in rq]
        return []

    def release_view(self, eco, pkg, ver_text, day, requires):
        return {"release": {"ecosystem": eco, "package": pkg, "version": ver_text, "day": day,
                            "requires": [{"package": r["package"], "range": dict(r["range"])}
                                         for r in (requires or [])]}}

    def via_of(self, did):
        """{(eco, pkg): sorted names of the top-level packages reaching it} for a deployment."""
        running = self.deps[did]["pkgs"]
        edges = {}
        for (eco, p), v in running.items():
            edges[(eco, p)] = [(eco, n) for n, _r in self.needs(eco, p, v) if (eco, n) in running]
        required = {t for ts in edges.values() for t in ts}
        reach = {k: set() for k in running}
        for top in running:
            if top in required:
                continue
            seen, todo = set(), [top]
            while todo:
                k = todo.pop()
                if k in seen:
                    continue
                seen.add(k)
                reach[k].add(top[1])
                todo.extend(edges[k])
        return {k: sorted(v) for k, v in reach.items()}

    # ------------------------------------------------------------------ views
    def exposures3(self, team=None, dep=None, eco=None, day=None):
        """Exposure records with via; day = the as_of day (default: the highest accepted day)."""
        d = self.H if day is None else day
        vias = {}
        out = []
        for e in self.exposures(team=team, dep=dep, eco=eco):
            did = e["deployment_id"]
            if did not in vias:
                vias[did] = self.via_of(did)
            aid = e["advisory_id"]
            a = self.adv[aid]
            e = dict(e)
            e["via"] = vias[did].get((a["eco"], a["package"]), [])
            e["exploited"] = a["exploited"] is not None and a["exploited"] <= d
            e["overdue"] = d > e["fix_by"]
            out.append(e)
        return out

    def summary3(self, day=None):
        d = self.H if day is None else day
        ex = list(self.exp.items())
        return {"day": d, "open_exposures": len(ex),
                "overdue": sum(1 for _k, e in ex if d > e["fix_by"]),
                "exploited_open": sum(1 for (_x, a), _e in ex if self.adv[a]["exploited"] is not None
                                      and self.adv[a]["exploited"] <= d),
                "risk": sum(self.weight(x, a, d) for (x, a), _e in ex)}

    # ------------------------------------------------------------------ rule 3
    def running_after(self, did, ups):
        """(running after the deployment's upgrades in ups, moved keys)."""
        run = dict(self.deps[did]["pkgs"])
        moved = set()
        for u in ups:
            if u[0] == did:
                run[(u[1], u[2])] = u[3]
                moved.add((u[1], u[2]))
        return run, moved

    def req_problems(self, did, ups, limit=3):
        """Requirements of or on an upgraded package of `did` that do not hold after `ups`."""
        run, moved = self.running_after(did, ups)
        out = []
        for (eco, p), v in run.items():
            for n, (lo, hi) in self.needs(eco, p, v):
                if (eco, p) not in moved and (eco, n) not in moved:
                    continue
                have = run.get((eco, n))
                if have is None or not inside(have, [(lo, hi)]):
                    out.append(f"{did}: {eco} {p} {v.text} requires {n} in [{lo and lo.text}, {hi and hi.text}) "
                               f"but runs {have and have.text}")
                    if len(out) >= limit:
                        return out
        return out

    def newer_ok(self, did, eco, pkg):
        """Released, not yanked versions newer than the running one, oldest first."""
        cur = self.deps[did]["pkgs"][(eco, pkg)]
        return vsort(v for v in self.releases.get((eco, pkg), ()) if v > cur and not self.is_yanked(eco, pkg, v))

    def closes(self, aid, v):
        return not inside(v, self.adv[aid]["ranges"])

    # ------------------------------------------------------------------ rule 4 search
    def _component(self, did, start, done):
        """Packages of `did` (not done) linked to `start` by any requirement of a current or candidate release."""
        running = self.deps[did]["pkgs"]
        free = [k for k in running if k not in done]
        adj = {k: set() for k in free}
        for k in free:
            eco = k[0]
            vers = [running[k]] + self.newer_ok(did, *k)
            for v in vers:
                for n, _r in self.needs(eco, k[1], v):
                    t = (eco, n)
                    if t in adj and t != k:
                        adj[k].add(t)
                        adj[t].add(k)
        comp, todo = set(), [start]
        while todo:
            k = todo.pop()
            if k in comp:
                continue
            comp.add(k)
            todo.extend(adj[k])
        return sorted(comp)

    def closing_sets(self, did, aid, ups, slots, want_all=False):
        """Sets (lists of (did, eco, pkg, Ver)) of upgrades of `did` that rule 3 allows to be added to the plan
        `ups` together and that close exposure (did, aid). Returns the minimal-size sets found (all of that size
        when want_all, else the first) or []. Raises TooLarge when the search exceeds SEARCH_CAP combinations."""
        a = self.adv[aid]
        X = (a["eco"], a["package"])
        done = {(u[1], u[2]) for u in ups if u[0] == did}
        if X in done or X not in self.deps[did]["pkgs"]:
            return []
        closers = [v for v in self.newer_ok(did, *X) if self.closes(aid, v)]
        if not closers:
            return []
        comp = [k for k in self._component(did, X, done) if k != X]
        cands = {k: self.newer_ok(did, *k) for k in comp}
        comp = [k for k in comp if cands[k]]
        budget = [self.SEARCH_CAP]
        ups_d = [u for u in ups if u[0] == did]
        used0 = self.slots_used(ups)
        groups = {}
        for u in ups:
            if u[1] != "plain":
                groups.setdefault((u[1], u[2]), []).append(u[3])

        def extra_cost(new):
            n, seen = 0, []
            for _d, e, p, v in new:
                if e == "plain":
                    n += 1
                elif not any(g.same(v) for g in groups.get((e, p), ())) and \
                        not any((e, p) == (s[0], s[1]) and s[2].same(v) for s in seen):
                    seen.append((e, p, v))
                    n += 1
            return n
        for size in range(0, len(comp) + 1):
            found = []
            for sub in itertools.combinations(comp, size):
                for combo in itertools.product(closers, *[cands[k] for k in sub]):
                    budget[0] -= 1
                    if budget[0] < 0:
                        raise TooLarge(f"{did}/{aid}: more than {self.SEARCH_CAP} candidate sets")
                    new = [(did, X[0], X[1], combo[0])] + [(did, k[0], k[1], v) for k, v in zip(sub, combo[1:])]
                    if used0 + extra_cost(new) > slots:
                        continue
                    if self.req_problems(did, ups_d + new, limit=1):
                        continue
                    found.append(new)
                    if not want_all:
                        return found
            if found:
                return found
        return []

    # ------------------------------------------------------------------ plan check
    def check_plan3(self, day, slots, ups_json, sample=None, rnd=None):
        """Violations of rules 3 (stage-2 rules + requirements) and 4 (replaced). Messages start 'rule 3' or
        'rule 4'; a search that grew too large is reported as 'note: ...'."""
        viol = [x for x in self.check_plan(day, slots, ups_json) if x.startswith("rule 3")]
        ups = []
        for u in ups_json if isinstance(ups_json, list) else []:
            try:
                ups.append((u["deployment_id"], u["ecosystem"], u["package"], Ver(u["ecosystem"], u["version"])))
            except Exception:
                pass
        for did in sorted({u[0] for u in ups}):
            if did in self.deps:
                for p in self.req_problems(did, ups):
                    viol.append("rule 3 (requirements): " + p)
        used = self.slots_used(ups)
        if viol or used >= slots:
            return viol
        todo = [k for k in sorted(self.exp) if self.eligible(k[0], day)]
        if sample is not None and len(todo) > sample:
            todo = sorted(rnd.sample(todo, sample))
        for (did, aid) in todo:
            try:
                s = self.closing_sets(did, aid, ups, slots)
            except TooLarge as e:
                viol.append(f"note: rule 4 search skipped: {e}")
                continue
            if s:
                viol.append(f"rule 4: {used}/{slots} slots used but {[(x[1], x[2], x[3].text) for x in s[0]]} on {did} "
                            f"would close {aid}")
                if len(viol) > 10:
                    break
        return viol

    # ------------------------------------------------------------------ starting policy
    def start_plan3(self, day, slots, stop_when_full=False):
        """The stage-3 starting policy. Returns (set of (did, eco, pkg, release text), ambiguous: bool).
        ambiguous = a fewest-upgrades set step had more than one choice (the policy leaves that free).
        stop_when_full: the superseded A24 reading; the Lead's ruling (PLAN.md 0c82279) is that slots never stop
        the policy by themselves (default False). Kept only for diagnostics."""
        cand = []
        for (did, aid) in self.exp:
            if self.eligible(did, day) and self.closers(did, aid):
                cand.append((-self.weight(did, aid, day), did, aid))
        cand.sort()
        ups, ambiguous = [], False

        def full():
            return stop_when_full and self.slots_used(ups) >= slots

        while not full():
            added = False
            for _w, did, aid in cand:
                if full():
                    break
                a = self.adv[aid]
                key = (a["eco"], a["package"])
                if any(u[0] == did and (u[1], u[2]) == key for u in ups):
                    continue
                for v in self.closers(did, aid):
                    trial = ups + [(did, key[0], key[1], v)]
                    if self.slots_used(trial) <= slots and not self.req_problems(did, trial, limit=1):
                        ups = trial
                        added = True
                        break
            if added:
                continue
            if full():
                break
            chosen = None
            for _w, did, aid in cand:
                sets = self.closing_sets(did, aid, ups, slots, want_all=True)
                if sets:
                    chosen = sets
                    break
            if not chosen:
                break
            if len(chosen) > 1:
                ambiguous = True
            ups = ups + chosen[0]
        return {(u[0], u[1], u[2], self.released(u[1], u[2], u[3]).text) for u in ups}, ambiguous
