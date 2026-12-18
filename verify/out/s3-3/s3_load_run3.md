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
| AC-3.16 | full walk limit 100 as_of 90 at volume (14406 exposures, 6.2s) | PASS | equal |  |
| AC-3.16 | export at volume with history within 1 s (max of 20) | PASS | <1000 ms | [161, 150, 128, 115, 130, 127, 102, 89, 116, 134, 188, 94, 97, 136, 163, 165, 112, 119, 98, 94] ms, 17817041 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 6405 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 51 ms |
| AC-3.16 | GET /_test/export: n=20 median 127.3 p95 187.9 max 187.9 ms | PASS | < 1000 ms | 187.9 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.7 p95 6.8 max 205.8 ms | PASS | < 1000 ms | 205.8 |
| AC-3.16 | GET /exposures: n=2096 median 31.7 p95 142.0 max 230.6 ms | PASS | < 1000 ms | 230.6 |
| AC-3.16 | GET /health: n=2 median 12.7 p95 12.7 max 12.7 ms | PASS | < 1000 ms | 12.7 |
| AC-3.16 | GET /summary: n=456 median 54.2 p95 154.5 max 210.3 ms | PASS | < 1000 ms | 210.3 |
| AC-3.16 | POST /_test/import: n=1 median 6405.4 p95 6405.4 max 6405.4 ms | PASS | < 10000 ms | 6405.4 |
| AC-3.16 | POST /_test/reset: n=3 median 32.1 p95 51.4 max 51.4 ms | PASS | < 10000 ms | 51.4 |
| AC-3.16 | POST /advisories: n=600 median 91.5 p95 186.7 max 214.8 ms | PASS | < 1000 ms | 214.8 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 5.9 p95 7.4 max 12.9 ms | PASS | < 1000 ms | 12.9 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 6.1 p95 9.4 max 10.4 ms | PASS | < 1000 ms | 10.4 |
| AC-3.16 | POST /deployments/{id}/scans: n=6238 median 46.1 p95 163.8 max 383.5 ms | PASS | < 1000 ms | 383.5 |
| AC-3.16 | POST /freezes: n=708 median 10.7 p95 17.3 max 43.5 ms | PASS | < 1000 ms | 43.5 |
| AC-3.16 | POST /plans: n=178 median 165.2 p95 485.7 max 788.9 ms | PASS | < 1000 ms | 788.9 |
| AC-3.16 | POST /releases: n=3000 median 71.0 p95 122.6 max 246.0 ms | PASS | < 1000 ms | 246.0 |
| AC-3.16 | POST /yanks: n=59 median 5.9 p95 14.0 max 16.0 ms | PASS | < 1000 ms | 16.0 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.803836626000702 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
