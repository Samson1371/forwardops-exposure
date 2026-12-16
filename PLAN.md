# PLAN.md
Owner: Lead.

## Stage 1
Spec: `challenges/exposure/spec/stage-1.md` (track exposure). Folder: `stage-1/`.
`[shipped]` = exercised by the job's shipped checks (harness run, stage 1 suites); `[own check]` = only the Verifier's own check covers it.
"State-changing request" = every POST except `/_test/reset` and `/_test/import`.

### Acceptance criteria

#### Global rules (§1, apply to all operations, incl. concurrent requests and retries)
- **AC-1.1 Running = latest scan.** What a deployment runs (`packages` in its record, and everything computed from it) is exactly the list in its latest accepted scan, or nothing before the first scan. Releases, advisories, exploited flags, changes, tokens and plans never change it. [shipped] *(§1.1, §10)*
- **AC-1.2 Exposure definition.** A deployment has an open exposure to an advisory exactly while it runs the advisory's package at a version inside one of the advisory's ranges. It opens on the day this starts to hold, through a scan (opened_day = scan day) or through the advisory's publication (opened_day = advisory `day`); it closes on the day it stops holding (scan). If a scan changes the version but it stays inside a range, the same exposure continues (opened_day and fix_by unchanged; `version` shows the version now run). An exposure that closes and later holds again is a new exposure with a new opened_day and fix_by. [shipped] *(§1.2, §9)*
- **AC-1.3 Plan legality.** Every upgrade in a plan is for a deployment whose windows (as of the plan's day, §8) include the plan's day, for a package that deployment runs, to a released version strictly newer than the version it runs. A plan has at most `slots` upgrades and at most one per (deployment, package). [shipped] *(§1.3, §10)*
- **AC-1.4 Plan fullness.** A plan has fewer than `slots` upgrades only when no further upgrade allowed by AC-1.3 (and not already on the plan for that deployment and package) would close an open exposure (an upgrade closes an exposure when the advisory's ranges do not contain the upgrade's version). [shipped] *(§1.4, §10)*
- **AC-1.5 Fix-by is fixed.** An exposure's `fix_by` is set when it opens and never changes, including after a deployment change, an exploited flag, a later scan that keeps it open, a restart or an import. [shipped] *(§1.5, §8)*
- **AC-1.6 Concurrency and retries.** AC-1.1 to AC-1.5 and every AC below hold with up to 50 requests in flight, including concurrent requests carrying the same Idempotency-Key (exactly one effect; every such request gets the first response). [own check] *(§1, §2, §12)*

#### Delivery (§2)
- **AC-1.7 Deliverables.** `stage-1/` holds the source, a `Dockerfile` and a `RUN.md` whose command builds and starts the service with no manual setup. The image started with `-e PORT=<port>` and a port mapping serves HTTP on `<port>`. [shipped] *(§2)*
- **AC-1.8 No runtime network.** The running container needs no outbound network; all dependencies are fetched at `docker build`. [shipped] *(§2)*
- **AC-1.9 Startup.** `GET /health` returns 200 within 60 s of container start, including a restart with existing data at the stated maximum volume. [shipped] *(§2, §4)*
- **AC-1.10 Limits and response time.** Within 2 vCPU and 3 GiB, with up to 50 requests in flight and data up to 20 teams, 300 deployments, 100 packages, 3,000 releases, 600 advisories, 30 packages per deployment and 180 days, every request answers within 1 s; `POST /_test/reset` and `POST /_test/import` within 10 s. Includes `POST /plans` with `slots` up to 1,000 and `GET /exposures` / `GET /summary` at full volume. Nothing beyond these limits is required. [shipped] *(§2)*
- **AC-1.11 Durability.** State survives a container restart, including `docker kill` (SIGKILL) with no shutdown: every response the service has sent (2xx and refusals stored for §12) stays true after restart, including the highest accepted day, tokens, idempotency records, exposures with their opened_day/fix_by, and plans. Disk is kept across restart. [shipped] *(§2, §12)*

#### Days, versions, ranges, names (§3)
- **AC-1.12 Day.** Every state-changing request carries `day`, an integer ≥ 0 (missing, negative, non-integer, boolean → 422 validation_failed). The service never uses its clock. `day` lower than the highest accepted day → 409 stale_time, nothing changes. `day` equal to the highest is accepted. The highest accepted day rises only with a 200/201 response. [shipped] *(§3)*
- **AC-1.13 Windows.** Day `d` is in a deployment's windows when `d mod 7` is one of its `windows`. [shipped] *(§3)*
- **AC-1.14 Versions.** A version is `MAJOR.MINOR.PATCH`: three non-negative integers of 1 to 9 digits, no leading zero (`0` allowed), dots, nothing else (no whitespace, sign, prefix `v`, suffix, 4th component). Anything else where a version is expected → 422 validation_failed. Comparison is numeric per component (`1.10.0` > `1.9.0`). [shipped] *(§3)*
- **AC-1.15 Ranges.** A range is an object with exactly the keys `introduced` and `fixed`, each a version or null. `v` is inside when (`introduced` null or v ≥ introduced) and (`fixed` null or v < fixed). When both are versions, `introduced` must be older than `fixed`, else 422. [shipped] *(§3)*
- **AC-1.16 Names and ids.** Package names match `^[a-z0-9][a-z0-9-]{0,63}$`; `team_id`, `deployment_id`, `advisory_id` match `^[A-Za-z0-9_.:-]{1,64}$`; otherwise 422. Ordering by names/ids is plain string comparison character by character (byte/codepoint order, not locale, not natural sort). [shipped] *(§3)*

#### Runtime contract (§4)
- **AC-1.17 Health.** `GET /health` returns 200 once ready, no token needed. [shipped] *(§4)*
- **AC-1.18 Error shape and validation.** Every error is `{"error": {"code": "<code>", "message": "<text>"}}` with the status this spec gives. Malformed JSON, a body that is not an object, a missing field, a wrong type (incl. boolean or float where an integer is expected, a string where a list is expected) or a value out of range → 422 validation_failed. A field not named for the body, or for an object inside it (package entry, range, team, deployment), → 422 validation_failed. An unknown id in a path → 404 not_found. [shipped] *(§4)*
- **AC-1.19 Check order.** A request is checked in this order and the first failure is the response: token (401) → permission (403) → ids in the path (404) → body incl. Idempotency-Key header validity (422) → repeated key (§12: replay or 409 idempotency_key_reuse) → stale_time (409) → the state the request needs (404 unknown team in body, 409 already_released / already_exists / already_exploited / unknown_release / token_taken / already_planned). [shipped] *(§4)*
- **AC-1.20 Reset.** `POST /_test/reset` (no token) replaces all state with the body and returns 204. Body: `teams` [{team_id, token}], `deployments` [{deployment_id, team_id, criticality 1..5, windows non-empty distinct ints 0..6}], `feed_token`, `scanner_token`, `ops_token`. Ids and tokens are unique non-empty strings (tokens unique across all callers); ids match AC-1.16; every deployment's team_id is a listed team; unknown fields → 422. Invalid body → 422 validation_failed and nothing changes. After reset: highest accepted day 0, no releases, advisories, scans, changes, plans, exposures, issued-token history or idempotency records. Answers within 10 s. [shipped] *(§4, §2)*

#### Callers and tokens (§5)
- **AC-1.21 Auth.** Every endpoint except `/health` and `/_test/*` needs `Authorization: Bearer <token>`. Missing, malformed or unknown token → 401 unauthenticated. Known token not allowed → 403 forbidden. Permissions: feed = POST /releases, POST /advisories, POST /advisories/{id}/exploited; scanner = POST /deployments/{id}/scans; team = GET /deployments/{id} (own), GET /exposures (own deployments only); ops = POST /plans, POST /deployments/{id}/changes, POST /tokens, GET /deployments/{id}, GET /exposures, GET /advisories/{id}, GET /summary. [shipped] *(§5)*
- **AC-1.22 Team isolation.** To a team, another team's deployment is 404 not_found (GET /deployments/{id}, GET /exposures?deployment_id=), never 403, and its exposures never appear in that team's GET /exposures. [shipped] *(§5, §9)*
- **AC-1.23 New tokens.** `POST /tokens` (ops) body: `token` (non-empty string), `day`, and exactly one target: `team_id`, or `role` with value `"feed"` or `"scanner"` (A1). Anything else (both, neither, other role value, extra field) → 422. Unknown team → 404 not_found. A token any caller holds or has ever held (incl. reset tokens, ops, replaced tokens) → 409 token_taken. On success → 200 `{"token": {"team_id": "t1", "day": 12}}` (or `{"token": {"role": "feed", "day": 12}}`), never echoing the token; the caller's old token is from then unknown (401) and the new one acts as that caller, keeping its idempotency keys. [shipped] *(§5, §12)*

#### Releases, advisories (§6, §7)
- **AC-1.24 Releases.** `POST /releases` (feed) `{package, version, day}` → 201 `{"release": {package, version, day}}`. Package exists once it has a release. Same package+version again → 409 already_released. [shipped] *(§6)*
- **AC-1.25 Advisories.** `POST /advisories` (feed) `{advisory_id, package, ranges (1..10), severity 0..100, likelihood 0..1000, day}` → 201 `{"advisory": {advisory_id, package, ranges, severity, likelihood, published_day: day, exploited_day: null}}`. The package need not have a release. Known advisory_id → 409 already_exists. Publication opens exposures (opened_day = day) on every deployment then running the package inside a range. [shipped] *(§7, §9)*
- **AC-1.26 Exploited.** `POST /advisories/{id}/exploited` (feed) `{day}` → 200 `{"advisory": {..., "exploited_day": day}}`; unknown id → 404; already flagged → 409 already_exploited. [shipped] *(§7)*
- **AC-1.27 Read advisory.** `GET /advisories/{id}` (ops) → 200 `{"advisory": {...}}` as in AC-1.25/1.26; unknown → 404. [shipped] *(§7)*

#### Deployments and scans (§8)
- **AC-1.28 Scans.** `POST /deployments/{id}/scans` (scanner) `{day, packages: [{package, version}]}` → 200 `{"deployment": {...}}`. Replaces everything the deployment runs; empty list = runs nothing. Package listed twice → 422. Unreleased package+version → 409 unknown_release. Unknown deployment → 404. Sets `last_scan_day` = day. [shipped] *(§8)*
- **AC-1.29 Read deployment.** `GET /deployments/{id}` (team own, ops) → `{"deployment": {deployment_id, team_id, criticality, windows, packages (in package order), last_scan_day (null before first scan)}}`. [shipped] *(§8)*
- **AC-1.30 Changes.** `POST /deployments/{id}/changes` (ops) `{day, criticality?, windows?}` with at least one of the two, each valid as in §4 → 200 `{"deployment": {...}}`. From that day on the record, weights and later plans use the new values. Open exposures' fix_by does not move. [shipped] *(§8)*

#### Exposures (§9)
- **AC-1.31 Exposure record.** `{deployment_id, advisory_id, package, version, opened_day, fix_by, exploited, overdue}`; `fix_by = opened_day + 7` (severity ≥ 90), `+30` (70–89), `+90` (40–69), `+180` (< 40); `exploited` true once the advisory has an exploited_day; `overdue` true when highest accepted day > fix_by. [shipped] *(§9)*
- **AC-1.32 Listing.** `GET /exposures` → `{"exposures": [...], "has_more": bool}`: open exposures sorted by deployment_id then advisory_id; team sees only its own; ops all. Query: `deployment_id` (unknown or other team's → 404), `limit` 1..500 default 100 (non-integer or out of range → 422), `after` = `<deployment_id>/<advisory_id>` (two valid ids joined by one `/`, else 422; ids need not exist), continuing strictly after that pair. `has_more` true exactly when more exposures follow the page. [shipped] *(§9)*

#### Plans (§10)
- **AC-1.33 Plans.** `POST /plans` (ops) `{day, slots 0..1000}` → 201 `{"plan": {day, slots, upgrades: [{deployment_id, package, version}]}}` meeting AC-1.3 and AC-1.4. One plan per day: a second plan for a day → 409 already_planned. A plan changes nothing a deployment runs. [shipped] *(§10)*

#### Risk (§11)
- **AC-1.34 Weight.** Weight on day d = criticality (as of d) × severity × (10 if exploited_day ≤ d else 1) × (5 if d > fix_by else 1). [shipped] *(§11)*
- **AC-1.35 Summary.** `GET /summary` (ops) → `{"day": <highest accepted>, "open_exposures", "overdue", "exploited_open", "risk"}` computed as of the highest accepted day; risk = sum of open exposures' weights on that day. [shipped] *(§11)*

#### Retries (§12)
- **AC-1.36 Idempotency-Key required.** The 7 POSTs (releases, advisories, exploited, scans, changes, tokens, plans) require `Idempotency-Key` of 1 to 200 characters; missing/empty/over 200 → 422 validation_failed. [shipped] *(§12)*
- **AC-1.37 Replay.** Keys are scoped to the caller (feed, scanner, ops, each team), not the token, and survive a token change. Same key + same body (JSON-equal, A4) on the same path → the first response again, status and body, with no second effect, including when the first response was a refusal (e.g. 409). Same key with a different body or a different path → 409 idempotency_key_reuse. A repeat is recognised before stale_time. Replays survive a restart (incl. SIGKILL) and export/import. [shipped] *(§12, §2, §13)*

#### State transfer (§13)
- **AC-1.38 Export/import.** `GET /_test/export` returns a JSON document; `POST /_test/import` with it returns 204 and the service then behaves exactly as the exporter would have: teams, deployments, tokens (current and ever-held), releases, advisories, scans, changes, exposures (opened_day, fix_by), plans, highest accepted day and §12 responses. A document the service did not produce (malformed, edited or foreign) → 422 validation_failed and nothing changes. Import state survives restart. At full volume `POST /_test/import` answers within 10 s and `GET /_test/export` within 1 s (ruling 2026-12-16; replaced text: "Both answer within 10 s at full volume."). [shipped] *(§13)*

#### Starting policy baseline (§14)
- **AC-1.39 Baseline policy available.** The service can run the §14 starting policy (selected by an environment variable documented in RUN.md, default = the improved policy) so the band can estimate OBJ-1.1; both policies meet AC-1.3/1.4. [own check] *(§14, job message)*

### Measured objectives
- **OBJ-1.1 Loss below the starting policy.** Measure: quarter loss (§11) from `world_1.py`; score = `held.quarter_score(mine, start)` (0 = starting policy, 100 = no loss); any rule break, wrong report or reply over 1 s makes a quarter 0. Baseline: the §14 starting policy. Estimate: run the baseline build on 8081 and the service on 8080, play `world.make_quarter(SEED)` for at least 5 seeds with `world.audit`, report start loss, own loss and score per seed. Target: no WorldError on any seed and a positive mean score.

### Earlier ACs changed by this stage
None (first stage).

### Assumptions
- **A1** §5 "names exactly one of `role`, `feed` or `scanner`, and `team_id`" read as: exactly one target, either `team_id` or `role` ∈ {`"feed"`, `"scanner"`}. Response echoes the target field and `day`. Ops cannot replace its own token.
- **A2** Missing/invalid `Idempotency-Key` is part of the body check (422) in the §4 order; replay/reuse comes after body validation and before stale_time.
- **A3** Unknown query parameters on GET endpoints are ignored.
- **A4** "Same body" means the parsed JSON values are equal (key order and whitespace do not matter).
- **A5** A plan's upgrade version must be released on or before the plan's request (any release the service has accepted).
- **A6** Plan upgrade order in the response is not specified; any order is valid.
- **A7** Tokens in reset and POST /tokens are any non-empty strings.
- **A8** "A document the service did not produce" is enforced with an integrity check over the export (e.g. a checksum/MAC field); any edit → 422.

- **A9** (ruling, 2026-12-16) `GET /exposures` query parameters: `limit`/`after` validity (422) is checked before `deployment_id` existence/ownership (404). Query parameters are not "ids in the path" (§4), so their format is part of the request check and the deployment lookup is "the state the request needs". A `deployment_id` value that is not a known deployment visible to the caller (including one that does not match the id pattern) is 404 not_found; §9 names 422 only for `limit` and `after`.

### Plan changes
- 2026-12-16: AC-1.38 timing corrected after Verifier dispute: export is held to the 1 s per-request limit; only reset and import get 10 s (§2 table).
- 2026-12-16: A9 added after a Reviewer question on error order for GET /exposures. AC-1.19 and AC-1.32 wording unchanged; A9 fixes the order between their errors.
