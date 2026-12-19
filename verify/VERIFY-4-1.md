# VERIFY stage 4, attempt 1: FAIL (AC-4.22; every other AC PASS)

Commit: `20d89b223fe9f4c3a1bcd3acd498fec3e6ebf746`, folder `stage-4/`. ACs from the CHECK order (AC-4.1..AC-4.24,
OBJ-4.1, the changed earlier ACs, A25..A32 with rulings A27 73d9e6a and A32 2377881).
`git diff --quiet 20d89b2 HEAD -- stage-1 stage-2 stage-3 stage-4` succeeds: no product file changed after 20d89b2. All
times are local (CST) on 2026-12-19.

## 1. The job's checks

The isolated mode decides the verdict.

```
python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 4 --mode isolated \
  --out /mnt/c/Users/bradl/band/band-work/checks/ver-s4-01-iso
  stage 1: pass
  stage 2: pass
  stage 3: pass
  stage 4: pass
highest contiguous stage: 4
claimed stage: 4 on the shipped checks
```

From report.json (revision f44947d, the same stage-4/ as 20d89b2; mode isolated; provenance working-tree):

- stage 1: collected 8, passed 8.
- stage 2: collected 12, passed 12.
- stage 3: collected 6, passed 6.
- stage 4: collected 6, passed 6.
- Every stage: failed 0, errors 0, skipped 0, deselected 0.
- implementation_stage 4, overshoot none.

Output: `verify/out/harness-4-1.txt`, `verify/out/harness-4-1-report.json`.

Repository check (`harness check ... --track exposure`): 1 problem, "stage-4/ has no room-4.json". The human adds room
files after the run, so it is ignored. Output: `verify/out/repocheck-4-1.txt`.

## 2. Interrupted runs (the machine)

Three of my runs were destroyed when the Docker engine died: com.docker.backend.exe exited with status 0xffffffff at
00:15:55, 00:32:15 and 00:49:03. Each time every Docker process was gone afterwards.

- **Cause:** the Developer's tuning rig, `band-work/tmp-dev/rig/svc.sh`. My process watcher caught it running
  `Get-NetTCPConnection -LocalPort 18080 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess }`.
  On this machine that process is Docker Desktop's backend, which forwarded my container's port 18080, so each rig
  restart killed the engine.
- **Lost runs:**
  - the first full-volume load (`verify/out/s4-1/`), cut at day 30;
  - the first rerun (`verify/out/s4-1b/`), cut in s2_ac;
  - the second rerun, cut in s4_ac's concurrency group.
- **Response:** I restarted Docker Desktop each time. Since 01:05 my containers use host ports 28080-28084
  (`s4_run.sh` PORT0, 93aedfa).
- **Rig after the Lead's order:**
  - it started `play.py` sweeps 18 times between 01:21:56 and 01:54:08, during my default-policy load;
  - it ran the port-18080 Stop-Process at 01:15:29, 01:38:25 and 01:46:50.
  - That load still passed, so the overlap only made its timing harder.
  - Nothing from the rig after 01:54.
  - During the margin runs and controls (§6) no other process on the machine did any work (checked with `ps` and the
    watcher).

Every result below comes from runs after 01:05, from clean `svc.sh` builds:
- `df-verify-stage-4:20d89b2`;
- `df-verify-stage-3:36ecd46` (stage-3-pass);
- `df-verify-stage-2:aee8174`;
- `df-verify-stage-1:c53f4fc`.

Each container runs with `--cpus 2 --memory 3g`. The starting-policy instances ran with `EXPOSURE_POLICY=baseline`, as
stage-4/RUN.md documents.

## 3. Own checks

`PORT0=28080 bash verify/checks/s4_run.sh 20d89b2 EXPOSURE_POLICY=baseline verify/out/s4-1c`, then
`verify/checks/s4_rest.sh` (starting-policy load, AC-3.16b families, OBJ-4.1) and `verify/checks/s4_margin.sh`.

| Script | Result | File |
|---|---|---|
| `s4_selftest.py` (oracle cases; incremental view == full replay on 30 random streams) | PASS | `s4-1c/selftest.log` |
| `s1_ac.py --stage2/3/4-compat` (stage-1 ACs, 4 seeds × 300) | 828 PASS, 0 FAIL, 8 NOTE | `s4-1c/s1_ac_compat.md` |
| `s2_ac.py --stage3/4-compat` | 569 PASS, 0 FAIL, 2 NOTE | `s4-1c/s2_ac_compat.md` |
| `s3_ac.py --stage4-compat` (AC-3.15 superseded) | 395 PASS, 0 FAIL | `s4-1c/s3_ac_compat.md` |
| `s2_dash.py --stage4-compat` (AC-2.27..2.34, headless Chromium) | 33 PASS, 0 FAIL | `s4-1c/s2_dash.md` |
| `s4_ac.py` (all groups, 4 seeds × 250) | 415 PASS, 0 FAIL, 5 NOTE | `s4-1c/s4_ac.md` |
| `s4_load.py` default policy (seed 17, full volume, SIGKILL) | 36 PASS, 0 FAIL | `s4-1c/s4_load.md` |
| `s4_load.py` starting policy (seed 17, rule-4 sampling off) | 36 PASS, 0 FAIL | `s4-1c/s4_load_start.md` |
| `s3_shapes.sh` on the stage-4 image (AC-3.16b families 2 and 3, in flight) | default policy 0 FAIL | `s4-1c/shapes/` |
| `s4_obj.sh` (OBJ-4.1, seeds 201-203 × 4 profiles) | 12 quarters, 0 zero-score | `s4-1c/obj-4-1.txt` |
| `s4_margin.sh`: dense W=50 × 3 rounds; 10 imports per policy | **FAIL** (AC-4.22) | `s4-1c/margin/` |

**Notes (none of them a failure):**
- Stage-1/2 notes, unchanged from stage 3:
  - `//health` normalisation;
  - windows kept in input order;
  - a stale scan one day back is now a legal late scan (AC-4.11).
- AC-4.12: a late scan of day 22 that names a release of day 30 gives `via` [['api']]. This is equal to my A28/A32 oracle.
- AC-4.20: after a stage-1/2 import, a scan below the document's highest day got 409 stale_time (4 cases). A27 allows
  either answer.

**s4_ac failures in the first run were bugs in my checks.** I fixed them in 6f0f45a; the run above has 0 FAIL.
- AC-4.5: an empty `Idempotency-Key` was never actually sent.
- AC-4.1: "refused amendments changed nothing" followed from the AC-4.5 bug.
- AC-4.17: the check required closer 1.5.0, but the service's 2.0.0 is legal.
- AC-4.23: `since` was set before the advisory's publication day.

## 4. Full-volume loads (AC-4.14, 4.18, 4.20, 4.22, 4.23)

The stated volume: 20 teams, 300 deployments × 30 packages, 100 packages, 3,000 releases with requires, 600 advisories,
180 days, 50 in flight. Over the quarter each load sent:
- 1,062 late scans (one at exactly 14 days back each day);
- 165 scans 15 days back, all 409;
- 118 amendments, 17 withdrawals, 44 `since` flags and 531 acceptances;
- 177 plans with carry-out (85 % of upgrades carried out; a scan reports only real changes);
- 1,470 `as_of` and 910 `(as_of, known)` reads.

| | Default policy | Starting policy |
|---|---|---|
| Model differences / rule 3 violations / `(as_of, known)` reads changed | 0 / 0 / 0 of 285 | 0 / 0 / 0 of 280 |
| Rule 4 (sampled exposures, exact search) | 1,050 samples, 0 violations (59 over my search cap) | not sampled |
| `POST /plans` max (n=178) | 846 ms (p95 609) | 559 ms (p95 219) |
| `POST /deployments/{id}/scans` max | 612 ms (n=8,074) | 607 ms (n=8,879) |
| GET exposures / summary / deployments max | 653 / 665 / 650 ms | 882 / 899 / 892 ms |
| amendments / withdrawal / exploited / acceptances max | 63 / 28 / 52 / 84 ms | 46 / 23 / 35 / 81 ms |
| `GET /_test/export` (22.3 / 24.7 MB) | 175 ms max of 3 | 285 ms max of 3 |
| `POST /_test/import` | 7,735 ms | 9,922 ms |
| reset | 17 ms | 20 ms |
| SIGKILL: healthy after; reads and §12 replays | 8.6 s; unchanged | 9.8 s; unchanged |
| memory at the end | 302 MiB | 337 MiB |

The full walks at limit 100 (`as_of`/`known` pairs at days 89/89, 165/178 and 178/179) equal the model. On the starting
policy my oracle's rule-4 search is turned off: at a sample of 30 it ran for hours (killed run,
`s4_load_start-slow-r4sample30.log`, 0 violations to day 45). Rule 3 is still checked on every plan. The starting
policy's rule 4 is checked in s4_ac (AC-4.21, random worlds compared against my A24 + acceptance oracle).

## 5. AC-3.16b families on the stage-4 image (AC-4.22: "plans of the AC-3.16b families under AC-4.18; the default policy on every family")

`s3_shapes.sh df-verify-stage-4:20d89b2` (container on :18092). The families are the same as at stage 3, all within
the stated sizes, and none of them has acceptances or amendments, so AC-4.18 equals AC-3.6 there.

**Default policy:**
- Every plan is correct: chains 24 PASS (6 NOTE: rule-4 search over its cap); fleets dead 54 PASS; fleets closing 168
  PASS; dense 36 + 36 PASS.
- Slowest closing fleet: 467 ms. Dense W=5/20: 514-790 ms (rule 4 unverified there, as at stage 3).
- Dense W=50 at slots 1,000, seeds 1-4: **891 / 897 / 904 / 948 ms**. At slots 30/5: ≤ 349 ms.
- In flight, 1 plan + 49 reads on the slowest fleet and dense shapes: 0 of 50 at 1 s or more.

**Starting policy (informational; AC-4.22 asks it only on full-volume quarters):** closing fleets of 300 × 99 with 30
advisories take 2,939 ms (slots 1,000) and 3,098 ms (slots 30), as at stage 3 (8 timing rows over 1 s). Every plan is a
correct 201.

## 6. Margin repeats: AC-4.22 FAIL

The two measurements nearest their limits were repeated within the stated sizes.

**(a) Dense family (3), W=50, slots 1,000, default policy** (`s4_margin.sh`, three rounds on a fresh container):

| Round | seed 1 | seed 2 | seed 3 | seed 4 |
|---|---|---|---|---|
| §5 run | 891 | 897 | 904 | 948 |
| 1 | **1,252** | **1,088** | **1,052** | 998 |
| 2 | 961 | **1,026** | 986 | 986 |
| 3 | 977 | **1,076** | **1,233** | **1,065** |
| control: stage-3-pass image, round 1 | 909 | 961 | 910 | 916 |
| control: stage-3-pass image, round 2 | 951 | 942 | 903 | 942 |

- Stage 4: **7 of 16 plans took 1 s or more** (max 1,252 ms).
- The same shapes on the stage-3-pass image, run straight after on the same quiet machine: 903-961 ms, 0 of 8 over.
  At stage-3 attempt 4 they took 821-874 ms, so the machine is now about 10 % slower.
- Stage 4 is slower than stage 3 on the same machine at the same time, and it crosses the 1 s limit.
- Rule 3, slots and rule 4 are correct on every one of these plans.

**(b) `POST /_test/import` of the full-volume export** (`s4_load.py --rule4-sample 0 --import-repeats 10`, fresh
container each):

| Policy, seed (document size) | 10 imports, ms | at 10 s or more |
|---|---|---|
| default, 23 (21.6 MB) | 9,703 / 9,639 / **10,769** / 9,606 / 9,605 / **11,048** / 9,561 / **11,712** / **10,333** / **11,189** | 5 of 10 |
| starting, 17 (24.7 MB) | **10,544** / **10,220** / **10,921** / **11,637** / **10,896** / **12,048** / **10,897** / **12,081** / **10,939** / **12,122** | 10 of 10 |
| starting, 17, one more load | **11,228** | 1 of 1 |

Every import answered 204, and the reads after import equal the exporter's (AC-4.20 PASS).

**Diagnostic:** `import_inside.js` timed the same import from inside the container, with no port forward, through
`docker exec node`. Five imports took 9,410 / 12,153 / 9,673 / 11,878 / 11,464 ms, so the time is the service's own
processing, not the transfer. For comparison, stage 3's full-volume import took 4.7-5.1 s.

Spec text broken (AC-4.22): "every request answers within 1 s (... plans of the AC-3.16b families under AC-4.18; the
default policy on every family ...), reset/import within 10 s. Families ... include ... the band's full-volume
stage-4 load."

## 7. OBJ-4.1

`bash verify/checks/s4_obj.sh 20d89b2 EXPOSURE_POLICY=baseline <tests> 201,202,203`: starting policy on :8081, the
service on :8080, world_4 audited, every profile in `world_4.PROFILES`. Output: `s4-1c/obj-4-1.txt`.

| seed | standard | shared | staggered | interrupted |
|---|---|---|---|---|
| 201 | 59.9 | 69.7 | 71.8 | 66.7 |
| 202 | 54.4 | 69.7 | 68.4 | 65.3 |
| 203 | 46.0 | 68.8 | 67.3 | 66.0 |
| mean | 53.4 | 69.4 | 69.2 | 66.0 |

Mean 64.5 over 12 quarters, minimum 46.0, 0 zero-score quarters: no rule break, no wrong report, no reply over 1 s.
The Developer's own estimate on seeds 101-103: standard 53.7/73.8/70.4, shared 66.3/80.9/79.7, staggered
65.9/79.5/77.0, interrupted 62.9/77.5/74.5. On my fresh seeds, standard is below 70 on all three, and every other
profile is below 70 on at least one seed.

world_4 request times: default policy, slowest request 169 ms (POST /plans max 141 ms, n=1,080); starting policy,
slowest 229 ms (POST /plans max 171 ms).

## 8. Per AC

| AC | Result | Evidence |
|---|---|---|
| AC-4.1 | PASS | s4_ac 38 rows: roles 403; neither field / unnamed / invalid → 422; 404; stale 409; only given fields change; random worlds == model |
| AC-4.2 | PASS | 22 rows: body `{day}` only; withdrawn_day; every exposure closes, none reopens (now, as_of, known) |
| AC-4.3 | PASS | amend / withdraw / flag a withdrawn advisory → 409 withdrawn; nothing changed |
| AC-4.4 | PASS | record keys exactly the stage-3 fields + amended_day, withdrawn_day on every answer |
| AC-4.5 | PASS | missing / empty / 201-char key → 422; replay, reuse, caller scope; survive SIGKILL and export/import |
| AC-4.6 | PASS | since -1, 1.5, > day, true, null, "10", [] → 422; before publication → 409 before_publication; exploited by day read |
| AC-4.7 | PASS | random worlds (4 seeds, 30-40 late scans, amendments, acceptances, ~50 known reads each) == model |
| AC-4.8 | PASS | amended ranges open/close at the moment; reopened = new exposure; model equality |
| AC-4.9 | PASS | fix_by by severity of the day read (now, as_of, known) == model |
| AC-4.10 | PASS | as_of shows later late scans, amendments' history and late since |
| AC-4.11 | PASS | H-14 → 200; H-15 and 0 → 409, nothing changed; other requests keep §3; H unchanged. Load: 1,062 / 165 |
| AC-4.12 | PASS | last_scan_day = highest; packages = latest in moment order; same-day ordering; A28/A32 via == model |
| AC-4.13 | PASS | 22 rows of validation, checked after as_of; the import floor |
| AC-4.14 | PASS | known views == model; late since only once known; 285 + 280 stored reads unchanged at volume |
| AC-4.15 | PASS | 36 rows: roles, body, 404 before 409 not_exposed, withdrawn → not_exposed, §12 |
| AC-4.16 | PASS | accepted_until, overdue false, weight 0, counts kept; rule 4 ignores accepted |
| AC-4.17 | PASS | not-carried-out upgrade changes nothing; the next plan plans it again; loads carry out 85 % |
| AC-4.18 | PASS | s4_ac rule 3/4 rows; 354 plans at volume, rule 3 on every one; 1,050 rule-4 samples; families correct |
| AC-4.19 | PASS | stage-3 export → 204; byte-equal repeats; nulls; no acceptances; scan floor 409; known floor 422 |
| AC-4.20 | PASS | stage-1/2 documents; stage-4 round trip keeps every (as_of, known) read; foreign / malformed → 422; volume import reads equal |
| AC-4.21 | PASS | baseline == my oracle (stage-3 policy, accepted left off) on random worlds; both policies meet AC-3.5 / AC-4.18 |
| AC-4.22 | **FAIL** | Dense family (3) W=50 at slots 1,000, default policy: 7 of 16 plans at 1 s or more (max 1,252 ms). Full-volume import: 15 of 20 at 10 s or more (max 12,122 ms), 16 of 22 counting every import (§6). The rest holds: loads, world_4, fleets, in flight. |
| AC-4.23 | PASS | s4_ac SIGKILL after each new kind of request: reads (106 views) and replays unchanged; SIGKILL at volume on both policies |
| AC-4.24 | PASS | 50 concurrent same-key amendments / acceptances / late scans → one effect, identical answers; known reads during writes unchanged; state == model |

Earlier ACs not superseded: all PASS (s1_ac 828, s2_ac 569, s3_ac 395, s2_dash 33 in stage-4 compat mode; the shipped
stage-1/2/3 suites in the isolated harness). AC-3.16b on stage 4 is part of AC-4.22 above.

## 9. Verdict

The job's checks pass by the job's rule: "claimed stage: 4 on the shipped checks", 32/32, isolated. AC-4.22 fails:
- **Dense plans:** the default policy plans dense family (3) W=50 at slots 1,000 in 961-1,252 ms (7 of 16 at 1 s or
  more). The stage-3-pass image answers the same shapes in 903-961 ms on the same machine at the same time.
- **Imports:** a full-volume stage-4 import takes 9.4-12.2 s on both policies (15 of 20 repeated imports at 10 s or
  more). Measured inside the container, the time is the same.

Every other AC passes, old and new.

**Open points for the Lead (not findings):**
- Margins: the starting-policy load reads reached 882-899 ms; the default-policy plans at volume 846 ms.
- My full-volume load is the band's stage-4 load named in AC-4.22. Its rates per day (late scans, acceptances,
  carry-out scans) are my choice within the stated volume; the export it produces is 21.6-24.7 MB.
- OBJ-4.1 on fresh seeds: standard 53.4 mean, the other profiles 66-69.

**VERIFY FAIL.**
