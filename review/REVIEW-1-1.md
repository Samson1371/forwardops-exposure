# REVIEW stage 1, attempt 1

Commit: 7959e4fb0b442d1bb5d9a88c5497f500919a64a6 (diff from start of run; stage-1/ added in b109953, tuned in 7959e4f)
Verdict: **REVIEW CHANGES** (1 blocking item)
Spec: `challenges/exposure/spec/stage-1.md`; ACs: PLAN.md @ b45270e (AC-1.1..AC-1.39, A1..A9).
Checklist used: `review/CHECKLIST-1.md`.

## Blocking

### R1 `stage-1/src/server.js:50` - one malformed request URL kills the whole service

`new URL(req.url, 'http://service.invalid')` runs inside the `req.on('end')` handler, outside the
`try` that guards `app.handle`. Node throws `ERR_INVALID_URL` for request targets such as `//[`,
`//a:b@` or `//:99999`. Nothing catches it, so the exception is uncaught and the process exits.
In the container the service is gone until someone restarts it.

Reproduced on 7959e4f, with no token and no body needed:

```
PORT=18931 DATA_DIR=<tmp> node src/server.js &
printf 'GET //[ HTTP/1.1\r\nHost: x\r\n\r\n' | nc 127.0.0.1 18931   -> connection reset
GET /health                                                      -> ECONNREFUSED
stderr: TypeError: Invalid URL ... at IncomingMessage.<anonymous> (src/server.js:50:19) code: 'ERR_INVALID_URL', input: '//['
```

Breaks:
- §4: "`GET /health` returns `200` once the service is ready". After the request, health and every
  other endpoint stop answering (AC-1.17).
- §4: "Errors are `{"error": {"code": ..., "message": ...}}` with the status given in this
  document" (AC-1.18). The offending request gets a reset connection, not an error document.
- Mandate checklist: "It can crash ... on input a caller could reasonably send". Any unauthenticated
  client can stop the service with one request (denial of service).

Fix direction (Developer's call): parse the URL inside the guarded block, or build the path from
`req.url` without `new URL`, and answer 404 `not_found` (or 422) for an unparsable target. Add a
test that the service still answers `/health` after such a request.

A related, non-crashing effect of the same line: a target starting with `//` is parsed as
host + path. For example, `//deployments/d1` becomes path `/d1`. See N1.

## Spec walk (no other findings)

| Spec / AC | Code | Result |
|---|---|---|
| §1.1 / AC-1.1 running = latest scan | `state.js:137-162` replaces `dep.packages` only in `applyScan`; plans, changes, advisories and tokens never touch it | OK |
| §1.2, §9 / AC-1.2 open/close/continue/reopen | `publishAdvisory` 113-126 (opened_day = advisory day); `applyScan` keeps a continuing exposure (version updated, opened_day/fix_by kept) and opens new ones on the scan day; a dropped exposure is discarded, so a reopen is new | OK |
| §1.3/§1.4 / AC-1.3, 1.4 legality and fullness | `policy.js`: eligible = window includes the plan day (current windows) and has exposures; versions from `firstIndexNewerThan` (strictly newer, released); one per (dep, pkg) in `takeInOrder`; every (dep, pkg) with any closing version yields a candidate in both policies, so a short plan means nothing is left to close | OK |
| §1.5 / AC-1.5 fix-by fixed | set only in `openExposure`; changes, exploited flag and restart/import (replay is deterministic) never rewrite it | OK |
| §2 durability / AC-1.11 | `journal.js` group commit: `writeSync` + `fdatasync` before any response is released (`server.js:65`, `whenDurable`); torn tail truncated at start; reset/import via temp + fsync + rename + dir fsync; plan upgrades journaled (`entry.u`), so replay never re-plans even if `EXPOSURE_POLICY` changes | OK |
| §2 concurrency / AC-1.6 | the handler is synchronous on one event loop, so validate -> key -> stale -> apply -> record is atomic. A same-key duplicate sees the stored record and waits for the same fsync | OK |
| §3 day / AC-1.12 | `expectDay` (safe integer >= 0; bool, float literal and string refused); `runMutation` 406-411: stale if `day < highest`, highest raised only on status < 300 | OK |
| §3 versions/ranges/names / AC-1.14-1.16 | JS regexes without `m` (no trailing-newline or Unicode-digit trap); 1-9 digits, no leading zero; range needs exactly both keys, introduced < fixed; `compareStrings` is code-unit order | OK |
| §4 errors and unknown fields / AC-1.18 | `expectObject` at every level (body, package entry, range, team, deployment, change, token); `FloatLiteral` reviver refuses `1.0`/`2e3` (Node 22 JSON.parse source text, checked locally on v22) | OK |
| §4 check order / AC-1.19, A2, A9 | `route` 401 -> 403 -> `mutate` pathCheck 404 -> body + key header 422 -> `runMutation` key -> stale -> state; `listExposures` parses limit/after (422) before the deployment_id lookup (404); a malformed deployment_id gives 404 | OK |
| §4 reset / AC-1.20 | `validateReset`: tokens unique across all callers, ids, team listed, criticality, windows; the whole body is validated before `replaceAll`; a new `State` clears history and keys | OK |
| §5 / AC-1.21-1.23 | callers keyed `feed`/`scanner`/`ops`/`team:<id>`, independent of the token; `everHeld` gives token_taken; role limited to feed/scanner (A1); response echoes the target and day, never the token; unknown team 404 in the state phase | OK |
| §6-§8 / AC-1.24-1.30 | already_released, already_exists, already_exploited, unknown_release (all checked before any change), packages sorted, `last_scan_day` null before a scan; change needs >= 1 field and is applied immediately | OK |
| §9 / AC-1.31, 1.32 | fix_by bands 7/30/90/180; overdue computed at read time from `highestDay`; listing order, strictly-after `after`, exact `has_more` | OK |
| §10 / AC-1.33 | already_planned after stale; plan never mutates packages | OK |
| §11 / AC-1.34, 1.35 | `weight` uses current criticality, `exploited_day <= d`, `d > fix_by`; summary at `highestDay` | OK |
| §12 / AC-1.36, 1.37 | key 1..200 chars; record = path + canonical body + status + body; refusals after the key check (stale, state) stored and journaled; reuse on different path/body -> 409 | OK |
| §13 / AC-1.38, A8 | export = all journal entries + SHA-256 over domain string + canonical entries; import checks format, version and checksum, replays into a fresh `State`, and installs only on success | OK |
| §14 / AC-1.39 | `baselinePlan` follows §14 as written (weight desc, then deployment_id, then advisory_id; oldest newer version outside that advisory's ranges; skips a (dep, pkg) already on the plan); `EXPOSURE_POLICY` is documented in RUN.md, default `weighted` | OK |
| §2 delivery / AC-1.7, 1.8 | Dockerfile node:22-alpine, no dependencies, honours `PORT`, binds 0.0.0.0, `/data` in the container layer; RUN.md one-line build + run | OK |
| Security | no SQL, shell, eval or deserialization beyond JSON.parse; no paths taken from input; no runtime network; no credential-looking strings (`git grep` clean); LF endings; no nested `.git`; no frozen-stage changes | OK except R1 |
| Tests | every functional AC has a test that can fail (api, exposures, plans with randomized legality/fullness for both policies, retries incl. 50 concurrent same-key, durability, export/import/tamper). AC-1.7-1.10 are covered by the harness and verify/ | OK |

## Non-blocking

- N1 `stage-1/src/server.js:50` - a request target beginning with `//` is read as an authority, so
  `//deployments/d1` routes as `/d1`. Use the raw `req.url` path (split off `?`) instead of
  `new URL` with a base. This goes away with the R1 fix.
- N2 `stage-1/src/app.js:461` - the idempotency record stores the raw `req.pathname`. The same
  endpoint written differently (`/releases/`, `/deployment%73/d1/scans`) counts as a different
  path and gets 409 idempotency_key_reuse instead of a replay. Store the normalized path
  (`segments.join('/')`).
- N3 `stage-1/test/helpers.js:63-67` - `stop()` calls `journal.close()`, which flushes, so the
  "restart without shutdown" test is not a true kill. Acknowledged responses are fsynced before
  they are sent, so this is not a defect. The Verifier's `docker kill` run is the real check of
  AC-1.11.
- N4 `stage-1/src/app.js:372-389` - with a valid checksum, import trusts `entry.c` (caller) and
  `entry.u` (recorded upgrades) without checking them. The checksum is unkeyed, which meets A8
  (edits are refused), but a hand-forged document with a recomputed checksum could install
  impossible plans. Acceptable for a `/_test/` endpoint.
- N5 `stage-1/src/server.js:52-54` - bodies over 64 MiB get status 413 with code
  `validation_failed`. This is far beyond the spec's volume, so no spec text applies; 422 would
  match §4 more closely.
- N6 `stage-1/src/state.js:250` - `fix_by = day + offset` loses exactness once `day` nears 2^53.
  This is far outside the 180 stated days.
