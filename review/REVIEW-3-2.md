# Review - stage 3, attempt 2

Commit: fce812f77c808f6ae142394362834327bb74208b. It adds three FIX commits on top of 3d91c03:
427d97d (R1), 50de435 (N1/N2) and fce812f (export and journal timing).
Spec: `challenges/exposure/spec/stage-3.md`. ACs: PLAN.md "## Stage 3" at 0c82279, unchanged.
Diff read: `3d91c03..fce812f -- stage-3/`. It changes `requirements.js`, `journal.js`, the new
`export-ledger.js`, small parts of `app.js`, `policy.js` and `state.js`, and tests.
`stage-1/` and `stage-2/` are unchanged, and `stage-3/` has no `.git`.
Tests: `cd stage-3 && npm test` gives 78/78 pass.

Verdict: **REVIEW CHANGES**. R1 is fixed for the shape I reported, but a wider shape of the
same kind still breaks the 1 s limit.

## R1 from attempt 1: fixed for its shape
`review/REVIEW-3-1-chain.js` at N=29 (30 packages) gives `POST /plans` times of 10/9 ms
(weighted, default/back) and 9/8 ms (baseline). That is down from a projection of hours.

## Soundness of the new search (`stage-3/src/requirements.js`)
- **The model is exact.** Rule 3 breaks down into pairwise constraints.
  `RequirementGraph.compatible(p, a, q, b)` is true when both packages stay. Otherwise it
  requires both p's requirement on q and q's requirement on p to hold for the chosen releases.
  That is exactly "every requirement of an upgraded package holds, and so does every
  requirement on an upgraded package" (spec stage 3, Plans rule 3), since a requirement
  between two packages that stay is never checked. The unary rule (`standsAlone`) removes moved
  releases that require a package the deployment does not run (AC-3.3).
- **Narrowing is sound.** `narrow` is arc consistency with residual supports. A value is
  dropped only when some neighbour has no compatible value left. Any valid superset of the
  branch assigns every unfixed package one of its values (stay or newer), so a dropped value is
  in no valid set. Packages that are already held are singletons, so conflicts between two held
  packages also empty a domain.
- **The memo is sound.** After narrowing, every value left for an unfixed package is compatible
  with every held package, so the rest of the problem depends only on the unfixed domains. The
  signature, built from the unfixed packages and their domains, identifies it. A failure is
  stored with the room it had: size and slots, or Infinity when no limit applied. It is reused
  only when the new room is no larger (`f.size >= room.size && f.slots >= room.slots`). Cost
  per item is fixed within one search. VISIT_LIMITED branches are not stored. Contexts are
  shared only across the size steps of one `smallestUpgradeSet`. A memo hit therefore cannot
  hide a set when there is more room.
- **Mending is still complete.** `mends` offers the required package's in-range values and any
  of the holder's newer values, filtered by the narrowed domains. Under the first broken
  requirement, every valid superset must take one of them.
- AC-3.6 stays exact: there is no cap in `fillRuleFour` / `addSmallestSet`. The candidate
  budget applies only to the weighted policy's optional candidates, as before.

## Blocking

### R2 - Plans still take seconds on a requirement chain whose packages have many versions
`stage-3/src/requirements.js:87` sets `NARROW_FROM = 3`, and line 204 applies it:
`if (chosen.size < NARROW_FROM) return firstMends(...)`. Branches with fewer than 3 upgrades
are not narrowed, so their mends are tried unpruned. With V candidate versions per link, the
search runs about V × V × V branches (target × first mend × second mend) before narrowing can
show the chain has no solution. It does that for every listed (deployment, package).

**What breaks.** AC-3.16 (with AC-1.10/AC-2.36): "every request answers within 1 s ... with
data up to ... 3,000 releases, ... 30 packages per deployment ... requirement graphs over up to
30 packages per deployment, `POST /plans` with `slots` up to 1,000 under rules 3/4 of this
stage". The service is single-threaded, so AC-1.6/AC-3.18 (50 in flight, each within 1 s)
break with it.

**The input.** It is the same chain as R1, but each package gets V newer versions instead of 2:
- `k`, `a1`..`a29` run `1.0.0`;
- every newer release of `k` and of `ai` requires the next package at >= `2.0.0`;
- `a29`'s newer releases require a package the deployment does not run;
- every deployment has all windows; there are 20 teams.

No closing set exists. Repro script: `review/REVIEW-3-2-shapes.js` with shape `fleet` and the
env vars `DEPS`, `VERSIONS`, `ADVS`. Each run times three plans (slots 1,000, 30, 5), in-process
on the host:

| deployments | newer versions per package | releases | advisories | weighted | baseline |
|---|---|---|---|---|---|
| 1 | 99 | 3,000 | 1 | 3.6 / 4.6 / 3.9 s | - |
| 1 | 40 | 1,230 | 30 | 6.2 / 5.9 / 5.6 s | - |
| 1 | 40 | 1,230 | 1 | 0.32 / 0.25 / 0.35 s | 0.30 / 0.29 / 0.33 s |
| 10 | 10 | 330 | 30 | 1.07 / 0.91 / 1.04 s | - |
| 30 | 10 | 330 | 30 | 2.8 / 2.8 / 2.6 s | - |
| 300 | 10 | 330 | 30 | 22.3 / 22.1 / 22.6 s | - |
| 300 | 2 | 90 | 30 | 0.76 / 0.67 / 0.72 s | 0.77 / 0.61 / 0.66 s |

All rows are within the stated sizes: at most 300 deployments, 30 packages per deployment,
3,000 releases with 1 requirement each, and 30 advisories. The worst row with one deployment
and one advisory is 3,000 releases (exactly the limit) at 3.6 to 4.6 s per plan. The 300 × 10
row is well inside the release limit, at 22 s.

The rows above were measured on the host, with the first batch started when no container was
running. The earlier 300 × 2 runs, made while
the Verifier's harness was running, read 0.78 to 2.1 s, so the 300 × 2 shape is close to the
limit as well.

**What a fix must achieve.** The fix is the Developer's call. Rule 4 must stay exact (AC-3.6).
Narrowing has to reach the first levels as well, not only from the 3rd upgrade on. For
example:
- filter the targets and the first mends by `graph.valuesWith(planned)` fixed with the target;
- or narrow once per target, so an impossible chain is seen before V^2 branches;
- and cache across the listed packages of one deployment what the base narrowing already
  proves.

Add these shapes, with VERSIONS up to 99 and DEPS up to 300, to `requirement-chains.test.js`
under a 1 s bound for both policies.

## Journal and export (fce812f): no findings
- **Journal durability** (`stage-3/src/journal.js:62-128`).
  - `whenDurable` puts a callback in one of three queues: waiting for the write, waiting for a
    sync that has not started, or joining the sync in progress. In each case it is released
    only by an `fdatasync` that started after its entry was written.
  - `flush` writes on the next turn and moves the write-waiters to the sync queue.
    `startSync` takes that whole queue for one `fdatasync` and starts again when it is done.
  - `drain` (used by reset, import and close) writes and syncs at once, releases everyone, and
    bumps `generation` so a stale background callback releases nobody.
  - A sync error throws, which stops the process without acknowledging anything.
  - `server.js:90` sends every result only inside `whenDurable`.
  - AC-1.11/AC-3.17 hold as read: no response is sent before its entries are on disk.
- **Export ledger** (`stage-3/src/export-ledger.js`).
  - The running hash is `domain + "[" + canonical(e1) + "," + ... + "]"`. That equals
    `canonical(entries)` for an array (`validate.js:43-50`), so the checksum is unchanged.
  - The entries text uses `JSON.stringify(entry)` per entry, joined, which matches the old
    `JSON.stringify` of the whole document.
  - The ledger is rebuilt on load, import and reset (`app.js` `load`/`install`), from the
    marked entries the journal holds, as before.
  - Imports still verify with `checksumOf` over the parsed document.
  - The verifier's byte-equality and round-trip checks cover the rest.

## Non-blocking
- **N1/N2 (attempt 1).** Done. `as-of.test.js` checks `via` for a past day after a
  graph-changing scan, and `state.js:207` has the comment.
- **N3.** `requirements.js` (`failures` in `searchUpgradeSet`): the memo keeps every failure list for the life of one
  search, and the narrowed values per planned signature for the life of one plan (`graphs`).
  Memory is bounded by the plan, which is fine. A comment on that bound would help.
- **N4.** `export-ledger.js`: the ledger holds a second copy of every entry as text (about
  18 MB at full volume, per the Developer's figure), which is fine within 3 GiB. A comment
  would help.
