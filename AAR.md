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
