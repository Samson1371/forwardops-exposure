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
| AC-3.16 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [677, 950, 729] ms, 17817271 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 5263 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 15 ms |
| AC-3.16 | GET /_test/export: n=3 median 729.0 p95 949.6 max 949.6 ms | PASS | < 1000 ms | 949.6 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.7 p95 13.4 max 284.0 ms | PASS | < 1000 ms | 284.0 |
| AC-3.16 | GET /exposures: n=2096 median 27.7 p95 120.9 max 186.4 ms | PASS | < 1000 ms | 186.4 |
| AC-3.16 | GET /health: n=2 median 15.0 p95 15.0 max 15.0 ms | PASS | < 1000 ms | 15.0 |
| AC-3.16 | GET /summary: n=456 median 42.8 p95 127.1 max 175.5 ms | PASS | < 1000 ms | 175.5 |
| AC-3.16 | POST /_test/import: n=1 median 5262.8 p95 5262.8 max 5262.8 ms | PASS | < 10000 ms | 5262.8 |
| AC-3.16 | POST /_test/reset: n=3 median 17.8 p95 30.3 max 30.3 ms | PASS | < 10000 ms | 30.3 |
| AC-3.16 | POST /advisories: n=600 median 267.7 p95 317.3 max 325.2 ms | PASS | < 1000 ms | 325.2 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 6.3 p95 14.4 max 16.5 ms | PASS | < 1000 ms | 16.5 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 6.2 p95 15.5 max 16.4 ms | PASS | < 1000 ms | 16.4 |
| AC-3.16 | POST /deployments/{id}/scans: n=6238 median 119.6 p95 309.9 max 540.1 ms | PASS | < 1000 ms | 540.1 |
| AC-3.16 | POST /freezes: n=708 median 13.2 p95 29.6 max 51.7 ms | PASS | < 1000 ms | 51.7 |
| AC-3.16 | POST /plans: n=178 median 112.6 p95 481.5 max 646.2 ms | PASS | < 1000 ms | 646.2 |
| AC-3.16 | POST /releases: n=3000 median 255.1 p95 355.0 max 385.0 ms | PASS | < 1000 ms | 385.0 |
| AC-3.16 | POST /yanks: n=59 median 6.6 p95 15.2 max 19.1 ms | PASS | < 1000 ms | 19.1 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.03815689397743 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
