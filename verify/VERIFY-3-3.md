# VERIFY stage 3, attempt 3: FAIL (AC-3.16, AC-3.18: plans take 1.1 to 44.8 s on requirement chains that do close)

Commit: `1bea43c2e6acc3fe6dcf04f3b44c39634246ec0f`, folder `stage-3/`. ACs come from PLAN.md @ 0c82279 (AC-3.1..AC-3.18, OBJ-3.1,
A18..A24 with the A24 ruling) and are unchanged. The working tree at HEAD (1bea43c) was clean when the round started. Every
image is built by `svc.sh` from a clean clone checked out at 1bea43c (`df-verify-stage-3:1bea43c`). Since fce812f, only
`stage-3/src` (export-ledger.js, policy.js, requirements.js, server.js, new warmup.js) and `stage-3/test` changed.

## 1. The job's checks

The isolated mode decides the verdict.

```
python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 3 --mode isolated \
  --out /mnt/c/Users/bradl/band/band-work/checks/ver-s3-03-iso
  stage 1: pass
  stage 2: pass
  stage 3: pass
highest contiguous stage: 3
claimed stage: 3 on the shipped checks
```

report.json: revision 1bea43c, mode isolated, claimed_stage 3. Stage logs: stage 1, 8 passed; stage 2, 12 passed; stage 3,
6 passed; nothing failed or skipped. The next stage's probe ran; I read only the claimed-stage line. Output:
`verify/out/harness-3-3.txt`, `verify/out/harness-3-3-report.json`.

Repository check: 1 problem, "stage-3/ has no room-3.json" (ignored: the human adds it). Output: `verify/out/repocheck-3-3.txt`.

## 2. Own checks

`bash verify/checks/s3_run.sh 1bea43c EXPOSURE_POLICY=baseline verify/out/s3-3` built `df-verify-stage-3:1bea43c`,
`df-verify-stage-2:aee8174` and `df-verify-stage-1:c53f4fc`. All containers ran with `--cpus 2 --memory 3g`.

| Script | Result | File (`verify/out/s3-3/` unless named) |
|---|---|---|
| `s3_selftest.py` | PASS | `selftest.log` |
| `s1_ac.py --stage2-compat --stage3-compat` | 830 PASS, 0 FAIL, 6 NOTE | `s1_ac_compat.md` |
| `s2_ac.py --stage3-compat` | 569 PASS, 0 FAIL, 2 NOTE | `s2_ac_compat.md` |
| `s2_dash.py` | 33 PASS, 0 FAIL | `s2_dash.md` |
| `s3_ac.py`, all groups | 499 PASS, 0 FAIL | `s3_ac.md` |
| `s3_load.py` run 1 (seed 13, SIGKILL) | 30 PASS, 0 FAIL | `s3_load.md` |
| `s3_load.py` run 2 (seed 29, SIGKILL) | 28 PASS, **2 FAIL** (one plan 1,002.4 ms) | `s3_load_run2.md` |
| `s3_load.py` run 3 (seed 13, 20 exports, SIGKILL) | 30 PASS, 0 FAIL | `s3_load_run3.md` |
| `s3_chains.sh` chain shapes N=29, both policies | 24 PASS, 0 FAIL, 6 NOTE each | `chain-*.md` |
| `s3_chains.sh` fleets (dead-end and closing), weighted | 120 PASS, **1 FAIL** | `fleet-weighted.md`, `../s3-3-chains.txt` |
| `s3_chains.sh` fleets, baseline | 112 PASS, **12 FAIL** | `fleet-baseline.md` |
| 1 plan + 49 reads in flight (1:99:1, 300:99:30 dead), both policies | 2 PASS each | `conc-weighted.md`, `conc-baseline.md` |
| 1 plan (300:99:30 closes, slots 5) + 49 reads in flight, weighted | **FAIL** (50 of 50 waited about 44.5 s) | `conc-closes-weighted.*` |
| Weighted closing fleet repro, 900 s client timeout | 3 FAIL each repro | `repro-closes-weighted*.txt` |

The NOTEs are unchanged from attempt 2: stage-2 NOTEs, plus "rule-4 oracle stopped at its search cap" on the chain shapes,
whose answers are known by construction. Transport errors in the compat logs (21/12/9, up from 7/4/3) are `/health` polls
during SIGKILL restarts. Startup to healthy is now 0.76 s instead of 0.27 s because of the warm-up (AC-1.9: within 60 s).

## 3. Requirement chains and fleets (AC-3.5, AC-3.6, AC-3.16, AC-3.18)

`verify/checks/s3_chain.py --fleet D:V:A[:mode]`: D deployments (20 teams, all windows), each running wren k, a1..a29 at
1.0.0. Every package has V newer versions 2.0.0..2.(V-1).0, and A advisories cover < 2.0.0 of k, a1, .... Modes:

- **dead**: each newer k/a_i requires the next package >= 2.0.0; a29's newer versions need a package not run. No set closes
  anything.
- **closes**: the same, but a29's newer versions require nothing.
- **lock**: 2.j.0 requires the next package in [2.j.0, 2.(j+1).0); a29 is free.
- **lastonly / firstonly**: lock, but only a29 2.(V-1).0 / 2.0.0 is free, so exactly one closing set per deployment.

Checks for each plan: 201; rule 3 on every upgraded deployment; slots used (distinct shared versions) ≤ slots. Rule 4:
- dead, or no set fits in the slots: an empty plan;
- slots 1,000: every deployment closes k (its whole-chain set still fits);
- smaller slots: not empty;
- lastonly/firstonly: only the single closing version.

Every case is within the stated sizes: ≤ 300 deployments, 30 packages each, ≤ 3,000 releases with 1 requirement,
≤ 30 advisories, slots ≤ 1,000.

**Now under 1 s, both policies:**
- every dead-end fleet, including the attempt-2 failures (1:99:1, 1:40:30, 30:10:30, 300:10:30) and 300:99:30: max 197 ms
  weighted, 293 ms baseline (it was 2.2 to 23.1 s at fce812f);
- the N=29 chain shapes: max 18 / 45 ms;
- 1 plan + 49 reads in flight on the dead-end 1:99:1 and 300:99:30: 0 of 50 at 1 s or more.

Every plan in every mode meets rules 3 and 4 as above.

**Over 1 s, closing fleets of 300 deployments x 30 packages, 99 newer versions (3,000 releases):**

| Policy | Mode, advisories | slots 1000 | slots 30 | slots 5 | slots 4 | slots 2 |
|---|---|---|---|---|---|---|
| weighted | closes, 30 | 852 / 918 / 955 ms | 199 to 243 ms | **> 30 s (timeout), 44,427 ms, 44,764 ms** | | |
| weighted | closes, 30, the slots plan first on its state | | | **38,132 ms** | **28,521 ms** | **7,128 ms** |
| weighted | closes, 5 (no set fits: smallest needs 26 slots) | | | **38,028 ms** | **34,486 ms** | **14,809 ms** |
| weighted | lock / lastonly / firstonly, 30 | 580 / 360 / 547 ms | 195 / 150 / 189 ms | 279 / 170 / 192 ms | | |
| baseline | closes, 30 | **3,963 ms** | **4,405 ms** | **1,306 ms** | | |
| baseline | lock, 30 | **3,249 ms** | **3,202 ms** | **1,278 ms** | | |
| baseline | lastonly, 30 | **4,114 ms** | **4,267 ms** | **1,293 ms** | | |
| baseline | firstonly, 30 | **3,445 ms** | **3,334 ms** | **1,086 ms** | | |

Smaller weighted closing fleets: 30 deployments x 99 versions, slots 5 / 4 / 2 took **4,173 / 3,267 / 1,181 ms**.
300 deployments x 20 versions, slots 5 took **1,380 ms** (slots 4: 968 ms). Every one of these plans is a correct 201.

- What AC-3.16 expects: "POST /plans with slots up to 1,000 under this stage's rules" answers within 1 s, with "requirement
  graphs over up to 30 packages per deployment" and up to 3,000 releases.
- What I saw: weighted plans of 7 to 45 s when slots are few, so that few or no sets fit. Baseline plans of 1.1 to 4.4 s on
  every closing 300 x 99 fleet.

Repro: `s3_chain.py --base URL --fleet "300:99:30:closes" --slots 5,4,2 --timeout 900` (weighted, default policy).

With `--conc --slots 5` on the same state, one POST /plans and 49 reads were in flight together. All 50 took 1 s or more
(max 44,499 ms, all 2xx), because the reads wait for the plan (AC-3.18).

## 4. Full-volume load (AC-3.16, AC-3.17)

Same stated volume as attempts 1 and 2 (3,000 releases with up to 10 requirements, 600 advisories, 300 x 30, 180 days, 50 in
flight, 1,470 as_of reads). Each run used a fresh container.

| | Run 1 (seed 13) | Run 2 (seed 29) | Run 3 (seed 13) |
|---|---|---|---|
| `POST /plans` max (n=178) | 684.0 ms (p95 498) | **1,002.4 ms** (day 41, slots 1,000; p95 381) | 788.9 ms (p95 486) |
| `POST /deployments/{id}/scans` max | 266.6 ms | 420.1 ms | 383.5 ms |
| `GET /_test/export` max | 226.3 ms (of 3) | 168.9 ms (of 5) | 187.9 ms (of 20, median 127) |
| GET exposures / summary / deployments max | 260 / 238 / 241 ms | < 1 s | 231 / 210 / 206 ms |
| `POST /_test/import` | 6,734 ms | < 10 s | 6,405 ms |
| SIGKILL restart: healthy after | 5.5 s | 5.8 s | 5.8 s |
| model diffs, rule 3/4 violations, past reads changed | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| memory at the end | 237 MiB | 243 MiB | 238 MiB |

Run 2 had one plan over the limit: 1,002.4 ms on day 41 (slots 1,000). I repeated the same state and request 5 times on fresh
containers, exactly as the quarter asks it: 604, 560, 546, 493 and 634 ms (`probe-plan-seed29-day41.txt`). On its own this
would be the same intermittent call as attempt 1. The chain-fleet times in section 3 are not intermittent.

During the round, uncommitted Developer edits appeared in stage-3/ (dated 06:38 to 07:04 local), after my interim finding.
They overlap load run 3, the day-41 probes and OBJ-3.1, but not run 2 (06:00 to 06:19) or the chain runs (before 05:25). No
result here includes those edits: every image was built from a clean clone at 1bea43c.

## 5. Per AC

| AC | Result | Evidence |
|---|---|---|
| AC-3.1 | PASS | s3_ac 78 rows |
| AC-3.2 | PASS | |
| AC-3.3 | PASS | |
| AC-3.4 | PASS | |
| AC-3.5 | PASS | Every plan: s3_ac, 534 full-volume plans, every chain and fleet plan in every mode (rule 3 on every upgraded deployment, shared slots ≤ slots). |
| AC-3.6 | PASS | Spec example exact. N=29 chains as expected. Fleets: empty where no set exists or fits; every deployment closes k at slots 1,000; only the single closing version in lastonly/firstonly. Random worlds with exact search; 1,050 sampled exposures per load run. |
| AC-3.7 | PASS | |
| AC-3.8 | PASS | |
| AC-3.9 | PASS | |
| AC-3.10 | PASS | |
| AC-3.11 | PASS | |
| AC-3.12 | PASS | |
| AC-3.13 | PASS | |
| AC-3.14 | PASS | Full-volume import in 6.4 to 6.7 s. |
| AC-3.15 | PASS | Baseline equals my A24 oracle: 24 rows, 0 differences. |
| AC-3.16 | **FAIL** | Section 3: weighted plans take 7.1 to 44.8 s, and baseline plans 1.1 to 4.4 s, on 300-deployment closing chain fleets within the stated sizes, every time. Section 4: one full-volume plan took 1,002 ms (repeats 493 to 634 ms). |
| AC-3.17 | PASS | s3_ac restart group with the warm-up (healthy after 0.77 s; every as_of day, current reads and replays unchanged); SIGKILL at full volume in 3 runs, healthy after 5.5 to 5.8 s, sampled days unchanged. |
| AC-3.18 | **FAIL** | s3_ac concurrency rows PASS. 1 plan + 49 reads in flight on 1:99:1 and 300:99:30 (dead end): 0 of 50 at 1 s or more. On the closing fleet 300:99:30 (weighted, slots 5), 1 plan + 49 reads (`/summary`, `/exposures`, `/deployments/d000`) in flight: 50 of 50 took 1 s or more, max 44,499 ms; all 2xx. Expected: each within 1 s at 50 in flight (AC-1.6). Same cause as AC-3.16. |

Earlier ACs not superseded: all PASS (s1_ac compat 830, s2_ac compat 569, s2_dash 33, shipped stage-1/2 suites).

## 6. OBJ-3.1

`bash verify/checks/s3_obj.sh 1bea43c EXPOSURE_POLICY=baseline <tests> 1,2,3` (output: `s3-3/obj-3-1.txt`):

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

Mean score 65.9 over 9 quarters, minimum 50.0, no WorldError. Only seed 2 / shared differs from attempt 2: own loss 106,508,258
instead of 106,539,350, the same 66.5 score. Target met (informational).

## 7. Verdict

The job's checks pass by the job's rule: "claimed stage: 3 on the shipped checks", 26/26, isolated. Fixed since attempt 2:
- every dead-end chain fleet now answers in under 0.3 s, including R2's shapes and 300:99:30;
- the concurrency probe is clean.

AC-3.16 and AC-3.18 still fail. On requirement chains that can close, 300 deployments x 30 packages with 99 versions each, the default
policy takes 7 to 45 s when slots are few (slots 2 to 5), and the starting policy takes 1.1 to 4.4 s at every slots value
tried. Requests in flight wait behind such a plan (44.5 s). **VERIFY FAIL.**

## 8. Re-judged against the RULING (PLAN.md 4549611: AC-3.16 replaced by AC-3.16a/b/c)

The Lead's order: judge round 3 against AC-3.16a/b/c, and time family (3) in the container. Everything above was
measured at 1bea43c and still applies: s3_ac full, the isolated harness, a seed-29 full-volume run (run 2) and the
chain fleets of family (2).

### Family (3): dense random graphs

`verify/checks/s3_chain.py --dense W` and `verify/checks/s3_dense.sh` are my own generator of the family as the RULING
states it, run over HTTP against `df-verify-stage-3:1bea43c` (2 CPU / 3 GiB):
- 300 deployments in 20 teams, all windows.
- The same 30 wren packages, at random versions below index 50.
- 100 versions per package (3,000 releases). Every release above the first requires 10 other packages, each in a range
  W versions wide at a random place.
- 600 advisories, seed 1.
- Each plan is checked for: 201; rule 3 on every upgrade; shared slots ≤ slots; rule 4 on 20 sampled exposures with my
  exact search, capped at 20,000 candidate sets.

| Policy | W | slots 1000 | slots 30 | slots 5 | upgrades |
|---|---|---|---|---|---|
| weighted | 5 | **7,109 ms** | **7,288 ms** | **6,395 ms** | 0 / 0 / 0 |
| weighted | 20 | **39,642 ms** | **37,494 ms** | **41,072 ms** | 0 / 0 / 0 |
| weighted | 50 | **20,263 ms** | **3,054 ms** | **3,193 ms** | 8,881 (212 slots) / 51 / 7 |
| baseline | 5 | **7,984 ms** | **7,413 ms** | **9,565 ms** | 0 / 0 / 0 |
| baseline | 20 | **42,268 ms** | **38,326 ms** | **50,015 ms** | 0 / 0 / 0 |
| baseline | 50 | **no answer within 600 s** | **no answer within 600 s** | not run (stopped) | |

- Rules 3 and 4: rule 3 holds and slots stay within the limit on every plan that answered. On W=50 (weighted) all 60
  sampled rule-4 searches finished, with no missed set. On W=5 and W=20 my oracle stopped at its cap on every sample
  (NOTE), so rule 4 is unverified there; every plan was empty.
- In flight (AC-3.18 / AC-3.16b): on W=20 with slots 1,000, 1 plan + 49 reads (`/summary`, `/exposures`, a deployment)
  went out together. 49 of 50 (weighted) and 50 of 50 (baseline) took 1 s or more, max 42,192 / 43,979 ms, all 2xx.
- Outputs: `s3-3/dense.txt` (every row, including the baseline W=50 timeouts), `dense-weighted.md`,
  `dense-conc-*.md`. I stopped the baseline W=50 run after the two 600 s timeouts to free the machine, so no
  `dense-baseline.md` file was written.

### Per AC under the RULING

| AC | Result | Evidence |
|---|---|---|
| AC-3.16a | PASS | Three full-volume runs (seeds 13, 29, 13): every non-plan request under 1 s at 50 in flight. Scans max 420 ms, releases max 217 ms, export max 226 ms (20 exports, median 127), as_of reads max 260 ms, reset max 26 ms, import 6.4 to 6.7 s (< 10 s). |
| AC-3.16b | **FAIL** | Family (2), section 3: closing chain fleets, 300 x k..a29, 99 versions. Weighted takes 38 to 45 s at slots 5, 28.5 s at 4 and 7.1 s at 2; baseline takes 3.2 to 4.4 s at slots 1,000/30 and 1.1 to 1.3 s at slots 5. Family (3), above: every W and both policies take 3.1 s to more than 600 s. Family (1): one plan of 534 took 1,002 ms (seed 29, day 41); 5 repeats took 493 to 634 ms. Requests in flight behind a slow plan wait 42 to 44.5 s. |
| AC-3.16c | PASS (no finding) | No cap answered "no set" where my exact search found one. The spec example, chains, fleets (empty or full as constructed) and W=50 samples all agree. None of my timing findings is a hand-built NP-hard encoding: families (2) and (3) are named in AC-3.16b. |
| AC-3.18 | **FAIL** | Requests in flight behind a family (2) or (3) plan wait 42 to 44.5 s. |

Verdict under the RULING: **VERIFY FAIL** on AC-3.16b and AC-3.18. AC-3.16a passes.

### Second RULING (PLAN.md 6d1d531): AC-3.16b holds the starting policy to family (1) only

Under the new text, the baseline timings on families (2) and (3) above are non-blocking notes:
- closing fleets: 1.1 to 4.4 s;
- dense W=5 / 20: 7.4 to 50 s;
- dense W=50: no answer within 600 s.

The baseline policy was not timed per plan on family (1) this round. s3_load uses the default policy; OBJ-3.1 played
9 world_3 quarters on the baseline instance without a WorldError.

The verdict is unchanged: **VERIFY FAIL** on AC-3.16b and AC-3.18. The default policy fails on:
- family (2): 7.1 to 44.8 s;
- family (3): 3.1 to 41.1 s;
- requests in flight behind those plans: 42 to 44.5 s.
