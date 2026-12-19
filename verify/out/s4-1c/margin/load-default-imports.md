# s4_load.py results

seed 23, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-4.14 | 276 (as_of, known < highest) summary reads unchanged at the end | PASS | unchanged | [] |
| AC-4.18 | 177 plans at volume: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-4.18 | plans at volume: rule 4 (not accepted, current ranges) on a sample of 0 exposures (0 searches too large) | PASS | no violation | [] |
| AC-4.20 | after import at volume: sampled as_of, (as_of, known) and current reads == exporter | PASS | equal | [] |
| AC-4.22 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases, 600 advisories, 300 deployments x 30, 180 days, {'late': 1062, 'late_refused': 165, 'amend': 118, 'withdraw': 17, 'since': 44, 'accept': 531, 'known_reads': 910, 'asof_reads': 1470, 'plans': 177}, 11932 open exposures at the end |
| AC-4.22 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-4.22 | no request during the quarter took 1 s or more | PASS | none | [] |
| AC-4.22 | state, sampled as_of and (as_of, known) views == model at volume | PASS | equal | [] |
| AC-4.22 | full walk limit 100 as_of 89 known 89 at volume (13475 exposures, 5.8s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 165 known 178 at volume (12111 exposures, 8.9s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 178 known 179 at volume (11861 exposures, 10.6s) | PASS | equal |  |
| AC-4.22 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [214, 148, 146] ms, 21557446 bytes |
| AC-4.22 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 9703 ms |
| AC-4.22 | import at volume repeated 10 times, each within 10 s -> 204 | FAIL | every one 204 <10000 ms | [9703, 9639, 10769, 9606, 9605, 11048, 9561, 11712, 10333, 11189] ms (max 11712, median 10333) |
| AC-4.22 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 46 ms |
| AC-4.22 | GET /_test/export: n=3 median 147.8 p95 213.9 max 213.9 ms | PASS | < 1000 ms | 213.9 |
| AC-4.22 | GET /deployments/{id}: n=580 median 2.6 p95 236.8 max 345.1 ms | PASS | < 1000 ms | 345.1 |
| AC-4.22 | GET /exposures: n=2783 median 4.3 p95 232.5 max 381.5 ms | PASS | < 1000 ms | 381.5 |
| AC-4.22 | GET /health: n=2 median 20.8 p95 20.8 max 20.8 ms | PASS | < 1000 ms | 20.8 |
| AC-4.22 | GET /summary: n=641 median 35.2 p95 257.8 max 378.2 ms | PASS | < 1000 ms | 378.2 |
| AC-4.22 | POST /_test/import: n=10 median 10332.9 p95 11712.0 max 11712.0 ms | FAIL | < 10000 ms | 11712.0 |
| AC-4.22 | POST /_test/reset: n=3 median 46.5 p95 52.0 max 52.0 ms | PASS | < 10000 ms | 52.0 |
| AC-4.22 | POST /acceptances: n=531 median 13.7 p95 25.2 max 120.6 ms | PASS | < 1000 ms | 120.6 |
| AC-4.22 | POST /advisories: n=600 median 80.2 p95 173.7 max 211.1 ms | PASS | < 1000 ms | 211.1 |
| AC-4.22 | POST /advisories/{id}/amendments: n=118 median 10.2 p95 41.5 max 66.0 ms | PASS | < 1000 ms | 66.0 |
| AC-4.22 | POST /advisories/{id}/exploited: n=44 median 15.0 p95 28.1 max 50.1 ms | PASS | < 1000 ms | 50.1 |
| AC-4.22 | POST /advisories/{id}/withdrawal: n=17 median 13.4 p95 54.9 max 54.9 ms | PASS | < 1000 ms | 54.9 |
| AC-4.22 | POST /deployments/{id}/changes: n=29 median 14.7 p95 25.7 max 26.6 ms | PASS | < 1000 ms | 26.6 |
| AC-4.22 | POST /deployments/{id}/scans: n=7824 median 54.3 p95 212.3 max 495.6 ms | PASS | < 1000 ms | 495.6 |
| AC-4.22 | POST /freezes: n=531 median 16.8 p95 39.6 max 93.3 ms | PASS | < 1000 ms | 93.3 |
| AC-4.22 | POST /plans: n=178 median 133.5 p95 319.5 max 551.4 ms | PASS | < 1000 ms | 551.4 |
| AC-4.22 | POST /releases: n=3000 median 66.0 p95 116.2 max 183.5 ms | PASS | < 1000 ms | 183.5 |
| AC-4.22 | POST /yanks: n=59 median 26.4 p95 38.3 max 44.8 ms | PASS | < 1000 ms | 44.8 |
| AC-4.23 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 9.068018960009795 |
| AC-4.23 | after SIGKILL at volume: sampled as_of, (as_of, known) and current reads unchanged | PASS | equal | [] |
| AC-4.23 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-4.23 | late scan window after restart (14 back) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"D000","team_id":"T00","criticality":2,"windows":[1,2,6],"packages":[],"last_scan_day":165}} |
