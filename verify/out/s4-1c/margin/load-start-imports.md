# s4_load.py results

seed 17, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-4.14 | 280 (as_of, known < highest) summary reads unchanged at the end | PASS | unchanged | [] |
| AC-4.18 | 177 plans at volume: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-4.18 | plans at volume: rule 4 (not accepted, current ranges) on a sample of 0 exposures (0 searches too large) | PASS | no violation | [] |
| AC-4.20 | after import at volume: sampled as_of, (as_of, known) and current reads == exporter | PASS | equal | [] |
| AC-4.22 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases, 600 advisories, 300 deployments x 30, 180 days, {'late': 1062, 'late_refused': 165, 'amend': 118, 'withdraw': 17, 'since': 44, 'accept': 531, 'known_reads': 910, 'asof_reads': 1470, 'plans': 177}, 11865 open exposures at the end |
| AC-4.22 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-4.22 | no request during the quarter took 1 s or more | PASS | none | [] |
| AC-4.22 | state, sampled as_of and (as_of, known) views == model at volume | PASS | equal | [] |
| AC-4.22 | full walk limit 100 as_of 89 known 89 at volume (14414 exposures, 6.3s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 165 known 178 at volume (12273 exposures, 10.8s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 178 known 179 at volume (11731 exposures, 10.5s) | PASS | equal |  |
| AC-4.22 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [448, 153, 147] ms, 24741319 bytes |
| AC-4.22 | import at volume within 10 s -> 204 | FAIL | 204 <10000 ms | 204 10544 ms |
| AC-4.22 | import at volume repeated 10 times, each within 10 s -> 204 | FAIL | every one 204 <10000 ms | [10544, 10220, 10921, 11637, 10896, 12048, 10897, 12081, 10939, 12122] ms (max 12122, median 10939) |
| AC-4.22 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 21 ms |
| AC-4.22 | GET /_test/export: n=3 median 153.2 p95 448.3 max 448.3 ms | PASS | < 1000 ms | 448.3 |
| AC-4.22 | GET /deployments/{id}: n=580 median 2.3 p95 261.3 max 409.6 ms | PASS | < 1000 ms | 409.6 |
| AC-4.22 | GET /exposures: n=2890 median 4.2 p95 251.6 max 462.4 ms | PASS | < 1000 ms | 462.4 |
| AC-4.22 | GET /health: n=2 median 24.5 p95 24.5 max 24.5 ms | PASS | < 1000 ms | 24.5 |
| AC-4.22 | GET /summary: n=645 median 36.6 p95 270.7 max 457.0 ms | PASS | < 1000 ms | 457.0 |
| AC-4.22 | POST /_test/import: n=10 median 10939.3 p95 12122.1 max 12122.1 ms | FAIL | < 10000 ms | 12122.1 |
| AC-4.22 | POST /_test/reset: n=3 median 34.3 p95 43.1 max 43.1 ms | PASS | < 10000 ms | 43.1 |
| AC-4.22 | POST /acceptances: n=531 median 15.7 p95 24.8 max 78.1 ms | PASS | < 1000 ms | 78.1 |
| AC-4.22 | POST /advisories: n=600 median 102.2 p95 161.9 max 190.8 ms | PASS | < 1000 ms | 190.8 |
| AC-4.22 | POST /advisories/{id}/amendments: n=118 median 16.7 p95 41.2 max 69.0 ms | PASS | < 1000 ms | 69.0 |
| AC-4.22 | POST /advisories/{id}/exploited: n=44 median 16.7 p95 30.2 max 33.3 ms | PASS | < 1000 ms | 33.3 |
| AC-4.22 | POST /advisories/{id}/withdrawal: n=17 median 19.1 p95 35.9 max 35.9 ms | PASS | < 1000 ms | 35.9 |
| AC-4.22 | POST /deployments/{id}/changes: n=29 median 15.4 p95 24.1 max 182.7 ms | PASS | < 1000 ms | 182.7 |
| AC-4.22 | POST /deployments/{id}/scans: n=8879 median 61.1 p95 223.9 max 673.5 ms | PASS | < 1000 ms | 673.5 |
| AC-4.22 | POST /freezes: n=531 median 24.7 p95 50.9 max 77.5 ms | PASS | < 1000 ms | 77.5 |
| AC-4.22 | POST /plans: n=178 median 92.1 p95 331.4 max 519.4 ms | PASS | < 1000 ms | 519.4 |
| AC-4.22 | POST /releases: n=3000 median 85.8 p95 133.6 max 196.0 ms | PASS | < 1000 ms | 196.0 |
| AC-4.22 | POST /yanks: n=59 median 27.2 p95 47.6 max 274.3 ms | PASS | < 1000 ms | 274.3 |
| AC-4.23 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 9.325582710967865 |
| AC-4.23 | after SIGKILL at volume: sampled as_of, (as_of, known) and current reads unchanged | PASS | equal | [] |
| AC-4.23 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-4.23 | late scan window after restart (14 back) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"D000","team_id":"T00","criticality":5,"windows":[2,6],"packages":[{"ecosystem":"crane","package":"pkg-01","version":"29.1-1"},{"ecosystem":"crane","package":"pkg-24","version":"26.0+dddddddddddddddddddddddddddddddddddddddddd... |
