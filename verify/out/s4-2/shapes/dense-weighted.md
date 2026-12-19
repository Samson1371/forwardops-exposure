# s3_chain.py --dense weighted (http://127.0.0.1:18092)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 1000: slots used <= slots (shared) | PASS | <= 1000 | 0 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 1000: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 30: slots used <= slots (shared) | PASS | <= 30 | 0 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 30: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 5: slots used <= slots (shared) | PASS | <= 5 | 0 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 5: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 1000: slots used <= slots (shared) | PASS | <= 1000 | 0 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 1000: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 30: slots used <= slots (shared) | PASS | <= 30 | 0 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 30: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 5: slots used <= slots (shared) | PASS | <= 5 | 0 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 5: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: slots used <= slots (shared) | PASS | <= 1000 | 212 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 30: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 30: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 5: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 5: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 1000: rule 4 on 20 sampled exposures (20 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 30: rule 4 on 20 sampled exposures (20 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 5: rule 4 on 20 sampled exposures (20 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 1000: rule 4 on 20 sampled exposures (20 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 30: rule 4 on 20 sampled exposures (20 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 5: rule 4 on 20 sampled exposures (20 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 30: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 5: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 1000: POST /plans 398 ms | PASS | < 1000 ms | 398 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 30: POST /plans 387 ms | PASS | < 1000 ms | 387 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 5: POST /plans 416 ms | PASS | < 1000 ms | 416 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 1000: POST /plans 568 ms | PASS | < 1000 ms | 568 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 30: POST /plans 560 ms | PASS | < 1000 ms | 560 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 5: POST /plans 914 ms | PASS | < 1000 ms | 914 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: POST /plans 765 ms | PASS | < 1000 ms | 765 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 30: POST /plans 163 ms | PASS | < 1000 ms | 163 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 5: POST /plans 162 ms | PASS | < 1000 ms | 162 ms |
