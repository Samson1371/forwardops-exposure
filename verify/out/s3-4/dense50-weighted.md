# s3_chain.py --dense weighted (http://127.0.0.1:18092)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 1000: slots used <= slots (shared) | PASS | <= 1000 | 271 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 1000: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 30: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 30: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 5: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 5: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 1000: slots used <= slots (shared) | PASS | <= 1000 | 235 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 1000: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 30: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 30: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 5: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 5: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 1000: slots used <= slots (shared) | PASS | <= 1000 | 262 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 1000: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 30: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 30: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 5: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 5: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 1000: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 30: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 5: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 1000: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 30: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 5: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 1000: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 30: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.6 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 5: rule 4 on 20 sampled exposures (0 searches too large) | PASS | no violation | [] |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 1000: POST /plans 842 ms | PASS | < 1000 ms | 842 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 30: POST /plans 245 ms | PASS | < 1000 ms | 245 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 2, slots 5: POST /plans 266 ms | PASS | < 1000 ms | 266 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 1000: POST /plans 821 ms | PASS | < 1000 ms | 821 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 30: POST /plans 234 ms | PASS | < 1000 ms | 234 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 3, slots 5: POST /plans 228 ms | PASS | < 1000 ms | 228 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 1000: POST /plans 874 ms | PASS | < 1000 ms | 874 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 30: POST /plans 263 ms | PASS | < 1000 ms | 263 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 4, slots 5: POST /plans 233 ms | PASS | < 1000 ms | 233 ms |
