"""s3_fake.py - an in-process stand-in for a stage-3 service, built on the Verifier's own model (s3lib).

Only for checking the Verifier's check scripts themselves (plumbing, no crashes) before a stage-3 build
exists: `s3_ac.py --fake`. It is never evidence about the product: it agrees with the oracle by
construction, validates almost nothing, and plans with the oracle's starting policy.
"""
import base64
import json
import pickle
import threading
import urllib.parse

from s1lib import R
from s3lib import Model3, Ver, parse


class FakeClient:
    def __init__(self):
        self.m = None
        self.callers = {}
        self.idem = {}
        self.errors = []
        self.lat = {}
        self.lock = threading.RLock()

    def health_wait(self, limit_s=60.0):
        return 0.0

    def latency_table(self):
        return []

    @staticmethod
    def r(status, body=None, method="", path=""):
        text = "" if body is None else json.dumps(body, separators=(",", ":"))
        return R(status, body, text, 0.1, method, path)

    def err(self, status, code):
        return self.r(status, {"error": {"code": code, "message": code}})

    def call(self, method, path, body=None, token=None, key=None, raw=None, auth=None, headers=None, timeout=None):
        with self.lock:
            return self._call(method, path, body, token, key, raw)

    def _call(self, method, path, body, token, key, raw):
        if raw is not None:
            try:
                body = json.loads(raw)
            except ValueError:
                return self.err(422, "validation_failed")
        u = urllib.parse.urlparse(path)
        parts = [urllib.parse.unquote(p) for p in u.path.strip("/").split("/")]
        qs = dict(urllib.parse.parse_qsl(u.query, keep_blank_values=True))
        if parts == ["health"]:
            return self.r(200, {})
        if parts == ["_test", "reset"]:
            self.m = Model3(body)
            self.callers = {body["feed_token"]: "feed", body["scanner_token"]: "scanner", body["ops_token"]: "ops"}
            for t in body["teams"]:
                self.callers[t["token"]] = t["team_id"]
            self.idem = {}
            return self.r(204)
        if parts == ["_test", "export"]:
            blob = base64.b64encode(pickle.dumps((self.m, self.callers, self.idem))).decode()
            return self.r(200, {"blob": blob, "n": 1})
        if parts == ["_test", "import"]:
            try:
                doc = json.loads(raw)
                assert doc["n"] == 1
                self.m, self.callers, self.idem = pickle.loads(base64.b64decode(doc["blob"]))
            except Exception:
                return self.err(422, "validation_failed")
            return self.r(204)
        who = self.callers.get(token)
        if who is None:
            return self.err(401, "unauthenticated")
        if method == "GET":
            return self.get(who, parts, qs)
        k = (who, key)
        if k in self.idem:
            p0, b0, r0 = self.idem[k]
            return r0 if (p0, b0) == (u.path, body) else self.err(409, "idempotency_key_reuse")
        rr = self.post(who, parts, body)
        self.idem[k] = (u.path, body, rr)
        return rr

    def asof(self, qs):
        if "as_of" not in qs:
            return None, None
        v = qs["as_of"]
        if not v.isdigit() or int(v) > self.m.H or int(v) < self.m.floor:
            return None, self.err(422, "validation_failed")
        return int(v), None

    def get(self, who, parts, qs):
        m = self.m
        team = None if who == "ops" else who
        if parts == ["exposures"]:
            try:
                limit = int(qs.get("limit", "100"))
            except ValueError:
                return self.err(422, "validation_failed")
            if not 1 <= limit <= 500:
                return self.err(422, "validation_failed")
            d, e = self.asof(qs)
            if e:
                return e
            mm = m if d is None else m.at(d)
            dep = qs.get("deployment_id")
            if dep is not None and (dep not in m.deps or (team and m.deps[dep]["team"] != team)):
                return self.err(404, "not_found")
            rows = mm.exposures3(team=team, dep=dep, eco=qs.get("ecosystem"), day=d)
            if "after" in qs:
                a, b = qs["after"].split("/", 1)
                rows = [x for x in rows if (x["deployment_id"], x["advisory_id"]) > (a, b)]
            return self.r(200, {"exposures": rows[:limit], "has_more": len(rows) > limit})
        if parts == ["summary"]:
            if who != "ops":
                return self.err(403, "forbidden")
            d, e = self.asof(qs)
            if e:
                return e
            return self.r(200, (m if d is None else m.at(d)).summary3(day=d))
        if len(parts) == 2 and parts[0] == "deployments":
            did = parts[1]
            if did not in m.deps or (team and m.deps[did]["team"] != team):
                return self.err(404, "not_found")
            d, e = self.asof(qs)
            if e:
                return e
            return self.r(200, {"deployment": (m if d is None else m.at(d)).deployment_view(did)})
        if len(parts) == 2 and parts[0] == "advisories":
            if parts[1] not in m.adv:
                return self.err(404, "not_found")
            return self.r(200, {"advisory": m.advisory_view(parts[1])})
        return self.err(404, "not_found")

    def post(self, who, parts, b):
        m = self.m
        day = b.get("day") if isinstance(b, dict) else None
        if not isinstance(day, int):
            return self.err(422, "validation_failed")
        if parts == ["releases"]:
            eco = b.get("ecosystem", "plain")
            rq = b.get("requires", [])
            if not isinstance(rq, list) or parse(eco, b["version"]) is None or \
                    any(x.get("package") == b["package"] for x in rq if isinstance(x, dict)):
                return self.err(422, "validation_failed")
            if day < m.H:
                return self.err(409, "stale_time")
            if m.released(eco, b["package"], Ver(eco, b["version"])):
                return self.err(409, "already_released")
            m.ev_release(eco, b["package"], b["version"], day, rq)
            return self.r(201, m.release_view(eco, b["package"], b["version"], day, rq))
        if day < m.H:
            return self.err(409, "stale_time")
        if parts == ["advisories"]:
            eco = b.get("ecosystem", "plain")
            m.ev_advisory(b["advisory_id"], eco, b["package"], b["ranges"], b["severity"], b["likelihood"], day)
            return self.r(201, {"advisory": m.advisory_view(b["advisory_id"])})
        if len(parts) == 3 and parts[0] == "advisories":
            if m.adv[parts[1]]["exploited"] is not None:
                return self.err(409, "already_exploited")
            m.ev_exploited(parts[1], day)
            return self.r(200, {"advisory": m.advisory_view(parts[1])})
        if len(parts) == 3 and parts[2] == "scans":
            m.ev_scan(parts[1], day, b["packages"])
            return self.r(200, {"deployment": m.deployment_view(parts[1])})
        if len(parts) == 3 and parts[2] == "changes":
            m.ev_change(parts[1], day, b.get("criticality"), b.get("windows"))
            return self.r(200, {"deployment": m.deployment_view(parts[1])})
        if parts == ["yanks"]:
            eco = b.get("ecosystem", "plain")
            rel = m.released(eco, b["package"], Ver(eco, b["version"]))
            if rel is None:
                return self.err(409, "unknown_release")
            if m.is_yanked(eco, b["package"], rel):
                return self.err(409, "already_yanked")
            t = m.ev_yank(eco, b["package"], b["version"], day)
            return self.r(200, {"yank": {"ecosystem": eco, "package": b["package"], "version": t, "day": day}})
        if parts == ["freezes"]:
            m.ev_freeze(b["deployment_id"], b["from"], b["until"], day)
            return self.r(201, {"freeze": b})
        if parts == ["tokens"]:
            m.ev_day(day)
            return self.r(200, {"token": {"team_id": b["team_id"], "day": day}})
        if parts == ["plans"]:
            if day in m.plans:
                return self.err(409, "already_planned")
            ups = m.start_plan3(day, b["slots"])[0] if len(m.exp) < 2000 else set()
            body = {"plan": {"day": day, "slots": b["slots"], "upgrades": [
                {"deployment_id": d, "ecosystem": e, "package": p, "version": v} for d, e, p, v in sorted(ups)]}}
            m.ev_plan(day, body)
            return self.r(201, body)
        return self.err(404, "not_found")
