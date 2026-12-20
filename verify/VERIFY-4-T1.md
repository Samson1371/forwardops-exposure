# VERIFY stage 4, tuning round 1 (TUNE-CHECK 1): PASS

Commit under check: `25136389e4e2a5bfdfc713e57aa4ed6657777198`, folder `stage-4/`. Base for comparison: `360bdd90fa9dd07d2e2763cd9862949d97ea36a5`.

Diff 360bdd9..2513638 (stage-4 only):
- `src/policy.js`: +94/−3;
- `test/unreported-upgrades.test.js`: new, 121 lines;
- `RUN.md`: +7.

The product folders at HEAD and at the harness revision 03e45ff are identical to 2513638.

Runner: `verify/checks/s4_tune.sh`. Containers: `--cpus 2 --memory 3g`, built by `svc.sh` from a clean clone. Times are local (CST), 2026-12-19.

## 0. Runner incident (mine, not the product's)

The first run (16:43, at 13c5de6) finished steps 1 and 3 correctly. Step 2 crashed on startup in my own Python scripts: `FileNotFoundError` in `os.path.abspath`. The cause was the isolated harness (step 1), which left the runner shell's working directory stale on the /mnt/c mount, so any script that resolves its own path failed. Steps 4 and 5 would have failed the same way.

What I did:
- I stopped only the parent runner (PID 707330) and let the dense rounds of step 3 finish.
- I fixed `s4_tune.sh`: it now re-enters `$REPO` before every step, and a `STEPS` selector lets steps be run on their own.
- I reran steps 2, 4 and 5 (17:02-19:49, `verify/out/t4-1b.log`).

The failed step-2 logs are kept as `verify/out/t4-1/selftest-cwdfail.log` and `verify/out/t4-1/s4_ac-cwdfail.log`. They show no service request; the scripts never got past their imports.

## 1. The job's checks

```
python -m harness run --track exposure --repo .../result --stage 4 --mode isolated --out .../verify/out/t4-1/harness-iso
  stage 1: pass   stage 2: pass   stage 3: pass   stage 4: pass
claimed stage: 4 on the shipped checks
```

From `report.json`: mode isolated, revision 03e45ff (same product folders as 2513638).

Collected and passed per stage: 8/8, 12/12, 6/6 and 6/6. Every stage had 0 failed, 0 errors, 0 skipped, 0 deselected, 0 leaks and 0 fabrications.

Repository check: 1 problem, "stage-4/ has no room-4.json". The human adds room files after the run, so it is ignored.

## 2. Own checks: s4_selftest and s4_ac, all groups (tuned build)

- `s4_selftest`: all oracle cases pass.
- `s4_ac`, all groups: **415 PASS, 0 FAIL, 5 NOTE**. The groups are amend, withdraw, since, late, known, accept, failup, model, start, import3, import12, export4, restart and conc; the plan groups (accept, failup, late, model, start) are among them.
- The 5 NOTEs are identical to attempt 2:
  - AC-4.12: the via `[['api']]` of a later-dated release named by a late scan, equal to the model (A32).
  - AC-4.20: four 409 stale_time answers to a scan dated before a stage-1/2 document's highest day. A27 allows these.

These rows cover AC-4.1..AC-4.21, AC-4.23 and AC-4.24. AC-4.21 is checked against the starting policy on random worlds; the baseline is unchanged.

## 3. Dense family W=50, seeds 1-4, slots 1000, default policy: quiet rounds (AC-4.22 / AC-3.16b)

Each tuned round was followed at once by the same round on 360bdd9. I took a host snapshot before every round. No node or python job from any seat was running; the Reviewer's REVIEW OK was committed at 16:44:22, before the rounds began. Host load was 14-23%.

| Round | 2513638 (ms, seeds 1/2/3/4) | 360bdd9 (ms) |
|---|---|---|
| q1 16:46 | 815 / 789 / 722 / 689 | 766 / 767 / 772 / 747 |
| q2 16:50 | 767 / 821 / 736 / 712 | 740 / 756 / 702 / 720 |
| q3 16:54 | 739 / 791 / 735 / 699 | 725 / 745 / 712 / 710 |
| q4 16:58 | 729 / 765 / 736 / 715 | 715 / 721 / 864 / 760 |

- Tuned: 0 of 16 at 1 s or more, maximum 821 ms.
- 360bdd9: 0 of 16, maximum 864 ms.
- Every plan answered 201, with rules 3 and 4 clean (64 rows PASS per build). **PASS**.

## 4. Default-policy full-volume load, tuned build (seed 17, 180 days, rule-4 sample 30, model views): 36 PASS, 0 FAIL

- Volume reached: 3,000 releases, 600 advisories, 300 deployments × 30 packages, 180 days.
- Request mix: 1,062 late scans, 165 refused at 15 back, amendments, withdrawals, `since` flags, 531 acceptances and 910 `known` reads.
- Every response was as expected, and no request took 1 s or more.
- Rule 3 was checked on all 177 plans. Rule 4 was checked on a sample of 1,050 exposures, of which 49 searches were too large. No violation.
- The state and the sampled `as_of` and `(as_of, known)` views equal the model, and full walks are equal.

Slowest per endpoint:

| Endpoint | 2513638 | 360bdd9 (attempt 2) |
|---|---|---|
| POST /plans | 792.5 | 980.0 |
| POST /deployments/{id}/scans | 642.8 | 651.0 |
| POST /acceptances | 256.2 | 47.3 |
| POST /releases | 236.0 | 298.6 |
| POST /advisories | 129.6 | 176.9 |
| GET /summary | 248.6 | 265.5 |
| GET /exposures | 247.4 | 270.0 |
| GET /deployments/{id} | 242.7 | 261.7 |
| export (max of 3) | 553 | 363 |
| import | 3,110 | 3,511 |
| reset | 16 | 14 |

SIGKILL restart: healthy after 4.6 s, with reads unchanged.

## 5. OBJ-4.1, world_4, seeds 401-403 × every profile, audited (tuned, then 360bdd9 on the same seeds)

The starting-policy losses are identical in both runs, so the baseline is unchanged and the quarters are deterministic.

| Profile | Seed | 2513638 | 360bdd9 | Δ |
|---|---|---|---|---|
| standard | 401 | 57.2 | 54.1 | +3.1 |
| standard | 402 | 53.4 | 48.8 | +4.6 |
| standard | 403 | 61.8 | 57.4 | +4.4 |
| shared | 401 | 62.7 | 60.3 | +2.4 |
| shared | 402 | 69.6 | 66.4 | +3.2 |
| shared | 403 | 75.4 | 73.1 | +2.3 |
| staggered | 401 | 62.9 | 60.6 | +2.3 |
| staggered | 402 | 68.7 | 65.6 | +3.1 |
| staggered | 403 | 72.4 | 68.9 | +3.5 |
| interrupted | 401 | 60.3 | 58.6 | +1.7 |
| interrupted | 402 | 66.7 | 63.7 | +3.0 |
| interrupted | 403 | 72.9 | 68.4 | +4.5 |

Per-profile means and overall results:

| | 2513638 | 360bdd9 |
|---|---|---|
| standard | 57.5 | 53.4 |
| shared | 69.2 | 66.6 |
| staggered | 68.0 | 65.0 |
| interrupted | 66.6 | 63.6 |
| overall mean | 65.3 | 62.2 |
| minimum | 53.4 | 48.8 |
| zero-score quarters | 0 | 0 |

- The tuned build scores higher on 12 of 12 quarters, by +1.7 to +4.6.
- No profile reaches a mean of 70 on these seeds.
- Slowest request (service): 2513638 170.9 ms, 360bdd9 162.1 ms.

## 6. Verdict

**VERIFY PASS** for 2513638.
- The job's checks pass by the job's rule (isolated, 32/32, "claimed stage: 4 on the shipped checks").
- Every AC passes as at 360bdd9: s4_ac 415/0 and both loads' AC rows.
- No request took 1 s or more on a quiet machine:
  - dense W=50 plans: maximum 821 ms;
  - full-volume load plans: maximum 792 ms;
  - import: 3.1 s.

OBJ-4.1 on fresh seeds 401-403 is 65.3 against 62.2 for 360bdd9: better on every quarter, still below 70 on every profile. Earlier-stage compat suites were not rerun: the diff touches only `stage-4/src/policy.js`, tests and RUN.md, and the TUNE-CHECK scope does not include them.

All containers are removed, and nothing I started is still running.
