# VERIFY stage 3, attempt 2: FAIL (AC-3.16 and AC-3.18: plans take 3 to 23 s on requirement chains with many versions)

Commit: `fce812f77c808f6ae142394362834327bb74208b`, folder `stage-3/`. ACs from PLAN.md @ 0c82279
(AC-3.1..AC-3.18, OBJ-3.1, A18..A24 with the A24 ruling), unchanged since attempt 1.
`git diff --quiet fce812f 1cb90b7 -- stage-1 stage-2 stage-3` succeeds (HEAD 1cb90b7 adds only STATUS.md), so every
run below tests the product code of fce812f. The harness ran at 01:32 to 01:33 local (working tree, before any
uncommitted edit; the first is dated 02:03). Every container is built by svc.sh from a clean clone checked out at
fce812f, so the Developer's later uncommitted edits in stage-3/ are not in any result here. Since attempt 1 (3d91c03), only `stage-3/src` (app.js, export-ledger.js,
journal.js, policy.js, requirements.js, state.js) and `stage-3/test` changed.

## 1. The job's checks

The isolated mode decides the verdict.

```
python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 3 --mode isolated \
  --out /mnt/c/Users/bradl/band/band-work/checks/ver-s3-02-iso
  stage 1: pass
  stage 2: pass
  stage 3: pass
highest contiguous stage: 3
claimed stage: 3 on the shipped checks
```

From report.json (revision 1cb90b7, mode isolated, provenance working-tree, claimed_stage 3) and the stage logs:

- stage 1: 8 passed.
- stage 2: 12 passed.
- stage 3: 6 passed.
- Nothing failed, errored or was skipped.

The next stage's probe also ran; I read only the claimed-stage line. Output files: `verify/out/harness-3-2.txt` and
`verify/out/harness-3-2-report.json`.

Repository check (`harness check ... --track exposure`): 1 problem, "stage-3/ has no room-3.json". The human adds room
files after the run, so it is ignored. Output: `verify/out/repocheck-3-2.txt`.

## 2. Own checks

`bash verify/checks/s3_run.sh fce812f EXPOSURE_POLICY=baseline verify/out/s3-2` works from clean `svc.sh` builds:

- `df-verify-stage-3:fce812f`
- `df-verify-stage-2:aee8174` (stage-2-pass)
- `df-verify-stage-1:c53f4fc` (stage-1-pass)

Every container runs with `--cpus 2 --memory 3g`. The starting-policy instance runs with `EXPOSURE_POLICY=baseline`,
as stage-3/RUN.md says.

| Script | Result | File (`verify/out/s3-2/`) |
|---|---|---|
| `s3_selftest.py` | PASS | `selftest.log` |
| `s1_ac.py --stage2-compat --stage3-compat` (4 seeds x 300) | 830 PASS, 0 FAIL, 6 NOTE | `s1_ac_compat.md` |
| `s2_ac.py --stage3-compat` (stage-2 ACs except the superseded AC-2.35) | 569 PASS, 0 FAIL, 2 NOTE | `s2_ac_compat.md` |
| `s2_dash.py` (AC-2.27..2.34) | 33 PASS, 0 FAIL | `s2_dash.md` |
| `s3_ac.py`, all groups | 499 PASS, 0 FAIL, 0 NOTE | `s3_ac.md` |
| `s3_load.py` run 1 (seed 13, SIGKILL) | 30 PASS, 0 FAIL | `s3_load.md` |
| `s3_load.py` run 2 (seed 13, 20 exports) | 30 PASS, 0 FAIL | `s3_load_run2.md` |
| `s3_load.py` run 3 (seed 29, 5 exports) | 28 PASS, **2 FAIL** (one plan 1,147 ms) | `s3_load_run3.md` |
| `s3_chain.py` (new): chain shapes N=29, both policies | 24 PASS, 0 FAIL each | `chain-weighted.md`, `chain-baseline.md` |
| `s3_chain.py --fleet` (new): chains with many versions | 30 PASS, **12 FAIL** each policy | `fleet-weighted.md`, `fleet-baseline.md` |
| `s3_chain.py --fleet 1:99:1 --conc`: 1 plan + 49 reads in flight | **FAIL** both policies | `conc-weighted.md`, `conc-baseline.md` |

The NOTEs are the same as in stage 2 (for example `//health` normalisation and windows kept in input order). None is a
failure. The 6 NOTEs in each chain file record that my exact rule-4 oracle stopped at its search cap. On these shapes
the right answer is known by construction (no closing set exists, or exactly the whole chain closes), and the
upgrade count is checked against it.

## 3. Requirement chains (AC-3.6, AC-3.16, AC-3.18)

`verify/checks/s3_chain.py` builds every shape over HTTP against the container (2 CPU, 3 GiB), with my own code. Each
shape has one wren deployment running k, a1..aN at 1.0.0, an advisory on k < 2.0.0, k 2.0.0 requiring a1 >= 2.0.0,
and each newer a_i requiring a_(i+1) >= 2.0.0.

| Shape (30 packages) | slots | expected | weighted | baseline |
|---|---|---|---|---|
| dead: a29 needs a package not run | 30 / 1000 | 0 upgrades | 0, 15 / 7 ms | 0, 14 / 6 ms |
| back: a29 needs k < 2.0.0 | 30 | 0 | 0, 10 ms | 0, 7 ms |
| closes: a29 needs nothing | 30 / 1000 | all 30 | 30, 16 / 14 ms | 30, 64 / 29 ms |
| closes | 29 | 0 (no set fits) | 0, 15 ms | 0, 67 ms |
| pair: a27 needs b, c >= 2; b 2.0.0 needs c < 2.0.0 | 30 | 0 | 0, 7 ms | 0, 6 ms |
| steps: 3 newer versions, v needs next >= v, a29 dead | 30 | 0 | 0, 7 ms | 0, 6 ms |

Every row has the expected upgrade count, rule 3 holds, and the answer comes in under 1 s. The R1 shapes are fixed.

`--fleet D:V:A` uses the same chain shape, but every package has V newer versions (2.j.0) and a29's newer versions
need a package not run. It runs D deployments (20 teams, all windows), with A advisories on < 2.0.0 of k, a1, and so on.
No closing set exists, so every plan must be empty. Every row is within the stated sizes: at most 300 deployments,
30 packages per deployment, 3,000 releases with 1 requirement each, 30 advisories, and slots 1,000 / 30 / 5.

| D x packages | newer versions | releases | advisories | weighted (slots 1000 / 30 / 5) | baseline |
|---|---|---|---|---|---|
| 1 x 30 | 99 | 3,000 | 1 | **3,276 / 2,984 / 3,026 ms** | **2,928 / 2,675 / 2,769 ms** |
| 1 x 30 | 40 | 1,230 | 30 | **4,978 / 5,011 / 5,369 ms** | **4,773 / 4,958 / 4,829 ms** |
| 1 x 30 | 40 | 1,230 | 1 | 234 / 227 / 226 ms | 215 / 211 / 238 ms |
| 10 x 30 | 10 | 330 | 30 | 821 / 775 / 777 ms | 808 / 762 / 782 ms |
| 30 x 30 | 10 | 330 | 30 | **2,226 / 2,224 / 2,332 ms** | **2,218 / 2,216 / 2,372 ms** |
| 300 x 30 | 10 | 330 | 30 | **23,140 / 23,095 / 22,898 ms** | **22,167 / 22,636 / 22,706 ms** |
| 300 x 30 | 2 | 90 | 30 | 777 / 716 / 634 ms | 740 / 752 / 715 ms |

Every plan is 201 with 0 upgrades, so rules 3 and 4 hold (AC-3.5 and AC-3.6 PASS). 12 of the 21 plans for each
policy take more than 1 s, up to 23 s.

- What AC-3.16 expects: "POST /plans with slots up to 1,000 under this stage's rules" answers within 1 s, with
  requirement graphs over up to 30 packages per deployment and up to 3,000 releases.
- What I saw: 2.2 to 23.1 s. The Reviewer's R2 describes this shape. I reproduced it over HTTP in the container
  without the Reviewer's script.

Concurrency (AC-3.18, AC-1.6: 50 in flight, each within 1 s) uses the 1 x 30, 99-version state. One POST /plans
(slots 1,000) and 49 reads (`/summary`, `/exposures?limit=50`, `/deployments/d000`) are sent together:

- weighted: 49 of 50 took 1 s or more, max 3,180 ms;
- baseline: 50 of 50 took 1 s or more, max 2,927 ms.

All were 2xx. The reads wait for the plan to finish.

## 4. Full-volume load (AC-3.16)

Each run uses the stated volume and nothing past it:

- 20 teams and 300 deployments x 30 packages, 100 packages in all.
- 3,000 releases with 0..10 requirements; every 7th release has 10.
- 75 deployments with 30-package graphs in one ecosystem.
- 600 advisories over 180 days.
- Plans with slots up to 1,000, 50 requests in flight, and 1,470 as_of reads.

Each run used a fresh container, alone on the machine as far as my seat controls it.

| | Run 1 (seed 13) | Run 2 (seed 13) | Run 3 (seed 29) |
|---|---|---|---|
| `POST /deployments/{id}/scans` max (n about 6,240) | 298.4 ms | 269.7 ms | 306.2 ms |
| `GET /_test/export` (17.8 to 18.2 MB) max | 186.2 ms (of 3) | 216.2 ms (of 20, median 120) | 236.5 ms (of 5) |
| `POST /plans` max (n=178) | 768.0 ms | 821.6 ms | **1,146.7 ms** (day 3, slots 1,000) |
| `POST /releases` with requires max | 238.2 ms | < 1 s | 270.0 ms |
| `GET /exposures` / `/summary` / `/deployments` (as_of) max | 341 / 350 / 359 ms | < 1 s | 236 / 233 / 194 ms |
| `POST /_test/import` | 6,919 ms | 5,930 ms | 5,977 ms |
| model diffs, rule 3/4 violations | 0, 0 | 0, 0 | 0, 0 |
| memory at the end | 235 MiB | | 239 MiB |

The scan and export overruns from attempt 1 are gone. Export went from 600 to 1,043 ms down to 86 to 236 ms. Scans
peak at 306 ms.

Run 3 had one plan over the limit. On day 3 (slots 1,000, 35,405 open exposures, 2,094 upgrades), the plan took
1,146.7 ms. I rebuilt the same state with seed 29 and sent the same request again:

- 6 times on fresh containers, as the quarter asks it: 683, 717, 751, 764, 736 and 738 ms.
- 3 times cold, after an export: 696, 726 and 729 ms.
- 12 times after re-importing the same state: 508 to 864 ms.

Files: `probe-plan-seed29-day3*.txt`. So this plan costs about 0.5 to 0.86 s, and the 1,147 ms run happened once. Run 3
started at 02:28 local. Uncommitted edits to stage-3/src and stage-3/test are dated 02:03 to 02:26, so the Developer
was working on the machine around then, and other load during run 3 is possible. Plans are the endpoint closest to the limit at volume, with
a p95 of about 400 ms and a max of 768 to 822 ms in the clean runs. This intermittent overrun alone would be the same
call as attempt 1. The chain shapes in section 3 are not intermittent.

## 5. Per AC

| AC | Result | Evidence |
|---|---|---|
| AC-3.1 | PASS | s3_ac (78 rows): valid shapes 201; invalid shapes 422 and nothing changes. |
| AC-3.2 | PASS | Exact records, entries in the given order, bounds as written, byte-equal repeats. |
| AC-3.3 | PASS | Same-version lookup; an edge exists whether or not it holds; no edge to a package not run; imported releases require nothing. |
| AC-3.4 | PASS | Spec example; graph changes; cycle gives `[]`; code-point order; teams and filters; random worlds. |
| AC-3.5 | PASS | Designed plans x 2 policies, random worlds, 177 x 3 full-volume plans, every chain and fleet plan. |
| AC-3.6 | PASS | Spec example exact; shared-slot set; cycle; random worlds with exact search; 1,050 sampled exposures per load run; chain shapes as expected (all 30 with 30 slots, none with 29). |
| AC-3.7 | PASS | Plan record shape; `already_planned`. |
| AC-3.8 | PASS | Bad values give 422; A20 order; floor after stage-2 and stage-1 imports. |
| AC-3.9 | PASS | Every day of the history world; random as_of comparisons. |
| AC-3.10 | PASS | |
| AC-3.11 | PASS | |
| AC-3.12 | PASS | Past reads unchanged after later writes (random worlds plus 111 full-volume summary reads per run). |
| AC-3.13 | PASS | stage-2-pass export imported; repeats byte-equal, incl. refusals and after a round trip. |
| AC-3.14 | PASS | Stage-1 import; a stage-3 round trip keeps every as_of day; tampered documents give 422 and change nothing; full-volume import 5.9 to 6.9 s. |
| AC-3.15 | PASS | Baseline equals my A24 oracle: 24 rows (designed plans and 4 random seeds), 0 differences. Both policies meet AC-3.5/3.6. |
| AC-3.16 | **FAIL** | Section 3: POST /plans takes 2.2 to 23.1 s on chains with 10 to 99 versions per package (both policies; 12 of 21 plans each over 1 s). Section 4: one full-volume plan took 1,147 ms (1 of 534; 683 to 764 ms when repeated). |
| AC-3.17 | PASS | New journal: s3_ac restart group (SIGKILL, every as_of day and current reads unchanged, replays of releases with requires byte-equal, kill right after a 201). At full volume: SIGKILL in all 3 runs, healthy after 5.5 to 6.0 s, sampled days and current reads unchanged. |
| AC-3.18 | **FAIL** | s3_ac concurrency rows PASS (10 rows: releases with requires, plans, as_of reads during writes). With a plan from section 3 in flight, 49 or 50 of 50 requests took 1 s or more (max 3,180 ms weighted, 2,927 ms baseline). |

Earlier ACs not superseded: all PASS. That covers s1_ac compat (830 PASS), s2_ac compat (569 PASS), s2_dash (33 PASS)
and the shipped stage-1/2 suites.

## 6. OBJ-3.1

`bash verify/checks/s3_obj.sh fce812f EXPOSURE_POLICY=baseline <tests> 1,2,3` (output: `s3-2/obj-3-1.txt`):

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

Mean score 65.9 over 9 quarters, minimum 50.0, no WorldError. These are identical to attempt 1. Target met
(informational).

## 7. Verdict

The job's checks pass by the job's rule: "claimed stage: 3 on the shipped checks", 26 of 26 passed, isolated mode.
Every AC passes except two:

- **AC-3.16.** POST /plans takes 2.2 to 23.1 s on requirement chains within the stated sizes, under both policies,
  every time. One full-volume plan also took 1,147 ms, which was intermittent.
- **AC-3.18.** While such a plan runs, the other requests in flight wait 2.9 to 3.2 s.

Attempt 1's overruns (scans, export) are gone, and so are the R1 chain shapes. **VERIFY FAIL.**
