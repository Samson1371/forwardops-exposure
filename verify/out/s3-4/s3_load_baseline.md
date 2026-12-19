# s3_load.py results

seed 29, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | 177 plans at volume: rule 3 incl. requirements (every upgrade) | PASS | no violation | [] |
| AC-3.6 | plans at volume: rule 4 on a sample of 1050 exposures (175 searches too large) | PASS | no violation | [] |
| AC-3.12 | 113 summary reads of past days unchanged at the end | PASS | unchanged | [] |
| AC-3.14 | after import at volume: sampled as_of days and current reads == exporter | PASS | equal | [] |
| AC-3.16 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases with 9552 requirements (max 10 each), 600 advisories, 300 deployments x 30 (75 with 30-package requirement graphs), 180 days, 177 plans, 59 yanks, 708 freezes, 1470 as_of reads, 13220 open exposures at the end |
| AC-3.16 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-3.16 | no request during the quarter took 1 s or more | PASS | none | [] |
| AC-3.16 | state and sampled past days == model at volume | PASS | equal | [] |
| AC-3.16 | full walk limit 100 as_of 90 at volume (14579 exposures, 5.8s) | PASS | equal |  |
| AC-3.16 | export at volume with history within 1 s (max of 5) | PASS | <1000 ms | [119, 103, 109, 108, 116] ms, 19366390 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 4876 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 14 ms |
| AC-3.16 | GET /_test/export: n=5 median 109.2 p95 119.2 max 119.2 ms | PASS | < 1000 ms | 119.2 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.4 p95 7.7 max 379.8 ms | PASS | < 1000 ms | 379.8 |
| AC-3.16 | GET /exposures: n=2160 median 23.3 p95 133.0 max 323.5 ms | PASS | < 1000 ms | 323.5 |
| AC-3.16 | GET /health: n=2 median 173.9 p95 173.9 max 173.9 ms | PASS | < 1000 ms | 173.9 |
| AC-3.16 | GET /summary: n=458 median 50.2 p95 144.2 max 328.9 ms | PASS | < 1000 ms | 328.9 |
| AC-3.16 | POST /_test/import: n=1 median 4876.2 p95 4876.2 max 4876.2 ms | PASS | < 10000 ms | 4876.2 |
| AC-3.16 | POST /_test/reset: n=3 median 21.3 p95 22.7 max 22.7 ms | PASS | < 10000 ms | 22.7 |
| AC-3.16 | POST /advisories: n=600 median 83.8 p95 174.3 max 182.5 ms | PASS | < 1000 ms | 182.5 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 8.0 p95 20.8 max 92.6 ms | PASS | < 1000 ms | 92.6 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 9.3 p95 47.3 max 88.8 ms | PASS | < 1000 ms | 88.8 |
| AC-3.16 | POST /deployments/{id}/scans: n=6709 median 76.3 p95 392.6 max 751.0 ms | PASS | < 1000 ms | 751.0 |
| AC-3.16 | POST /freezes: n=708 median 15.1 p95 43.0 max 121.1 ms | PASS | < 1000 ms | 121.1 |
| AC-3.16 | POST /plans: n=178 median 151.8 p95 412.1 max 702.9 ms | PASS | < 1000 ms | 702.9 |
| AC-3.16 | POST /releases: n=3000 median 86.2 p95 124.7 max 918.2 ms | PASS | < 1000 ms | 918.2 |
| AC-3.16 | POST /yanks: n=59 median 19.0 p95 46.0 max 148.9 ms | PASS | < 1000 ms | 148.9 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.708453709026799 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
