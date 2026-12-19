# s3_load.py results

seed 13, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | 177 plans at volume: rule 3 incl. requirements (every upgrade) | PASS | no violation | [] |
| AC-3.6 | plans at volume: rule 4 on a sample of 1050 exposures (185 searches too large) | PASS | no violation | [] |
| AC-3.12 | 111 summary reads of past days unchanged at the end | PASS | unchanged | [] |
| AC-3.14 | after import at volume: sampled as_of days and current reads == exporter | PASS | equal | [] |
| AC-3.16 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases with 9648 requirements (max 10 each), 600 advisories, 300 deployments x 30 (75 with 30-package requirement graphs), 180 days, 177 plans, 59 yanks, 708 freezes, 1470 as_of reads, 12277 open exposures at the end |
| AC-3.16 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-3.16 | no request during the quarter took 1 s or more | PASS | none | [] |
| AC-3.16 | state and sampled past days == model at volume | PASS | equal | [] |
| AC-3.16 | full walk limit 100 as_of 90 at volume (14406 exposures, 4.7s) | PASS | equal |  |
| AC-3.16 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [173, 299, 90] ms, 17817041 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 4719 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 14 ms |
| AC-3.16 | GET /_test/export: n=3 median 173.0 p95 298.8 max 298.8 ms | PASS | < 1000 ms | 298.8 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.3 p95 10.3 max 352.3 ms | PASS | < 1000 ms | 352.3 |
| AC-3.16 | GET /exposures: n=2096 median 25.7 p95 109.0 max 359.3 ms | PASS | < 1000 ms | 359.3 |
| AC-3.16 | GET /health: n=2 median 28.5 p95 28.5 max 28.5 ms | PASS | < 1000 ms | 28.5 |
| AC-3.16 | GET /summary: n=456 median 41.8 p95 117.3 max 359.9 ms | PASS | < 1000 ms | 359.9 |
| AC-3.16 | POST /_test/import: n=1 median 4719.0 p95 4719.0 max 4719.0 ms | PASS | < 10000 ms | 4719.0 |
| AC-3.16 | POST /_test/reset: n=3 median 21.5 p95 33.7 max 33.7 ms | PASS | < 10000 ms | 33.7 |
| AC-3.16 | POST /advisories: n=600 median 56.5 p95 89.8 max 334.9 ms | PASS | < 1000 ms | 334.9 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 17.7 p95 55.7 max 67.5 ms | PASS | < 1000 ms | 67.5 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 13.9 p95 51.9 max 62.2 ms | PASS | < 1000 ms | 62.2 |
| AC-3.16 | POST /deployments/{id}/scans: n=6238 median 67.3 p95 312.4 max 701.7 ms | PASS | < 1000 ms | 701.7 |
| AC-3.16 | POST /freezes: n=708 median 27.6 p95 73.1 max 499.7 ms | PASS | < 1000 ms | 499.7 |
| AC-3.16 | POST /plans: n=178 median 153.6 p95 526.7 max 803.2 ms | PASS | < 1000 ms | 803.2 |
| AC-3.16 | POST /releases: n=3000 median 68.8 p95 113.7 max 347.8 ms | PASS | < 1000 ms | 347.8 |
| AC-3.16 | POST /yanks: n=59 median 21.8 p95 134.0 max 160.8 ms | PASS | < 1000 ms | 160.8 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.8120866669924 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
