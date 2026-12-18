# s3_chain.py baseline (http://127.0.0.1:18090)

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
| AC-3.16 | baseline dead N=29 (30 packages), slots 30: POST /plans 16 ms | PASS | < 1000 ms | 16 ms |
| AC-3.16 | baseline back N=29 (30 packages), slots 30: POST /plans 10 ms | PASS | < 1000 ms | 10 ms |
| AC-3.16 | baseline closes N=29 (30 packages), slots 30: POST /plans 45 ms | PASS | < 1000 ms | 45 ms |
| AC-3.16 | baseline closes N=29 (30 packages), slots 29: POST /plans 35 ms | PASS | < 1000 ms | 35 ms |
| AC-3.16 | baseline closes N=29 (30 packages), slots 1000: POST /plans 30 ms | PASS | < 1000 ms | 30 ms |
| AC-3.16 | baseline pair N=27 (30 packages), slots 30: POST /plans 9 ms | PASS | < 1000 ms | 9 ms |
| AC-3.16 | baseline steps N=29 (30 packages), slots 30: POST /plans 12 ms | PASS | < 1000 ms | 12 ms |
| AC-3.16 | baseline dead N=29 (30 packages), slots 1000: POST /plans 20 ms | PASS | < 1000 ms | 20 ms |
