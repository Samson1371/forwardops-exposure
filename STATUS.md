# STATUS.md
Owner: Lead. Updated after every report.
Started: 2026-12-16 22:38 UTC (stage 1 job); stage 2 job 2026-12-17 04:32 UTC   Deadline: none given
Now: stage 2 PASSED at aee8174 (tag stage-2-pass pushed). Job was stage 2 only: run complete, AAR written, DONE sent.

## Stages
| Stage | State | Opened (UTC) | Passed (UTC) | Pass commit | Tag |
|---|---|---|---|---|---|
| 1 | passed, folder frozen | 2026-12-16 22:38 | 2026-12-17 00:26 | c53f4fc | stage-1-pass (pushed) |
| 2 | passed, folder frozen | 2026-12-17 04:32 | 2026-12-17 06:10 | aee8174 | stage-2-pass (pushed) |

## Acceptance criteria (current stage)
| AC | State | Commit | Evidence |
|---|---|---|---|
| AC-2.1 .. AC-2.38 | pass | aee8174 | verify/VERIFY-2-2.md (12/12 isolated, s2_ac 605 rows, s2_dash 33/33), review/REVIEW-2-2.md |
| AC-2.29 | pass (failed attempt 1: empty token showed no error) | aee8174 | verify/VERIFY-2-2.md, review/REVIEW-2-2.md |
| Carried stage-1 ACs | pass | b4916ba / aee8174 (code they exercise unchanged) | verify/VERIFY-2-1.md (s1 compat 830 rows) |
| OBJ-2.1 | pass | b4916ba (policy code byte-identical at aee8174) | seeds 1-5, 11-15: mean 60.7, min 53.4, no WorldError (verify/VERIFY-2-1.md) |

(Stage 1: AC-1.1..AC-1.39 and OBJ-1.1 pass at c53f4fc; verify/VERIFY-1-2.md, review/REVIEW-1-2.md.)

## Check rounds
| Stage | Attempt | Commit | Verifier | Reviewer |
|---|---|---|---|---|
| 1 | 1 | 7959e4f | PASS (verify/VERIFY-1-1.md: 8/8 isolated, 771/771 own, OBJ mean 53.0) | CHANGES (R1 crash on malformed target; review/REVIEW-1-1.md) |
| 1 | 2 | c53f4fc | PASS (verify/VERIFY-1-2.md: 8/8 isolated, 834/834 own, OBJ mean 53.0) | OK (review/REVIEW-1-2.md) |
| 2 | 1 | b4916ba | FAIL (AC-2.29 empty token shows no error; all else PASS: 8/8+12/12 isolated, 605+830 own rows, OBJ mean 60.7 min 53.4; verify/VERIFY-2-1.md @ 881cac0) | CHANGES (R1 empty token: `required` blocks submit, error hidden, fleet stays shown; AC-2.29; review/REVIEW-2-1.md @ ded92e0) |
| 2 | 2 | aee8174 | PASS (8/8+12/12 isolated; AC-2.29 fixed; verify/VERIFY-2-2.md @ 898a6b7) | OK (R1 fixed; review/REVIEW-2-2.md @ 394bb9e) |

## Open orders
| To | What | Commit | Sent (UTC) | Chased |
|---|---|---|---|---|
| none | all stage 2 orders closed | | | |

Closed stage 2 orders: BUILD (04:34, READY 05:40 at b4916ba); PREP Reviewer (DONE a9c8161), PREP Verifier (DONE 33807e4); CHECK 1 (05:41); FIX 1 (06:05, READY aee8174 06:06); CHECK 2 (06:08). No order went unanswered past 20 min.

## Non-blocking review notes
Stage 1 (stage-1/ frozen):
- R-1-1/1-2: N3 dev restart test not a true kill; N4 import trusts recorded upgrades under a valid checksum (A8 met); N5 >64 MiB body gets 413; N6 fix_by exactness near 2^53 (beyond stated days).
- V-1-1: windows returned in given order ([5,1]); day 2^53+1 refused 422 (beyond stated limits).
- V-1-2: `//health`, `//deployments/d1` answered like single-slash paths; spec defines no path normalization.

Stage 2 (stage-2/ frozen):
- R-2-1/2-2: N1 browser console logs the API's intended 401/403 on dashboard error states; N2 at 390 px the exposures table scrolls sideways (Version, Fix by, State off-screen); N4 freeze body deployment_id failing the id pattern gets 422, not 404 (consistent with stage-1 body ids); N5 weighted look-ahead capped at 60 days for long freezes (value estimate only). N3 closed in aee8174.
- V-2-1/2-2: repository check reports "stage-2/ has no room-2.json" (the human adds it after the run).
- Environment: isolated builds in WSL failed with "error getting credentials" for node:22-alpine until the image was pulled locally (Docker credsStore desktop.exe).
