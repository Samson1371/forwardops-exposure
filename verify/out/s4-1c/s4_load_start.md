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
| AC-4.22 | full walk limit 100 as_of 89 known 89 at volume (14414 exposures, 6.1s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 165 known 178 at volume (12273 exposures, 10.6s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 178 known 179 at volume (11731 exposures, 10.4s) | PASS | equal |  |
| AC-4.22 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [285, 208, 166] ms, 24741319 bytes |
| AC-4.22 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 9922 ms |
| AC-4.22 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 20 ms |
| AC-4.22 | GET /_test/export: n=3 median 207.6 p95 284.6 max 284.6 ms | PASS | < 1000 ms | 284.6 |
| AC-4.22 | GET /deployments/{id}: n=580 median 2.6 p95 263.1 max 891.5 ms | PASS | < 1000 ms | 891.5 |
| AC-4.22 | GET /exposures: n=2890 median 4.2 p95 253.2 max 882.1 ms | PASS | < 1000 ms | 882.1 |
| AC-4.22 | GET /health: n=2 median 35.2 p95 35.2 max 35.2 ms | PASS | < 1000 ms | 35.2 |
| AC-4.22 | GET /summary: n=645 median 35.2 p95 280.2 max 899.0 ms | PASS | < 1000 ms | 899.0 |
| AC-4.22 | POST /_test/import: n=1 median 9922.2 p95 9922.2 max 9922.2 ms | PASS | < 10000 ms | 9922.2 |
| AC-4.22 | POST /_test/reset: n=3 median 20.1 p95 26.9 max 26.9 ms | PASS | < 10000 ms | 26.9 |
| AC-4.22 | POST /acceptances: n=531 median 11.6 p95 26.2 max 80.7 ms | PASS | < 1000 ms | 80.7 |
| AC-4.22 | POST /advisories: n=600 median 86.9 p95 141.1 max 186.9 ms | PASS | < 1000 ms | 186.9 |
| AC-4.22 | POST /advisories/{id}/amendments: n=118 median 7.2 p95 27.8 max 46.0 ms | PASS | < 1000 ms | 46.0 |
| AC-4.22 | POST /advisories/{id}/exploited: n=44 median 7.3 p95 30.1 max 35.2 ms | PASS | < 1000 ms | 35.2 |
| AC-4.22 | POST /advisories/{id}/withdrawal: n=17 median 7.3 p95 22.6 max 22.6 ms | PASS | < 1000 ms | 22.6 |
| AC-4.22 | POST /deployments/{id}/changes: n=29 median 14.3 p95 31.0 max 33.5 ms | PASS | < 1000 ms | 33.5 |
| AC-4.22 | POST /deployments/{id}/scans: n=8879 median 58.8 p95 215.1 max 606.8 ms | PASS | < 1000 ms | 606.8 |
| AC-4.22 | POST /freezes: n=531 median 10.8 p95 25.4 max 52.8 ms | PASS | < 1000 ms | 52.8 |
| AC-4.22 | POST /plans: n=178 median 106.9 p95 219.0 max 558.7 ms | PASS | < 1000 ms | 558.7 |
| AC-4.22 | POST /releases: n=3000 median 77.6 p95 123.0 max 232.8 ms | PASS | < 1000 ms | 232.8 |
| AC-4.22 | POST /yanks: n=59 median 23.1 p95 44.3 max 50.4 ms | PASS | < 1000 ms | 50.4 |
| AC-4.23 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 9.840283104975242 |
| AC-4.23 | after SIGKILL at volume: sampled as_of, (as_of, known) and current reads unchanged | PASS | equal | [] |
| AC-4.23 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-4.23 | late scan window after restart (14 back) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"D000","team_id":"T00","criticality":5,"windows":[2,6],"packages":[{"ecosystem":"crane","package":"pkg-01","version":"29.1-1"},{"ecosystem":"crane","package":"pkg-24","version":"26.0+dddddddddddddddddddddddddddddddddddddddddd... |
