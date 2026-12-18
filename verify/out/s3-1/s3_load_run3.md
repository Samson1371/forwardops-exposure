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
| AC-3.16 | full walk limit 100 as_of 90 at volume (14406 exposures, 4.3s) | PASS | equal |  |
| AC-3.16 | export at volume with history within 1 s (max of 20) | PASS | <1000 ms | [727, 640, 593, 636, 647, 611, 625, 680, 614, 615, 640, 587, 618, 651, 619, 598, 614, 616, 588, 620] ms, 17817271 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 3294 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 13 ms |
| AC-3.16 | GET /_test/export: n=20 median 618.6 p95 726.6 max 726.6 ms | PASS | < 1000 ms | 726.6 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.2 p95 3.2 max 130.4 ms | PASS | < 1000 ms | 130.4 |
| AC-3.16 | GET /exposures: n=2096 median 19.4 p95 76.3 max 126.6 ms | PASS | < 1000 ms | 126.6 |
| AC-3.16 | GET /health: n=2 median 31.7 p95 31.7 max 31.7 ms | PASS | < 1000 ms | 31.7 |
| AC-3.16 | GET /summary: n=456 median 26.7 p95 79.7 max 110.9 ms | PASS | < 1000 ms | 110.9 |
| AC-3.16 | POST /_test/import: n=1 median 3294.0 p95 3294.0 max 3294.0 ms | PASS | < 10000 ms | 3294.0 |
| AC-3.16 | POST /_test/reset: n=3 median 21.0 p95 22.9 max 22.9 ms | PASS | < 10000 ms | 22.9 |
| AC-3.16 | POST /advisories: n=600 median 243.9 p95 374.1 max 419.2 ms | PASS | < 1000 ms | 419.2 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 6.3 p95 14.7 max 19.1 ms | PASS | < 1000 ms | 19.1 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 6.2 p95 15.0 max 16.1 ms | PASS | < 1000 ms | 16.1 |
| AC-3.16 | POST /deployments/{id}/scans: n=6238 median 133.8 p95 405.8 max 733.9 ms | PASS | < 1000 ms | 733.9 |
| AC-3.16 | POST /freezes: n=708 median 15.2 p95 42.3 max 74.9 ms | PASS | < 1000 ms | 74.9 |
| AC-3.16 | POST /plans: n=178 median 85.5 p95 331.6 max 509.7 ms | PASS | < 1000 ms | 509.7 |
| AC-3.16 | POST /releases: n=3000 median 243.9 p95 362.3 max 433.2 ms | PASS | < 1000 ms | 433.2 |
| AC-3.16 | POST /yanks: n=59 median 8.1 p95 17.2 max 20.9 ms | PASS | < 1000 ms | 20.9 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 3.2977553739910945 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
