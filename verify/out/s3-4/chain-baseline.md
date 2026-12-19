# s3_chain.py baseline (http://127.0.0.1:18092)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | baseline dead N=29 (30 packages), slots 30: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline back N=29 (30 packages), slots 30: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline closes N=29 (30 packages), slots 30: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline closes N=29 (30 packages), slots 29: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline closes N=29 (30 packages), slots 1000: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline pair N=27 (30 packages), slots 30: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline steps N=29 (30 packages), slots 30: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline dead N=29 (30 packages), slots 1000: rule 3 | PASS | no violation | [] |
| AC-3.6 | baseline dead N=29 (30 packages), slots 30: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline dead N=29 (30 packages), slots 30 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.6 | baseline back N=29 (30 packages), slots 30: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline back N=29 (30 packages), slots 30 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.6 | baseline closes N=29 (30 packages), slots 30: 30 upgrades | PASS | 30 | 30 |
| AC-3.6 | baseline closes N=29 (30 packages), slots 29: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline closes N=29 (30 packages), slots 29 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.6 | baseline closes N=29 (30 packages), slots 1000: 30 upgrades | PASS | 30 | 30 |
| AC-3.6 | baseline pair N=27 (30 packages), slots 30: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline pair N=27 (30 packages), slots 30 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.6 | baseline steps N=29 (30 packages), slots 30: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline steps N=29 (30 packages), slots 30 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.6 | baseline dead N=29 (30 packages), slots 1000: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline dead N=29 (30 packages), slots 1000 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.16 | baseline dead N=29 (30 packages), slots 30: POST /plans 13 ms | PASS | < 1000 ms | 13 ms |
| AC-3.16 | baseline back N=29 (30 packages), slots 30: POST /plans 11 ms | PASS | < 1000 ms | 11 ms |
| AC-3.16 | baseline closes N=29 (30 packages), slots 30: POST /plans 15 ms | PASS | < 1000 ms | 15 ms |
| AC-3.16 | baseline closes N=29 (30 packages), slots 29: POST /plans 17 ms | PASS | < 1000 ms | 17 ms |
| AC-3.16 | baseline closes N=29 (30 packages), slots 1000: POST /plans 23 ms | PASS | < 1000 ms | 23 ms |
| AC-3.16 | baseline pair N=27 (30 packages), slots 30: POST /plans 10 ms | PASS | < 1000 ms | 10 ms |
| AC-3.16 | baseline steps N=29 (30 packages), slots 30: POST /plans 10 ms | PASS | < 1000 ms | 10 ms |
| AC-3.16 | baseline dead N=29 (30 packages), slots 1000: POST /plans 17 ms | PASS | < 1000 ms | 17 ms |
