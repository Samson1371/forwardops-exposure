#!/usr/bin/env python3
"""s3_selftest.py - the stage-3 oracle (s3lib) against the examples stage-3.md states (no service).

Checks: the spec's rule-4 example (3 slots: {api 2.0.0, worker 2.0.0, libz 1.1.0}; 2 slots: none; never
libz 2.0.0 with worker 2.0.0), the spec's via example, a requirement cycle (via []), as_of replay.
"""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s3lib import Model3, Ver  # noqa: E402

FAILS = []


def check(what, cond, got=""):
    print(("PASS " if cond else "FAIL ") + what + ("" if cond else f" | got {got}"))
    if not cond:
        FAILS.append(what)


def R(p, lo, hi):
    return {"package": p, "range": {"introduced": lo, "fixed": hi}}


def body():
    return {"teams": [{"team_id": "t1", "token": "x"}], "feed_token": "f", "scanner_token": "s", "ops_token": "o",
            "deployments": [{"deployment_id": "d1", "team_id": "t1", "criticality": 3, "windows": [0, 1, 2, 3, 4, 5, 6]},
                            {"deployment_id": "d2", "team_id": "t1", "criticality": 2, "windows": [0, 1, 2, 3, 4, 5, 6]}]}


def spec_world():
    m = Model3(body())
    for v in ("1.0.0", "1.1.0", "2.0.0"):
        m.ev_release("wren", "libz", v, 0)
    m.ev_release("wren", "api", "1.0.0", 0, [R("libz", None, "1.1.0")])
    m.ev_release("wren", "worker", "1.0.0", 0, [R("libz", None, "1.1.0")])
    m.ev_release("wren", "api", "2.0.0", 0, [R("libz", "1.1.0", None)])
    m.ev_release("wren", "worker", "2.0.0", 0, [R("libz", "1.1.0", "2.0.0")])
    m.ev_scan("d1", 1, [{"ecosystem": "wren", "package": p, "version": "1.0.0"} for p in ("libz", "api", "worker")])
    m.ev_advisory("A", "wren", "libz", [{"introduced": None, "fixed": "1.1.0"}], 95, 100, 2)
    return m


def cross_check_via(n=300):
    """Optional: compare via_of with the job simulator's tops() on random graphs (S3_TESTS=<dir of world_3.py>)."""
    tests = os.environ.get("S3_TESTS")
    if not tests:
        print("SKIP via cross-check (S3_TESTS not set)")
        return
    import random
    sys.path.insert(0, tests)
    import world_3
    rnd = random.Random(7)
    bad = 0
    for _ in range(n):
        m = Model3(body())
        names = rnd.sample(["a", "b", "c", "d", "e", "f", "g"], rnd.randint(1, 7))
        for x in names:
            rq = [R(y, None, None) for y in rnd.sample([z for z in "abcdefgh" if z != x], rnd.randint(0, 3))]
            m.ev_release("wren", x, "1.0.0", 0, rq)
        m.ev_scan("d1", 1, [{"ecosystem": "wren", "package": x, "version": "1.0.0"} for x in names])
        running = {f"wren/{x}": "1.0.0" for x in names}
        needs = lambda k, v: [(f"wren/{n}", r) for n, r in m.needs("wren", k.split("/")[1], Ver("wren", v))]  # noqa
        want = world_3.tops(running, needs)
        got = {f"{e}/{p}": v for (e, p), v in m.via_of("d1").items()}
        bad += got != want
    check(f"via_of == world_3.tops on {n} random graphs", bad == 0, f"{bad} differ")


def main():
    m = spec_world()
    s = m.closing_sets("d1", "A", [], 3, want_all=True)
    got = [sorted((x[2], x[3].text) for x in st) for st in s]
    check("spec example, 3 slots: the one closing set", got == [[("api", "2.0.0"), ("libz", "1.1.0"),
                                                                 ("worker", "2.0.0")]], got)
    check("spec example, 2 slots: no set", m.closing_sets("d1", "A", [], 2) == [])
    check("spec example: via of libz", m.exposures3()[0]["via"] == ["api", "worker"], m.exposures3())
    bad = [("d1", "wren", "libz", Ver("wren", "2.0.0")), ("d1", "wren", "api", Ver("wren", "2.0.0")),
           ("d1", "wren", "worker", Ver("wren", "2.0.0"))]
    check("libz 2.0.0 with worker 2.0.0 breaks rule 3", bool(m.req_problems("d1", bad)))
    j = lambda ups: [{"deployment_id": d, "ecosystem": e, "package": p, "version": v.text} for d, e, p, v in ups]  # noqa
    good = [("d1", "wren", "libz", Ver("wren", "1.1.0"))] + bad[1:]
    check("good plan, 3 slots: no violation", m.check_plan3(3, 3, j(good)) == [], m.check_plan3(3, 3, j(good)))
    check("empty plan, 3 slots: rule 4", any(x.startswith("rule 4") for x in m.check_plan3(3, 3, [])))
    check("empty plan, 2 slots: legal", m.check_plan3(3, 2, []) == [], m.check_plan3(3, 2, []))
    check("bad plan: rule 3", any(x.startswith("rule 3") for x in m.check_plan3(3, 3, j(bad))))
    sp, amb = m.start_plan3(3, 3)
    check("start policy, 3 slots", sp == {("d1", "wren", "libz", "1.1.0"), ("d1", "wren", "api", "2.0.0"),
                                          ("d1", "wren", "worker", "2.0.0")} and not amb, (sp, amb))
    check("start policy, 2 slots: empty", m.start_plan3(3, 2)[0] == set(), m.start_plan3(3, 2))
    # cycle: a <-> b, both run; then a top c requiring a
    m = Model3(body())
    m.ev_release("plain", "a", "1.0.0", 0, [R("b", None, None)])
    m.ev_release("plain", "b", "1.0.0", 0, [R("a", None, None)])
    m.ev_release("plain", "c", "1.0.0", 0, [R("a", None, None)])
    m.ev_scan("d1", 1, [{"package": "a", "version": "1.0.0"}, {"package": "b", "version": "1.0.0"}])
    check("cycle: via []", m.via_of("d1") == {("plain", "a"): [], ("plain", "b"): []}, m.via_of("d1"))
    m.ev_scan("d1", 2, [{"package": p, "version": "1.0.0"} for p in "abc"])
    check("cycle + top c", m.via_of("d1") == {("plain", "a"): ["c"], ("plain", "b"): ["c"], ("plain", "c"): ["c"]},
          m.via_of("d1"))
    # as_of replay
    m.ev_advisory("X", "plain", "a", [{"introduced": None, "fixed": "2.0.0"}], 95, 1, 3)
    m.ev_scan("d1", 5, [{"package": "b", "version": "1.0.0"}])
    m.ev_scan("d1", 8, [{"package": "a", "version": "1.0.0"}])
    check("as_of 4 shows the exposure opened day 3", [e["opened_day"] for e in m.at(4).exposures3(day=4)] == [3])
    check("as_of 5 shows none", m.at(5).exposures3(day=5) == [])
    check("as_of 8 shows the reopened one", [(e["opened_day"], e["fix_by"]) for e in m.at(8).exposures3(day=8)]
          == [(8, 15)], m.at(8).exposures3(day=8))
    cross_check_via()
    print("selftest", "FAIL" if FAILS else "PASS")
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
