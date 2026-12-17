#!/usr/bin/env python3
"""s2_selftest.py - checks the Verifier's own oracle (s2lib) against the tables written from the
spec text (s2_tables), before the oracle is used to judge a service. No service needed.

  python3 verify/checks/s2_selftest.py      -> prints failures, exit 1 if any
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s2lib import ECOS, parse, cmpv, gen_version, respell, Model2, Ver  # noqa: E402
from s2_tables import VALID, INVALID, ORDER, long_versions  # noqa: E402

bad = []
for eco in ECOS:
    for t in VALID[eco]:
        if parse(eco, t) is None:
            bad.append(f"{eco} valid rejected: {t!r}")
    for t in INVALID[eco]:
        if parse(eco, t) is not None:
            bad.append(f"{eco} invalid accepted: {t!r}")
    for a, b, want in ORDER[eco]:
        got = cmpv(eco, a, b)
        if got != want:
            bad.append(f"{eco} order {a!r} vs {b!r}: want {want} got {got}")
        if cmpv(eco, b, a) != -want:
            bad.append(f"{eco} order not antisymmetric {a!r} {b!r}")
for eco, t, ok in long_versions():
    if (parse(eco, t) is not None) != ok:
        bad.append(f"{eco} length {len(t)} valid={ok} mismatch")
# generators produce valid versions; respellings are the same version; order is transitive
rnd = random.Random(7)
for eco in ECOS:
    vs = [gen_version(eco, rnd) for _ in range(300)]
    for v in vs:
        if parse(eco, v) is None:
            bad.append(f"{eco} generator made invalid {v!r}")
        r = respell(eco, v, rnd)
        if r is not None and cmpv(eco, v, r) != 0:
            bad.append(f"{eco} respell {v!r} -> {r!r} not same")
    sample = vs[:60]
    for a in sample:
        for b in sample:
            for c in sample[:15]:
                if cmpv(eco, a, b) <= 0 and cmpv(eco, b, c) <= 0 and cmpv(eco, a, c) > 0:
                    bad.append(f"{eco} not transitive {a} {b} {c}")
# slot counting example from the spec
m = Model2({"deployments": [{"deployment_id": f"d{i}", "team_id": "t", "criticality": 1, "windows": [0]}
                            for i in range(1, 6)]})
ups = [("d1", "heron", "libz", Ver("heron", "2.0")), ("d2", "heron", "libz", Ver("heron", "2.0.0")),
       ("d3", "heron", "libz", Ver("heron", "2.0")), ("d4", "heron", "libz", Ver("heron", "2.1")),
       ("d5", "crane", "libz", Ver("crane", "2.0"))]
if m.slots_used(ups) != 3:
    bad.append(f"slot example: {m.slots_used(ups)} != 3")
if m.slots_used([("d1", "plain", "a", Ver("plain", "1.0.0")), ("d2", "plain", "a", Ver("plain", "1.0.0"))]) != 2:
    bad.append("plain upgrades must take a slot each")
for b in bad:
    print("SELFTEST FAIL", b)
print(f"selftest: {len(bad)} failures")
sys.exit(1 if bad else 0)
