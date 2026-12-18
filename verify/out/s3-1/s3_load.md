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
| AC-3.16 | state and sampled past days == model at volume | PASS | equal | [] |
| AC-3.16 | full walk limit 100 as_of 90 at volume (14406 exposures, 4.9s) | PASS | equal |  |
| AC-3.16 | export at volume with history within 1 s (max of 3) | FAIL | <1000 ms | [1043, 714, 683] ms, 17817271 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 3786 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 14 ms |
| AC-3.16 | GET /_test/export: n=3 median 714.0 p95 1042.6 max 1042.6 ms | FAIL | < 1000 ms | 1042.6 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.4 p95 3.8 max 189.7 ms | PASS | < 1000 ms | 189.7 |
| AC-3.16 | GET /exposures: n=2096 median 22.3 p95 104.0 max 196.0 ms | PASS | < 1000 ms | 196.0 |
| AC-3.16 | GET /health: n=2 median 7.4 p95 7.4 max 7.4 ms | PASS | < 1000 ms | 7.4 |
| AC-3.16 | GET /summary: n=456 median 31.2 p95 111.0 max 177.1 ms | PASS | < 1000 ms | 177.1 |
| AC-3.16 | POST /_test/import: n=1 median 3785.6 p95 3785.6 max 3785.6 ms | PASS | < 10000 ms | 3785.6 |
| AC-3.16 | POST /_test/reset: n=3 median 23.1 p95 34.0 max 34.0 ms | PASS | < 10000 ms | 34.0 |
| AC-3.16 | POST /advisories: n=600 median 287.5 p95 380.8 max 410.9 ms | PASS | < 1000 ms | 410.9 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 6.3 p95 9.8 max 26.3 ms | PASS | < 1000 ms | 26.3 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 5.7 p95 7.5 max 9.5 ms | PASS | < 1000 ms | 9.5 |
| AC-3.16 | POST /deployments/{id}/scans: n=6238 median 117.1 p95 409.8 max 1567.6 ms | FAIL | < 1000 ms | 1567.6 |
| AC-3.16 | POST /freezes: n=708 median 13.0 p95 22.7 max 113.3 ms | PASS | < 1000 ms | 113.3 |
| AC-3.16 | POST /plans: n=178 median 109.1 p95 376.9 max 547.5 ms | PASS | < 1000 ms | 547.5 |
| AC-3.16 | POST /releases: n=3000 median 271.7 p95 679.6 max 907.8 ms | PASS | < 1000 ms | 907.8 |
| AC-3.16 | POST /yanks: n=59 median 5.8 p95 9.0 max 34.3 ms | PASS | < 1000 ms | 34.3 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 3.5250335519667715 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
