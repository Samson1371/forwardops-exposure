# s3_chain.py --fleet baseline (http://127.0.0.1:18092)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 5 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 4 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 2 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 30 | 30 of 30 deployments fully upgraded, 30 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 30 of 30 deployments fully upgraded, 30 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 4 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 2 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 2754 ms | FAIL | < 1000 ms | 2754 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 2772 ms | FAIL | < 1000 ms | 2772 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 699 ms | PASS | < 1000 ms | 699 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: POST /plans 549 ms | PASS | < 1000 ms | 549 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: POST /plans 162 ms | PASS | < 1000 ms | 162 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: POST /plans 613 ms | PASS | < 1000 ms | 613 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: POST /plans 471 ms | PASS | < 1000 ms | 471 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 5 [closes]: POST /plans 56 ms | PASS | < 1000 ms | 56 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 4 [closes]: POST /plans 49 ms | PASS | < 1000 ms | 49 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 2 [closes]: POST /plans 49 ms | PASS | < 1000 ms | 49 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 2772 ms | FAIL | < 1000 ms | 2772 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 2703 ms | FAIL | < 1000 ms | 2703 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 664 ms | PASS | < 1000 ms | 664 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: POST /plans 527 ms | PASS | < 1000 ms | 527 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: POST /plans 167 ms | PASS | < 1000 ms | 167 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: POST /plans 2944 ms | FAIL | < 1000 ms | 2944 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: POST /plans 2894 ms | FAIL | < 1000 ms | 2894 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: POST /plans 723 ms | PASS | < 1000 ms | 723 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: POST /plans 515 ms | PASS | < 1000 ms | 515 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: POST /plans 190 ms | PASS | < 1000 ms | 190 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: POST /plans 2762 ms | FAIL | < 1000 ms | 2762 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: POST /plans 2749 ms | FAIL | < 1000 ms | 2749 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: POST /plans 678 ms | PASS | < 1000 ms | 678 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: POST /plans 558 ms | PASS | < 1000 ms | 558 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: POST /plans 176 ms | PASS | < 1000 ms | 176 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 347 ms | PASS | < 1000 ms | 347 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 298 ms | PASS | < 1000 ms | 298 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 126 ms | PASS | < 1000 ms | 126 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: POST /plans 75 ms | PASS | < 1000 ms | 75 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: POST /plans 27 ms | PASS | < 1000 ms | 27 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: POST /plans 756 ms | PASS | < 1000 ms | 756 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: POST /plans 666 ms | PASS | < 1000 ms | 666 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: POST /plans 234 ms | PASS | < 1000 ms | 234 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: POST /plans 203 ms | PASS | < 1000 ms | 203 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: POST /plans 85 ms | PASS | < 1000 ms | 85 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 25 ms | PASS | < 1000 ms | 25 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 20 ms | PASS | < 1000 ms | 20 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 26 ms | PASS | < 1000 ms | 26 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: POST /plans 12 ms | PASS | < 1000 ms | 12 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: POST /plans 8 ms | PASS | < 1000 ms | 8 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: POST /plans 34 ms | PASS | < 1000 ms | 34 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: POST /plans 9 ms | PASS | < 1000 ms | 9 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: POST /plans 7 ms | PASS | < 1000 ms | 7 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 4 [lastonly]: POST /plans 7 ms | PASS | < 1000 ms | 7 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 2 [lastonly]: POST /plans 5 ms | PASS | < 1000 ms | 5 ms |
