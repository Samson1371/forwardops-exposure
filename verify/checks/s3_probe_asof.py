#!/usr/bin/env python3
"""s3_probe_asof.py - reproduce an as_of upper-bound mismatch: replays s3_ac's random world for a seed
and a number of steps, logging every POST (path, day, status), then compares the summary's day without
as_of with which as_of values are accepted.

Usage (WSL): ~/harness-venv/bin/python verify/checks/s3_probe_asof.py --base URL --seed 3 --steps 11
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s1lib import Client, Rec  # noqa: E402
import s3_ac  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:18090")
    ap.add_argument("--seed", type=int, default=3)
    ap.add_argument("--steps", type=int, default=11)
    a = ap.parse_args()
    c = Client(a.base)
    log = []
    orig = s3_ac.Ctx3.post

    def post(self, path, body, who, k=None, nokey=False, raw=None):
        r = orig(self, path, body, who, k=k, nokey=nokey, raw=raw)
        log.append((path, who, (body or {}).get("day") if isinstance(body, dict) else None, r.status,
                    r.code() or ""))
        return r
    s3_ac.Ctx3.post = post
    rec = Rec()
    ctx = s3_ac.random_world3(c, rec, a.seed, a.steps)
    for row in log:
        if row[2] is not None and row[2] > 0:
            print("POST", *row)
    print("model highest accepted day", ctx.m.H)
    print("GET /summary ->", ctx.get("/summary").short())
    for d in range(max(0, ctx.m.H - 5), ctx.m.H + 2):
        print(f"GET /summary?as_of={d} ->", ctx.get(f"/summary?as_of={d}").short()[:160])


if __name__ == "__main__":
    main()
