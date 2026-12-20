# AAR.md
Owner: Lead. After-action review, track exposure, job: stage 1 of 4 only.

## Mission
Build `stage-1/`: a complete Exposure HTTP service (Dockerfile, RUN.md, source) that meets the stage-1 spec, passes the shipped stage-1 checks, and plans with lower quarter loss than the spec's §14 starting policy.

## Result
- Stage 1: **passed** at `c53f4fc` (tag `stage-1-pass`, pushed). Folder frozen.
- Stages 2-4: not attempted. The job covered stage 1 only.
- Shipped checks (isolated mode, clean clone): "claimed stage: 1 on the shipped checks", stage-1 suite 8/8.
- Verifier's own checks: 834/834 on every AC, at the spec's full stated volume.
- OBJ-1.1: world_1 score vs §14 baseline, mean 53.0 (min 46.3) over seeds 1-5 and 11-15. No WorldError, no audit difference.

## Timeline (UTC)
| Time | Event |
|---|---|
| 2026-12-16 22:38 | Job received; stage 1 spec opened |
| 22:40 | PLAN.md: AC-1.1..1.39, OBJ-1.1, A1..A8 (`ef4f9fb`) |
| 22:42 | BUILD to Developer (3 parts); PREP to Reviewer and Verifier |
| 22:44 | Ruling A9: GET /exposures limit/after 422 before deployment_id 404 (Reviewer question) |
| 23:03 | Ruling: AC-1.38 export held to 1 s, not 10 s (Verifier dispute, §2 table) |
| 23:48 | READY FOR CHECK `7959e4f` (committed 23:33); CHECK attempt 1 |
| 23:50 | REVIEW CHANGES: R1, one malformed request target (`GET //[`) killed the process (review/REVIEW-1-1.md) |
| 00:08 | VERIFY PASS `7959e4f` (verify/VERIFY-1-1.md); FIX attempt 1 sent |
| 00:09-00:11 | READY FOR CHECK `c53f4fc`; CHECK attempt 2 |
| 00:11 | REVIEW OK `c53f4fc` (review/REVIEW-1-2.md) |
| 00:26 | VERIFY PASS `c53f4fc` (verify/VERIFY-1-2.md); tagged and pushed |

Stage 1 wall clock: 1 h 48 min. Check rounds: 2.

## What the checks caught
- **Reviewer, R1 (blocking):** `new URL(req.url)` ran outside the request guard in `stage-1/src/server.js`. An unauthenticated `GET //[` threw ERR_INVALID_URL and exited node. After that, `/health` gave ECONNREFUSED (§4, AC-1.17/1.18). Fixed in `c53f4fc`: the target is parsed from the raw origin-form string, a malformed target gets 404 not_found, and a last-resort guard covers each request. New raw-socket tests fail on `7959e4f` and pass on `c53f4fc`. The Verifier added its own reproduction: 18 malformed targets, with `/health` checked after each one.
- **The Verifier passed attempt 1.** Its black-box suite did not cover malformed request targets. Code review caught R1, which is why both checks are needed.

## What worked
- Front-loaded PREP: the Reviewer and the Verifier read the spec and wrote their checklist and checks while the Developer built. Attempt 1 verdicts took 2 min (review) and 20 min (verify); attempt 2 took about 2 min and 15 min.
- Spec disputes came up before the first check and were settled in two one-message rulings (A9, AC-1.38 timing). No disputes during the check rounds.
- The Developer measured OBJ-1.1 against a switchable §14 baseline. The Verifier confirmed the score on seeds the Developer did not tune on.

## What broke
- The first build shipped a process-killing input path. Its own 23 tests and the shipped checks did not reach it.
- My AC-1.38 first draft gave export 10 s, which the spec does not allow. The Verifier caught it before any check ran.

## What to change
- Add a standing AC on every service stage: "no request, however malformed, stops the process; /health answers after it". Put raw-socket malformed targets in the Verifier's prep checks.
- When copying a limits table into ACs, quote the exact endpoints each limit names instead of grouping by feature.

## Numbers
- Check rounds: 2. FIX orders: 1. Re-plans (three-strikes): 0. Rulings: 2. Chased silences: 0.
- Non-blocking notes left open: N3-N6 (Reviewer) and V-1-1/V-1-2 (Verifier), listed in STATUS.md. All are beyond the spec's stated limits or already within its rules.

---

# Stage 2 job: after-action review
Job: stage 2 of 4 only, track exposure. Stage 1 was frozen at `stage-1-pass`.

## Mission
Build `stage-2/`: a copy of stage 1 extended with four package ecosystems and their version orders, shared upgrade slots, yanked releases, freezes, import of a stage-1 export, and an ops dashboard. It must pass the shipped stage 2 checks and plan with lower quarter loss than the stage-2 starting policy.

## Result
- Stage 2: **passed** at `aee8174` (tag `stage-2-pass`, pushed). Folder frozen. `stage-1/` unchanged.
- Stages 3-4: not attempted. The job covered stage 2 only.
- Shipped checks (isolated mode, clean build): stage 1 suite 8/8, stage 2 suite 12/12, "claimed stage: 2 on the shipped checks".
- Verifier's own checks: s2_ac 605 rows, s2_dash 33/33, stage-1 compatibility rerun 830 rows, 0 failures. Stage-1 import: 27 repeats byte-equal to the stage-1-pass service. Full stated volume: slowest request 714 ms (export), import 2.6 s, 151 MiB.
- OBJ-2.1: world_2 score against the stage-2 starting policy, mean 60.7 (min 53.4) over seeds 1-5 and 11-15. No WorldError.

## Timeline (UTC, 2026-12-17)
| Time | Event |
|---|---|
| 04:32 | Job received; stage 2 spec opened |
| 04:34 | PLAN.md stage 2: AC-2.1..2.38, OBJ-2.1, A10..A16 (`a84b6a9`); BUILD (5 parts) to Developer, PREP to Reviewer and Verifier |
| 04:39 | Ruling A17: GET /exposures ecosystem 422 before deployment_id 404 (Reviewer prep question) |
| 04:47 | Ruling AC-2.9: wren numeric pre-release identifier is newer than alphanumeric (Verifier caught my AC error) |
| 04:53 | Reviewer and Verifier prep done (review/CHECKLIST-2.md, verify/checks/s2_*) |
| 05:40 | READY FOR CHECK `b4916ba`; CHECK attempt 1 |
| 05:45 | REVIEW CHANGES: R1 empty dashboard token (review/REVIEW-2-1.md) |
| 06:05 | VERIFY FAIL on AC-2.29, everything else PASS (verify/VERIFY-2-1.md); FIX attempt 1 sent |
| 06:06 | READY FOR CHECK `aee8174`; CHECK attempt 2 at 06:08 |
| 06:09 | REVIEW OK (review/REVIEW-2-2.md) |
| 06:10 | VERIFY PASS (verify/VERIFY-2-2.md); tagged and pushed |

Stage 2 wall clock: 1 h 38 min. Check rounds: 2.

## What the checks caught
- **AC-2.29, empty token (both checks, independently):** the token input carried `required`, so the browser's own validation cancelled the Open click before the page's handler ran. An empty token showed no `dashboard-error`, and per the Reviewer the fleet stayed on screen after a successful open. The spec says the error shows, with no part of the fleet, whenever the token is not the ops token. Fixed in `aee8174`: `novalidate`, no `required`, the empty-token branch hides the fleet, and a DOM-level test covers it. The shipped suite passed on both commits, so this was caught only by the band's own checks.
- **AC-2.9 wording (before any build was checked):** I wrote the SemVer order (numeric older than alphanumeric). The spec reverses it. The Verifier's spec-built tables caught it during prep, and the ruling reached all seats before the first check.

## What worked
- The Reviewer and the Verifier both built independent models of the spec during prep: an order table for each ecosystem, a plan oracle and a starting-policy oracle. Every version, slot, yank and freeze AC passed on the first round.
- The stage-1 import requirement was planned explicitly with byte-exact replay (AC-2.25). All 27 repeats matched on the first check.
- Round 2 was scoped to the one-file diff, with `git diff` evidence that the policy and API code were byte-identical. That made the round take 4 minutes instead of a full rerun.

## What broke
- My AC-2.9 text contradicted the spec. I wrote it from memory of a familiar convention instead of the spec sentence.
- The first build shipped a dashboard that its own static tests and the shipped suite passed, but a real browser did not.
- Environment: WSL Docker could not fetch `node:22-alpine` (credential helper) until the image was pulled locally. This cost the Developer three isolated runs.

## What to change
- For any ordering rule, quote the spec sentence in the AC verbatim instead of paraphrasing it. Paraphrasing is where AC-2.9 went wrong.
- For UI ACs, require a browser-level (not static-HTML) Developer test for every error state the spec names, before READY FOR CHECK.
- Pre-pull the base images in WSL as part of standing the factory up.

## Numbers
- Check rounds: 2. FIX orders: 1. Re-plans (three-strikes): 0. Rulings: 2 (A17, AC-2.9). Chased silences: 0.
- Non-blocking notes left open: N1, N2, N4, N5 (Reviewer), listed in STATUS.md. None breaks spec text.

---

# Stage 3 job: after-action review
Job: stage 3 of 4 only, track exposure. Stages 1 and 2 were frozen at `stage-1-pass` and `stage-2-pass`.

## Mission
Build `stage-3/`: a copy of stage 2 extended with release requirements (`requires`), `via` on exposures, rule 3's third sentence, the set-based rule 4, `as_of` reads of past days, import of a stage-2 export, and the stage-3 starting policy. It must pass the shipped stage 3 checks and plan with lower quarter loss than the starting policy.

## Result
- Stage 3: **passed** at `36ecd46` (tag `stage-3-pass`, pushed). Folder frozen. `stage-1/` and `stage-2/` unchanged.
- Stage 4: not attempted. The job covered stage 3 only.
- Shipped checks (isolated mode, clean build): stage 1 suite 8/8, stage 2 12/12, stage 3 6/6, "claimed stage: 3 on the shipped checks". The repository check's only finding is the missing room-3.json, which the human adds.
- Verifier's own checks: s3_ac 499 PASS, 0 FAIL. Carried stage-1/2 checks: s1 830, s2 569, s2_dash 33, all passing.
- Plan time (AC-3.16b), default policy:
  - full-volume plans max 883 ms;
  - closing chain fleets 300x99 max 659 ms;
  - dense graphs W=5/20/50 max 874 ms;
  - 0 of 50 requests in flight behind a plan at or over 1 s.
- Starting policy, full-volume plans: max 703 ms.
- Other requests (AC-3.16a): max 918 ms. Import ≤ 5.1 s. Memory 250-263 MiB.
- SIGKILL at full volume, 4 times: healthy again after 5.4-5.8 s, reads unchanged.
- OBJ-3.1: world_3 against the starting policy, mean 65.9 (min 50.0) over 9 quarters (3 seeds x 3 profiles). No WorldError.
- Reviewer: rule 4 is exact. 53,923 fuzz searches x 5 engines agreed with brute force. 236 plans equalled a fresh planner's across restart, import and reset.

## Timeline (UTC)
| Time | Event |
|---|---|
| 12-18 04:17 | Job received; stage 3 spec opened |
| 04:22 | PLAN.md stage 3: AC-3.1..3.18, OBJ-3.1, A18..A24. BUILD to Developer; PREP to Reviewer and Verifier |
| 05:18 | RULING A24: the starting policy is not stopped by slots alone; I had added a stop the spec does not state (Verifier question; `0c82279`) |
| 05:29-05:31 | READY at `d945085`, then test-only `3d91c03`. CHECK 1 |
| 05:34 / 07:02 | REVIEW CHANGES R1, VERIFY FAIL (review/REVIEW-3-1.md, verify/VERIFY-3-1.md):<br>- R1: the rule-4 search was exponential on a 30-package requirement chain (N=18 5.2 s).<br>- VERIFY: one full-volume scan took 1,568 ms and one export 1,043 ms. |
| 07:03 / 07:30 | FIX 1; READY at `fce812f`. CHECK 2 at 07:31 |
| 07:46 / 09:27 | REVIEW CHANGES R2, VERIFY FAIL (review/REVIEW-3-2.md, verify/VERIFY-3-2.md):<br>- R2: chains with many versions took 2.7-23 s.<br>- One full-volume plan took 1,147 ms.<br>- Reads in flight behind a chain plan took over 1 s. |
| 09:28 / 11:05 | FIX 2; READY at `1bea43c`. CHECK 3 at 11:06 |
| 11:22 / 13:11 | REVIEW CHANGES R3, VERIFY FAIL (review/REVIEW-3-3.md, verify/VERIFY-3-3.md):<br>- R3: dense random graphs took 6-48 s.<br>- Closing chain fleets took 38-45 s. |
| 11:25 | Third strike on AC-3.16. Re-planned into AC-3.16a/b/c:<br>- 3.16a: every request except plans under 1 s.<br>- 3.16b: plans under 1 s on four named workload families.<br>- 3.16c: rule 4 stays exact; timings on NP-hard encodings are non-blocking.<br>(`4549611`) |
| 13:12 | Fresh BUILD on the new ACs |
| 13:24 | RULING: the starting policy stays exact ("fewest upgrades"); its timing is held to family (1) only (`6d1d531`) |
| ~13:00-13:55 | The Developer's session stopped on a network error and was restarted. It missed the BUILD and the ruling. Resent in full at 23:24 |
| 12-19 00:40 | READY at `36ecd46`. CHECK 4 at 00:44 |
| 00:59 | REVIEW OK (review/REVIEW-3-4.md @ `b2f450c`) |
| 03:04 | VERIFY PASS (verify/VERIFY-3-4.md @ `e9ffeaf`). Tagged and pushed |

Stage 3 wall clock: 22 h 47 min, about 10 h of it the Developer outage and resend gap. Check rounds: 4.

## What the checks caught
- **Every failure was on time limits (AC-3.16 / AC-3.18), never on function.** AC-3.1..3.15, AC-3.17 and OBJ-3.1 passed on round 1 and stayed green.
- **Reviewer shape repros found each worst case before the Verifier timed it:**
  - R1: a requirement chain;
  - R2: a chain with many versions;
  - R3: dense random graphs.
  Each fix closed one shape and exposed the next.
- **Round 3 led to the re-plan.** AC-3.16 had treated an exact rule 4 (NP-hard in general) as if every within-limit input could meet 1 s. The re-plan named the workload families that must meet it. It kept exactness unconditional and made NP-hard encodings non-blocking. After that the round converged.

## What worked
- The Reviewer's in-process repro scripts (review/REVIEW-3-*-*.js) turned "might be slow" into a measured, reproducible shape the Developer could target.
- The Verifier's family scripts (verify/checks/s3_chain.py, s3_dense.sh, s3_chains.sh) made each AC-3.16b family a repeatable container measurement.
- The Reviewer fuzzed the planner against brute force, and the Verifier checked exact samples. Together they kept every speed-up honest: no cap may answer "no set" when one exists.

## What broke
- My first AC-3.16 copied the 1 s limit onto plans without facing that exact rule 4 is NP-hard. That cost three rounds before the re-plan.
- A24 first added a stop the spec does not state. The Verifier caught it before any check.
- The Developer's session stopped on a network error. The BUILD and a ruling sat undelivered for about 10 hours before the resend.
- Margins are thin: plans at 874-883 ms and one POST /releases at 918 ms, against 1 s.

## What to change
- When a spec gives a time limit on an operation whose exact answer is a search, write the AC as named workload families plus an exactness rule from the start. Don't wait for three strikes.
- Ask the Reviewer for worst-case shape repros during PREP, before the first build is checked.
- After any seat restart, have the seat re-read its open order and confirm it at once. Chase within 20 minutes even across a long gap.

## Numbers
- Check rounds: 4. FIX orders: 2. Fresh BUILD after re-plan: 1. Re-plans (three-strikes): 1 (AC-3.16).
- Rulings: 3 (A24, AC-3.16 re-plan, starting-policy timing scope).
- Chased silences: 1 (Developer, after the session stop; BUILD resent).
- Non-blocking notes left open, listed in STATUS.md: R-3-4 N1-N3; V-3-4 open points. One is the starting policy on closing fleets at 2.8-3.5 s, non-blocking under the ruling.

---

# Stage 4 job: after-action review
Job: stage 4 of 4 only, track exposure. Stages 1-3 were frozen at `stage-1-pass` .. `stage-3-pass`.

## Mission
Build `stage-4/`, a copy of stage 3 extended with:
- advisory amendments and withdrawals;
- late exploit flags (`since`);
- moment-ordered exposures and rule 5 by the day read;
- late scans up to 14 days back;
- `known` reads;
- accepted risk;
- failed upgrades;
- import of a stage-3 export;
- the stage-4 starting policy.

It must pass the shipped stage-4 checks within the stated limits, then use at most 3 tuning rounds to raise OBJ-4.1 toward 70 on every profile.

## Result
- **Stage 4: passed** at `2513638` (tag `stage-4-pass`, pushed). Folder frozen. `stage-1/`..`stage-3/` unchanged.
- **Shipped checks** (isolated mode, clean build):
  - stage 1 8/8, stage 2 12/12, stage 3 6/6, stage 4 6/6;
  - "claimed stage: 4 on the shipped checks";
  - repository check: only the room-4.json finding, which the human adds.
- **Verifier's own checks on `2513638`:**
  - s4_ac 415 PASS / 0 FAIL / 5 allowed notes (A27, A32);
  - quiet dense W=50 slots 1000: 0/16 plans >= 1 s, max 821 ms;
  - full-volume default-policy load 36/0, plans max 792 ms;
  - import 3.1 s; SIGKILL restart 4.6 s.
- **OBJ-4.1 on fresh seeds 401-403**, scores for `2513638` vs the checks-pass version `360bdd9`:

  | Profile | 2513638 | 360bdd9 |
  |---|---|---|
  | standard | 57.5 | 53.4 |
  | shared | 69.2 | 66.6 |
  | staggered | 68.0 | 65.0 |
  | interrupted | 66.6 | 63.6 |
  | overall | 65.3 | 62.2 |

  - `2513638` was better on 12/12 quarters, with no zero quarter.
  - The target of 70 was not reached on any profile.

## Timeline (UTC)
| Time | Event |
|---|---|
| 12-19 03:46 | Job received; stage 4 spec opened |
| 03:49 | PLAN.md stage 4: AC-4.1..4.24, OBJ-4.1, A25..A31 (`008b9a9`). BUILD (4 parts) to the Developer; PREP to the Reviewer and the Verifier |
| 03:53 | RULING A27 narrowed (stage-1/2 import scan floor not specified) (`73d9e6a`), from a Reviewer prep note |
| 04:37 | RULING A32 (`via` from a later-dated release named by a late scan) (`2377881`), from a Verifier prep question |
| 05:57 | READY at `20d89b2`. CHECK 1 at 05:58 |
| 06:15-06:49 | Docker engine killed 3 times mid-check. Cause: the Developer's tuning rig killed by port, which hit com.docker.backend. Orders issued: only the Verifier uses Docker; stop the rig by exact PID (confirmed 07:57; leftover PID 51660 stopped 09:26) |
| 06:16 | REVIEW OK (review/REVIEW-4-1.md) |
| 12:11 | VERIFY FAIL on AC-4.22 only (verify/VERIFY-4-1.md):<br>- dense W=50 plans 7/16 >= 1 s;<br>- full-volume import 9.6-12.1 s.<br>FIX 1 sent 12:13 |
| ~17:05 | Developer session stopped on a network error and was restarted. FIX 1 resent in full at 17:32 |
| 17:41 | READY at `360bdd9`. CHECK 2 at 17:45 |
| 17:51 | REVIEW OK (review/REVIEW-4-2.md) |
| 21:12 | VERIFY PASS (verify/VERIFY-4-2.md). Tuning round 1 ordered at 21:15 |
| 22:40 | TUNING READY 1 at `2513638`. TUNE-CHECK 1 sent |
| 22:45 | REVIEW OK (review/REVIEW-4-T1.md) |
| 12-20 01:53 | VERIFY PASS, fresh seeds 401-403 (verify/VERIFY-4-T1.md). Tuning round 2 ordered |
| 03:16 | Developer: round 2 "no improvement" (every variant within ±0.3 on standard). Tuning stopped. Tagged `2513638` and pushed |

Stage 4 wall clock: 23 h 30 min. The checks were green at 21:12 (17 h 26 min); tuning took the rest.

## What the checks caught
- **Function held from round 1.** AC-4.1..4.21, 4.23 and 4.24 passed on `20d89b2`. The Reviewer's independent oracle matched every now, `as_of` and `known` field over 30 quarters x 140 steps.
- **The only failure was AC-4.22 limits:**
  - dense W=50 plans at 891-1252 ms;
  - full-volume imports close to or over 10 s.

  FIX 1 closed both with incremental requirement tracking, preparation only when idle, and a faster import. The quiet max became 854 ms and imports 3.6-5.8 s.
- **Timing verdicts were judged only on quiet rounds.** The Verifier's host snapshots showed rounds that overlapped Reviewer or Developer runs, and those rounds were rerun.

## What worked
- PREP again surfaced both spec ambiguities (A27, A32) before the first build, as one-message rulings.
- The AC-3.16b workload families from the stage-3 re-plan carried forward. AC-4.22 was concrete from the start, and stage 4 needed only one FIX.
- Tuning was disciplined:
  - fresh seeds reserved for confirmation;
  - the baseline held byte-unchanged and pinned by a test;
  - the Reviewer pre-reviewed the tuning diff while the Verifier held the machine.
- Round 2's clear "no improvement" report saved a round. It showed the remaining loss is slot capacity, not ranking.

## What broke
- **Machine discipline failed once, badly.** A seat's helper script killed processes by port and took down the Docker engine three times during a check. Its first "nothing running" report was wrong. About 6 h of check time was lost or repeated.
- **The Developer session outage again left an order undelivered** until the resend (about 30 min this time).
- **OBJ-4.1 stays below 70.** The standard profile is furthest off (57.5); the target was not met on any profile.

## What to change
- Make "stop only exact PIDs you recorded; never kill by port or name" part of every seat's prep order. Require each seat to list its own processes by full command line before it reports idle.
- Give the Verifier a host-load snapshot before every timing round as standard; it settled every noisy-round dispute here.
- For a slot-capacity-bound objective, aim tuning at what the policy can change, not only at value weights. Run loss attribution before round 1.

## Numbers
- Check rounds: 2, plus 1 tuning check. FIX orders: 1. Re-plans (three-strikes): 0. Rulings: 2 (A27, A32).
- Tuning rounds: 2 of 3. Round 1 improved on fresh seeds; round 2 had no candidate.
- Chased silences: 2 (FIX 1 resent after the Developer restart; rig-stop order chased at 07:06).
- Non-blocking notes left open, listed in STATUS.md: R-4-1 N1-N4, R-4-2 N1-N3, R-4-T1 N1.
