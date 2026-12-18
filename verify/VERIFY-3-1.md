# VERIFY stage 3, attempt 1: FAIL (AC-3.16, intermittent; every other AC PASS)

Commit: `3d91c038ddcc3ebac8be86157393743d6754f650`, folder `stage-3/`. ACs from PLAN.md @ 0c82279
(AC-3.1..AC-3.18, OBJ-3.1, A18..A24 with the A24 ruling). The CHECK first named d945085.
`git diff --quiet d945085 3d91c03 -- stage-3/src stage-3/Dockerfile stage-3/package.json stage-3/RUN.md stage-1 stage-2`
succeeds, so between them only `stage-3/test/` changed. Every run below is at 3d91c03.

## 1. The job's checks

The isolated mode decides the verdict.

```
python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 3 --mode isolated \
  --out /mnt/c/Users/bradl/band/band-work/checks/ver-s3-01-iso
  stage 1: pass
  stage 2: pass
  stage 3: pass
highest contiguous stage: 3
claimed stage: 3 on the shipped checks
```

From report.json (revision 3d91c03, mode isolated, provenance working-tree):

- stage 1: collected 8, passed 8.
- stage 2: collected 12, passed 12.
- stage 3: collected 6, passed 6.
- Every stage: failed 0, errors 0, skipped 0, deselected 0.

The next stage's probe ran as well; only the claimed line is read. Fast mode (`ver-s3-01`, at d945085, same product
code) gave the same lines. Output: `verify/out/harness-3-1.txt`.

Repository check (`harness check ... --track exposure`): 1 problem, "stage-3/ has no room-3.json". The human adds
room files after the run, so it is ignored. Output: `verify/out/repocheck-3-1.txt`.

## 2. Own checks

`bash verify/checks/s3_run.sh 3d91c03 EXPOSURE_POLICY=baseline verify/out/s3-1` uses clean `svc.sh` builds:
`df-verify-stage-3:3d91c03`, `df-verify-stage-2:aee8174` (stage-2-pass) and `df-verify-stage-1:c53f4fc`
(stage-1-pass). Every container runs with `--cpus 2 --memory 3g`. The starting-policy instance ran with
`EXPOSURE_POLICY=baseline`, as stage-3/RUN.md documents.

| Script | Result | File |
|---|---|---|
| `s3_selftest.py` (oracle vs the spec's examples) | PASS | `s3-1/selftest.log` |
| `s1_ac.py --stage2-compat --stage3-compat` (stage-1 ACs, 4 seeds x 300) | 830 PASS, 0 FAIL, 6 NOTE | `s3-1/s1_ac_compat.md` |
| `s2_ac.py --stage3-compat` (stage-2 ACs except the superseded AC-2.35; stage-1 import, SIGKILL, concurrency) | 569 PASS, 0 FAIL, 2 NOTE | `s3-1/s2_ac_compat.md` |
| `s2_dash.py` (AC-2.27..2.34, headless Chromium) | 33 PASS, 0 FAIL | `s3-1/s2_dash.md` |
| `s3_ac.py` (all groups) | 481 PASS, 3 FAIL: all three were bugs in my checks, see below | `s3-1/s3_ac.md` |
| `s3_ac.py` rerun of the groups my bugs touched (via, model, start, export3; 4 seeds x 250) | 168 PASS, 0 FAIL | `s3-1/s3_ac_rerun.md` |
| `s3_load.py` run 1 (180 days, full volume, SIGKILL) | 26 PASS, **3 FAIL** (latency) | `s3-1/s3_load.md` |
| `s3_load.py` run 2 (same seed, slow-request log) | 30 PASS, 0 FAIL | `s3-1/s3_load_rerun.md` |
| `s3_load.py` run 3 (same seed, 20 exports) | 30 PASS, 0 FAIL | `s3-1/s3_load_run3.md` |

The NOTEs are unchanged from stage 2 (for example `//health` normalisation and windows kept in input order). None
of them is a failure.

### The first s3_ac failures were bugs in my checks

- **via and export3 aborted.** A setup scan reported a version that was never released (`wren api 1.0.1`,
  `wren zz 1.0.0`). The service answered `409 unknown_release`, which §8 requires. I fixed the checks to release
  those versions first. In the rerun, via and export3 PASS.
- **AC-3.9, seed 3.** My random world drew `as_of` days from its own day counter, which had moved to 10 through
  refused requests. The service's highest accepted day was 6, and it refused `as_of` 7..10 with 422, as AC-3.8
  says. `verify/checks/s3_probe_asof.py` reproduces it: every POST with its status, then `GET /summary` shows day 6,
  `as_of=6` gives 200 and `as_of=7` gives 422. I fixed the check to draw from the highest accepted day. In the
  rerun, 4 seeds x 250 steps PASS.

## 3. Per AC

| AC | Result | Evidence |
|---|---|---|
| AC-3.1 | PASS | 11 valid shapes give 201: absent, [], 10 entries, bounds as written, a package with no release, a 64-character name, plain, heron. 33 invalid shapes give 422 and the same release is still new afterwards (201): null, object, string, 11 entries, entry not an object, missing or extra key incl. `ecosystem`, bad name, bad range, bounds not of the ecosystem, introduced not older than fixed incl. same version by build metadata, own name, duplicate, 65-character version, crane order. An invalid body on a stale day gives 422. |
| AC-3.2 | PASS | Every record equals `{ecosystem, package, version, day, requires}` exactly, `[]` when absent, entries in the given order. A keyed repeat is byte-equal; the same key with other requires gives `idempotency_key_reuse`. Releases with requires are checked in random worlds and in the full-volume load (3,000 records). |
| AC-3.3 | PASS | via follows the release of the same version (`1.0.0+build.7`), a release without requires, a requirement that does not hold (still an edge), a package not run (no edge), ecosystems kept apart. Imported stage-1 and stage-2 releases require nothing (via = the package itself). |
| AC-3.4 | PASS | Spec example: libz `["api","worker"]`, api `["api"]`. When the graph changes while the exposure stays open, via changes to `["worker"]` and then `["libz"]`. Cycle gives `[]`; chain top → mid → a ↔ b gives `["top"]`; code-point order is `a-b, a1, ab, zz9`; team views and ecosystem filters carry via; random worlds equal the model, incl. as_of. |
| AC-3.5 | PASS | 20 designed plans x 2 policies, random worlds (4 seeds per policy) and 177 full-volume plans (every upgrade): no requirement of or on an upgraded package broken, and the AC-2.17/2.18 rules hold. |
| AC-3.6 | PASS | Spec example: slots 3 and 1000 give exactly {api 2.0.0, worker 2.0.0, libz 1.1.0}; slots 2/1/0 give an empty plan. Worker 2.0.0 yanked gives an empty plan, and a later worker 2.1.0 gives the set again. Two wren deployments with 4 slots: the second set (0 extra slots) is added too. Cycle {a 2, b 2}. A required package not run: the oldest allowed closer is 1.6. An untouched broken requirement does not block an unrelated upgrade. Random worlds: the exact rule-4 search finds no missed set. Full volume: 1,050 sampled exposures, no violation (185 searches stopped at my search cap and are not counted). |
| AC-3.7 | PASS | Plan record shape; a second plan on the same day gives `409 already_planned`. |
| AC-3.8 | PASS | 11 bad values x 5 endpoint/caller pairs (`""`, `x`, `-1`, `1.5`, `1e1`, `" 1"`, `+1`, `0x1`, H+1, 20 digits, `null`) give 422. 0 and H give 200. Error order (A20): limit+as_of bad gives 422; unknown or other team's deployment_id + bad as_of gives 422; good as_of + unknown deployment_id gives 404; `/deployments/nope?as_of=x` gives 404; another team's deployment gives 404; team on `/summary?as_of=x` gives 403; no or bad token gives 401. Floor after a stage-2 import and after a stage-1 import (A21): 0 and H-1 give 422 on all three reads; the floor itself gives 200, equal to no as_of. |
| AC-3.9 | PASS | Every day 0..20 of the history world (exploit on day 4, close on day 5, reopen on day 7 with fix_by 14, overdue from as_of 15, criticality change, freeze, plan): ops, teams, ecosystems and deployments equal the model as of that day. Paging with limit 1 and filters with as_of. Random worlds (rerun): 200 as_of comparisons over 4 seeds. |
| AC-3.10 | PASS | Summary as of each day 0..20 equals the model (day = as_of, criticality as of that day). |
| AC-3.11 | PASS | as_of 0 gives `packages []` and `last_scan_day null`; as_of 4 gives criticality 5, windows [1], last scan day 1. A team reads its own deployment (200); another team's gives 404. |
| AC-3.12 | PASS | No as_of equals as_of H (all reads). Reads as of days 0..H-1 are unchanged after later scans, advisory, change, exploit, release and plan. Random worlds (rerun): 163 past days re-read at the end, unchanged. Full volume: 111 summary as_of reads unchanged at the end (each run). |
| AC-3.13 | PASS | Export of stage-2-pass state (all ecosystems, yanks, team and ops freezes, token change, refusals) is imported (204, under 10 s). Exposures (via aside), summary, deployments and advisories equal the stage-2 service. 28 repeats of stage-2 requests (incl. refusals) give the same status and byte-equal body, also after a stage-3 round trip. Floor 422 below H. already_planned, stale_time, already_yanked and token_taken are kept; requires on top of imported releases work. |
| AC-3.14 | PASS | Stage-1 export is imported (204), plain, with via. A stage-3 round trip keeps every as_of day 0..H and the current reads (also after a stage-2 import, incl. the 422s below the floor). Repeats of releases with requires (incl. a refusal) and of a plan are byte-equal. Tampered stage-2 and stage-3 documents give 422 and change nothing. Full volume: import within 3.3 to 5.3 s, sampled days equal. |
| AC-3.15 | PASS | The `EXPOSURE_POLICY=baseline` instance equals my oracle of the stage-3 policy under the A24 ruling on all 20 designed plans (ranking takes d2's set first; the shared-slot set is added on a plan with 4 slots) and on 4 random seeds x 250 steps: 0 differences, 0 free-choice notes. Both policies meet AC-3.5/3.6 (above). |
| AC-3.16 | **FAIL (1 of 3 runs)** | See section 4. |
| AC-3.17 | PASS | After SIGKILL and start (healthy in under 1 s), every as_of read for days 0..11 and the current reads are unchanged. Repeats of releases with requires and of a plan are byte-equal. A kill right after a release with requires: the repeat returns the first 201 (x2). At full volume, SIGKILL leaves sampled days and current reads unchanged (runs 1 to 3). |
| AC-3.18 | PASS | 50 in flight, one key, release with requires: one distinct 201. One version, 50 keys: 1 x 201 and 49 x already_released. 50 different releases: all 201 with their records. Plans: one key gives an identical 201; 50 keys for one day give 1 x 201 and 49 x already_planned; both plans meet rules 3/4. 50 mixed scans, releases with requires and as_of reads: all 2xx, past-day reads unchanged, state equals the model. |

Earlier ACs not superseded: all PASS. That is s1_ac compat (830 PASS), s2_ac compat (569 PASS), s2_dash (33 PASS)
and the shipped stage-1/2 suites.

## 4. Limits (AC-3.16, AC-1.10 "every request answers within 1 s")

All three runs used the stated volume and nothing past it: 20 teams, 300 deployments x 30 packages, 100 packages,
3,000 releases with 0..10 requirements (every 7th release has 10), 75 deployments with 30-package graphs in one
ecosystem, 600 advisories, 180 days. Plans used slots up to 1,000, 50 requests in flight, and 1,470 as_of reads of
any past day. The service ran alone with `--cpus 2 --memory 3g` and used about 218 MiB at the end.

| | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| `POST /deployments/{id}/scans` (n=6,238) max | **1,567.6 ms** | 540.1 ms | 733.9 ms |
| `GET /_test/export` (17.8 MB) max | **1,042.6 ms** (of 3: 1043, 714, 683) | 949.6 ms (of 3) | 726.6 ms (of 20, median 619) |
| `POST /plans` max (slots up to 1,000) | < 1 s | 646.2 ms | 509.7 ms |
| `POST /releases` with requires max | < 1 s | 385.0 ms | < 1 s |
| `GET /exposures` / `/summary` / `/deployments` with as_of max | < 1 s | 186 / 176 / 284 ms | < 1 s |
| `POST /_test/import` | < 10 s | 5,262.8 ms | 3,294.0 ms |
| model diffs, plan violations | 0, 0 | 0, 0 | 0, 0 |

Run 1 has two responses over the 1 s limit, inside the stated volume and 50 in flight: one scan at 1,567.6 ms and
the first export after the quarter at 1,042.6 ms. Runs 2 and 3 used the same seed and the same requests, and none
reached 1 s. That is 1 of 18,714 scans and 1 of 26 exports. Run 1 did not log which scan or which day (runs 2 and
3 log them). I cannot rule out other load on the machine during run 1. On this machine the export of the
full-volume history document takes 600 to 1,043 ms, which leaves little margin under the 1 s limit.

What AC-3.16 expects: every request answers within 1 s at the stated volume. What I saw: in 1 of 3 runs, two
requests did not.

## 5. OBJ-3.1

`bash verify/checks/s3_obj.sh 3d91c03 EXPOSURE_POLICY=baseline <tests> 1,2,3` plays
`world_3.World(make_quarter(seed, profile=P), Http(url), 3)`, then `play()` and `audit()` (incl. past reads),
on both services built from 3d91c03 (starting policy on :8081, default on :8080).

| seed | profile | start loss | own loss | score |
|---|---|---|---|---|
| 1 | standard | 226395759 | 97674261 | 56.9 |
| 2 | standard | 188795925 | 94430116 | 50.0 |
| 3 | standard | 152185874 | 56428848 | 62.9 |
| 1 | shared | 323625810 | 109339049 | 66.2 |
| 2 | shared | 317930990 | 106539350 | 66.5 |
| 3 | shared | 249145729 | 55100387 | 77.9 |
| 1 | staggered | 316092810 | 101961687 | 67.7 |
| 2 | staggered | 302201889 | 97350473 | 67.8 |
| 3 | staggered | 229803563 | 53247523 | 76.8 |

Mean score 65.9 over 9 quarters, minimum 50.0. No WorldError, and no quarter scored 0. Target met (informational).
Output: `verify/out/s3-1/obj-3-1.txt`.

## 6. Verdict

The job's checks pass by the job's rule ("claimed stage: 3 on the shipped checks", 26/26, isolated). Every AC
passes except AC-3.16. In 1 of 3 full-volume runs, two requests took more than 1 s: a scan at 1,568 ms and an
export at 1,043 ms. The two reruns with the same workload were clean. Under the rule that a stage passes only when
every AC passes, this attempt is **VERIFY FAIL**. The failure is intermittent, and the evidence above is for the
Lead's ruling.
