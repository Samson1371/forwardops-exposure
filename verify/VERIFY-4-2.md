# VERIFY stage 4, attempt 2: PASS

Commit: `360bdd90fa9dd07d2e2763cd9862949d97ea36a5`, folder `stage-4/`. The diff since attempt 1 (20d89b2) is 6abe799 and 360bdd9.
The ACs come from the CHECK order, parts 1-4:
- AC-4.1..AC-4.24 and OBJ-4.1;
- the changed earlier ACs;
- A25..A32;
- the recheck ruling that an AC-4.21 sample at full volume which compares 0 plans is a NOTE.

The product folders at HEAD (a8ccfc5) are identical to 360bdd9: `git diff --quiet 360bdd9 HEAD -- stage-1 stage-2 stage-3 stage-4` succeeds.

Runner: `verify/checks/s4_recheck.sh` @ 7a1f7b4, detached in WSL, 11:42-14:49 local (CST) on 2026-12-19. After it, I ran
`verify/checks/s4_quiet_dense.sh` (14:53-15:09). Containers: `--cpus 2 --memory 3g`, built by `svc.sh` from a clean clone.
Evidence: `verify/out/s4-2.log`, `verify/out/s4-2/`.

## 1. The job's checks (B1)

```
python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 4 --mode isolated \
  --out .../verify/out/s4-2/harness-iso
  stage 1: pass   stage 2: pass   stage 3: pass   stage 4: pass
highest contiguous stage: 4
claimed stage: 4 on the shipped checks
```

From `report.json`:
- mode isolated, revision a8ccfc5 (same product folders as 360bdd9), provenance working-tree;
- implementation_stage 4, overshoot none.

Per-stage logs:
- stage 1: 8 passed;
- stage 2: 12 passed;
- stage 3: 6 passed;
- stage 4: 6 passed.

Nothing failed, errored, was skipped or was deselected. Output: `verify/out/s4-2/harness.txt`, `verify/out/s4-2/harness-iso/`.

Repository check (`harness check ... --track exposure`) found 1 problem: "stage-4/ has no room-4.json". The human adds room files after the run, so this finding is ignored. Output: `verify/out/s4-2/repocheck.txt`.

## 2. The measurements that failed in attempt 1 (A1, A2)

### A1. Dense family 3, W=50, seeds 1-4, slots 1000, default policy (AC-4.22 / AC-3.16b)

Each stage-4 round was followed at once by the same round on stage-3-pass (df-verify-stage-3:36ecd46) as a control.
POST /plans times, seeds 1/2/3/4, in ms:

| Round | Time | stage-4 360bdd9 | stage-3-pass control |
|---|---|---|---|
| r1 | 11:42-11:46 | 939 / 725 / **1160** / 998 | 959 / 854 / 829 / 811 |
| r2 | 11:46-11:50 | 728 / 751 / 736 / **1126** | 941 / **1172** / **1492** / **1029** |
| r3 | 11:50-11:54 | 728 / 884 / 805 / 659 | 844 / 894 / 899 / 793 |
| r4 | 11:54-11:58 | 725 / 781 / 728 / 676 | 850 / 900 / 870 / 876 |

The machine was not quiet during r1-r2, and r3 overlapped the start of the Reviewer's fuzz run:
- The Reviewer's in-process checks ran over 11:43-11:51. `review/REVIEW-4-2-oracle.js` was written at 11:43:30.
- I saw `node review/REVIEW-3-4-fuzz.js stage-4/src 3000` start at 11:50:27, and an earlier node process at 9.4 CPU-s per 20 s around 11:49.
- REVIEW OK was committed at 11:51:27.
- I told the Lead during the run.
- In the same window the control, which passed stage 3, read up to 1,492 ms.

### A1b. Quiet rerun of A1 (`s4_quiet_dense.sh`, 14:53-15:09)

Before each round I took a host snapshot: no node or python job of any seat was running, and host load was 10-34%.

| Round | stage-4 360bdd9 | stage-3-pass control |
|---|---|---|
| q1 | 714 / 730 / 722 / 708 | **1119** / 878 / 837 / 785 |
| q2 | 727 / 729 / 755 / 713 | 845 / 895 / 832 / **1349** |
| q3 | 694 / 720 / 733 / 732 | 805 / 873 / 836 / 915 |
| q4 | 711 / 739 / 854 / 756 | 808 / 906 / **1065** / 813 |

On the quiet machine, stage-4 had 0 of 16 plans at 1 s or more, with a maximum of 854 ms. Every plan was 201, with rule 3 and rule 4 clean. B3's dense W=50 rows on the same image had a maximum of 743 ms. The control is the stage-3-pass service: it reads ≥ 1 s on 3 of 16 in the quiet rounds too. That puts the rig's run-to-run noise at about ±400 ms.

Verdict for AC-4.22 dense: **PASS** under the CHECK's rule ("any plan ≥ 1 s on the AC-3.16b families with the default policy on a quiet machine is a FAIL"). The two stage-4 readings of 1,160 and 1,126 ms are recorded above and both fall in the non-quiet window. In attempt 1, 7 of 16 were at 1 s or more (max 1,252 ms).

### A1c. A1 repeat after the Reviewer's confirmation (15:12-15:23): stopped, not evidence

The Lead ordered this repeat. The host was not quiet:
- From 15:15, node ran `tmp-dev/t2/src/server.js`.
- From 15:20, node ran `tmp-dev/s4-360/src/server.js` repeatedly (7 or more processes, new ones starting 15:21-15:22). These are the Developer's working copies.
- Host load was 99% at 15:20 and 85% at 15:23.

Readings, which count neither way under the Lead's rule:

| Round | Times (ms) |
|---|---|
| stage-4 r1 | 858 / 1034 / 1065 / 911 |
| control r1 | 1010 / 1162 / 1189 / 843 |
| stage-4 r2 | 780 / 3428 / 2427 / 2793 |

I stopped my runner by exact PID at 15:23 and told the Lead. Output: `verify/out/s4-2/quiet2.log`, `verify/out/s4-2/quiet2/`.

### A2. 10 full-volume imports per policy (AC-4.22, within 10 s)

`s4_load.py --rule4-sample 0 --no-model --import-repeats 10 --keep-state` was run on each policy, then `import_inside.js` 3 times inside the container.

| Policy | Volume export | 10 imports (ms) | Inside the container |
|---|---|---|---|
| default, seed 23 | 22.0 MB | 3758, 3843, 3703, 4012, 3648, 3973, 4223, 5819, 3990, 3702 (max 5,819) | 4878, 4445, 4149 |
| starting, seed 17 | 24.2 MB | 4242, 3849, 4353, 4230, 3921, 4159, 5285, 4032, 4913, 4912 (max 5,285) | 4011, 4024, 3756 |

Both loads finished with 17 PASS, 0 FAIL, 1 NOTE (model views off). Nothing was ≥ 1 s. SIGKILL restart took 4.8 s on the default policy and 5.3 s on the starting policy, with reads unchanged. In attempt 1 these imports took 9.6-12.1 s. **PASS**.

## 3. Full rerun (B2, `s4_run.sh` with PORT0=28080)

| Suite | Result | Covers |
|---|---|---|
| s4_selftest | all oracle cases pass | oracle |
| s1_ac --stage2/3/4-compat | 828 PASS, 0 FAIL, 8 NOTE (same notes as attempt 1) | stage-1 ACs not superseded |
| s2_ac --stage3/4-compat | 569 PASS, 0 FAIL, 2 NOTE | stage-2 ACs |
| s3_ac --stage4-compat | 395 PASS, 0 FAIL | stage-3 ACs (AC-3.15 superseded) |
| s2_dash --stage4-compat | 33 PASS, 0 FAIL | AC-2.27..2.34 |
| s4_ac, all groups | 415 PASS, 0 FAIL, 5 NOTE | AC-4.1..4.21, 4.23, 4.24 |

The 5 s4_ac NOTEs are the same as in attempt 1:
- AC-4.12: the via `[['api']]` of a later-dated release named by a late scan, equal to the model (A32).
- AC-4.20: four 409 stale_time answers to a scan dated before a stage-1/2 document's highest day. A27 allows these.

"Transport errors" (15-37 per suite) are the retried connection resets around the kill/restart groups, the same as attempt 1.

### Default-policy load (seed 17, 180 days, rule-4 sample 30, model views every 45 days): 36 PASS, 0 FAIL

- Volume reached: 3,000 releases, 600 advisories, 300 deployments × 30 packages, 180 days.
- Request mix: 1,062 late scans, 165 refused at 15 back, 118 amendments, 17 withdrawals, 44 `since`, 531 acceptances, 910 `known` reads.
- Every response was as expected, and no request took 1 s or more.

Slowest per endpoint:

| Endpoint | n | max ms |
|---|---|---|
| POST /plans | 178 | 980.0 |
| POST /deployments/{id}/scans | 8,074 | 651 |
| POST /releases | 3,000 | 298.6 |
| POST /advisories | 600 | 176.9 |
| GET /summary | 650 | 265.5 |
| GET /exposures | 2,861 | 270.0 |
| GET /deployments/{id} | 580 | 261.7 |
| acceptances, amendments, withdrawals, exploited | — | ≤ 65.4 |
| export | — | ≤ 363 |

- Rule 3 was checked on all 177 plans. Rule 4 was checked on a sample of 1,050 exposures, of which 59 searches were too large. No violation.
- The state and the sampled `as_of` and `(as_of, known)` views equal the model.
- Full walks at limit 100 are equal.
- Import took 3,511 ms; reset 14 ms. SIGKILL restart: healthy after 4.8 s, reads unchanged, a late scan 14 back gets 200.

### Starting-policy load (EXPOSURE_POLICY=baseline, seed 17): 35 PASS, 0 FAIL, 3 NOTE

Run with `--rule4-sample 30 --start-compare --oracle-budget 1200 --no-model`.

- Every response was as expected, and no request took 1 s or more.
- Slowest per endpoint:
  - plans 706.9 ms;
  - scans 693.7 ms (8,892);
  - releases 237.9 ms;
  - reads 265.8 ms or less.
- Import took 3,451 ms; reset 17 ms. SIGKILL restart: 5.3 s, reads unchanged.
- Rule 3 was checked on all 177 plans with no violation.
- Rule 4 completed on 10 sampled plans (300 exposures, 4 searches too large) with no violation.
- Oracle sample: 35 of 177 plans (every 5 days). The oracle used 1,171 s of the 1,200 s budget; its longest call took 22.5 s.
- AC-4.21 oracle comparison: 0 plans compared (30 cut at the budget, 5 over the oracle's search cap). This is a NOTE under the Lead's ruling; AC-4.21 at depth is covered by s4_ac (6 rows PASS).
- Full-view comparison: off (NOTE).

## 4. Families (B3, `s3_shapes.sh`)

Default policy, every family, 0 FAIL:

| Family | Slowest plan |
|---|---|
| chains | ≤ 10 ms |
| dense | 914 ms |
| dense W=50 | 743 ms |
| fleets, closing | 411 ms |
| fleets, dead | 229 ms |

The 50-in-flight rounds (1 plan + 49 reads, on dense and fleet) had 0 of 50 requests at 1 s or more.

Starting policy (informational; AC-4.22 holds it to full-volume quarters):
- chains: ≤ 9 ms;
- dead fleets: ≤ 146 ms;
- closing fleets: up to 2,944 ms (8 rows at 1 s or more), as in attempt 1;
- 6 NOTEs where rule 4 is over the search cap.

## 5. OBJ-4.1 (B4, `s4_obj.sh`, world_4, seeds 301-303 × every profile, audited)

| Profile | 301 | 302 | 303 |
|---|---|---|---|
| standard | 54.2 | 58.0 | 49.8 |
| shared | 74.7 | 69.1 | 66.2 |
| staggered | 74.5 | 68.3 | 67.5 |
| interrupted | 71.5 | 66.7 | 62.5 |

- Mean 65.2 over 12 quarters, minimum 49.8, no zero-score quarter. Attempt 1 (seeds 201-203) had a mean of 64.5.
- Slowest request: 268.3 ms on the default service (POST /releases) and 186.2 ms on the starting policy.
- Standard stays below 70 on every seed. The objective informs the Lead; it never fails the stage.

## 6. Per-AC verdict

| AC | Result | Evidence |
|---|---|---|
| AC-4.1 amendment | PASS | s4_ac 37 rows; harness |
| AC-4.2 withdrawal | PASS | s4_ac 21 |
| AC-4.3 withdrawn final | PASS | s4_ac 8 |
| AC-4.4 advisory record | PASS | s4_ac 4 |
| AC-4.5 keys | PASS | s4_ac 12 |
| AC-4.6 since | PASS | s4_ac 19 |
| AC-4.7 state at a moment | PASS | s4_ac 4; loads vs model |
| AC-4.8 lifecycle | PASS | s4_ac 9; loads vs model |
| AC-4.9 fix_by by severity | PASS | s4_ac 14 |
| AC-4.10 open now / past as known now | PASS | s4_ac 5; load as_of views == model |
| AC-4.11 late-scan window | PASS | s4_ac 26; loads (1,062 late, 165 refused) |
| AC-4.12 late-scan effect | PASS | s4_ac 16 (1 NOTE, A32) |
| AC-4.13 known validation | PASS | s4_ac 21 |
| AC-4.14 known meaning | PASS | s4_ac 16; load (as_of, known) == model, stored reads unchanged |
| AC-4.15 acceptance | PASS | s4_ac 35 |
| AC-4.16 accepted effect | PASS | s4_ac 13 |
| AC-4.17 no assumed upgrades | PASS | s4_ac 8; loads (failed carry-outs) |
| AC-4.18 rules 3 and 4 now | PASS | s4_ac 23; both loads rule 3 on every plan, rule-4 samples; families |
| AC-4.19 stage-3 import | PASS | s4_ac 12; harness |
| AC-4.20 other documents / round trip | PASS | s4_ac 87 (4 NOTE, A27); loads after import == exporter |
| AC-4.21 starting policy | PASS | s4_ac 6 rows; at volume 0 plans compared = NOTE (ruling) |
| AC-4.22 limits | PASS | A1b quiet 16/16 < 1 s; A2 20 imports ≤ 5.8 s; both loads nothing ≥ 1 s; families 0 FAIL; OBJ max 268 ms |
| AC-4.23 durability | PASS | s4_ac 14; SIGKILL at volume on both policies |
| AC-4.24 concurrency | PASS | s4_ac 11; 50 in flight in loads and families |
| Earlier ACs (not superseded) | PASS | s1/s2/s3 compat, s2_dash, harness stages 1-3 |

## 7. Verdict

**VERIFY PASS.** The job's checks pass by the job's rule ("claimed stage: 4 on the shipped checks", 32/32, isolated), and every AC passes, old and new.

The two attempt-1 failures are fixed:
- dense W=50 plans on a quiet machine: 694-854 ms;
- full-volume imports: 3.6-5.8 s.

Recorded, not blocking:
- the 1,160 / 1,126 ms dense readings in the non-quiet window 11:42-11:51;
- the starting-policy closing fleets at up to 2.9 s (outside AC-4.22's starting-policy scope);
- the 0-plan AC-4.21 volume sample.

All containers are removed, and nothing I started is still running.
