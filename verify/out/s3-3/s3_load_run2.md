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
| AC-3.16 | no request during the quarter took 1 s or more | FAIL | none | [('plan day 41', 'POST', '/plans', 1002)] |
| AC-3.16 | state and sampled past days == model at volume | PASS | equal | [] |
| AC-3.16 | full walk limit 100 as_of 90 at volume (14889 exposures, 4.8s) | PASS | equal |  |
| AC-3.16 | export at volume with history within 1 s (max of 5) | PASS | <1000 ms | [121, 115, 169, 128, 131] ms, 18163745 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 6124 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 12 ms |
| AC-3.16 | GET /_test/export: n=5 median 127.9 p95 168.9 max 168.9 ms | PASS | < 1000 ms | 168.9 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.5 p95 4.3 max 304.3 ms | PASS | < 1000 ms | 304.3 |
| AC-3.16 | GET /exposures: n=2169 median 27.2 p95 143.6 max 347.5 ms | PASS | < 1000 ms | 347.5 |
| AC-3.16 | GET /health: n=2 median 46.4 p95 46.4 max 46.4 ms | PASS | < 1000 ms | 46.4 |
| AC-3.16 | GET /summary: n=461 median 58.8 p95 160.0 max 321.3 ms | PASS | < 1000 ms | 321.3 |
| AC-3.16 | POST /_test/import: n=1 median 6124.5 p95 6124.5 max 6124.5 ms | PASS | < 10000 ms | 6124.5 |
| AC-3.16 | POST /_test/reset: n=3 median 20.9 p95 31.8 max 31.8 ms | PASS | < 10000 ms | 31.8 |
| AC-3.16 | POST /advisories: n=600 median 52.3 p95 89.9 max 120.8 ms | PASS | < 1000 ms | 120.8 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 5.7 p95 7.0 max 8.7 ms | PASS | < 1000 ms | 8.7 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 5.5 p95 7.6 max 15.7 ms | PASS | < 1000 ms | 15.7 |
| AC-3.16 | POST /deployments/{id}/scans: n=6332 median 41.5 p95 106.4 max 420.1 ms | PASS | < 1000 ms | 420.1 |
| AC-3.16 | POST /freezes: n=708 median 10.4 p95 15.1 max 61.7 ms | PASS | < 1000 ms | 61.7 |
| AC-3.16 | POST /plans: n=178 median 151.1 p95 380.8 max 1002.4 ms | FAIL | < 1000 ms | 1002.4 |
| AC-3.16 | POST /releases: n=3000 median 54.8 p95 86.6 max 138.5 ms | PASS | < 1000 ms | 138.5 |
| AC-3.16 | POST /yanks: n=59 median 5.5 p95 7.3 max 10.6 ms | PASS | < 1000 ms | 10.6 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.827683843031991 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
