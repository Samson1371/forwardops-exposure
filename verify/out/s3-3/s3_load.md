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
| AC-3.16 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [226, 124, 120] ms, 17817041 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 6734 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 13 ms |
| AC-3.16 | GET /_test/export: n=3 median 123.8 p95 226.3 max 226.3 ms | PASS | < 1000 ms | 226.3 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.5 p95 5.3 max 240.8 ms | PASS | < 1000 ms | 240.8 |
| AC-3.16 | GET /exposures: n=2096 median 32.0 p95 141.7 max 259.6 ms | PASS | < 1000 ms | 259.6 |
| AC-3.16 | GET /health: n=2 median 9.6 p95 9.6 max 9.6 ms | PASS | < 1000 ms | 9.6 |
| AC-3.16 | GET /summary: n=456 median 55.4 p95 152.2 max 238.3 ms | PASS | < 1000 ms | 238.3 |
| AC-3.16 | POST /_test/import: n=1 median 6734.3 p95 6734.3 max 6734.3 ms | PASS | < 10000 ms | 6734.3 |
| AC-3.16 | POST /_test/reset: n=3 median 22.8 p95 23.8 max 23.8 ms | PASS | < 10000 ms | 23.8 |
| AC-3.16 | POST /advisories: n=600 median 74.9 p95 144.1 max 181.7 ms | PASS | < 1000 ms | 181.7 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 5.8 p95 6.9 max 11.3 ms | PASS | < 1000 ms | 11.3 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 5.8 p95 8.5 max 9.1 ms | PASS | < 1000 ms | 9.1 |
| AC-3.16 | POST /deployments/{id}/scans: n=6238 median 46.5 p95 140.5 max 266.6 ms | PASS | < 1000 ms | 266.6 |
| AC-3.16 | POST /freezes: n=708 median 10.8 p95 15.5 max 88.3 ms | PASS | < 1000 ms | 88.3 |
| AC-3.16 | POST /plans: n=178 median 163.8 p95 497.6 max 684.0 ms | PASS | < 1000 ms | 684.0 |
| AC-3.16 | POST /releases: n=3000 median 81.8 p95 127.5 max 216.6 ms | PASS | < 1000 ms | 216.6 |
| AC-3.16 | POST /yanks: n=59 median 6.0 p95 12.4 max 15.6 ms | PASS | < 1000 ms | 15.6 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.540443709993269 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
