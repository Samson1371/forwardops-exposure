# s3_chain.py --dense weighted (http://127.0.0.1:18092)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: slots used <= slots (shared) | PASS | <= 1000 | 212 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 1000: slots used <= slots (shared) | PASS | <= 1000 | 271 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 1000: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 1000: slots used <= slots (shared) | PASS | <= 1000 | 235 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 1000: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 1000: slots used <= slots (shared) | PASS | <= 1000 | 262 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 1000: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 1000: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 1000: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 1000: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: POST /plans 977 ms | PASS | < 1000 ms | 977 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 1000: POST /plans 1076 ms | FAIL | < 1000 ms | 1076 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 1000: POST /plans 1233 ms | FAIL | < 1000 ms | 1233 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 1000: POST /plans 1065 ms | FAIL | < 1000 ms | 1065 ms |
