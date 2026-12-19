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
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 1000: POST /plans 553 ms | PASS | < 1000 ms | 553 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 30: POST /plans 651 ms | PASS | < 1000 ms | 651 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=5, 600 advisories, seed 1, slots 5: POST /plans 514 ms | PASS | < 1000 ms | 514 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 1000: POST /plans 692 ms | PASS | < 1000 ms | 692 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 30: POST /plans 643 ms | PASS | < 1000 ms | 643 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 5: POST /plans 790 ms | PASS | < 1000 ms | 790 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: POST /plans 891 ms | PASS | < 1000 ms | 891 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 30: POST /plans 323 ms | PASS | < 1000 ms | 323 ms |
| AC-3.16b | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 5: POST /plans 302 ms | PASS | < 1000 ms | 302 ms |
