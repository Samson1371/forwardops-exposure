# s4_load.py results

seed 17, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-4.14 | 286 (as_of, known < highest) summary reads unchanged at the end | PASS | unchanged | [] |
| AC-4.18 | 177 plans at volume: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-4.18 | plans at volume: rule 4 (not accepted, current ranges) on a sample of 300 exposures (4 searches too large) | PASS | no violation | [] |
| AC-4.18 | oracle sample | NOTE |  | 35 of 177 plans sampled (every 5 days), oracle wall 1171 s of budget 1200.0 s, longest call 22.5 s; rule 4 completed on 10 plans, cut on 25 |
| AC-4.20 | after import at volume: sampled as_of, (as_of, known) and current reads == exporter | PASS | equal | [] |
| AC-4.21 | starting-policy plans at volume vs oracle | NOTE |  | no plan compared: 30 cut at the budget, 5 over the oracle's search cap (s3lib.SEARCH_CAP); mismatches [] |
| AC-4.22 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases, 600 advisories, 300 deployments x 30, 180 days, {'late': 1062, 'late_refused': 165, 'amend': 118, 'withdraw': 17, 'since': 44, 'accept': 531, 'known_reads': 910, 'asof_reads': 1470, 'plans': 177}, 11339 open exposures at the end |
| AC-4.22 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-4.22 | no request during the quarter took 1 s or more | PASS | none | [] |
| AC-4.22 | full-view comparison with the model | NOTE |  | off (--no-model) |
| AC-4.22 | full walk limit 100 as_of 89 known 89 at volume (14592 exposures, 6.4s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 165 known 178 at volume (11784 exposures, 8.6s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 178 known 179 at volume (11194 exposures, 9.1s) | PASS | equal |  |
| AC-4.22 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [190, 209, 130] ms, 24758812 bytes |
| AC-4.22 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 3451 ms |
| AC-4.22 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 17 ms |
| AC-4.22 | GET /_test/export: n=3 median 190.3 p95 209.1 max 209.1 ms | PASS | < 1000 ms | 209.1 |
| AC-4.22 | GET /deployments/{id}: n=280 median 82.0 p95 184.3 max 258.6 ms | PASS | < 1000 ms | 258.6 |
| AC-4.22 | GET /exposures: n=2161 median 24.4 p95 159.7 max 260.5 ms | PASS | < 1000 ms | 260.5 |
| AC-4.22 | GET /health: n=2 median 20.5 p95 20.5 max 20.5 ms | PASS | < 1000 ms | 20.5 |
| AC-4.22 | GET /summary: n=631 median 15.4 p95 156.1 max 265.8 ms | PASS | < 1000 ms | 265.8 |
| AC-4.22 | POST /_test/import: n=1 median 3451.3 p95 3451.3 max 3451.3 ms | PASS | < 10000 ms | 3451.3 |
| AC-4.22 | POST /_test/reset: n=3 median 21.1 p95 22.3 max 22.3 ms | PASS | < 10000 ms | 22.3 |
| AC-4.22 | POST /acceptances: n=531 median 8.9 p95 31.3 max 88.2 ms | PASS | < 1000 ms | 88.2 |
| AC-4.22 | POST /advisories: n=600 median 78.8 p95 138.1 max 143.4 ms | PASS | < 1000 ms | 143.4 |
| AC-4.22 | POST /advisories/{id}/amendments: n=118 median 6.7 p95 15.0 max 54.7 ms | PASS | < 1000 ms | 54.7 |
| AC-4.22 | POST /advisories/{id}/exploited: n=44 median 6.2 p95 24.5 max 34.2 ms | PASS | < 1000 ms | 34.2 |
| AC-4.22 | POST /advisories/{id}/withdrawal: n=17 median 6.3 p95 22.3 max 22.3 ms | PASS | < 1000 ms | 22.3 |
| AC-4.22 | POST /deployments/{id}/changes: n=29 median 13.5 p95 40.4 max 40.8 ms | PASS | < 1000 ms | 40.8 |
| AC-4.22 | POST /deployments/{id}/scans: n=8892 median 33.5 p95 243.7 max 693.7 ms | PASS | < 1000 ms | 693.7 |
| AC-4.22 | POST /freezes: n=531 median 9.0 p95 13.0 max 48.7 ms | PASS | < 1000 ms | 48.7 |
| AC-4.22 | POST /plans: n=178 median 131.9 p95 373.3 max 706.9 ms | PASS | < 1000 ms | 706.9 |
| AC-4.22 | POST /releases: n=3000 median 81.1 p95 124.9 max 237.9 ms | PASS | < 1000 ms | 237.9 |
| AC-4.22 | POST /yanks: n=59 median 8.4 p95 40.3 max 99.4 ms | PASS | < 1000 ms | 99.4 |
| AC-4.23 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.2959818199742585 |
| AC-4.23 | after SIGKILL at volume: sampled as_of, (as_of, known) and current reads unchanged | PASS | equal | [] |
| AC-4.23 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-4.23 | late scan window after restart (14 back) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"D000","team_id":"T00","criticality":5,"windows":[2,6],"packages":[{"ecosystem":"crane","package":"pkg-01","version":"29.1-1"},{"ecosystem":"crane","package":"pkg-24","version":"26.0+dddddddddddddddddddddddddddddddddddddddddd... |
