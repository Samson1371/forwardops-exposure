"""s1lib.py - Verifier's black-box helpers for the Exposure stage-1 API (stdlib only).

Contains:
  Client  - one fresh HTTP connection per call, records latency per endpoint.
  Rec     - records one row per check: AC, what, expected, got, PASS/FAIL/NOTE.
  Model   - an independent model of the spec's rules (exposures, fix_by, weights,
            summary), built only from requests the service accepted.
  plan oracle (Model.check_plan) for spec section 1 rules 3 and 4, and the
  section 14 starting policy (Model.baseline_plan).

Written from the stage-1 spec text only. Nothing here is copied from the job's tests.
"""
import http.client
import json
import threading
import time
import urllib.parse
import uuid

NO = object()

# Stage-2 compatibility (set by s1_ac.py --stage2-compat): parsed bodies drop
# "ecosystem": "plain" so the stage-1 expectations apply unchanged to a stage-2 service.
# The raw text (R.text) is kept as the service sent it.
STRIP_PLAIN_ECO = False

# Stage-3 compatibility (set by --stage3-compat): parsed bodies drop "via" (every exposure gains it) and
# "requires": [] (every release record shows it), so stage-1/2 expectations apply to a stage-3 service.
# s3_ac.py checks both fields itself. The raw text (R.text) is kept as the service sent it.
STRIP_S3 = False

# Stage-4 compatibility (set by --stage4-compat): parsed bodies drop "amended_day": null, "withdrawn_day": null
# (every advisory record shows them) and "accepted_until": null (every exposure record), so stage-1..3
# expectations apply to a stage-4 service. s4_ac.py checks the fields itself. R.text is kept as sent.
STRIP_S4 = False
# Stage 4 accepts scans up to 14 days below the highest day (AC-4.11): stage-1 checks of a stale *scan*
# one day back are recorded as notes (superseded for scans); s4_ac.py checks the 14/15 window.
STAGE4 = False
S4_KEYS = ("amended_day", "withdrawn_day", "accepted_until")


def strip_s4(o):
    if isinstance(o, dict):
        return {k: strip_s4(v) for k, v in o.items() if not (k in S4_KEYS and v is None)}
    if isinstance(o, list):
        return [strip_s4(v) for v in o]
    return o


def strip_s3(o):
    if isinstance(o, dict):
        return {k: strip_s3(v) for k, v in o.items() if not (k == "via" or (k == "requires" and v == []))}
    if isinstance(o, list):
        return [strip_s3(v) for v in o]
    return o


def strip_plain_eco(o):
    if isinstance(o, dict):
        return {k: strip_plain_eco(v) for k, v in o.items() if not (k == "ecosystem" and v == "plain")}
    if isinstance(o, list):
        return [strip_plain_eco(v) for v in o]
    return o


def key():
    return "k-" + uuid.uuid4().hex


# ----------------------------------------------------------------------------- HTTP
class R:
    __slots__ = ("status", "body", "text", "ms", "method", "path")

    def __init__(self, status, body, text, ms, method, path):
        self.status, self.body, self.text, self.ms = status, body, text, ms
        self.method, self.path = method, path

    def code(self):
        try:
            return self.body["error"]["code"]
        except Exception:
            return None

    def short(self):
        t = self.text if len(self.text) <= 300 else self.text[:300] + "..."
        return f"{self.status} {t}"

    def __repr__(self):
        return self.short()


def endpoint_of(method, path):
    p = path.split("?", 1)[0].strip("/").split("/")
    if p and p[0] in ("deployments", "advisories") and len(p) > 1:
        p[1] = "{id}"
    return method + " /" + "/".join(p)


class Client:
    def __init__(self, base, timeout=30.0):
        u = urllib.parse.urlparse(base)
        self.host, self.port = u.hostname, u.port or 80
        self.timeout = timeout
        self.lock = threading.Lock()
        self.lat = {}          # endpoint -> list of ms
        self.errors = []       # transport errors

    def call(self, method, path, body=NO, token=None, key=None, raw=None, auth=None,
             headers=None, timeout=None):
        h = {}
        if auth is not None:
            h["Authorization"] = auth
        elif token is not None:
            h["Authorization"] = "Bearer " + token
        if key is not None:
            h["Idempotency-Key"] = key
        if headers:
            h.update(headers)
        data = None
        if raw is not None:
            data = raw.encode() if isinstance(raw, str) else raw
        elif body is not NO:
            data = json.dumps(body).encode()
        if data is not None:
            h.setdefault("Content-Type", "application/json")
        conn = http.client.HTTPConnection(self.host, self.port, timeout=timeout or self.timeout)
        t0 = time.perf_counter()
        try:
            conn.request(method, path, body=data, headers=h)
            resp = conn.getresponse()
            text = resp.read().decode("utf-8", "replace")
            status = resp.status
        except Exception as e:  # transport failure: record as status 0
            ms = (time.perf_counter() - t0) * 1000
            with self.lock:
                self.errors.append((method, path, repr(e)))
            return R(0, None, f"transport error: {e!r}", ms, method, path)
        finally:
            conn.close()
        ms = (time.perf_counter() - t0) * 1000
        try:
            b = json.loads(text) if text else None
        except ValueError:
            b = None
        if STRIP_PLAIN_ECO and b is not None:
            b = strip_plain_eco(b)
        if STRIP_S3 and b is not None:
            b = strip_s3(b)
        if STRIP_S4 and b is not None:
            b = strip_s4(b)
        with self.lock:
            self.lat.setdefault(endpoint_of(method, path), []).append(ms)
        return R(status, b, text, ms, method, path)

    def health_wait(self, limit_s=60.0):
        t0 = time.perf_counter()
        while time.perf_counter() - t0 < limit_s + 30:
            r = self.call("GET", "/health", timeout=2)
            if r.status == 200:
                return time.perf_counter() - t0
            time.sleep(0.25)
        return None

    def latency_table(self):
        rows = []
        for ep, v in sorted(self.lat.items()):
            v2 = sorted(v)
            p95 = v2[min(len(v2) - 1, int(len(v2) * 0.95))]
            rows.append((ep, len(v2), round(v2[len(v2) // 2], 1), round(p95, 1), round(v2[-1], 1)))
        return rows


# ----------------------------------------------------------------------------- recorder
class Rec:
    def __init__(self):
        self.rows = []
        self.lock = threading.Lock()

    def add(self, ac, what, result, expected, got):
        with self.lock:
            self.rows.append((ac, what, result, str(expected), str(got)))
        if result != "PASS":
            print(f"  {result:4} {ac:8} {what} | expected {expected} | got {got}", flush=True)

    def ok(self, ac, what, cond, expected="", got=""):
        self.add(ac, what, "PASS" if cond else "FAIL", expected, got)
        return bool(cond)

    def note(self, ac, what, text):
        self.add(ac, what, "NOTE", "", text)

    def expect(self, ac, what, r, status, code=None):
        good = r.status == status and (code is None or r.code() == code)
        exp = f"{status}" + (f" {code}" if code else "")
        self.ok(ac, what, good, exp, r.short())
        if r.status >= 400:
            self.error_shape(r, what)
        return good

    def error_shape(self, r, what):
        b = r.body
        good = (isinstance(b, dict) and isinstance(b.get("error"), dict)
                and isinstance(b["error"].get("code"), str)
                and isinstance(b["error"].get("message"), str))
        if not good:
            self.add("AC-1.18", f"error shape for: {what}", "FAIL",
                     '{"error":{"code":str,"message":str}}', r.short())

    def verdicts(self):
        out = {}
        for ac, _w, res, _e, _g in self.rows:
            cur = out.get(ac, "PASS")
            if res == "FAIL":
                cur = "FAIL"
            out[ac] = cur
        return out

    def counts(self):
        c = {"PASS": 0, "FAIL": 0, "NOTE": 0}
        for row in self.rows:
            c[row[2]] += 1
        return c

    def markdown(self, only_failures=False):
        lines = ["| AC | Check | Result | Expected | Got |", "|---|---|---|---|---|"]
        for ac, what, res, exp, got in sorted(self.rows, key=lambda x: (ac_sort(x[0]),)):
            if only_failures and res == "PASS":
                continue
            lines.append("| %s | %s | %s | %s | %s |" % (
                ac, md(what), res, md(exp), md(got)))
        return "\n".join(lines)


def ac_sort(ac):
    try:
        return tuple(int(x) for x in ac.split("-")[1].split("."))
    except Exception:
        return (999,)


def md(s):
    s = str(s).replace("|", "\\|").replace("\n", " ")
    return s if len(s) <= 260 else s[:260] + "..."


# ----------------------------------------------------------------------------- spec model
def V(s):
    return tuple(int(x) for x in s.split("."))


def S(t):
    return ".".join(str(x) for x in t)


def inside(v, ranges):
    for i, f in ranges:
        if (i is None or v >= i) and (f is None or v < f):
            return True
    return False


def fix_delta(sev):
    if sev >= 90:
        return 7
    if sev >= 70:
        return 30
    if sev >= 40:
        return 90
    return 180


class Model:
    """State as the spec defines it, fed only with accepted (2xx) requests."""

    def __init__(self, reset_body):
        self.H = 0
        self.releases = {}      # pkg -> set(version tuple)
        self.adv = {}           # id -> dict
        self.deps = {}          # id -> dict(team, crit, windows, pkgs{pkg: vt}, last_scan)
        self.exp = {}           # (dep, adv) -> dict(opened, fix_by, version)
        self.plans = {}         # day -> plan body
        for d in reset_body["deployments"]:
            self.deps[d["deployment_id"]] = {
                "team": d["team_id"], "crit": d["criticality"], "windows": set(d["windows"]),
                "pkgs": {}, "last_scan": None}

    def day(self, d):
        self.H = max(self.H, d)

    # --- events
    def release(self, pkg, ver, day):
        self.day(day)
        self.releases.setdefault(pkg, set()).add(V(ver))

    def advisory(self, aid, pkg, ranges, sev, lik, day):
        self.day(day)
        rr = [(None if r["introduced"] is None else V(r["introduced"]),
               None if r["fixed"] is None else V(r["fixed"])) for r in ranges]
        self.adv[aid] = {"package": pkg, "ranges": rr, "raw_ranges": ranges, "severity": sev,
                         "likelihood": lik, "published": day, "exploited": None}
        for did, d in self.deps.items():
            v = d["pkgs"].get(pkg)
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
        self.day(day)
        d = self.deps[did]
        d["pkgs"] = {p["package"]: V(p["version"]) for p in pkgs}
        d["last_scan"] = day
        for aid, a in self.adv.items():
            v = d["pkgs"].get(a["package"])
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
        return {"advisory_id": aid, "package": a["package"], "ranges": a["raw_ranges"],
                "severity": a["severity"], "likelihood": a["likelihood"],
                "published_day": a["published"], "exploited_day": a["exploited"]}

    def deployment_view(self, did):
        d = self.deps[did]
        return {"deployment_id": did, "team_id": d["team"], "criticality": d["crit"],
                "windows": sorted(d["windows"]),
                "packages": [{"package": p, "version": S(v)} for p, v in sorted(d["pkgs"].items())],
                "last_scan_day": d["last_scan"]}

    def exposures(self, team=None, dep=None):
        out = []
        for (did, aid), e in sorted(self.exp.items()):
            if team is not None and self.deps[did]["team"] != team:
                continue
            if dep is not None and did != dep:
                continue
            a = self.adv[aid]
            out.append({"deployment_id": did, "advisory_id": aid, "package": a["package"],
                        "version": S(e["version"]), "opened_day": e["opened"],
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
    def closers(self, did, aid):
        """released versions newer than the running one that lie outside every range."""
        a = self.adv[aid]
        cur = self.deps[did]["pkgs"][a["package"]]
        return sorted(v for v in self.releases.get(a["package"], ()) if v > cur
                      and not inside(v, a["ranges"]))

    def check_plan(self, day, slots, ups):
        """Return a list of violations of spec section 1 rules 3 and 4 (empty = legal and full)."""
        viol = []
        if not isinstance(ups, list):
            return [f"upgrades is not a list: {ups!r}"]
        if len(ups) > slots:
            viol.append(f"{len(ups)} upgrades > slots {slots}")
        seen = set()
        for u in ups:
            if not isinstance(u, dict) or set(u) != {"deployment_id", "package", "version"}:
                viol.append(f"bad upgrade object {u!r}")
                continue
            did, pkg, ver = u["deployment_id"], u["package"], u["version"]
            d = self.deps.get(did)
            if d is None:
                viol.append(f"unknown deployment {did}")
                continue
            if day % 7 not in d["windows"]:
                viol.append(f"{did}: day {day} (mod 7 = {day % 7}) not in windows {sorted(d['windows'])}")
            if pkg not in d["pkgs"]:
                viol.append(f"{did}: does not run {pkg}")
            else:
                try:
                    vt = V(ver)
                except Exception:
                    viol.append(f"{did}/{pkg}: bad version {ver!r}")
                    continue
                if vt not in self.releases.get(pkg, ()):
                    viol.append(f"{did}/{pkg}: {ver} not released")
                if not vt > d["pkgs"][pkg]:
                    viol.append(f"{did}/{pkg}: {ver} not newer than running {S(d['pkgs'][pkg])}")
            if (did, pkg) in seen:
                viol.append(f"duplicate upgrade {did}/{pkg}")
            seen.add((did, pkg))
        if len(ups) < slots:
            for (did, aid) in sorted(self.exp):
                d = self.deps[did]
                pkg = self.adv[aid]["package"]
                if day % 7 not in d["windows"] or (did, pkg) in seen:
                    continue
                c = self.closers(did, aid)
                if c:
                    viol.append(f"rule 4: only {len(ups)}/{slots} upgrades but {did}/{pkg} -> "
                                f"{S(c[0])} would close {aid}")
                    if len(viol) > 20:
                        break
        return viol

    def baseline_plan(self, day, slots):
        """The section 14 starting policy, as a set of (deployment, package, version)."""
        cand = []
        for (did, aid) in self.exp:
            if day % 7 not in self.deps[did]["windows"]:
                continue
            c = self.closers(did, aid)
            if c:
                cand.append((-self.weight(did, aid, day), did, aid, c[0]))
        cand.sort()
        plan, used = [], set()
        for _w, did, aid, v in cand:
            if len(plan) >= slots:
                break
            pkg = self.adv[aid]["package"]
            if (did, pkg) in used:
                continue
            used.add((did, pkg))
            plan.append((did, pkg, S(v)))
        return set(plan)


def fetch_all_exposures(c, token, limit=500, dep=None, max_pages=10000):
    """Walk GET /exposures with after/has_more. Returns (list, problems)."""
    out, problems, after = [], [], None
    for _ in range(max_pages):
        q = {"limit": str(limit)}
        if dep is not None:
            q["deployment_id"] = dep
        if after is not None:
            q["after"] = after
        r = c.call("GET", "/exposures?" + urllib.parse.urlencode(q), token=token)
        if r.status != 200 or not isinstance(r.body, dict):
            problems.append(f"page after={after}: {r.short()}")
            return out, problems
        page = r.body.get("exposures")
        hm = r.body.get("has_more")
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
        last = page[-1]
        after = f"{last['deployment_id']}/{last['advisory_id']}"
    problems.append("too many pages")
    return out, problems


def diff_lists(got, exp, keyf=lambda e: (e.get("deployment_id"), e.get("advisory_id")), n=5):
    """Short human description of how two exposure lists differ ('' when equal)."""
    if got == exp:
        return ""
    gk = {keyf(e): e for e in got}
    ek = {keyf(e): e for e in exp}
    msgs = []
    missing = [k for k in ek if k not in gk]
    extra = [k for k in gk if k not in ek]
    if missing:
        msgs.append(f"missing {len(missing)} e.g. {missing[:n]}")
    if extra:
        msgs.append(f"unexpected {len(extra)} e.g. {extra[:n]}")
    wrong = [(k, gk[k], ek[k]) for k in ek if k in gk and gk[k] != ek[k]]
    for k, g, e in wrong[:n]:
        fields = {f: (g.get(f), e.get(f)) for f in set(g) | set(e) if g.get(f) != e.get(f)}
        msgs.append(f"{k}: got/expected {fields}")
    if not msgs and [keyf(e) for e in got] != [keyf(e) for e in exp]:
        msgs.append("same items, wrong order")
    if not msgs:
        msgs.append("lists differ (duplicates?)")
    return "; ".join(msgs)
