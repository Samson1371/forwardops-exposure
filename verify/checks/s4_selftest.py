#!/usr/bin/env python3
"""s4_selftest.py - the stage-4 oracle (s4lib.Model4) against hand-worked cases from stage-4.md (no service)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s4lib import Model4  # noqa: E402

BODY = {"teams": [{"team_id": "t1", "token": "a"}],
        "deployments": [{"deployment_id": d, "team_id": "t1", "criticality": 2, "windows": [0, 1, 2, 3, 4, 5, 6]}
                        for d in ("d1", "d2")],
        "feed_token": "f", "scanner_token": "s", "ops_token": "o"}
FAILS = []


def eq(what, got, want):
    if got != want:
        FAILS.append(f"{what}: got {got!r} want {want!r}")


def pk(v):
    return [{"ecosystem": "wren", "package": "libz", "version": v}]


def row(m, did="d1", **kw):
    s = m.view(**kw)
    return [(e["opened_day"], e["fix_by"], e["version"], e["exploited"], e["overdue"], e["accepted_until"])
            for e in s.exposures4() if e["deployment_id"] == did]


m = Model4(BODY)
for v in ("1.0.0", "1.2.0", "2.0.0"):
    m.ev_release("wren", "libz", v, 0)
m.ev_scan("d1", 10, pk("2.0.0"))                                   # #1
m.ev_advisory("A", "wren", "libz", [{"introduced": None, "fixed": "1.5.0"}], 50, 1, 12)   # #2
m.ev_day(15)                                                        # #3
m.ev_scan("d1", 13, pk("1.2.0"))                                    # #4 late
eq("now: late scan of 13 is d1's latest moment", row(m), [(13, 103, "1.2.0", False, False, None)])
eq("as_of 12 none", row(m, as_of=12), [])
eq("(13, 14) not yet known", row(m, as_of=13, known=14), [])
eq("(13, 15) known", row(m, as_of=13, known=15), [(13, 103, "1.2.0", False, False, None)])
m.ev_amend("A", 17, None, 95)                                        # severity 95 from day 17
eq("as_of 16 fix_by by severity 50", row(m, as_of=16), [(13, 103, "1.2.0", False, False, None)])
eq("as_of 17 fix_by by severity 95 (20)", row(m, as_of=17), [(13, 20, "1.2.0", False, False, None)])
m.ev_day(21)
eq("now day 21: overdue", row(m), [(13, 20, "1.2.0", False, True, None)])
m.ev_accept("d1", "A", 21, 30)
eq("accepted: not overdue, accepted_until 30", row(m), [(13, 20, "1.2.0", False, False, 30)])
eq("as_of 20 (fix_by 20, not yet overdue, acceptance from 21)", row(m, as_of=20),
   [(13, 20, "1.2.0", False, False, None)])
eq("as_of 21 summary risk 0", m.view(as_of=21).summary4()["risk"], 0)
m.ev_exploited("A", 22, 14)
eq("as_of 13 exploited false", row(m, as_of=13)[0][3], False)
eq("as_of 14 exploited true (since 14)", row(m, as_of=14)[0][3], True)
eq("(14, 21) exploited false (flag of 22 unknown)", row(m, as_of=14, known=21)[0][3], False)
m.ev_scan("d1", 18, pk("2.0.0"))                                    # late: safe from 18
eq("now closed: the late scan of 18 is later than 13", row(m), [])
eq("as_of 17 still exposed", row(m, as_of=17)[0][0], 13)
m.ev_scan("d1", 22, pk("1.0.0"))
eq("reopened at 22: new exposure, still accepted (A29)", row(m), [(22, 29, "1.0.0", True, False, 30)])
m.ev_amend("A", 22, [{"introduced": "1.1.0", "fixed": None}], None)
eq("ranges amended at 22: 1.0.0 outside -> closed", row(m), [])
m.ev_scan("d2", 22, pk("2.0.0"))
eq("d2 2.0.0 inside new ranges -> opened 22", row(m, "d2"), [(22, 29, "2.0.0", True, False, None)])
m.ev_withdraw("A", 22)
eq("withdrawn: nothing", row(m, "d2"), [])
eq("as_of 21: closed by the late scan of 18", row(m, as_of=21), [])
eq("(17, 17) known: severity 95, no acceptance yet", row(m, as_of=17, known=17), [(13, 20, "1.2.0", False, False, None)])
eq("scan window: 8 ok at H 22", m.scan_ok_day(8), True)
eq("scan window: 7 refused at H 22", m.scan_ok_day(7), False)
s = m.view()
eq("advisory view", (s.advisory_view("A")["amended_day"], s.advisory_view("A")["withdrawn_day"],
                     s.advisory_view("A")["exploited_day"], s.advisory_view("A")["severity"]), (22, 22, 14, 95))
eq("deployment d1 last_scan_day = highest", s.deployment_view("d1")["last_scan_day"], 22)

# the incremental "now" view (late scans rebuild one deployment) == a fresh replay, on random request streams
import random  # noqa: E402


def views_equal(mm):
    a, b = mm.now(), mm.full_view(None, None)
    return (a.exposures4() == b.exposures4() and a.summary4() == b.summary4() and
            all(a.deployment_view(d) == b.deployment_view(d) for d in a.deps) and
            all(a.advisory_view(x) == b.advisory_view(x) for x in a.adv))


BODY5 = dict(BODY, deployments=[{"deployment_id": f"d{i}", "team_id": "t1", "criticality": 1 + i % 5,
                                 "windows": [0, 1, 2, 3, 4, 5, 6]} for i in range(6)])
VERS = ["1.0.0", "1.1.0", "1.2.0", "1.5.0", "2.0.0", "2.1.0"]
for seed in range(30):
    rnd = random.Random(seed)
    mm = Model4(BODY5)
    for p in ("libz", "core"):
        for v in VERS:
            mm.ev_release("wren", p, v, 0)
    day, n = 0, 0
    for step in range(150):
        day += rnd.choice([0, 0, 1, 2])
        op = rnd.random()
        did = f"d{rnd.randrange(6)}"
        if op < 0.3:
            mm.ev_scan(did, day, [{"ecosystem": "wren", "package": p, "version": rnd.choice(VERS)}
                                  for p in rnd.sample(["libz", "core"], rnd.randint(0, 2))])
        elif op < 0.5:
            mm.ev_scan(did, max(0, mm.H - rnd.randint(0, 14)),
                       [{"ecosystem": "wren", "package": "libz", "version": rnd.choice(VERS)}])
        elif op < 0.6:
            n += 1
            i, j = sorted(rnd.sample(range(len(VERS)), 2))
            mm.ev_advisory(f"A{n}", "wren", rnd.choice(["libz", "core"]),
                           [{"introduced": rnd.choice([None, VERS[i]]), "fixed": VERS[j]}], rnd.randint(0, 100), 1,
                           day)
        elif op < 0.7 and n:
            aid = f"A{rnd.randint(1, n)}"
            if mm.now().adv[aid]["withdrawn"] is None:
                i, j = sorted(rnd.sample(range(len(VERS)), 2))
                mm.ev_amend(aid, day, rnd.choice([None, [{"introduced": VERS[i], "fixed": VERS[j]}]]),
                            rnd.randint(0, 100))
        elif op < 0.75 and n:
            aid = f"A{rnd.randint(1, n)}"
            if mm.now().adv[aid]["withdrawn"] is None:
                mm.ev_withdraw(aid, day)
        elif op < 0.85 and n:
            aid = f"A{rnd.randint(1, n)}"
            a_ = mm.now().adv[aid]
            if a_["exploited"] is None and a_["withdrawn"] is None:
                mm.ev_exploited(aid, day, rnd.choice([None, rnd.randint(a_["published"], day)]))
        elif op < 0.95 and mm.now().exp:
            k = rnd.choice(sorted(mm.now().exp))
            mm.ev_accept(k[0], k[1], day, day + rnd.randint(0, 9))
        else:
            mm.ev_day(day)
        if step % 7 == 0 and not views_equal(mm):
            FAILS.append(f"seed {seed} step {step}: incremental now != fresh replay")
            break

print("FAIL\n" + "\n".join(FAILS) if FAILS else "s4_selftest: all oracle cases pass")
sys.exit(1 if FAILS else 0)
