# s3_load.py results

seed 29, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | 177 plans at volume: rule 3 incl. requirements (every upgrade) | PASS | no violation | [] |
| AC-3.6 | plans at volume: rule 4 on a sample of 1050 exposures (139 searches too large) | PASS | no violation | [] |
| AC-3.12 | 116 summary reads of past days unchanged at the end | PASS | unchanged | [] |
| AC-3.14 | after import at volume: sampled as_of days and current reads == exporter | PASS | equal | [] |
| AC-3.16 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases with 9552 requirements (max 10 each), 600 advisories, 300 deployments x 30 (75 with 30-package requirement graphs), 180 days, 177 plans, 59 yanks, 708 freezes, 1470 as_of reads, 13243 open exposures at the end |
| AC-3.16 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-3.16 | no request during the quarter took 1 s or more | FAIL | none | [('plan day 3', 'POST', '/plans', 1147)] |
| AC-3.16 | state and sampled past days == model at volume | PASS | equal | [] |
| AC-3.16 | full walk limit 100 as_of 90 at volume (14889 exposures, 6.2s) | PASS | equal |  |
| AC-3.16 | export at volume with history within 1 s (max of 5) | PASS | <1000 ms | [163, 236, 131, 138, 158] ms, 18163745 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 5977 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 12 ms |
| AC-3.16 | GET /_test/export: n=5 median 157.8 p95 236.5 max 236.5 ms | PASS | < 1000 ms | 236.5 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.6 p95 4.6 max 194.0 ms | PASS | < 1000 ms | 194.0 |
| AC-3.16 | GET /exposures: n=2169 median 24.8 p95 135.9 max 235.8 ms | PASS | < 1000 ms | 235.8 |
| AC-3.16 | GET /health: n=2 median 13.6 p95 13.6 max 13.6 ms | PASS | < 1000 ms | 13.6 |
| AC-3.16 | GET /summary: n=461 median 53.3 p95 147.4 max 232.5 ms | PASS | < 1000 ms | 232.5 |
| AC-3.16 | POST /_test/import: n=1 median 5976.9 p95 5976.9 max 5976.9 ms | PASS | < 10000 ms | 5976.9 |
| AC-3.16 | POST /_test/reset: n=3 median 21.8 p95 34.2 max 34.2 ms | PASS | < 10000 ms | 34.2 |
| AC-3.16 | POST /advisories: n=600 median 84.9 p95 148.8 max 188.9 ms | PASS | < 1000 ms | 188.9 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 5.9 p95 7.6 max 10.2 ms | PASS | < 1000 ms | 10.2 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 5.5 p95 8.4 max 9.9 ms | PASS | < 1000 ms | 9.9 |
| AC-3.16 | POST /deployments/{id}/scans: n=6332 median 42.4 p95 161.0 max 306.2 ms | PASS | < 1000 ms | 306.2 |
| AC-3.16 | POST /freezes: n=708 median 10.4 p95 17.6 max 83.4 ms | PASS | < 1000 ms | 83.4 |
| AC-3.16 | POST /plans: n=178 median 111.9 p95 403.6 max 1146.7 ms | FAIL | < 1000 ms | 1146.7 |
| AC-3.16 | POST /releases: n=3000 median 93.2 p95 141.9 max 270.0 ms | PASS | < 1000 ms | 270.0 |
| AC-3.16 | POST /yanks: n=59 median 5.8 p95 11.3 max 63.7 ms | PASS | < 1000 ms | 63.7 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.5414930759579875 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
