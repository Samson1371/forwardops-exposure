"""s2lib.py - Verifier's independent model of the Exposure stage-2 rules (stdlib only).

Contains:
  parse(eco, text)   - version key per ecosystem (plain, wren, heron, crane), or None when the
                       text is not a version of that ecosystem (incl. > 64 characters).
  cmpv(eco, a, b)    - -1 / 0 / 1 in the ecosystem's order ("same version" = 0).
  respell(eco, text, rnd) - another spelling of the same version (or None).
  gen_version(eco, rnd)   - a random valid version.
  Model2             - state as the stage-2 spec defines it, fed only with accepted requests:
                       ecosystems, text kept as written, yanks, freezes, exposures, summary.
  Model2.check_plan  - rule 3 and rule 4 of section 1 with slots counted as in "Plans".
  Model2.start_plan  - the stage-2 starting policy ("A starting policy").

Written from stage-1.md, stage-2.md and the Lead's PLAN.md ACs only. Nothing here is copied
from the job's tests.
"""
import functools
import re

ECOS = ("plain", "wren", "heron", "crane")
MAXLEN = 64
NUM = r"(?:0|[1-9][0-9]{0,8})"

_plain = re.compile(rf"^({NUM})\.({NUM})\.({NUM})$")
_ident = r"[0-9A-Za-z-]+"
_wren = re.compile(rf"^({NUM})\.({NUM})\.({NUM})(?:-({_ident}(?:\.{_ident})*))?(?:\+({_ident}(?:\.{_ident})*))?$")
_heron = re.compile(rf"^(?:({NUM})!)?({NUM}(?:\.{NUM}){{0,4}})(?:(a|b|rc)({NUM})|\.(post|dev)({NUM}))?$")
_crane = re.compile(rf"^(?:({NUM}):)?([0-9][0-9A-Za-z.+~]*)(?:-([0-9A-Za-z.+~]+))?$")
_digits = re.compile(r"[0-9]+")
_HERON_RANK = {"dev": 0, "a": 1, "b": 2, "rc": 3, None: 4, "post": 5}


def _isnum(s):
    return re.fullmatch(NUM, s) is not None


def parse(eco, text):
    """A comparable key for a version of `eco`, or None when `text` is not one."""
    if not isinstance(text, str) or len(text) > MAXLEN:
        return None
    if eco == "plain":
        m = _plain.match(text)
        return ("p", tuple(int(x) for x in m.groups())) if m else None
    if eco == "wren":
        m = _wren.match(text)
        if not m:
            return None
        pre = m.group(4)
        ids = []
        if pre is not None:
            for i in pre.split("."):
                if i.isdigit():
                    if not _isnum(i):
                        return None
                    ids.append((1, int(i), ""))   # numeric: newer than any alphanumeric (spec text)
                else:
                    ids.append((0, 0, i))
        core = tuple(int(m.group(k)) for k in (1, 2, 3))
        return ("w", core, pre is None, tuple(ids))
    if eco == "heron":
        m = _heron.match(text)
        if not m:
            return None
        epoch = int(m.group(1)) if m.group(1) is not None else 0
        rel = [int(x) for x in m.group(2).split(".")]
        rel += [0] * (5 - len(rel))
        if m.group(3) is not None:
            kind, n = m.group(3), int(m.group(4))
        elif m.group(5) is not None:
            kind, n = m.group(5), int(m.group(6))
        else:
            kind, n = None, 0
        return ("h", epoch, tuple(rel), _HERON_RANK[kind], n)
    if eco == "crane":
        m = _crane.match(text)
        if not m:
            return None
        up, rev = m.group(2), m.group(3) if m.group(3) is not None else "0"
        for part in (up, rev):
            if any(len(r) > 9 for r in _digits.findall(part)):
                return None
        epoch = int(m.group(1)) if m.group(1) is not None else 0
        return ("c", epoch, up, rev)
    return None


def _runs(part):
    """Alternating (non-digit run, digit run) pairs from the left."""
    out, i, n = [], 0, len(part)
    while i < n:
        j = i
        while j < n and not part[j].isdigit():
            j += 1
        k = j
        while k < n and part[k].isdigit():
            k += 1
        out.append((part[i:j], part[j:k]))
        i = k
    return out


def _cw(ch):
    """Weight of one character in a crane non-digit run; None = end of run."""
    if ch is None:
        return (1, 0)
    if ch == "~":
        return (0, 0)
    if ch.isalpha():
        return (2, ord(ch))
    if ch == ".":
        return (3, 0)
    if ch == "+":
        return (4, 0)
    raise ValueError(ch)


def _cmp_nondigit(a, b):
    for i in range(max(len(a), len(b))):
        x = _cw(a[i] if i < len(a) else None)
        y = _cw(b[i] if i < len(b) else None)
        if x != y:
            return -1 if x < y else 1
    return 0


def _cmp_crane_part(a, b):
    ra, rb = _runs(a), _runs(b)
    for i in range(max(len(ra), len(rb))):
        na, da = ra[i] if i < len(ra) else ("", "")
        nb, db = rb[i] if i < len(rb) else ("", "")
        c = _cmp_nondigit(na, nb)
        if c:
            return c
        x, y = int(da or "0"), int(db or "0")
        if x != y:
            return -1 if x < y else 1
    return 0


def cmpk(ka, kb):
    """Compare two keys of the same ecosystem."""
    if ka[0] == "c":
        if ka[1] != kb[1]:
            return -1 if ka[1] < kb[1] else 1
        c = _cmp_crane_part(ka[2], kb[2])
        return c if c else _cmp_crane_part(ka[3], kb[3])
    return (ka > kb) - (ka < kb)


def cmpv(eco, a, b):
    ka, kb = parse(eco, a), parse(eco, b)
    if ka is None or kb is None:
        raise ValueError(f"not {eco} versions: {a!r} {b!r}")
    return cmpk(ka, kb)


class Ver:
    """A version as written plus its ecosystem key; ordered and compared by the ecosystem."""
    __slots__ = ("eco", "text", "k")

    def __init__(self, eco, text):
        k = parse(eco, text)
        if k is None:
            raise ValueError(f"not a {eco} version: {text!r}")
        self.eco, self.text, self.k = eco, text, k

    def c(self, o):
        return cmpk(self.k, o.k)

    def __lt__(self, o):
        return self.c(o) < 0

    def __le__(self, o):
        return self.c(o) <= 0

    def __gt__(self, o):
        return self.c(o) > 0

    def __ge__(self, o):
        return self.c(o) >= 0

    def same(self, o):
        return self.c(o) == 0

    def __repr__(self):
        return f"{self.eco}:{self.text}"


def vsort(vs):
    return sorted(vs, key=functools.cmp_to_key(lambda a, b: a.c(b)))


# ----------------------------------------------------------------------------- generators
def gen_version(eco, rnd, small=True):
    """A random valid version of `eco` (small numbers, so collisions and order ties happen)."""
    n = (lambda: str(rnd.choice([0, 0, 1, 1, 2, 3, 9, 10]))) if small else (lambda: str(rnd.randint(0, 999999999)))
    if eco == "plain":
        return f"{n()}.{n()}.{n()}"
    if eco == "wren":
        v = f"{n()}.{n()}.{n()}"
        if rnd.random() < 0.5:
            ids = [rnd.choice(["alpha", "beta", "rc", "0", "1", "2", "10", "x-y", "-", "A", "a1"])
                   for _ in range(rnd.randint(1, 3))]
            v += "-" + ".".join(ids)
        if rnd.random() < 0.2:
            v += "+" + rnd.choice(["b1", "exp.7", "001", "x-y"])
        return v
    if eco == "heron":
        v = ".".join(n() for _ in range(rnd.randint(1, 4)))
        if rnd.random() < 0.15:
            v = rnd.choice(["0", "1", "2"]) + "!" + v
        r = rnd.random()
        if r < 0.15:
            v += rnd.choice(["a", "b", "rc"]) + n()
        elif r < 0.3:
            v += rnd.choice([".post", ".dev"]) + n()
        return v
    if eco == "crane":
        up = n() + "".join(rnd.choice([".", "+", "~", "~rc", "a", "b", "+dfsg.", ".0", ""]) + n()
                           for _ in range(rnd.randint(0, 3)))
        v = up
        if rnd.random() < 0.15:
            v = rnd.choice(["0", "1", "2"]) + ":" + v
        if rnd.random() < 0.4:
            v += "-" + rnd.choice(["0", "1", "2", "1ubuntu1", "0~b1", "10"])
        return v
    raise ValueError(eco)


def respell(eco, text, rnd):
    """Another text that is the same version, or None when this ecosystem has none."""
    k = parse(eco, text)
    if k is None or eco == "plain":
        return None
    cands = []
    if eco == "wren":
        base = text.split("+", 1)[0]
        cands += [base + "+r" + str(rnd.randint(1, 99)), base + "+build.1"]
        if "+" in text:
            cands.append(base)
    elif eco == "heron":
        m = _heron.match(text)
        rel = m.group(2)
        if rel.count(".") < 4:
            cands.append(text.replace(rel, rel + ".0", 1) if m.group(1) is None
                         else text.replace("!" + rel, "!" + rel + ".0", 1))
        if m.group(1) is None:
            cands.append("0!" + text)
        elif m.group(1) == "0":
            cands.append(text[2:])
    elif eco == "crane":
        m = _crane.match(text)
        if m.group(1) is None:
            cands.append("0:" + text)
        if m.group(3) is None:
            cands.append(text + "-0")
        mm = _digits.search(m.group(2))
        if mm and len(mm.group()) < 9:
            up = m.group(2)
            up2 = up[:mm.start()] + "0" + up[mm.start():]
            cands.append(text.replace(up, up2, 1) if m.group(1) is None else text.replace(":" + up, ":" + up2, 1))
    cands = [c for c in cands if c != text and len(c) <= MAXLEN and parse(eco, c) is not None
             and cmpk(parse(eco, c), k) == 0]
    return rnd.choice(cands) if cands else None


# ----------------------------------------------------------------------------- model
def fix_delta(sev):
    if sev >= 90:
        return 7
    if sev >= 70:
        return 30
    if sev >= 40:
        return 90
    return 180


def inside(v, ranges):
    """v: Ver; ranges: list of (Ver|None, Ver|None)."""
    for i, f in ranges:
        if (i is None or v >= i) and (f is None or v < f):
            return True
    return False


class Model2:
    """State as the stage-2 spec defines it, fed only with accepted (2xx) requests."""

    def __init__(self, reset_body):
        self.H = 0
        self.releases = {}      # (eco, pkg) -> list[Ver] as released
        self.yanked = {}        # (eco, pkg) -> list[Ver] (the release texts)
        self.adv = {}           # id -> dict
        self.deps = {}          # id -> dict(team, crit, windows, pkgs{(eco,pkg): Ver}, last_scan)
        self.exp = {}           # (dep, adv) -> dict(opened, fix_by, version: Ver)
        self.freezes = {}       # dep -> list of (from, until)
        self.plans = {}
        for d in reset_body["deployments"]:
            self.deps[d["deployment_id"]] = {
                "team": d["team_id"], "crit": d["criticality"], "windows": set(d["windows"]),
                "pkgs": {}, "last_scan": None}

    def day(self, d):
        self.H = max(self.H, d)

    # --- lookups
    def released(self, eco, pkg, text_or_ver):
        v = text_or_ver if isinstance(text_or_ver, Ver) else Ver(eco, text_or_ver)
        for r in self.releases.get((eco, pkg), ()):
            if r.same(v):
                return r
        return None

    def is_yanked(self, eco, pkg, v):
        return any(y.same(v) for y in self.yanked.get((eco, pkg), ()))

    def frozen(self, did, day):
        return any(f <= day <= u for f, u in self.freezes.get(did, ()))

    # --- events
    def release(self, eco, pkg, ver, day):
        self.day(day)
        self.releases.setdefault((eco, pkg), []).append(Ver(eco, ver))

    def yank(self, eco, pkg, ver, day):
        self.day(day)
        r = self.released(eco, pkg, ver)
        self.yanked.setdefault((eco, pkg), []).append(r)
        return r.text

    def freeze(self, did, frm, until, day):
        self.day(day)
        self.freezes.setdefault(did, []).append((frm, until))

    def advisory(self, aid, eco, pkg, ranges, sev, lik, day):
        self.day(day)
        rr = [(None if r["introduced"] is None else Ver(eco, r["introduced"]),
               None if r["fixed"] is None else Ver(eco, r["fixed"])) for r in ranges]
        self.adv[aid] = {"eco": eco, "package": pkg, "ranges": rr, "raw_ranges": ranges, "severity": sev,
                         "likelihood": lik, "published": day, "exploited": None}
        for did, d in self.deps.items():
            v = d["pkgs"].get((eco, pkg))
            if v is not None and inside(v, rr):
                self.exp[(did, aid)] = {"opened": day, "fix_by": day + fix_delta(sev), "version": v}

    def exploited(self, aid, day):
        self.day(day)
        self.adv[aid]["exploited"] = day

    def change(self, did, day, crit=None, windows=None):
        self.day(day)
        if crit is not None:
            self.deps[did]["crit"] = crit
        if windows is not None:
            self.deps[did]["windows"] = set(windows)

    def scan(self, did, day, pkgs):
        """pkgs: list of {"ecosystem"?, "package", "version"} as sent."""
        self.day(day)
        d = self.deps[did]
        d["pkgs"] = {}
        for p in pkgs:
            eco = p.get("ecosystem", "plain")
            d["pkgs"][(eco, p["package"])] = Ver(eco, p["version"])
        d["last_scan"] = day
        for aid, a in self.adv.items():
            v = d["pkgs"].get((a["eco"], a["package"]))
            holds = v is not None and inside(v, a["ranges"])
            k = (did, aid)
            if holds and k not in self.exp:
                self.exp[k] = {"opened": day, "fix_by": day + fix_delta(a["severity"]), "version": v}
            elif holds:
                self.exp[k]["version"] = v
            elif k in self.exp:
                del self.exp[k]

    def plan(self, day, body):
        self.day(day)
        self.plans[day] = body

    # --- views
    def advisory_view(self, aid):
        a = self.adv[aid]
        return {"advisory_id": aid, "ecosystem": a["eco"], "package": a["package"], "ranges": a["raw_ranges"],
                "severity": a["severity"], "likelihood": a["likelihood"],
                "published_day": a["published"], "exploited_day": a["exploited"]}

    def deployment_view(self, did):
        d = self.deps[did]
        return {"deployment_id": did, "team_id": d["team"], "criticality": d["crit"],
                "windows": sorted(d["windows"]),
                "packages": [{"ecosystem": e, "package": p, "version": v.text}
                             for (e, p), v in sorted(d["pkgs"].items())],
                "last_scan_day": d["last_scan"]}

    def exposures(self, team=None, dep=None, eco=None):
        out = []
        for (did, aid), e in sorted(self.exp.items()):
            if team is not None and self.deps[did]["team"] != team:
                continue
            if dep is not None and did != dep:
                continue
            a = self.adv[aid]
            if eco is not None and a["eco"] != eco:
                continue
            out.append({"deployment_id": did, "advisory_id": aid, "ecosystem": a["eco"], "package": a["package"],
                        "version": e["version"].text, "opened_day": e["opened"],
                        "fix_by": e["fix_by"], "exploited": a["exploited"] is not None,
                        "overdue": self.H > e["fix_by"]})
        return out

    def weight(self, did, aid, d):
        e = self.exp[(did, aid)]
        a = self.adv[aid]
        w = self.deps[did]["crit"] * a["severity"]
        if a["exploited"] is not None and a["exploited"] <= d:
            w *= 10
        if d > e["fix_by"]:
            w *= 5
        return w

    def summary(self):
        H = self.H
        ex = list(self.exp.items())
        return {"day": H, "open_exposures": len(ex),
                "overdue": sum(1 for _k, e in ex if H > e["fix_by"]),
                "exploited_open": sum(1 for (d, a), _e in ex if self.adv[a]["exploited"] is not None),
                "risk": sum(self.weight(d, a, H) for (d, a), _e in ex)}

    # --- plans
    def eligible(self, did, day):
        d = self.deps[did]
        return day % 7 in d["windows"] and not self.frozen(did, day)

    def closers(self, did, aid):
        """Released, not yanked versions newer than the running one, outside every range; oldest first."""
        a = self.adv[aid]
        cur = self.deps[did]["pkgs"][(a["eco"], a["package"])]
        return vsort(v for v in self.releases.get((a["eco"], a["package"]), ())
                     if v > cur and not inside(v, a["ranges"]) and not self.is_yanked(a["eco"], a["package"], v))

    def slots_used(self, ups):
        """Number of slots a list of (did, eco, pkg, Ver) takes."""
        groups = []
        n = 0
        for did, eco, pkg, v in ups:
            if eco == "plain":
                n += 1
                continue
            if not any(g[0] == eco and g[1] == pkg and g[2].same(v) for g in groups):
                groups.append((eco, pkg, v))
        return n + len(groups)

    def check_plan(self, day, slots, ups):
        """Violations of rules 3 and 4 (stage-2 wording). Rule-3 messages start 'rule 3', rule 4 'rule 4'."""
        viol = []
        if not isinstance(ups, list):
            return [f"rule 3: upgrades is not a list: {ups!r}"]
        seen, parsed = set(), []
        for u in ups:
            if not isinstance(u, dict) or set(u) != {"deployment_id", "ecosystem", "package", "version"}:
                viol.append(f"rule 3: bad upgrade object {u!r}")
                continue
            did, eco, pkg, ver = u["deployment_id"], u["ecosystem"], u["package"], u["version"]
            d = self.deps.get(did)
            if d is None or eco not in ECOS:
                viol.append(f"rule 3: unknown deployment/ecosystem {u!r}")
                continue
            if day % 7 not in d["windows"]:
                viol.append(f"rule 3: {did}: day {day} (mod 7 = {day % 7}) not in windows {sorted(d['windows'])}")
            if self.frozen(did, day):
                viol.append(f"rule 3: {did} is frozen on day {day} ({self.freezes.get(did)})")
            if (did, eco, pkg) in seen:
                viol.append(f"rule 3: two upgrades of {did} {eco} {pkg}")
            seen.add((did, eco, pkg))
            if (eco, pkg) not in d["pkgs"]:
                viol.append(f"rule 3: {did} does not run {eco} {pkg}")
                continue
            if parse(eco, ver) is None:
                viol.append(f"rule 3: {did} {eco} {pkg}: {ver!r} is not a {eco} version")
                continue
            v = Ver(eco, ver)
            rel = self.released(eco, pkg, v)
            if rel is None:
                viol.append(f"rule 3: {did} {eco} {pkg}: {ver} not released")
            elif self.is_yanked(eco, pkg, v):
                viol.append(f"rule 3: {did} {eco} {pkg}: {ver} is yanked")
            if not v > d["pkgs"][(eco, pkg)]:
                viol.append(f"rule 3: {did} {eco} {pkg}: {ver} not newer than running {d['pkgs'][(eco, pkg)].text}")
            parsed.append((did, eco, pkg, v))
        used = self.slots_used(parsed)
        if used > slots:
            viol.append(f"rule 3: upgrades take {used} slots > slots {slots}")
        if used < slots:
            for (did, aid) in sorted(self.exp):
                a = self.adv[aid]
                if not self.eligible(did, day) or (did, a["eco"], a["package"]) in seen:
                    continue
                c = self.closers(did, aid)
                if c:
                    viol.append(f"rule 4: {used}/{slots} slots used but {did} {a['eco']} {a['package']} -> "
                                f"{c[0].text} would close {aid}")
                    if len(viol) > 20:
                        break
        return viol

    def text_notes(self, ups):
        """Upgrades whose text differs from the release text (A11; informational)."""
        out = []
        for u in ups or ():
            try:
                rel = self.released(u["ecosystem"], u["package"], u["version"])
            except Exception:
                continue
            if rel is not None and rel.text != u["version"]:
                out.append(f"{u['deployment_id']} {u['ecosystem']} {u['package']}: plan wrote {u['version']!r}, "
                           f"released as {rel.text!r}")
        return out

    def start_plan(self, day, slots):
        """The stage-2 starting policy, as a set of (deployment, ecosystem, package, version text)."""
        cand = []
        for (did, aid) in self.exp:
            if not self.eligible(did, day):
                continue
            if self.closers(did, aid):
                cand.append((-self.weight(did, aid, day), did, aid))
        cand.sort()
        plan, used_dp, chosen = [], set(), []
        for _w, did, aid in cand:
            a = self.adv[aid]
            eco, pkg = a["eco"], a["package"]
            if (did, eco, pkg) in used_dp:
                continue
            for v in self.closers(did, aid):
                if self.slots_used(chosen + [(did, eco, pkg, v)]) <= slots:
                    chosen.append((did, eco, pkg, v))
                    used_dp.add((did, eco, pkg))
                    plan.append((did, eco, pkg, self.released(eco, pkg, v).text))
                    break
        return set(plan)
