# s3_chain.py --fleet baseline (http://127.0.0.1:18090)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [dead]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [dead]: POST /plans 42 ms | PASS | < 1000 ms | 42 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [dead]: POST /plans 19 ms | PASS | < 1000 ms | 19 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [dead]: POST /plans 14 ms | PASS | < 1000 ms | 14 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [dead]: POST /plans 45 ms | PASS | < 1000 ms | 45 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [dead]: POST /plans 28 ms | PASS | < 1000 ms | 28 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [dead]: POST /plans 15 ms | PASS | < 1000 ms | 15 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 1000 [dead]: POST /plans 9 ms | PASS | < 1000 ms | 9 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 30 [dead]: POST /plans 9 ms | PASS | < 1000 ms | 9 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 5 [dead]: POST /plans 8 ms | PASS | < 1000 ms | 8 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 1000 [dead]: POST /plans 7 ms | PASS | < 1000 ms | 7 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 30 [dead]: POST /plans 7 ms | PASS | < 1000 ms | 7 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 5 [dead]: POST /plans 7 ms | PASS | < 1000 ms | 7 ms |
| AC-3.16 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: POST /plans 20 ms | PASS | < 1000 ms | 20 ms |
| AC-3.16 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: POST /plans 9 ms | PASS | < 1000 ms | 9 ms |
| AC-3.16 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: POST /plans 10 ms | PASS | < 1000 ms | 10 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: POST /plans 23 ms | PASS | < 1000 ms | 23 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: POST /plans 14 ms | PASS | < 1000 ms | 14 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: POST /plans 23 ms | PASS | < 1000 ms | 23 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000 [dead]: POST /plans 80 ms | PASS | < 1000 ms | 80 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30 [dead]: POST /plans 100 ms | PASS | < 1000 ms | 100 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5 [dead]: POST /plans 61 ms | PASS | < 1000 ms | 61 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 1000 [dead]: POST /plans 50 ms | PASS | < 1000 ms | 50 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 30 [dead]: POST /plans 73 ms | PASS | < 1000 ms | 73 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 5 [dead]: POST /plans 45 ms | PASS | < 1000 ms | 45 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [dead]: POST /plans 289 ms | PASS | < 1000 ms | 289 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [dead]: POST /plans 257 ms | PASS | < 1000 ms | 257 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [dead]: POST /plans 293 ms | PASS | < 1000 ms | 293 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 3963 ms | FAIL | < 1000 ms | 3963 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 4405 ms | FAIL | < 1000 ms | 4405 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 1306 ms | FAIL | < 1000 ms | 1306 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 3249 ms | FAIL | < 1000 ms | 3249 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 3202 ms | FAIL | < 1000 ms | 3202 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 1278 ms | FAIL | < 1000 ms | 1278 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: POST /plans 4114 ms | FAIL | < 1000 ms | 4114 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: POST /plans 4267 ms | FAIL | < 1000 ms | 4267 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: POST /plans 1293 ms | FAIL | < 1000 ms | 1293 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: POST /plans 3445 ms | FAIL | < 1000 ms | 3445 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: POST /plans 3334 ms | FAIL | < 1000 ms | 3334 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: POST /plans 1086 ms | FAIL | < 1000 ms | 1086 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 69 ms | PASS | < 1000 ms | 69 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 31 ms | PASS | < 1000 ms | 31 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 56 ms | PASS | < 1000 ms | 56 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: POST /plans 62 ms | PASS | < 1000 ms | 62 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: POST /plans 31 ms | PASS | < 1000 ms | 31 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: POST /plans 24 ms | PASS | < 1000 ms | 24 ms |
