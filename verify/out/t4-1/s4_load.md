# s4_load.py results

seed 17, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-4.14 | 279 (as_of, known < highest) summary reads unchanged at the end | PASS | unchanged | [] |
| AC-4.18 | 177 plans at volume: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-4.18 | plans at volume: rule 4 (not accepted, current ranges) on a sample of 1050 exposures (49 searches too large) | PASS | no violation | [] |
| AC-4.20 | after import at volume: sampled as_of, (as_of, known) and current reads == exporter | PASS | equal | [] |
| AC-4.22 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases, 600 advisories, 300 deployments x 30, 180 days, {'late': 1062, 'late_refused': 165, 'amend': 118, 'withdraw': 17, 'since': 44, 'accept': 531, 'known_reads': 910, 'asof_reads': 1470, 'plans': 177}, 11764 open exposures at the end |
| AC-4.22 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-4.22 | no request during the quarter took 1 s or more | PASS | none | [] |
| AC-4.22 | state, sampled as_of and (as_of, known) views == model at volume | PASS | equal | [] |
| AC-4.22 | full walk limit 100 as_of 89 known 89 at volume (14545 exposures, 5.2s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 165 known 178 at volume (12207 exposures, 8.1s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 178 known 179 at volume (11632 exposures, 8.2s) | PASS | equal |  |
| AC-4.22 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [553, 184, 137] ms, 22269572 bytes |
| AC-4.22 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 3110 ms |
| AC-4.22 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 16 ms |
| AC-4.22 | GET /_test/export: n=3 median 184.4 p95 552.8 max 552.8 ms | PASS | < 1000 ms | 552.8 |
| AC-4.22 | GET /deployments/{id}: n=580 median 2.4 p95 136.6 max 242.7 ms | PASS | < 1000 ms | 242.7 |
| AC-4.22 | GET /exposures: n=2914 median 3.6 p95 140.0 max 247.4 ms | PASS | < 1000 ms | 247.4 |
| AC-4.22 | GET /health: n=2 median 72.9 p95 72.9 max 72.9 ms | PASS | < 1000 ms | 72.9 |
| AC-4.22 | GET /summary: n=644 median 13.9 p95 140.4 max 248.6 ms | PASS | < 1000 ms | 248.6 |
| AC-4.22 | POST /_test/import: n=1 median 3109.5 p95 3109.5 max 3109.5 ms | PASS | < 10000 ms | 3109.5 |
| AC-4.22 | POST /_test/reset: n=3 median 19.1 p95 22.1 max 22.1 ms | PASS | < 10000 ms | 22.1 |
| AC-4.22 | POST /acceptances: n=531 median 8.7 p95 29.1 max 256.2 ms | PASS | < 1000 ms | 256.2 |
| AC-4.22 | POST /advisories: n=600 median 73.0 p95 122.5 max 129.6 ms | PASS | < 1000 ms | 129.6 |
| AC-4.22 | POST /advisories/{id}/amendments: n=118 median 6.7 p95 11.0 max 45.8 ms | PASS | < 1000 ms | 45.8 |
| AC-4.22 | POST /advisories/{id}/exploited: n=44 median 6.4 p95 31.2 max 35.0 ms | PASS | < 1000 ms | 35.0 |
| AC-4.22 | POST /advisories/{id}/withdrawal: n=17 median 6.8 p95 11.2 max 11.2 ms | PASS | < 1000 ms | 11.2 |
| AC-4.22 | POST /deployments/{id}/changes: n=29 median 12.5 p95 38.2 max 38.5 ms | PASS | < 1000 ms | 38.5 |
| AC-4.22 | POST /deployments/{id}/scans: n=8060 median 32.0 p95 201.8 max 642.8 ms | PASS | < 1000 ms | 642.8 |
| AC-4.22 | POST /freezes: n=531 median 9.1 p95 13.9 max 45.2 ms | PASS | < 1000 ms | 45.2 |
| AC-4.22 | POST /plans: n=178 median 170.5 p95 490.6 max 792.5 ms | PASS | < 1000 ms | 792.5 |
| AC-4.22 | POST /releases: n=3000 median 65.1 p95 112.0 max 236.0 ms | PASS | < 1000 ms | 236.0 |
| AC-4.22 | POST /yanks: n=59 median 9.8 p95 39.0 max 44.7 ms | PASS | < 1000 ms | 44.7 |
| AC-4.23 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 4.5983028470072895 |
| AC-4.23 | after SIGKILL at volume: sampled as_of, (as_of, known) and current reads unchanged | PASS | equal | [] |
| AC-4.23 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-4.23 | late scan window after restart (14 back) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"D000","team_id":"T00","criticality":5,"windows":[2,6],"packages":[{"ecosystem":"crane","package":"pkg-01","version":"29.1-1"},{"ecosystem":"crane","package":"pkg-24","version":"26.0+dddddddddddddddddddddddddddddddddddddddddd... |
