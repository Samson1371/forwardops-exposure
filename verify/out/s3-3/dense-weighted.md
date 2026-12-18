# s3_chain.py --dense weighted (http://127.0.0.1:18091)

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
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 1000: POST /plans 7109 ms | FAIL | < 1000 ms | 7109 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 30: POST /plans 7288 ms | FAIL | < 1000 ms | 7288 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 5: POST /plans 6395 ms | FAIL | < 1000 ms | 6395 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 1000: POST /plans 39642 ms | FAIL | < 1000 ms | 39642 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 30: POST /plans 37494 ms | FAIL | < 1000 ms | 37494 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 5: POST /plans 41072 ms | FAIL | < 1000 ms | 41072 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: POST /plans 20263 ms | FAIL | < 1000 ms | 20263 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 30: POST /plans 3054 ms | FAIL | < 1000 ms | 3054 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 5: POST /plans 3193 ms | FAIL | < 1000 ms | 3193 ms |
