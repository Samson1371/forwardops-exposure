# Reviewer checklist - stage 1 (prep)

Source: `challenges/exposure/spec/stage-1.md`, PLAN.md @ ef4f9fb (AC-1.1..AC-1.39, OBJ-1.1, A1..A8).
Prepared before any code exists. Each item maps to the spec text or AC it guards; used to walk the
CHECK diff section by section. Items marked (NB) are non-blocking unless they break a stated AC.

## A. Validation (§3, §4; AC-1.12, 1.14-1.16, 1.18, 1.20)
- [ ] Strict int checks: `bool` rejected where int expected (Python `isinstance(True, int)` trap), float `3.0` rejected, string digits rejected. Applies to day, criticality, windows items, severity, likelihood, slots, limit.
- [ ] Ranges: day >= 0; criticality 1..5; windows non-empty, distinct, 0..6; severity 0..100; likelihood 0..1000; slots 0..1000; ranges 1..10; limit 1..500 default 100.
- [ ] Version regex anchored for the whole string: no `$` that admits a trailing `\n` (Python `re.match(...$)`), no `\d` that admits non-ASCII digits; 1..9 digits per component; no leading zero except `0`.
- [ ] Package `^[a-z0-9][a-z0-9-]{0,63}$`, ids `^[A-Za-z0-9_.:-]{1,64}$`, same anchoring traps.
- [ ] Range object: exactly `introduced` + `fixed` (both keys required? spec shows both; check handling of a missing key), each version or null; both versions -> introduced < fixed (numeric compare) else 422.
- [ ] Unknown fields rejected at top level AND nested: package entries, ranges, reset teams, reset deployments.
- [ ] Malformed JSON / non-object body / array body -> 422, never 500.
- [ ] Reset: unique ids, tokens unique across all callers (teams + feed/scanner/ops), deployment team exists; invalid -> 422 and old state untouched (validate fully before replacing).
- [ ] `after` = exactly two valid ids joined by one `/`; ids need not exist; strictly-after semantics.

## B. Check order (§4; AC-1.19, A2)
- [ ] 401 -> 403 -> path id 404 -> body + Idempotency-Key header 422 -> key replay / 409 idempotency_key_reuse -> 409 stale_time -> state checks (404 unknown team in body, 409 already_released / already_exists / already_exploited / unknown_release / token_taken / already_planned).
- [ ] Team on ops-only route with unknown path id -> 403 (not 404). Unknown advisory on /exploited with bad body -> 404.
- [ ] Stale check reads and updates highest day atomically with the effect.

## C. Days (§3; AC-1.12)
- [ ] No clock use anywhere.
- [ ] `day == highest` accepted; `day < highest` -> 409 stale_time, no change.
- [ ] Highest day rises only on 200/201 (not on refusals like a 409 already_released carrying a higher day; not on replays).

## D. Auth and tokens (§5; AC-1.21-1.23, A1)
- [ ] Bearer parsing: missing / malformed / unknown -> 401; known but not allowed -> 403; permission matrix per AC-1.21.
- [ ] Team sees only its deployments; other team's deployment -> 404 (GET /deployments/{id}, `?deployment_id=`); filtered from list.
- [ ] POST /tokens: exactly one of team_id / role in {feed, scanner}; extras -> 422; unknown team -> 404 (state phase); token ever held by anyone (incl. ops, reset tokens, replaced ones) -> 409 token_taken; old token -> 401 afterwards; response never echoes the token; history persisted and exported.
- [ ] Caller identity separated from token (keys and team ownership keyed on caller, not token string).

## E. Domain logic (§1, §6-§11; AC-1.1-1.5, 1.24-1.35)
- [ ] What runs changes only through scans (plans, changes, advisories never touch packages).
- [ ] Exposure opens on scan (opened_day = scan day) or publication (opened_day = advisory day); closes only when rule 2 stops holding; version change inside a range keeps the same exposure (opened_day/fix_by kept, `version` updated); close-then-reopen = new exposure.
- [ ] fix_by bands: >=90 +7, 70-89 +30, 40-69 +90, <40 +180; set once; not touched by changes, exploited, restart, import.
- [ ] `overdue` = highest accepted day > fix_by (computed at read time, not frozen).
- [ ] `exploited` true once exploited_day set; weight uses exploited_day <= d, d > fix_by x5, criticality as of d.
- [ ] Summary as of highest accepted day; counts only open exposures; risk exact integer.
- [ ] Deployment `packages` sorted by package (string order), `last_scan_day` null before scan; scan duplicate package -> 422; unreleased pkg+version -> 409 unknown_release.
- [ ] Changes: at least one of criticality/windows; values validated as in §4; applied from change day on.
- [ ] Listing: deployment_id then advisory_id, plain code-point compare (no locale / natural sort / SQL collation other than BINARY); `has_more` exact.
- [ ] Plans: windows include plan day (d mod 7, windows as of plan day); package run by deployment; version released and strictly newer; <= slots; <= 1 per (deployment, package); one plan per day -> 409 already_planned; plan never mutates running packages.
- [ ] Fullness (rule 4): loop continues while any legal (dep,pkg) not yet on the plan has a released newer version outside some open exposure's ranges; greedy must not stop early due to one-per-(dep,pkg) conflicts with other advisories on a different package, etc.
- [ ] Baseline policy (§14) implemented as written: rank by weight on plan day desc, tie deployment_id then advisory_id; oldest released newer version outside every range of THAT advisory; selected by env var documented in RUN.md (AC-1.39). Improved policy also satisfies rules 3/4.

## F. Idempotency (§12; AC-1.36, 1.37, A4)
- [ ] Header required on the 7 POSTs, 1..200 chars; missing/empty/too long -> 422.
- [ ] Key scope = (caller identity, key), not token; survives POST /tokens.
- [ ] Stored record = path + canonical body + status + response body; compare JSON-equal (key order irrelevant).
- [ ] Refusals after the key check (stale_time, state refusals) are stored and replayed; 422 / 401 / 403 / 404-path are not stored (they precede the key check).
- [ ] Same key, different body or different path (incl. different path id) -> 409 idempotency_key_reuse.
- [ ] Replay recognised before stale_time.
- [ ] Record written in the same atomic commit as the effect; concurrent same-key requests -> one effect, all get the first response (no race between lookup and insert).
- [ ] Records durable across SIGKILL and included in export/import.

## G. Durability and concurrency (§2; AC-1.6, 1.9-1.11)
- [ ] Response sent only after the state is committed to disk (SIGKILL = process death; OS cache survives, but writes must be complete and atomic: no in-place rewrite of a JSON file without temp+rename; SQLite journal/WAL ok).
- [ ] Multi-step effects (scan -> exposures, advisory -> exposures, plan, token rotation) committed atomically; no partial state after a kill mid-request.
- [ ] Single writer / lock around validate-stale-apply-record; readers see consistent state.
- [ ] Server handles 50 in flight without 1 s timeouts (threading/async; no blocking fsync storm per read).
- [ ] Startup at full volume < 60 s; /health 200 only after state loaded.
- [ ] Data dir inside the container persists across `docker restart` (writable layer or VOLUME); no tmpfs.

## H. Performance at stated volume (§2; AC-1.10)
- [ ] Scan: O(packages x advisories-for-package), not full rescan of all exposures.
- [ ] Advisory publish: index deployments by package.
- [ ] Plan with slots 1000 at 300 x 30, 600 advisories, 3000 releases: no quadratic+ per-slot recomputation over the whole fleet.
- [ ] GET /exposures, /summary at full volume: indexed / in-memory, not N queries per row.
- [ ] Idempotency table growth over 180 days stays bounded in lookup cost (keyed lookup).
- [ ] Reset / import < 10 s at full volume; GET /_test/export < 1 s at full volume (AC-1.38 as ruled, PLAN.md @ b45270e): export must serialize from memory/indexed state, not rebuild per row.

## I. State transfer (§13; AC-1.38, A8)
- [ ] Export holds everything listed in §13 (teams, deployments + change history, tokens current + ever-held, releases, advisories, scans, exposures incl. closed? at least open with opened_day/fix_by, plans, highest day, idempotency records).
- [ ] Import: integrity check (hash/MAC) -> 422 on any edit, malformed or foreign doc; full validation before replacing; atomic (nothing changes on 422); durable after 204.
- [ ] No unsafe deserialization (pickle, eval, yaml.load) of the imported document.

## J. Security and hygiene
- [ ] No SQL built by string concatenation with request data; no shell/subprocess with input; no file paths from input.
- [ ] No runtime network calls; deps installed at build.
- [ ] No credential-looking strings committed (keys, real tokens); test tokens clearly dummy. (NB: an export-integrity constant should be a hash, or clearly named non-secret.)
- [ ] Tokens not logged (NB).
- [ ] Errors never leak stack traces; unhandled exceptions -> JSON error, not HTML 500 (NB unless it breaks an AC).

## K. Delivery and tests (§2; AC-1.7, 1.8)
- [ ] `stage-1/Dockerfile` builds from a fresh clone; honours `PORT`; binds 0.0.0.0.
- [ ] `stage-1/RUN.md` single command to build and start; documents baseline-policy env var.
- [ ] No nested `.git` in `stage-1/`.
- [ ] Every AC has a test that can fail; no skipped/loosened tests; no special-casing of shipped-check values; product code never reads test files.

## Open interpretation points (judge as non-blocking unless the Lead rules)
- RULED (A9, PLAN.md @ 52c9156): on GET /exposures an invalid `limit`/`after` (422) is answered before an unknown or other team's `deployment_id` (404); a `deployment_id` not visible to the caller, including one not matching the id pattern, is 404 (not 422). Now blocking if broken.
- Range object missing one of the two keys: §3 shows both keys; treating a missing key as 422 is consistent with "missing field".
