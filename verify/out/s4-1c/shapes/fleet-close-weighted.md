# s3_chain.py --fleet weighted (http://127.0.0.1:18092)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 5 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 4 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 2 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 30 | 30 of 30 deployments fully upgraded, 30 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 1 of 30 deployments fully upgraded, 30 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 4 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 2 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 454 ms | PASS | < 1000 ms | 454 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 154 ms | PASS | < 1000 ms | 154 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 339 ms | PASS | < 1000 ms | 339 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: POST /plans 275 ms | PASS | < 1000 ms | 275 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: POST /plans 437 ms | PASS | < 1000 ms | 437 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: POST /plans 353 ms | PASS | < 1000 ms | 353 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: POST /plans 39 ms | PASS | < 1000 ms | 39 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 5 [closes]: POST /plans 145 ms | PASS | < 1000 ms | 145 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 4 [closes]: POST /plans 141 ms | PASS | < 1000 ms | 141 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 2 [closes]: POST /plans 151 ms | PASS | < 1000 ms | 151 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 467 ms | PASS | < 1000 ms | 467 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 96 ms | PASS | < 1000 ms | 96 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 134 ms | PASS | < 1000 ms | 134 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: POST /plans 140 ms | PASS | < 1000 ms | 140 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: POST /plans 105 ms | PASS | < 1000 ms | 105 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: POST /plans 248 ms | PASS | < 1000 ms | 248 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: POST /plans 109 ms | PASS | < 1000 ms | 109 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: POST /plans 135 ms | PASS | < 1000 ms | 135 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: POST /plans 104 ms | PASS | < 1000 ms | 104 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: POST /plans 99 ms | PASS | < 1000 ms | 99 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: POST /plans 250 ms | PASS | < 1000 ms | 250 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: POST /plans 109 ms | PASS | < 1000 ms | 109 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: POST /plans 134 ms | PASS | < 1000 ms | 134 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: POST /plans 95 ms | PASS | < 1000 ms | 95 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: POST /plans 81 ms | PASS | < 1000 ms | 81 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 279 ms | PASS | < 1000 ms | 279 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 80 ms | PASS | < 1000 ms | 80 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 200 ms | PASS | < 1000 ms | 200 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: POST /plans 92 ms | PASS | < 1000 ms | 92 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: POST /plans 63 ms | PASS | < 1000 ms | 63 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: POST /plans 306 ms | PASS | < 1000 ms | 306 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: POST /plans 128 ms | PASS | < 1000 ms | 128 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: POST /plans 217 ms | PASS | < 1000 ms | 217 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: POST /plans 215 ms | PASS | < 1000 ms | 215 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: POST /plans 114 ms | PASS | < 1000 ms | 114 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 14 ms | PASS | < 1000 ms | 14 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 15 ms | PASS | < 1000 ms | 15 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 13 ms | PASS | < 1000 ms | 13 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: POST /plans 11 ms | PASS | < 1000 ms | 11 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: POST /plans 12 ms | PASS | < 1000 ms | 12 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: POST /plans 44 ms | PASS | < 1000 ms | 44 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: POST /plans 10 ms | PASS | < 1000 ms | 10 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 4 [lastonly]: POST /plans 7 ms | PASS | < 1000 ms | 7 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 2 [lastonly]: POST /plans 7 ms | PASS | < 1000 ms | 7 ms |
