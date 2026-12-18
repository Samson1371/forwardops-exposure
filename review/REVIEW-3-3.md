# Review - stage 3, attempt 3

Commit: 1bea43c2e6acc3fe6dcf04f3b44c39634246ec0f. It adds the FIX commits a17694b, 1980162,
eccda23, d431a24 and 1bea43c on top of fce812f.
Spec: `challenges/exposure/spec/stage-3.md`. ACs: PLAN.md "## Stage 3" at 0c82279, unchanged.
Diff read: `fce812f..1bea43c -- stage-3/`. It changes `requirements.js` and `policy.js`, adds
`warmup.js` plus one line in `server.js`, adds a comment in `export-ledger.js`, and adds tests.
`stage-1/` and `stage-2/` are unchanged, and `stage-3/` has no `.git`.
Tests: `cd stage-3 && npm test` gives 89/89 pass.

Verdict: **REVIEW CHANGES**. R2 is fixed and the new search is sound and exact, but a wider
class of graphs within the stated sizes still plans in 6 to 48 s (R3).

## R2 from attempt 2: fixed
Timings come from `review/REVIEW-3-2-shapes.js`, fleet shape, in-process on the host, plans at
slots 1,000/30/5. The labels are deployments:versions:advisories.

| shape | weighted | baseline | fce812f (weighted) |
|---|---|---|---|
| 1:99:1 | 35 / 22 / 26 ms | 29 / 20 / 16 ms | 3.6 to 4.6 s |
| 1:40:30 | 27 / 16 / 16 ms | 29 / 16 / 17 ms | 5.6 to 6.2 s |
| 30:10:30 | 31 / 23 / 25 ms | 41 / 24 / 21 ms | 2.6 to 2.8 s |
| 300:10:30 | 159 / 157 / 92 ms | 145 / 130 / 110 ms | about 22 s |
| 300:99:30 | 233 / 186 / 250 ms | 461 / 343 / 363 ms | not run |
| 300:2:30 | 143 / 111 / 117 ms | 146 / 110 / 85 ms | 0.6 to 0.8 s |

## Soundness of the new search (`stage-3/src/requirements.js`)
- **Narrowing from the first level.** `explore` narrows every branch: `valuesWithTarget`
  for the target and `fix` below it. The model is unchanged from attempt 2: rule 3 breaks
  down exactly into the pairwise `supported` check (both stay, or each holds the other's
  requirement), plus `standsAlone`.
- **Checking only arcs whose neighbour shrank** (`narrow`, line 510). A value of p can lose
  its support only through a neighbour whose domain shrank. `everyArc` packages (the newly
  fixed ones, and every package for the base) are checked against all their neighbours, and
  every other package is queued against the neighbours that shrank. This reaches the same
  arc-consistency fixpoint as before. `fixAll` (several upgrades held at once, used by the trie)
  gives the same fixpoint as fixing them one by one, because the fixpoint of arc consistency
  is unique.
- **Per-plan dead-end cache** (`graph.deadEnds`). An entry is written only when a branch
  ended with status 0. No child was cut by slots, set size or visits, so the branch has no
  valid extension at any room. After narrowing:
  - every remaining value of an unfixed package is compatible with every held package;
  - held-against-held conflicts have already emptied a domain and returned null.

  The rest of the problem is therefore fixed by the unfixed packages' domains, which the
  signature encodes, and it does not depend on the target, the cost function or the budget. A
  hit is a true dead end and can never hide a set when there is more room (AC-3.6 stays exact).
  - The graph is shared only between deployments with identical running releases
    (`graphFor` keys it by `name@release` of every package), so `options`, `newer` and
    `incoming` are the same.
  - A graph rebuilt with extra releases (`covers` false) starts with an empty cache.
  - Room-limited failures are still kept per search with the room they had (the attempt-2
    rule).
- **Fast path** (`searchUpgradeSet`, `node.holds` with `firstAffordable` and `holdsAdding`).
  It is taken only when the planned upgrades already satisfy rule 3. It returns the
  lowest-ranked affordable target when that target holds alone. `holdsAdding` checks that
  release's requirements, the unmoved holders' requirements on it, and the planned holders'
  requirements on it. Because the planned set already holds, those are the only requirements
  that can change, so `{key: first}` is a valid set. The full search would try the same target
  first: a valid singleton survives narrowing, and `byRank` and `firstAffordable` both break
  ties in list order. So the answer is the same. Otherwise the code falls through to the full
  search.
- **Shared trie of planned upgrades** (`plannedNode`/`valuesAt`). It is keyed by release
  objects along the order upgrades were planned, under a graph that is shared only between
  deployments with identical running releases. Values and `holds` are therefore the same for
  every deployment that reaches the node.
- **Warm-up** (`warmup.js`, `server.js:118`). It runs a throwaway `App` with its own `State`,
  its own planner (`makePlanner`, with its own cache WeakMap), and a journal whose
  `append`/`rewrite` do nothing. It never opens `DATA_DIR`. No module-level state is mutated
  (the module-level `NO_UPGRADES`/`NO_PACKAGES` maps are read-only, and `requirementsByKey` is
  a WeakMap memo keyed by release). It runs before `createService` loads the real journal, so
  restart replay and AC-1.11/AC-3.17 are unaffected. `warmup.test.js` checks that real state
  and files are untouched. The world is fixed, so a failure there would show on every start;
  the test checks its three plans return 201.

## Blocking

### R3 - Dense requirement graphs within the stated sizes still plan in 6 to 48 s
`stage-3/src/policy.js:860` (`fillRuleFour`) and `policy.js:365` (`baselinePlan`) call
`searchUpgradeSet` (`requirements.js:146`) for every listed (deployment, package). Each
deployment with its own running releases gets its own `RequirementGraph`, base narrowing
(`valuesAt`, line 449) and searches. On dense graphs this costs about 20 to 140 ms per
deployment, and the time grows linearly with deployments.

**What breaks.** AC-3.16 (with AC-1.10/AC-2.36): "every request answers within 1 s ... 300
deployments, 100 packages, 3,000 releases, 600 advisories, 30 packages per deployment ... with
every release carrying up to 10 requirements, requirement graphs over up to 30 packages per
deployment, `POST /plans` with `slots` up to 1,000 under rules 3/4 of this stage". The service
is single-threaded, so AC-1.6/AC-3.18 (50 in flight) break with it.

**The input.** Every dimension is at or under a stated limit:
- 300 deployments in 20 teams, all with every window;
- 30 wren packages `p00`..`p29`, with versions `1.0.0`..`100.0.0` each (3,000 releases);
- every release above `1.0.0` requires 10 other random packages, each in a random range
  `[v, v+W)` that is W versions wide;
- each deployment runs all 30 packages at its own random versions from `1.0.0`..`50.0.0`;
- 600 advisories, each covering a package below a random version.

Repro: `review/REVIEW-3-2-shapes.js stage-3/src random <policy> <seed>` with
`DEPS=300 VERSIONS=100 REQS=10 WIDTH=<W> RANDRUN=1 ADVS=600`. Plans at slots 1,000/30/5,
in-process on the host:

| W | seed | weighted | baseline |
|---|---|---|---|
| 5 | 1 | 6.0 / 5.5 / 6.2 s (0 upgrades) | 6.4 / 6.4 / 6.3 s |
| 5 | 2 | 7.6 / 9.4 / 7.4 s | 6.7 / 6.5 / 6.9 s |
| 20 | 1 | 48.2 / 41.1 / 42.2 s (0 upgrades) | 42.1 / 43.0 / 44.7 s |
| 50 | 1 | 15.6 s (8,739 upgrades) / 2.7 / 2.6 s | not run |

Scaling with the same graphs (weighted, seed 1):

| W | deployments | time per plan |
|---|---|---|
| 5 | 1 | 31 to 73 ms |
| 5 | 30 | 0.65 to 0.71 s |
| 20 | 1 | 45 to 95 ms |
| 20 | 10 | 1.3 to 1.5 s |
| 20 | 30 | 3.8 s |

A container of the Verifier's was running during these runs, so the absolute times may be
inflated, though by less than the 6 to 48 times by which they exceed the limit. The Verifier
can time the shape in the image.

**Note for the Lead (possible ruling).** With up to 10 requirements per release, deciding
whether a closing set exists (rule 4, AC-3.6, exact) is NP-hard in general: version
constraints can encode SAT. So no exact implementation can promise 1 s on every graph within
the stated sizes. This shape, however, does not look like search blow-up:
- the time is linear in the number of deployments;
- it is tens of ms per deployment;
- the W=5 runs find 0 upgrades quickly per deployment.

It looks like per-deployment polynomial cost (base narrowing over 30 packages × 100 releases
× 10 requirements, plus a search per listed package), which can be reduced. If the Lead
judges that AC-3.16 cannot be held against AC-3.6 for adversarial dense graphs, that needs a
ruling. As written, the input is within every stated size and the limit is missed.

## Non-blocking
- **N1** `warmup.js`: startup now runs a practice plan before `listen` (0.7 to 1.0 s, per the
  Developer). This is fine for AC-1.11 (restart at volume 4.6 s, Developer's figure). A
  comment in `server.js` saying that warm-up happens before the real journal loads would
  help.
- **N2** `requirements.js` `deadEnds` and the trie live for one plan (`Planning.graphs`).
  Memory is bounded by the plan. The comments now say so (attempt-2 N2 done).
- **N3** Attempt-2 N3 is done (`export-ledger.js` comment).
