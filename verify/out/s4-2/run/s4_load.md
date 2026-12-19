# s4_load.py results

seed 17, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-4.14 | 285 (as_of, known < highest) summary reads unchanged at the end | PASS | unchanged | [] |
| AC-4.18 | 177 plans at volume: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-4.18 | plans at volume: rule 4 (not accepted, current ranges) on a sample of 1050 exposures (59 searches too large) | PASS | no violation | [] |
| AC-4.20 | after import at volume: sampled as_of, (as_of, known) and current reads == exporter | PASS | equal | [] |
| AC-4.22 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases, 600 advisories, 300 deployments x 30, 180 days, {'late': 1062, 'late_refused': 165, 'amend': 118, 'withdraw': 17, 'since': 44, 'accept': 531, 'known_reads': 910, 'asof_reads': 1470, 'plans': 177}, 11640 open exposures at the end |
| AC-4.22 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-4.22 | no request during the quarter took 1 s or more | PASS | none | [] |
| AC-4.22 | state, sampled as_of and (as_of, known) views == model at volume | PASS | equal | [] |
| AC-4.22 | full walk limit 100 as_of 89 known 89 at volume (13769 exposures, 5.3s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 165 known 178 at volume (12122 exposures, 9.6s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 178 known 179 at volume (11509 exposures, 12.5s) | PASS | equal |  |
| AC-4.22 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [363, 180, 299] ms, 22309343 bytes |
| AC-4.22 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 3511 ms |
| AC-4.22 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 14 ms |
| AC-4.22 | GET /_test/export: n=3 median 298.5 p95 363.3 max 363.3 ms | PASS | < 1000 ms | 363.3 |
| AC-4.22 | GET /deployments/{id}: n=580 median 2.4 p95 133.8 max 261.7 ms | PASS | < 1000 ms | 261.7 |
| AC-4.22 | GET /exposures: n=2861 median 3.7 p95 134.3 max 270.0 ms | PASS | < 1000 ms | 270.0 |
| AC-4.22 | GET /health: n=2 median 23.7 p95 23.7 max 23.7 ms | PASS | < 1000 ms | 23.7 |
| AC-4.22 | GET /summary: n=650 median 13.5 p95 136.1 max 265.5 ms | PASS | < 1000 ms | 265.5 |
| AC-4.22 | POST /_test/import: n=1 median 3511.1 p95 3511.1 max 3511.1 ms | PASS | < 10000 ms | 3511.1 |
| AC-4.22 | POST /_test/reset: n=3 median 18.9 p95 32.6 max 32.6 ms | PASS | < 10000 ms | 32.6 |
| AC-4.22 | POST /acceptances: n=531 median 7.7 p95 29.3 max 47.3 ms | PASS | < 1000 ms | 47.3 |
| AC-4.22 | POST /advisories: n=600 median 145.4 p95 170.5 max 176.9 ms | PASS | < 1000 ms | 176.9 |
| AC-4.22 | POST /advisories/{id}/amendments: n=118 median 6.7 p95 9.7 max 65.4 ms | PASS | < 1000 ms | 65.4 |
| AC-4.22 | POST /advisories/{id}/exploited: n=44 median 6.5 p95 34.6 max 39.2 ms | PASS | < 1000 ms | 39.2 |
| AC-4.22 | POST /advisories/{id}/withdrawal: n=17 median 6.3 p95 16.3 max 16.3 ms | PASS | < 1000 ms | 16.3 |
| AC-4.22 | POST /deployments/{id}/changes: n=29 median 12.3 p95 22.6 max 28.9 ms | PASS | < 1000 ms | 28.9 |
| AC-4.22 | POST /deployments/{id}/scans: n=8074 median 29.7 p95 210.1 max 651.0 ms | PASS | < 1000 ms | 651.0 |
| AC-4.22 | POST /freezes: n=531 median 9.0 p95 13.8 max 41.4 ms | PASS | < 1000 ms | 41.4 |
| AC-4.22 | POST /plans: n=178 median 146.6 p95 369.4 max 980.0 ms | PASS | < 1000 ms | 980.0 |
| AC-4.22 | POST /releases: n=3000 median 66.5 p95 123.5 max 298.6 ms | PASS | < 1000 ms | 298.6 |
| AC-4.22 | POST /yanks: n=59 median 8.4 p95 27.9 max 38.2 ms | PASS | < 1000 ms | 38.2 |
| AC-4.23 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 4.79894669103669 |
| AC-4.23 | after SIGKILL at volume: sampled as_of, (as_of, known) and current reads unchanged | PASS | equal | [] |
| AC-4.23 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-4.23 | late scan window after restart (14 back) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"D000","team_id":"T00","criticality":5,"windows":[2,6],"packages":[{"ecosystem":"crane","package":"pkg-01","version":"29.1-1"},{"ecosystem":"crane","package":"pkg-24","version":"26.0+dddddddddddddddddddddddddddddddddddddddddd... |
