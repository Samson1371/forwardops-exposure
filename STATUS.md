# STATUS.md
Owner: Lead. Updated after every report.
Started: 2026-12-16 22:38 UTC   Deadline: none given
Now: stage 1 attempt 2: REVIEW OK at c53f4fc; waiting on Verifier

## Stages
| Stage | State | Opened (UTC) | Passed (UTC) | Pass commit | Tag |
|---|---|---|---|---|---|
| 1 | checking | 2026-12-16 22:38 | | | |

## Acceptance criteria (current stage)
| AC | State | Commit | Evidence |
|---|---|---|---|
| AC-1.1 .. AC-1.16, AC-1.19 .. AC-1.39 | pass (Verifier) | 7959e4f | verify/VERIFY-1-1.md |
| AC-1.17, AC-1.18 | fail (review R1) | 7959e4f | review/REVIEW-1-1.md |
| OBJ-1.1 | pass | 7959e4f | Verifier seeds 1-5, 11-15: mean 53.0, min 46.3, no WorldError |

## Check rounds
| Stage | Attempt | Commit | Verifier | Reviewer |
|---|---|---|---|---|
| 1 | 1 | 7959e4f | PASS (verify/VERIFY-1-1.md: 8/8 isolated, 771/771 own, OBJ mean 53.0) | CHANGES (R1 crash on malformed target; review/REVIEW-1-1.md) |
| 1 | 2 | c53f4fc | pending | OK (review/REVIEW-1-2.md) |

## Open orders
| To | What | Commit | Sent (UTC) | Chased |
|---|---|---|---|---|
| Reviewer, Verifier | CHECK stage 1 attempt 2 (3 parts) | c53f4fc | 2026-12-17 00:11 | |

## Non-blocking review notes
(Prep done: Reviewer review/CHECKLIST-1.md @ 2ece263; Verifier verify/checks/s1_*.py @ 82d48a6. Rulings: A9, AC-1.38 export 1 s.)
- R-1-1/1-2 (review/REVIEW-1-1.md, REVIEW-1-2.md): N1, N2 closed in c53f4fc. Open: N3 dev restart test not a true kill (Verifier docker kill covers AC-1.11); N4 import trusts recorded upgrades under a valid checksum (A8 met); N5 >64 MiB body gets 413; N6 fix_by exactness near 2^53 (beyond stated days).
- V-1-1 (verify/VERIFY-1-1.md): windows returned in given order ([5,1]); day 2^53+1 refused 422 (beyond stated limits).
