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
| AC-4.22 | full walk limit 100 as_of 89 known 89 at volume (13769 exposures, 5.6s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 165 known 178 at volume (12122 exposures, 8.5s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 178 known 179 at volume (11509 exposures, 9.1s) | PASS | equal |  |
| AC-4.22 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [175, 151, 137] ms, 22309343 bytes |
| AC-4.22 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 7735 ms |
| AC-4.22 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 17 ms |
| AC-4.22 | GET /_test/export: n=3 median 150.7 p95 175.0 max 175.0 ms | PASS | < 1000 ms | 175.0 |
| AC-4.22 | GET /deployments/{id}: n=580 median 2.5 p95 347.7 max 650.2 ms | PASS | < 1000 ms | 650.2 |
| AC-4.22 | GET /exposures: n=2861 median 4.4 p95 349.8 max 652.9 ms | PASS | < 1000 ms | 652.9 |
| AC-4.22 | GET /health: n=2 median 9.9 p95 9.9 max 9.9 ms | PASS | < 1000 ms | 9.9 |
| AC-4.22 | GET /summary: n=650 median 36.6 p95 383.8 max 664.8 ms | PASS | < 1000 ms | 664.8 |
| AC-4.22 | POST /_test/import: n=1 median 7735.2 p95 7735.2 max 7735.2 ms | PASS | < 10000 ms | 7735.2 |
| AC-4.22 | POST /_test/reset: n=3 median 20.3 p95 23.5 max 23.5 ms | PASS | < 10000 ms | 23.5 |
| AC-4.22 | POST /acceptances: n=531 median 13.5 p95 39.5 max 84.3 ms | PASS | < 1000 ms | 84.3 |
| AC-4.22 | POST /advisories: n=600 median 96.9 p95 166.6 max 177.8 ms | PASS | < 1000 ms | 177.8 |
| AC-4.22 | POST /advisories/{id}/amendments: n=118 median 6.8 p95 34.0 max 63.1 ms | PASS | < 1000 ms | 63.1 |
| AC-4.22 | POST /advisories/{id}/exploited: n=44 median 7.1 p95 34.2 max 52.2 ms | PASS | < 1000 ms | 52.2 |
| AC-4.22 | POST /advisories/{id}/withdrawal: n=17 median 8.7 p95 28.3 max 28.3 ms | PASS | < 1000 ms | 28.3 |
| AC-4.22 | POST /deployments/{id}/changes: n=29 median 14.3 p95 40.5 max 64.1 ms | PASS | < 1000 ms | 64.1 |
| AC-4.22 | POST /deployments/{id}/scans: n=8074 median 74.6 p95 290.9 max 611.9 ms | PASS | < 1000 ms | 611.9 |
| AC-4.22 | POST /freezes: n=531 median 10.9 p95 45.1 max 289.3 ms | PASS | < 1000 ms | 289.3 |
| AC-4.22 | POST /plans: n=178 median 195.9 p95 609.4 max 846.4 ms | PASS | < 1000 ms | 846.4 |
| AC-4.22 | POST /releases: n=3000 median 90.9 p95 148.4 max 250.3 ms | PASS | < 1000 ms | 250.3 |
| AC-4.22 | POST /yanks: n=59 median 29.3 p95 76.4 max 204.1 ms | PASS | < 1000 ms | 204.1 |
| AC-4.23 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 8.553992986970115 |
| AC-4.23 | after SIGKILL at volume: sampled as_of, (as_of, known) and current reads unchanged | PASS | equal | [] |
| AC-4.23 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-4.23 | late scan window after restart (14 back) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"D000","team_id":"T00","criticality":5,"windows":[2,6],"packages":[{"ecosystem":"crane","package":"pkg-01","version":"29.1-1"},{"ecosystem":"crane","package":"pkg-24","version":"26.0+dddddddddddddddddddddddddddddddddddddddddd... |
