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
| AC-3.16 | export at volume with history within 1 s (max of 20) | PASS | <1000 ms | [97, 133, 89, 112, 108, 109, 101, 168, 75, 83, 84, 90, 126, 159, 91, 96, 84, 122, 109, 149] ms, 17817041 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 4810 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 12 ms |
| AC-3.16 | GET /_test/export: n=20 median 108.2 p95 168.1 max 168.1 ms | PASS | < 1000 ms | 168.1 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.3 p95 7.8 max 308.8 ms | PASS | < 1000 ms | 308.8 |
| AC-3.16 | GET /exposures: n=2096 median 28.1 p95 122.4 max 314.8 ms | PASS | < 1000 ms | 314.8 |
| AC-3.16 | GET /health: n=2 median 83.2 p95 83.2 max 83.2 ms | PASS | < 1000 ms | 83.2 |
| AC-3.16 | GET /summary: n=456 median 45.1 p95 130.0 max 597.0 ms | PASS | < 1000 ms | 597.0 |
| AC-3.16 | POST /_test/import: n=1 median 4809.6 p95 4809.6 max 4809.6 ms | PASS | < 10000 ms | 4809.6 |
| AC-3.16 | POST /_test/reset: n=3 median 25.5 p95 28.9 max 28.9 ms | PASS | < 10000 ms | 28.9 |
| AC-3.16 | POST /advisories: n=600 median 74.3 p95 103.9 max 112.5 ms | PASS | < 1000 ms | 112.5 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 8.1 p95 19.7 max 78.4 ms | PASS | < 1000 ms | 78.4 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 7.6 p95 47.8 max 59.6 ms | PASS | < 1000 ms | 59.6 |
| AC-3.16 | POST /deployments/{id}/scans: n=6238 median 67.1 p95 314.2 max 737.3 ms | PASS | < 1000 ms | 737.3 |
| AC-3.16 | POST /freezes: n=708 median 14.6 p95 55.7 max 326.3 ms | PASS | < 1000 ms | 326.3 |
| AC-3.16 | POST /plans: n=178 median 163.6 p95 501.0 max 883.1 ms | PASS | < 1000 ms | 883.1 |
| AC-3.16 | POST /releases: n=3000 median 67.3 p95 114.7 max 399.2 ms | PASS | < 1000 ms | 399.2 |
| AC-3.16 | POST /yanks: n=59 median 10.0 p95 61.3 max 206.7 ms | PASS | < 1000 ms | 206.7 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.360163354023825 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
