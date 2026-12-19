#!/usr/bin/env python3
"""obj_world.py - estimate a loss objective with the job's own world simulator.

Usage (WSL):
  ~/harness-venv/bin/python verify/checks/obj_world.py --tests <dir with world_N.py, held.py> \
      --world world_1 --stage 1 --start http://127.0.0.1:8081 --mine http://127.0.0.1:8080 \
      --seeds 1,2,3,4,5,11,12,13,14,15

For each seed: plays World(make_quarter(seed), Http(url), stage) against the starting-policy
service and against the service under test, audits both, and prints start loss, own loss and
held.quarter_score(own, start). A WorldError (rule break, wrong report, slow reply) scores 0.
"""
import argparse
import importlib
import statistics
import sys
import time


TIMES = {}   # label -> {endpoint: [seconds]}: every request the world makes (wrapping Http._timed, no change)


def timed_http(world, url, label):
    class TimedHttp(world.Http):
        def _timed(self, method, path, **kwargs):
            t = time.monotonic()
            try:
                return super()._timed(method, path, **kwargs)
            finally:
                ep = method + " " + ("/plans" if path.startswith("/plans") else
                                     "/deployments/{id}/scans" if path.endswith("/scans") else path.split("?")[0])
                TIMES.setdefault(label, {}).setdefault(ep, []).append(time.monotonic() - t)
    return TimedHttp(url)


def play(world, url, seed, stage, profile=None, label=None):
    q = world.make_quarter(seed) if profile is None else world.make_quarter(seed, profile=profile)
    w = world.World(q, timed_http(world, url, label) if label else world.Http(url), stage)
    t0 = time.time()
    res = w.play()
    world.audit(w)
    return res.loss, time.time() - t0


def time_report():
    print("\n| service | endpoint | n | median ms | p95 ms | max ms |\n|---|---|---|---|---|---|")
    for label in sorted(TIMES):
        for ep, v in sorted(TIMES[label].items()):
            v = sorted(v)
            print(f"| {label} | {ep} | {len(v)} | {statistics.median(v) * 1000:.1f} | "
                  f"{v[min(len(v) - 1, int(len(v) * 0.95))] * 1000:.1f} | {v[-1] * 1000:.1f} |")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tests", required=True)
    ap.add_argument("--world", default="world_1")
    ap.add_argument("--stage", type=int, default=1)
    ap.add_argument("--start", required=True)
    ap.add_argument("--mine", required=True)
    ap.add_argument("--seeds", default="1,2,3,4,5")
    ap.add_argument("--profiles", default="", help="comma list, e.g. standard,shared,staggered (world_3)")
    ap.add_argument("--times", action="store_true", help="record and print per-endpoint request times")
    a = ap.parse_args()
    sys.path.insert(0, a.tests)
    world = importlib.import_module(a.world)
    held = importlib.import_module("held")
    scores = []
    profiles = [p for p in a.profiles.split(",") if p] or [None]
    print("| seed | profile | start loss | own loss | score | note |\n|---|---|---|---|---|---|")
    for s, prof in [(int(x), p) for p in profiles for x in a.seeds.split(",")]:
        note = ""
        try:
            start, ts = play(world, a.start, s, a.stage, prof, label="start policy" if a.times else None)
        except Exception as e:  # the baseline itself failing is reported, not scored
            print(f"| {s} | {prof} | error | | | start policy: {type(e).__name__}: {str(e)[:200]} |", flush=True)
            continue
        try:
            mine, tm = play(world, a.mine, s, a.stage, prof, label="service (default)" if a.times else None)
            sc = held.quarter_score(mine, start)
            note = f"{ts:.0f}s / {tm:.0f}s"
        except Exception as e:
            mine, sc = "error", 0.0
            note = f"{type(e).__name__}: {str(e)[:300]}"
        scores.append(sc)
        print(f"| {s} | {prof} | {start} | {mine} | {sc} | {note} |", flush=True)
    if scores:
        print(f"\nmean score {statistics.mean(scores):.1f} over {len(scores)} seeds, "
              f"min {min(scores)}, zero-score seeds {sum(1 for x in scores if x == 0)}")
    if a.times:
        time_report()


if __name__ == "__main__":
    main()
