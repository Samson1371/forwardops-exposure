# s3_chain.py --fleet weighted (http://127.0.0.1:18090)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [dead]: POST /plans 79 ms | PASS | < 1000 ms | 79 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [dead]: POST /plans 61 ms | PASS | < 1000 ms | 61 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [dead]: POST /plans 35 ms | PASS | < 1000 ms | 35 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [dead]: POST /plans 46 ms | PASS | < 1000 ms | 46 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [dead]: POST /plans 33 ms | PASS | < 1000 ms | 33 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [dead]: POST /plans 16 ms | PASS | < 1000 ms | 16 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 1000 [dead]: POST /plans 13 ms | PASS | < 1000 ms | 13 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 30 [dead]: POST /plans 10 ms | PASS | < 1000 ms | 10 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 5 [dead]: POST /plans 8 ms | PASS | < 1000 ms | 8 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 1000 [dead]: POST /plans 9 ms | PASS | < 1000 ms | 9 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 30 [dead]: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 5 [dead]: POST /plans 9 ms | PASS | < 1000 ms | 9 ms |
| AC-3.16 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: POST /plans 36 ms | PASS | < 1000 ms | 36 ms |
| AC-3.16 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: POST /plans 28 ms | PASS | < 1000 ms | 28 ms |
| AC-3.16 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: POST /plans 11 ms | PASS | < 1000 ms | 11 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: POST /plans 45 ms | PASS | < 1000 ms | 45 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: POST /plans 35 ms | PASS | < 1000 ms | 35 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: POST /plans 27 ms | PASS | < 1000 ms | 27 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: POST /plans 137 ms | PASS | < 1000 ms | 137 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: POST /plans 150 ms | PASS | < 1000 ms | 150 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: POST /plans 115 ms | PASS | < 1000 ms | 115 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 1000 [dead]: POST /plans 98 ms | PASS | < 1000 ms | 98 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 30 [dead]: POST /plans 98 ms | PASS | < 1000 ms | 98 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 5 [dead]: POST /plans 93 ms | PASS | < 1000 ms | 93 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [dead]: POST /plans 182 ms | PASS | < 1000 ms | 182 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [dead]: POST /plans 189 ms | PASS | < 1000 ms | 189 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [dead]: POST /plans 197 ms | PASS | < 1000 ms | 197 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 852 ms | PASS | < 1000 ms | 852 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 199 ms | PASS | < 1000 ms | 199 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 | FAIL | 201 < 1000 ms | 0 transport error: TimeoutError('timed out') 30031 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 580 ms | PASS | < 1000 ms | 580 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 195 ms | PASS | < 1000 ms | 195 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 279 ms | PASS | < 1000 ms | 279 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: POST /plans 360 ms | PASS | < 1000 ms | 360 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: POST /plans 150 ms | PASS | < 1000 ms | 150 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: POST /plans 170 ms | PASS | < 1000 ms | 170 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: POST /plans 547 ms | PASS | < 1000 ms | 547 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: POST /plans 189 ms | PASS | < 1000 ms | 189 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: POST /plans 192 ms | PASS | < 1000 ms | 192 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 148 ms | PASS | < 1000 ms | 148 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 98 ms | PASS | < 1000 ms | 98 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 59 ms | PASS | < 1000 ms | 59 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: POST /plans 35 ms | PASS | < 1000 ms | 35 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: POST /plans 21 ms | PASS | < 1000 ms | 21 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: POST /plans 22 ms | PASS | < 1000 ms | 22 ms |
