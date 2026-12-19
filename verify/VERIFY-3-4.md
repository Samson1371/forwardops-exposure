# VERIFY stage 3, attempt 4: PASS

Commit: `36ecd466828b1cc1f9138c4c022a4012ae8afdc5`, folder `stage-3/`. ACs come from PLAN.md with both rulings applied:
AC-3.1..AC-3.15, AC-3.16a/b/c (4549611, then 6d1d531: the starting policy is held to family (1) only), AC-3.17,
AC-3.18 and OBJ-3.1. The working tree at HEAD (36ecd46) was clean in the stage folders when the round started. Every
image is built by `svc.sh` from a clean clone checked out at 36ecd46 (`df-verify-stage-3:36ecd46`). Since 1bea43c,
only `stage-3/` changed (RUN.md, package.json, src/app.js, policy.js, requirements.js, server.js, state.js, warmup.js,
tests). New behaviour: planner state kept between plans, preparation between requests, and /summary cached between
requests.

## 1. The job's checks

The isolated mode decides the verdict.

```
python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 3 --mode isolated \
  --out /mnt/c/Users/bradl/band/band-work/checks/ver-s3-04-iso
  stage 1: pass
  stage 2: pass
  stage 3: pass
highest contiguous stage: 3
claimed stage: 3 on the shipped checks
```

report.json: revision 36ecd46, mode isolated, claimed_stage 3. Stage logs: stage 1, 8 passed; stage 2, 12 passed; stage 3,
6 passed; nothing failed or skipped. The next stage's probe ran; I read only the claimed-stage line. Output:
`verify/out/harness-3-4.txt`, `verify/out/harness-3-4-report.json`.

Repository check: 1 problem, "stage-3/ has no room-3.json" (ignored: the human adds it). Output: `verify/out/repocheck-3-4.txt`.

## 2. Own checks

`bash verify/checks/s3_run.sh 36ecd46 EXPOSURE_POLICY=baseline verify/out/s3-4` built `df-verify-stage-3:36ecd46`,
`df-verify-stage-2:aee8174` and `df-verify-stage-1:c53f4fc`. All containers ran with `--cpus 2 --memory 3g`, one
heavy run at a time. Driver output: `verify/out/s3-4-run.txt`.

| Script | Result | File (`verify/out/s3-4/` unless named) |
|---|---|---|
| `s3_selftest.py` | PASS | `selftest.log` |
| `s1_ac.py --stage2-compat --stage3-compat` | 830 PASS, 0 FAIL, 6 NOTE | `s1_ac_compat.md` |
| `s2_ac.py --stage3-compat` | 569 PASS, 0 FAIL, 2 NOTE | `s2_ac_compat.md` |
| `s2_dash.py` | 33 PASS, 0 FAIL | `s2_dash.md` |
| `s3_ac.py`, all groups | 499 PASS, 0 FAIL | `s3_ac.md` |
| `s3_load.py` run 1 (seed 13, SIGKILL), default policy | 30 PASS, 0 FAIL | `s3_load.md` |
| `s3_load.py` run 2 (seed 29, 5 exports, SIGKILL), default policy | 30 PASS, 0 FAIL | `s3_load_run2.md` |
| `s3_load.py` run 3 (seed 13, 20 exports, SIGKILL), default policy | 30 PASS, 0 FAIL | `s3_load_run3.md` |
| `s3_load.py` (seed 29, 5 exports, SIGKILL), `EXPOSURE_POLICY=baseline` | 30 PASS, 0 FAIL | `s3_load_baseline.md` |
| `s3_shapes.sh`, default policy: chains, fleets, dense, in flight | 322 PASS, 0 FAIL, 6 NOTE | `chain-weighted.md`, `fleet-*-weighted.md`, `dense*-weighted.md`, `conc-*-weighted.md`, `../s3-4-shapes.txt` |
| `s3_shapes.sh`, starting policy: chains, fleets (notes) | 238 PASS, 8 over 1 s (notes), 6 NOTE | `chain-baseline.md`, `fleet-*-baseline.md` |
| OBJ-3.1 with per-request times (`s3_obj.sh`, `obj_world.py --times`) | see section 6 | `obj-3-1.txt` |

The NOTEs are unchanged from attempts 2 and 3: stage-2 NOTEs, plus "rule-4 oracle stopped at its search cap" on the
chain shapes, whose answers are known by construction. Transport errors in the compat logs (31/19/14) are `/health`
polls during SIGKILL restarts; attempt 3 had 21/12/9 with the same row counts.

## 3. Family (2): requirement chains and fleets (AC-3.5, AC-3.6, AC-3.16b, AC-3.18)

`verify/checks/s3_chain.py --fleet D:V:A[:mode]` (run by `verify/checks/s3_shapes.sh`, container on :18092):
D deployments (20 teams, all windows), each running wren k, a1..a29 at 1.0.0. Every package has V newer versions,
and A advisories cover < 2.0.0 of k, a1, .... Modes:

- **dead**: each newer k/a_i requires the next package >= 2.0.0; a29's newer versions need a package not run. No set
  closes anything.
- **closes**: the same, but a29's newer versions require nothing.
- **lock**: 2.j.0 requires the next package in [2.j.0, 2.(j+1).0); a29 is free.
- **lastonly / firstonly**: lock, but only a29 2.(V-1).0 / 2.0.0 is free, so exactly one closing set per deployment.

Checks on each plan: 201; rule 3 on every upgraded deployment; slots used (distinct shared versions) ≤ slots. Rule 4:
- dead, or no set fits in the slots: an empty plan;
- slots 1,000: every deployment closes k (its whole-chain set still fits);
- smaller slots: not empty.

Every case is within the stated sizes: ≤ 300 deployments, 30 packages each, ≤ 3,000 releases with 1 requirement,
≤ 30 advisories, slots ≤ 1,000.

**Default policy (blocking), 300 deployments x 30 packages, 99 newer versions (3,000 releases):**

| Mode, advisories | slots 1000 | slots 30 | slots 5 | slots 4 | slots 2 |
|---|---|---|---|---|---|
| closes, 30 | 553 ms | 110 ms | 319 ms | 344 ms | 434 ms |
| closes, 5 (no set fits below 26 slots) | 329 ms | 43 ms | 145 ms (empty) | 135 ms (empty) | 126 ms (empty) |
| lock, 30 | 565 ms | 125 ms | 197 ms | 205 ms | 133 ms |
| lastonly, 30 | 457 ms | 147 ms | 145 ms | 104 ms | 99 ms |
| firstonly, 30 | 659 ms | 148 ms | 141 ms | 98 ms | 86 ms |
| dead, 30 | 306 ms | 184 ms | 139 ms | | |

Smaller fleets (default policy): 30 x 99 closes 125 / 26 / 162 / 94 / 91 ms; 300 x 20 closes 234 / 111 / 245 / 206 /
104 ms; 1 x 99 lock and lastonly ≤ 49 ms. Dead-end fleets 1:99:1, 1:99:30, 1:40:30, 1:40:1, 10:10:30, 30:10:30, 300:10:30
and 300:2:30: max 131 ms. N=29 chain shapes (dead, back, closes at slots 30/29/1000, pair, steps): max 18 ms. Every plan
is a correct 201 under the checks above (fleet close: 168 PASS; fleet dead: 54 PASS; chains: 24 PASS).

At attempt 3, the closes-30 row at slots 5/4/2 took 38.1 / 28.5 / 7.1 s, and closes-5 took 38.0 / 34.5 / 14.8 s. All are
now under 0.5 s.

**Starting policy (non-blocking notes under the second ruling):** chains and dead-end fleets max 86 ms. Closing fleets
of 300 x 99 with 30 advisories took 2,784 to 3,465 ms at slots 1,000 and 30 (8 plans: closes 2,955 / 2,841, lock
2,880 / 2,784, lastonly 3,020 / 3,465, firstonly 2,843 / 2,840) and 156 to 742 ms at slots 5/4/2. 300 x 99 with 5
advisories: max 794 ms. 300 x 20: max 722 ms. Every plan is a correct 201.

## 4. Family (3): dense random graphs (AC-3.5, AC-3.6, AC-3.16b/c)

`s3_chain.py --dense W`, my own generator of the family as the ruling states it: 300 deployments in 20 teams, all
windows; the same 30 wren packages at random versions below index 50; 100 versions per package (3,000 releases); every
release above the first requires 10 other packages, each in a range W versions wide at a random place; 600 advisories.
Each plan is checked for: 201; rule 3 on every upgrade; shared slots ≤ slots; rule 4 on 20 sampled exposures with my
exact search, capped at 20,000 candidate sets. Default policy, container on :18092.

| W, seed | slots 1000 | slots 30 | slots 5 | upgrades (slots used) |
|---|---|---|---|---|
| 5, 1 | 867 ms | 434 ms | 388 ms | 0 / 0 / 0 |
| 20, 1 | 554 ms | 543 ms | 640 ms | 0 / 0 / 0 |
| 50, 1 | 842 ms | 252 ms | 239 ms | 8,881 (212) / 51 (30) / 7 (5) |
| 50, 2 | 842 ms | 245 ms | 266 ms | 8,803 (271) / 62 (30) / 7 (5) |
| 50, 3 | 821 ms | 234 ms | 228 ms | 8,843 (235) / 50 (30) / 12 (5) |
| 50, 4 | 874 ms | 263 ms | 233 ms | 8,807 (262) / 71 (30) / 21 (5) |

- Rule 3 holds and slots stay within the limit on every plan (72 PASS).
- Rule 4: on W=50, every sampled search finished (240 samples over 4 seeds) and found no missed set. On W=5 and W=20 my
  search stopped at its cap on the samples (NOTE, as in attempt 3), so rule 4 is unverified there; every plan was empty,
  as both policies answered at attempt 3.
- At attempt 3 the same seed-1 rows took 3.1 to 41.1 s. Dense on the starting policy was not rerun (non-blocking under
  the second ruling; attempt 3: 7.4 s to more than 600 s).

## 5. In flight (AC-3.18, AC-3.16b)

`--conc`: one POST /plans and 49 reads (`/summary`, `/exposures?limit=50`, `/deployments/<first>`) sent together on the
slowest shapes, default policy:

| Shape | slots | of 50, at 1 s or more |
|---|---|---|
| fleet 300 x 99 closes, 30 advisories | 5 | 0 |
| fleet 300 x 99 closes, 5 advisories | 5 | 0 |
| dense W=20, seed 1 | 1,000 | 0 |
| dense W=50, seed 1 | 1,000 | 0 |

At attempt 3, 49 or 50 of 50 waited 42 to 44.5 s on these shapes.

## 6. Family (1): full-volume load and world_3 (AC-3.16a/b, AC-3.17)

Same stated volume as attempts 1 to 3: 3,000 releases with up to 10 requirements, 600 advisories, 300 x 30, 180 days, 50
in flight, 1,470 as_of reads. Each run used a fresh container.

| | Run 1 (seed 13) | Run 2 (seed 29) | Run 3 (seed 13, 20 exports) | Starting policy (seed 29) |
|---|---|---|---|---|
| `POST /plans` max (n=178) | 803.2 ms (p95 527) | 661.4 ms (p95 327) | 883.1 ms (p95 501) | 702.9 ms (p95 412) |
| `POST /deployments/{id}/scans` max | 701.7 ms (p95 312) | 724.9 ms (p95 257) | 737.3 ms (p95 314) | 751.0 ms (p95 393) |
| `POST /releases` max | 347.8 ms | 659.5 ms | 399.2 ms | **918.2 ms** |
| `GET /_test/export` max | 298.8 ms (of 3) | 157.9 ms (of 5) | 168.1 ms (of 20, median 108) | 119.2 ms (of 5) |
| GET exposures / summary / deployments max | 359 / 360 / 352 ms | 349 / 350 / 358 ms | 315 / 597 / 309 ms | 324 / 329 / 380 ms |
| `POST /_test/import` | 4,719 ms | 5,090 ms | 4,810 ms | 4,876 ms |
| `POST /_test/reset` max | 33.7 ms | < 1 s | 28.9 ms | < 1 s |
| SIGKILL restart: healthy after | 5.8 s | 5.6 s | 5.4 s | 5.7 s |
| model diffs, rule 3/4 violations, past reads changed | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| memory at the end | 252 MiB | 254 MiB | 250 MiB | 263 MiB |

Every request is under its limit in all four runs. Margin notes (not findings): `POST /releases` reached 918 ms on the
starting policy run, and the scans p95 is now 257 to 393 ms (attempt 3: about 106 ms). Both rose with this round's
preparation between requests.

## 7. OBJ-3.1 and world_3 per-request times (family (1), both policies)

`bash verify/checks/s3_obj.sh 36ecd46 EXPOSURE_POLICY=baseline <tests> 1,2,3` (output: `s3-4/obj-3-1.txt`). The plan code
changed this round, so I reran it. `obj_world.py --times` now wraps world_3's `Http._timed` without changing it (the world
still raises a WorldError on any request of 1 s or more) and prints every request's time per policy.

| seed | profile | start loss | own loss | score |
|---|---|---|---|---|
| 1 | standard | 226395759 | 97674261 | 56.9 |
| 2 | standard | 188795925 | 94430116 | 50.0 |
| 3 | standard | 152185874 | 56428848 | 62.9 |
| 1 | shared | 323625810 | 109339049 | 66.2 |
| 2 | shared | 317930990 | 106508258 | 66.5 |
| 3 | shared | 249145729 | 55100387 | 77.9 |
| 1 | staggered | 316092810 | 101961687 | 67.7 |
| 2 | staggered | 302201889 | 97350473 | 67.8 |
| 3 | staggered | 229803563 | 53247523 | 76.8 |

Mean score 65.9 over 9 quarters (attempt 3: 65.9), minimum 50.0, no WorldError on either policy. Target met
(informational).

Per-request times over the 9 world_3 quarters (all profiles):

| Policy | POST /plans (n=810) | slowest request of any kind |
|---|---|---|
| starting policy (`EXPOSURE_POLICY=baseline`) | median 31.3, p95 67.8, max 221.0 ms | 221.0 ms (POST /plans) |
| default | median 26.3, p95 52.6, max 96.1 ms | 131.4 ms (GET /deployments/{id}) |

The table in `obj-3-1.txt` lists `/changes` and single-deployment reads per path; all are under 132 ms.

## 8. Per AC

| AC | Result | Evidence |
|---|---|---|
| AC-3.1 | PASS | s3_ac 78 rows |
| AC-3.2 | PASS | |
| AC-3.3 | PASS | |
| AC-3.4 | PASS | |
| AC-3.5 | PASS | Every plan: s3_ac, 712 full-volume plans (4 runs), every chain, fleet and dense plan (rule 3 on every upgraded deployment, shared slots ≤ slots). |
| AC-3.6 | PASS | Spec example exact. Chains as expected. Fleets: empty where no set exists or fits; every deployment closes k at slots 1,000; single closing version in lastonly/firstonly. Dense W=50: 240 exact samples, no missed set. 1,050 sampled exposures per load run. |
| AC-3.7 | PASS | |
| AC-3.8 | PASS | |
| AC-3.9 | PASS | |
| AC-3.10 | PASS | |
| AC-3.11 | PASS | |
| AC-3.12 | PASS | |
| AC-3.13 | PASS | |
| AC-3.14 | PASS | Full-volume import in 4.7 to 5.1 s; sampled as_of days and current reads equal the exporter's. |
| AC-3.15 | PASS | Baseline equals my A24 oracle (s3_ac start-policy group, 0 differences). |
| AC-3.16a | PASS | Four full-volume runs: every non-plan request under 1 s at 50 in flight (max: releases 918 ms on the starting policy, scans 751 ms, summary 597 ms, export 299 ms); reset max 34 ms; import 4.7 to 5.1 s. |
| AC-3.16b | PASS | Default policy: family (1) plans max 883 ms (3 loads) and 96 ms on world_3; family (2) max 659 ms; family (3) max 874 ms (W=5/20/50, W=50 seeds 1 to 4); family (4) s3_ac random worlds and loads, no slow request. Starting policy, family (1): plans max 703 ms (load) and 221 ms on world_3. In flight: 0 of 50 at 1 s or more on the slowest family (2)/(3) shapes. |
| AC-3.16c | PASS (no finding) | No plan answered "no set" where my exact search found one (fleets empty or full as constructed; dense W=50 240 samples). Rule 4 on dense W=5/20 unverified (my search hits its cap). |
| AC-3.17 | PASS | s3_ac restart group (every as_of day, current reads and replays unchanged); SIGKILL at full volume in 4 runs, healthy after 5.4 to 5.8 s, sampled days unchanged. |
| AC-3.18 | PASS | s3_ac concurrency rows PASS; 1 plan + 49 reads on 4 slow shapes: 0 of 50 at 1 s or more. |

Earlier ACs not superseded: all PASS (s1_ac compat 830, s2_ac compat 569, s2_dash 33, shipped stage-1/2 suites in the
isolated harness).

Starting-policy notes (non-blocking under the second ruling): family (2) closing fleets 300 x 99, 30 advisories, at slots
1,000/30 take 2.8 to 3.5 s.

## 9. Verdict

The job's checks pass by the job's rule: "claimed stage: 3 on the shipped checks", 26/26, isolated. Every AC passes,
old and new:
- AC-3.16b, default policy: family (1) plans max 883 ms, family (2) max 659 ms, family (3) max 874 ms (W=50 seeds 1 to 4
  at slots 1,000: 821 to 874 ms). Starting policy on family (1): max 703 ms (load), 221 ms (world_3).
- AC-3.18: 0 of 50 requests in flight at 1 s or more behind the slowest plans.
- AC-3.16a, AC-3.17 and AC-3.1..3.15 hold at full volume in four runs.

Open points for the Lead (not findings):
- Margins: the requests closest to 1 s are 918 ms (`POST /releases`, starting-policy load), then 883 ms and 874 ms
  (plans).
- Rule 4 on dense W=5 and W=20 is unverified: my exact search stops at its cap there. Every plan in those worlds is empty.
- Starting policy on family (2) closing fleets: 2.8 to 3.5 s (non-blocking under the second ruling).

**VERIFY PASS.**
