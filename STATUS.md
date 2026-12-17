# STATUS.md
Owner: Lead. Updated after every report.
Started: 2026-12-16 22:38 UTC (stage 1 job); stage 2 job 2026-12-17 04:32 UTC   Deadline: none given
Now: stage 2 attempt 2: REVIEW OK at aee8174; waiting on Verifier

## Stages
| Stage | State | Opened (UTC) | Passed (UTC) | Pass commit | Tag |
|---|---|---|---|---|---|
| 1 | passed, folder frozen | 2026-12-16 22:38 | 2026-12-17 00:26 | c53f4fc | stage-1-pass (pushed) |
| 2 | checking | 2026-12-17 04:32 | | | |

## Acceptance criteria (current stage)
| AC | State | Commit | Evidence |
|---|---|---|---|
| AC-2.1 .. AC-2.28, AC-2.30 .. AC-2.38 | pass | b4916ba | verify/VERIFY-2-1.md, review/REVIEW-2-1.md |
| AC-2.29 | checking | aee8174 | empty token: no error shown (VERIFY-2-1, REVIEW-2-1 R1) |
| OBJ-2.1 | pass | b4916ba | seeds 1-5, 11-15: mean 60.7, min 53.4, no WorldError (VERIFY-2-1) |

(Stage 1: AC-1.1..AC-1.39 and OBJ-1.1 pass at c53f4fc; verify/VERIFY-1-2.md, review/REVIEW-1-2.md.)

## Check rounds
| Stage | Attempt | Commit | Verifier | Reviewer |
|---|---|---|---|---|
| 1 | 1 | 7959e4f | PASS (verify/VERIFY-1-1.md: 8/8 isolated, 771/771 own, OBJ mean 53.0) | CHANGES (R1 crash on malformed target; review/REVIEW-1-1.md) |
| 1 | 2 | c53f4fc | PASS (verify/VERIFY-1-2.md: 8/8 isolated, 834/834 own, OBJ mean 53.0) | OK (review/REVIEW-1-2.md) |
| 2 | 1 | b4916ba | FAIL (AC-2.29 empty token shows no error; all else PASS: 8/8+12/12 isolated, 605+830 own rows, OBJ mean 60.7 min 53.4; verify/VERIFY-2-1.md @ 881cac0) | CHANGES (R1 empty token: `required` blocks submit, error hidden, fleet stays shown; AC-2.29; review/REVIEW-2-1.md @ ded92e0) |
| 2 | 2 | aee8174 | pending | OK (R1 fixed; review/REVIEW-2-2.md @ 394bb9e) |

## Open orders
| To | What | Commit | Sent (UTC) | Chased |
|---|---|---|---|---|
| Developer | BUILD stage 2: READY FOR CHECK b4916ba | base a84b6a9 | 2026-12-17 04:45 | closed 05:40 |
| Reviewer | CHECK stage 2 attempt 1: REVIEW CHANGES (ded92e0) | b4916ba | 2026-12-17 05:42 | closed |
| Verifier | CHECK stage 2 attempt 1: VERIFY FAIL (881cac0) | b4916ba | 2026-12-17 05:42 | closed |
| Developer | FIX stage 2 attempt 1: READY FOR CHECK aee8174 | b4916ba | 2026-12-17 06:07 | closed |
| Reviewer | CHECK stage 2 attempt 2: REVIEW OK (394bb9e) | aee8174 | 2026-12-17 06:12 | closed |
| Verifier | CHECK stage 2 attempt 2 | aee8174 | 2026-12-17 06:12 | |
| Reviewer | PREP stage 2 checklist: DONE a9c8161 (review/CHECKLIST-2.md) | a84b6a9 | 2026-12-17 04:45 | closed |
| Verifier | PREP stage 2 own checks: DONE 33807e4 (verify/checks/s2_*) | a84b6a9 | 2026-12-17 04:45 | closed |

## Non-blocking review notes
Stage 1 (closed with stage 1; stage-1/ is frozen):
- R-1-1/1-2: N3 dev restart test not a true kill; N4 import trusts recorded upgrades under a valid checksum (A8 met); N5 >64 MiB body gets 413; N6 fix_by exactness near 2^53 (beyond stated days).
- V-1-1: windows returned in given order ([5,1]); day 2^53+1 refused 422 (beyond stated limits).
- V-1-2: `//health`, `//deployments/d1` answered like single-slash paths; spec defines no path normalization.

Stage 2:
- R-2-1 (review/REVIEW-2-1.md): N1 console logs API 401/403 on error; N2 table scrolls sideways at 390 px; N3 dashboard tests static only; N4 freeze deployment_id failing the id pattern gets 422 not 404 (consistent with stage-1 body ids; no ruling needed); N5 weighted look-ahead capped at 60 days for long freezes (value estimate only).
