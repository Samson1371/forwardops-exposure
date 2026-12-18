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

## Stage 2
Spec: `challenges/exposure/spec/stage-2.md` (track exposure); it amends `stage-1.md` (§ numbers below are stage-1 sections). Folder: `stage-2/`, started as a copy of the frozen `stage-1/` (no nested .git) and extended.
`[shipped]` = exercised by the job's shipped checks (harness run, stage 2 suites); `[own check]` = only the Verifier's own check covers it. Every stage-1 AC not listed under "Earlier ACs changed by this stage" applies unchanged to `stage-2/`.
"Package" below always means (ecosystem, name). "Same version" = neither is older than the other in the package's ecosystem order, whatever the text.

### Acceptance criteria

#### Ecosystems (§Ecosystems)
- **AC-2.1 Ecosystem field.** A release, an advisory, each entry of a scan's `packages` and a yank may carry `"ecosystem"` with one of `plain`, `wren`, `heron`, `crane`. Absent → `plain`. Any other value (other string, wrong case, null, number) → 422 validation_failed. [shipped] *(Ecosystems; Yanked releases)*
- **AC-2.2 Package identity.** A package is its ecosystem and its name together: `libz` in `wren` and `libz` in `crane` have separate releases, advisories, exposures and slots. A scan may list the same name in two ecosystems; the same (ecosystem, name) twice → 422. An advisory only matches deployments running its package in its ecosystem. [shipped] *(Ecosystems)*
- **AC-2.3 Ecosystem on every record.** Every record that names a package carries `"ecosystem"` beside `"package"`, also for `plain`: release, advisory (`GET` and `POST` answers), deployment `packages` entries, exposure, plan upgrade, yank. [shipped] *(Ecosystems)*
- **AC-2.4 Deployment package order.** A deployment's `packages` are ordered by ecosystem name, then package name, each compared as a string (character by character). [shipped] *(Ecosystems)*
- **AC-2.5 Exposure filter.** `GET /exposures?ecosystem=<e>` returns only exposures of packages in `<e>` (same order, paging, `has_more`, team scoping as AC-1.32); any value other than the four ecosystems (incl. empty string) → 422 validation_failed. Combines with `deployment_id`, `limit`, `after`. [shipped] *(Ecosystems)*

#### Versions (§Versions)
- **AC-2.6 Version validity.** Where a version is expected (release, yank, range bound, scan entry), text that is not a version of the package's ecosystem (a range's bounds: its advisory's ecosystem), or is longer than 64 characters → 422 validation_failed. A "number" is decimal, ≤ 9 digits, no leading zero (`0` allowed). [shipped] *(Versions)*
- **AC-2.7 plain.** As §3: `MAJOR.MINOR.PATCH` of three numbers, compared component by component. [shipped] *(Versions/plain)*
- **AC-2.8 wren syntax.** `MAJOR.MINOR.PATCH` (numbers), optional `-` pre-release, optional `+` build; pre-release and build are each ≥ 1 dot-separated identifiers of `[0-9A-Za-z-]+` (no empty identifier); a pre-release identifier of only digits must be a number (no leading zero, ≤ 9 digits). [shipped] *(Versions/wren)*
- **AC-2.9 wren order.** Compare M.M.P numerically; a version without pre-release is newer than one with; pre-releases compare identifier by identifier at the first differing pair: numeric vs numeric as numbers, alphanumeric vs alphanumeric as strings, a numeric identifier newer than an alphanumeric one (replaced text: "numeric older than alphanumeric"); a pre-release that equals the first identifiers of a longer one is older; build metadata is ignored (`1.4.0+a` is the same version as `1.4.0`). [shipped] *(Versions/wren)*
- **AC-2.10 heron syntax.** Optional epoch (number) and `!`; a release of 1 to 5 numbers separated by dots; at most one suffix: `a`/`b`/`rc` + number directly after the release, or `.post`/`.dev` + number; nothing else. [shipped] *(Versions/heron)*
- **AC-2.11 heron order.** Epoch (absent = 0) as a number; then release component by component, the shorter padded with zeros (`2.0` same as `2.0.0`); then suffix kind `.dev` < `a` < `b` < `rc` < none < `.post`; same kind by number. [shipped] *(Versions/heron)*
- **AC-2.12 crane syntax.** Optional epoch (number) and `:`; upstream starts with a digit; upstream and optional `-` revision are each ≥ 1 of `[0-9A-Za-z.+~]`; every digit run ≤ 9 digits, leading zeros allowed. No revision = revision `0`. [shipped] *(Versions/crane)*
- **AC-2.13 crane order.** Epoch (absent = 0), then upstream, then revision. Each part is split from the left into alternating runs (non-digit run, possibly empty, then digit run, possibly empty, …); at the first differing pair: digit runs as numbers (empty = 0); non-digit runs character by character with `~` < end of run < letters < `.` < `+`, letters compared as strings. (`1.2` same as `1.02` and `1.2-0`; `1.0~rc1` older than `1.0`.) [shipped] *(Versions/crane)*
- **AC-2.14 Same version everywhere.** Every rule that compares versions uses the ecosystem order, and every rule about a released version means the same version, not the same text: `409 already_released` for a release of a version the same as a released one; a scan entry is released when it is the same version as a release (else 409 unknown_release); a yank names a release by same version; range membership, "newer than", "older than" in a range, slot sharing all use the order. [shipped] *(Versions)*
- **AC-2.15 Ranges in ecosystem order.** A range's bounds are versions of its advisory's ecosystem; when both are versions, `introduced` must be older than `fixed` in that order (same version written differently → 422). Membership: (`introduced` null or v ≥ introduced) and (`fixed` null or v < fixed) in the ecosystem order. [shipped] *(Versions; §3)*
- **AC-2.16 Text kept as written.** A release keeps its version as released; ranges as published; a deployment's `packages` and an exposure's `version` as the latest scan wrote them (a scan that changes only the spelling of a version updates the text; an exposure that stays inside a range continues with the same opened_day and fix_by); an upgrade as the plan wrote it. [shipped] *(Versions)*

#### Plans (§Plans)
- **AC-2.17 Slots.** Upgrades of one `wren`, `heron` or `crane` package to the same version take one slot together, on however many deployments; each upgrade of a `plain` package takes its own slot. A plan's upgrades take at most `slots` slots, with at most one upgrade per (deployment, package). (Example: heron libz→2.0 on d1,d2,d3 = 1 slot; heron libz→2.1 on d4 = 2nd; crane libz→2.0 = 3rd.) [shipped] *(Plans; §1.3)*
- **AC-2.18 Plan legality (rule 3).** Every upgrade is for a deployment whose windows (as of the plan's day) include the plan's day and that is not frozen on the plan's day, for a package it runs, to a released, not yanked version strictly newer (ecosystem order) than the version it runs. [shipped] *(Plans; Yanked releases; Freezes; §1.3)*
- **AC-2.19 Plan fullness (rule 4).** A plan's upgrades take fewer than `slots` slots only when no further upgrade allowed by AC-2.18 (for a deployment and package not already on the plan, counting the slot it would take or share) would close an open exposure. [shipped] *(Plans; §1.4)*
- **AC-2.20 Plan record.** `POST /plans` answer: `{"plan": {day, slots, upgrades: [{deployment_id, ecosystem, package, version}]}}`; `version` is a released, not-yanked version's text as the plan wrote it. One plan per day (409 already_planned) and the rest of AC-1.33 unchanged. [shipped] *(Ecosystems; Plans; §10)*

#### Yanked releases (§Yanked releases)
- **AC-2.21 Yank.** `POST /yanks` (feed only; others 403) body `{ecosystem?, package, version, day}` with `Idempotency-Key` → `200 {"yank": {ecosystem, package, version, day}}` where `version` is the release's text as released (yank of `2.0.0` when `heron libz 2.0` was released answers `"2.0"`). Not a released version (no release the same version) → 409 unknown_release; already yanked → 409 already_yanked. Usual `day` (422 / 409 stale_time) and §12 rules apply. [shipped] *(Yanked releases)*
- **AC-2.22 Yank effect.** From the yank on, no plan upgrades to the yanked release (or any text of the same version). A scan may still report a yanked release (no 409). Exposures, releases and advisories are otherwise unchanged. [shipped] *(Yanked releases)*

#### Freezes (§Freezes)
- **AC-2.23 Freeze.** `POST /freezes` (team for own deployments, ops; feed/scanner → 403) body `{deployment_id, from, until, day}` with `Idempotency-Key` → `201 {"freeze": {deployment_id, from, until, day}}`. `from` and `until` are integer days; `from` < `day` or `until` < `from` → 422 validation_failed. Unknown deployment, or another team's to a team → 404 not_found. Usual `day` and §12 rules apply (keys scoped to the calling team or ops). [shipped] *(Freezes)*
- **AC-2.24 Freeze effect.** A deployment is frozen on every day `from`..`until` (inclusive) of each of its freezes; a plan for a day on which the deployment is frozen has no upgrade of it, whatever its windows. Overlapping freezes all count. [shipped] *(Freezes)*

#### Upgrades from stage 1 (§Upgrades)
- **AC-2.25 Stage-1 import.** `POST /_test/import` accepts a document exported by the stage-1 service (`stage-1/` at tag stage-1-pass) → 204. Every package in it is `plain`; the quarter continues from where the export left it (teams, deployments, tokens incl. ever-held, releases, advisories, scans, changes, exposures with opened_day/fix_by, plans, highest accepted day). A §12 repeat of a request completed before the export returns exactly the response the stage-1 service sent (same status and byte-equal JSON body, i.e. without `ecosystem` fields). Requests after the import behave as stage 2. [shipped] *(Upgrades; §13)*
- **AC-2.26 Import integrity.** A document neither a stage-1 nor a stage-2 service produced (malformed, edited, foreign) → 422 validation_failed and nothing changes. A stage-2 export/import round trip keeps everything stage 1 kept plus yanks and freezes. [shipped] *(Upgrades; §13)*

#### Dashboard (§Dashboard)
- **AC-2.27 Served locally.** `GET /dashboard` needs no token, answers 200 with an HTML page served by the service itself; the page loads nothing from any other host (no CDN script, style, font or image; all URLs it fetches are same-origin). Works in the container with no outbound network. [shipped] *(Dashboard)*
- **AC-2.28 Controls.** The page has `data-testid` `dashboard-token` (text input), `dashboard-open` (button: reads the fleet with the token in `dashboard-token` and shows it), `dashboard-refresh` (button: reads the fleet again, keeping the token and the ecosystem filter). [shipped] *(Dashboard)*
- **AC-2.29 Error.** When the token is not the ops token (unknown, empty, a team/feed/scanner token), `dashboard-error` is visible with a message and no part of the fleet (`summary-*`, `exposure-*`) is shown, including after an earlier successful open. Otherwise `dashboard-error` is absent or hidden. [shipped] *(Dashboard)*
- **AC-2.30 Summary.** After a successful open, `summary-day`, `summary-open-exposures`, `summary-overdue`, `summary-exploited-open`, `summary-risk` show the five `GET /summary` fields, each as a plain decimal integer (no separators, units or extra text). [shipped] *(Dashboard)*
- **AC-2.31 Ecosystem select.** `exposures-ecosystem` is a `select` with exactly five options whose values are `""` (every ecosystem), `plain`, `wren`, `heron`, `crane`; choosing one shows the matching exposures. [shipped] *(Dashboard)*
- **AC-2.32 Exposure rows.** `exposures` is a container whose children are exactly the exposure rows: the first 50 exposures of `GET /exposures` in the chosen ecosystem, in that order (fewer when fewer exist). Each row has `data-testid` `exposure-{deployment_id}/{advisory_id}`, with descendants `-package` (`<ecosystem> <package>`, e.g. `heron libz`), `-version` (the exposure's `version`), `-due` (`fix_by`, plain decimal integer), `-state` (`exploited` if exploited, else `overdue` if overdue, else `open`). [shipped] *(Dashboard)*
- **AC-2.33 Nothing before open.** Before `dashboard-open` succeeds, no `summary-*` or `exposure-*` element is visible. [shipped] *(Dashboard)*
- **AC-2.34 Fresh data.** Refresh and changing the filter show the fleet as the service has it at that moment (data changed between reads is shown on the next read). [shipped] *(Dashboard)*

#### Starting policy (§A starting policy)
- **AC-2.35 Stage-2 starting policy available.** The service can run the stage-2 starting policy (env var documented in RUN.md; default = the improved policy): the §14 walk with packages in their ecosystems, ecosystem order, slots counted as in Plans, no deployment frozen on the plan's day and no yanked release; each exposure's upgrade is the oldest released, not yanked version newer than the running one, outside every range of that advisory, that keeps the plan's upgrades within `slots` slots; an exposure no such version closes is passed over and the walk goes to the end of the list; the upgrade names the release as released. Both policies meet AC-2.17..AC-2.20. [own check] *(A starting policy; job message)*

#### Carried-forward extremes (inputs this stage widens)
- **AC-2.36 Limits at new extremes.** AC-1.10 (1 s per request; 10 s reset/import; 50 in flight; full stated volume) holds with releases, advisories and scans spread over all four ecosystems, versions up to 64 characters, yanks and freezes present, and `POST /plans` with slots up to 1,000. The 100-package limit counts (ecosystem, name) pairs. [own check] *(§2; Ecosystems; Versions)*
- **AC-2.37 Durability and replay of new state.** AC-1.11 and AC-1.37 hold for yanks and freezes and for versions of every ecosystem: after `docker kill` + start, yanks, freezes, version texts as written and their §12 responses are unchanged; a team's freeze keys are scoped to the team and survive its token change. [own check] *(§2; §12; Freezes; Yanked releases)*
- **AC-2.38 Concurrency.** AC-1.6 holds for `POST /yanks` and `POST /freezes` (incl. the same key in flight concurrently: one effect, every request gets the first response). [own check] *(§1; §12)*

### Measured objectives
- **OBJ-2.1 Loss below the stage-2 starting policy.** Measure: quarter loss from `world_2.py`; score = `held.quarter_score(mine, start)`; any rule break, wrong report or reply over the time limit makes a quarter worth 0. Baseline: the stage-2 starting policy (AC-2.35). Estimate: baseline build on 8081, service on 8080; from the folder holding `world_2.py`, inside WSL with `~/harness-venv/bin/python`: `played = world.World(world.make_quarter(SEED), world.Http(url), 2); result = played.play(); world.audit(played)`; report start loss, own loss and score for at least 5 seeds. Target: no WorldError on any seed and a positive mean score.

### Earlier ACs changed by this stage
- AC-1.3 superseded by AC-2.17/AC-2.18 ("Rules 3 and 4 of §1 count slots, not upgrades"; "rule 3 of §1 allows only released versions that are not yanked"; "On a day it is frozen, a plan has no upgrade of it").
- AC-1.4 superseded by AC-2.19 (rule 4 counts slots).
- AC-1.14 superseded by AC-2.6..AC-2.13 ("Each ecosystem has its own version text and its own order"; 64-character limit).
- AC-1.15 superseded by AC-2.15 ("A range's bounds are in its advisory's ecosystem").
- AC-1.21 extended: feed also `POST /yanks`; team (own) and ops `POST /freezes`; `GET /dashboard` needs no token.
- AC-1.24, AC-1.25, AC-1.28 extended by AC-2.1/2.2/2.3/2.14 (optional `ecosystem`; same-version rules; records carry `ecosystem`).
- AC-1.29 superseded by AC-2.4 (package order) and AC-2.3 (entries carry ecosystem).
- AC-1.31 extended by AC-2.3 and AC-2.16 (exposure carries `ecosystem`; `version` as the latest scan wrote it).
- AC-1.32 extended by AC-2.5 (`ecosystem` query parameter).
- AC-1.33 superseded by AC-2.20 (upgrade carries `ecosystem`; slots).
- AC-1.36 extended: `POST /yanks` and `POST /freezes` also require `Idempotency-Key` ("takes an Idempotency-Key as in §12").
- AC-1.19 extended: new state checks 409 unknown_release / already_yanked (yanks), 404 not_found for a freeze's body `deployment_id`, sit at "the state the request needs".
- AC-1.38 extended by AC-2.25/AC-2.26 (stage-1 documents accepted; yanks and freezes exported).
- AC-1.39 superseded by AC-2.35 (stage-2 starting policy).

### Assumptions
- **A10** A version is at most 64 characters (all ecosystems); a heron/crane epoch absent = epoch 0, so `0!2.0` and `2.0` are the same version, as are `0:1.2` and `1.2`.
- **A11** Plans write each upgrade's version as the release was released (the starting policy must; the improved policy does the same, so slot sharing is unambiguous).
- **A12** A freeze's body `deployment_id` not known (or another team's to a team) is "the state the request needs" (404 after stale_time), like an unknown team in a `POST /tokens` body (AC-1.19). `from`/`until` that are not integers ≥ 0, `from < day`, `until < from` are body errors (422).
- **A13** A freeze applies to plans regardless of when the plan is asked relative to the freeze's `day` (a freeze from day 12 posted on day 10 removes the deployment from the day-12 plan). Freezes cannot be removed.
- **A14** "The token is not the ops token" on the dashboard covers an empty token, an unknown token and any non-ops caller's token; the dashboard decides by the API's answer (401/403 → error).
- **A15** The spec gives no count for freezes; a timing finding involving freezes uses no more freezes than a world_2 quarter at full volume produces (up to one per deployment per day for 180 days is the outer bound).
- **A16** In a stage-1 import, stage-1 request bodies replayed after import are matched as the stage-1 service would match them (same key + JSON-equal body on the same path → the stored stage-1 response).
- **A17** (ruling 2026-12-17, Reviewer prep question) `GET /exposures`: the `ecosystem` value check (422) is a query-format check like `limit`/`after` (A9) and comes before `deployment_id` existence/ownership (404).

### Plan changes
- 2026-12-17: AC-2.9 corrected after a Verifier question: the spec says "a numeric identifier is newer than an alphanumeric one"; the old AC text "numeric older than alphanumeric" (the SemVer order) was wrong. Ruling sent to all seats.

## Stage 3
Spec: `challenges/exposure/spec/stage-3.md` (track exposure); it amends `stage-1.md` (§ numbers) and `stage-2.md` (named sections). Folder: `stage-3/`, started as a copy of the frozen `stage-2/` (no nested .git) and extended.
`[shipped]` = exercised by the job's shipped checks (harness run, stage 3 suites); `[own check]` = only the Verifier's own check covers it. Every stage-1 and stage-2 AC not listed under "Earlier ACs changed by this stage" applies unchanged to `stage-3/`.
"Package" means (ecosystem, name). "Same version" = neither is older in the ecosystem order (AC-2.14).

### Acceptance criteria

#### Requirements (§Requirements)
- **AC-3.1 `requires` input.** `POST /releases` accepts optional `requires`: a list of 0 to 10 entries, each an object with exactly the keys `package` (a package name, AC-1.16) and `range` (a range as §3: exactly `introduced` and `fixed`, each a version of the release's ecosystem or null; both versions → `introduced` older than `fixed` in that ecosystem's order). A requirement names a package of the release's own ecosystem. Absent → requires nothing. Not a list (incl. null), more than 10 entries, an entry that is not an object, a missing or extra key (incl. `ecosystem`), an invalid name or range, a `package` equal to the release's own package name, or the same package named twice → 422 validation_failed and nothing changes. The named package need not have a release. [shipped] *(Requirements; §3; §4)*
- **AC-3.2 Release record.** The release record always carries `requires` beside `ecosystem`, `package`, `version`, `day`: `[]` when there is none, otherwise the entries `{"package", "range": {"introduced", "fixed"}}` in the order given, bounds as written. Applies to the `POST /releases` answer and its §12 replays. [shipped] *(Requirements)*
- **AC-3.3 Requires / holds.** On a deployment, package P **requires** Q when the release that is the same version as the version of P the deployment runs lists Q (same ecosystem). The requirement **holds** when the deployment runs Q at a version inside the requirement's range (ecosystem order); a requirement on a package the deployment does not run does not hold. Releases restored from a stage-1 or stage-2 document require nothing. [shipped] *(Requirements; Upgrades)*

#### Top-level packages (§Top-level packages)
- **AC-3.4 `via`.** Every exposure record (with or without `as_of`) carries `via`: the names of the **top-level** packages of the deployment (packages it runs that no other package it runs requires, per AC-3.3, whether or not the requirement holds) from which the exposure's package is reached by following requires-edges between packages the deployment runs, including the package itself when it is top-level. Names only (strings), sorted by package name (string order), no repeats, `[]` when no top-level package reaches it (e.g. the package sits only in a requirement cycle). `via` follows what the deployment runs now: a scan that keeps the exposure open but changes the graph changes `via`. Example: d runs api, worker, libz; api and worker require libz → libz exposure has `via: ["api", "worker"]`; an api exposure has `via: ["api"]`. [shipped] *(Top-level packages)*

#### Plans (§Plans)
- **AC-3.5 Rule 3, requirements.** For every deployment that has upgrades on a plan, with all of its upgrades on that plan carried out together: (a) every requirement of each upgraded package (the target release's `requires`) holds; (b) every requirement **on** an upgraded package, from any package the deployment runs afterwards (upgraded or not, using the release of the version it then runs), holds. AC-2.17 (slots, one upgrade per deployment and package) and AC-2.18 (windows, not frozen, a package it runs, released not yanked strictly newer version) still apply. [shipped] *(Plans rule 3; §1.3)*
- **AC-3.6 Rule 4, replaced.** A plan's upgrades take fewer than `slots` slots only when no set of upgrades of one deployment, which rule 3 allows to be added to the plan together (packages not yet upgraded on that deployment in the plan; the plan still within `slots` slots with slot sharing; AC-3.5 holding for that deployment with its existing and new upgrades together), would close an open exposure (one upgrade in the set moves the exposure's package to a version outside every range of its advisory). Spec example must hold: deployment runs wren `libz`, `api`, `worker` at `1.0.0`, both clients require `libz` < `1.1.0`, advisory covers `libz` < `1.1.0`, released `api 2.0.0` requires `libz` ≥ `1.1.0`, `worker 2.0.0` requires `libz` [`1.1.0`, `2.0.0`), `libz 1.1.0` and `2.0.0` released; in a window with 3 slots the plan closes the exposure with {api→2.0.0, worker→2.0.0, libz→1.1.0} (never libz→2.0.0 with worker 2.0.0); with 2 slots no set fits and the exposure may stay open. [shipped] *(Plans rule 4; §1.4)*
- **AC-3.7 Plan record.** Unchanged from AC-2.20 (upgrades `{deployment_id, ecosystem, package, version}`, one plan per day, `409 already_planned`); a deployment's upgrades on one day are carried out at the same time. [shipped] *(Plans; §10)*

#### Reading the past (§Reading the past)
- **AC-3.8 `as_of` validation.** `GET /exposures`, `GET /summary` and `GET /deployments/{deployment_id}` accept `as_of`: an integer from 0 to the highest accepted `day` (and, after a stage-1/2 import, at least the highest `day` the document records, AC-3.13). Anything else (non-integer text, negative, empty, above the highest accepted day, below the import floor) → 422 validation_failed. On `GET /exposures` it is checked after `limit` and `after`. [shipped] *(Reading the past; Upgrades)*
- **AC-3.9 Exposures as of a day.** `GET /exposures?as_of=d` returns the exposures open at the end of day `d` (after every accepted request with `day` ≤ d, nothing later): advisories published by then, scans by then (an exposure closed by a later scan is shown; one opened later is not; an exposure that closed and reopened shows the instance open at d with its opened_day/fix_by), with the `version` and `via` they had then, `exploited` = advisory `exploited_day` ≤ d, `overdue` = d > `fix_by`. Order, team scoping, `deployment_id`, `ecosystem`, `limit`, `after`, `has_more` as without `as_of`. [shipped] *(Reading the past)*
- **AC-3.10 Summary as of a day.** `GET /summary?as_of=d` → `day` = d; `open_exposures`, `overdue`, `exploited_open`, `risk` computed from the AC-3.9 exposures with weights on day d (§11; criticality as of day d). [shipped] *(Reading the past; §11)*
- **AC-3.11 Deployment as of a day.** `GET /deployments/{id}?as_of=d` → the deployment as at the end of day d: `criticality` and `windows` as changes with `day` ≤ d left them, `packages` from its latest scan with `day` ≤ d (`[]` and `last_scan_day: null` when there was none), `last_scan_day` = that scan's `day`. Access rules unchanged (team own, ops; another team's → 404). [shipped] *(Reading the past)*
- **AC-3.12 Without `as_of` unchanged.** Without `as_of` the three reads behave as in stage 2 (plus `via`); `as_of` = highest accepted day gives the same exposures and counts as no `as_of`. A read with `as_of` = d below the highest accepted day never changes afterwards. [own check] *(Reading the past)*

#### Upgrades (§Upgrades)
- **AC-3.13 Stage-2 import.** `POST /_test/import` accepts a document exported by the stage-2 service (`stage-2/` at tag stage-2-pass) → 204. Every package keeps its ecosystem; its releases require nothing (`requires: []`); the quarter continues from where the export left it (teams, deployments, tokens incl. ever-held, releases, yanks, freezes, advisories, scans, changes, exposures with opened_day/fix_by, plans, highest accepted day). A §12 repeat of a request completed before the export returns exactly the stage-2 response (same status, byte-equal JSON body). After such an import `as_of` below the highest `day` the document records → 422 validation_failed. [shipped] *(Upgrades)*
- **AC-3.14 Other documents.** Stage-1 documents are still accepted (AC-2.25). A stage-3 export/import round trip keeps everything stage 2 kept plus `requires` and the full `as_of` history (every day 0..highest answers as before the export). A document no stage-1/2/3 service produced → 422 and nothing changes (AC-2.26). [shipped] *(Upgrades; §13)*

#### Starting policy (§A starting policy)
- **AC-3.15 Stage-3 starting policy available.** The service can run the stage-3 starting policy (env var documented in RUN.md; default = the improved policy): the stage-2 policy (AC-2.35), except: an upgrade is added only when rule 3 (AC-3.5) allows it to be added to the plan; its version is the oldest that closes the exposure and that rule 3 allows; an exposure no such version closes is passed over; when a walk adds an upgrade, walk the list again; when a walk adds nothing, take the first exposure on the list that a set of upgrades of its deployment, which rule 3 allows to be added together, would close, add such a set with the fewest upgrades, and walk again; stop when there is none. Both policies meet AC-3.5/AC-3.6. [own check] *(A starting policy; job message)*

#### Carried-forward extremes (inputs this stage widens)
- **AC-3.16 Limits at new extremes.** AC-1.10/AC-2.36 (1 s per request; 10 s reset/import; 50 in flight; 20 teams, 300 deployments, 100 packages, 3,000 releases, 600 advisories, 30 packages per deployment, 180 days) hold with every release carrying up to 10 requirements, requirement graphs over up to 30 packages per deployment, `POST /plans` with `slots` up to 1,000 under rules 3/4 of this stage, and `as_of` reads of any day 0..180 at full volume. [own check] *(§2; Requirements; Reading the past)*
- **AC-3.17 Durability and replay of new state.** AC-1.11/AC-2.37 hold for `requires`, `via` and the `as_of` history: after `docker kill` + start, every `as_of` read answers as before, and §12 replays of releases with `requires` return the first response. [own check] *(§2; §12)*
- **AC-3.18 Concurrency.** AC-1.6/AC-2.38 hold for releases with `requires`, plans under the new rules, and `as_of` reads concurrent with writes (up to 50 in flight). [own check] *(§1; §12)*

### Measured objectives
- **OBJ-3.1 Loss below the stage-3 starting policy.** Measure: quarter loss from `world_3.py`; score = `held.quarter_score(mine, start)`; any rule break, wrong report or reply over the time limit makes a quarter worth 0. Baseline: the stage-3 starting policy (AC-3.15). Estimate: baseline build on 8081, service on 8080; from the folder holding `world_3.py`, inside WSL with `~/harness-venv/bin/python`: `played = world.World(world.make_quarter(SEED, profile=P), world.Http(url), 3); result = played.play(); world.audit(played)`; report start loss, own loss and score for at least 3 seeds × every profile in `world.PROFILES` (`standard`, `shared`, `staggered`). Target: no WorldError on any run and a positive mean score.

### Earlier ACs changed by this stage
- AC-2.18 (and AC-1.3) extended by AC-3.5: rule 3 gains "After a deployment's upgrades in a plan are carried out together, every requirement of an upgraded package holds, and so does every requirement on an upgraded package."
- AC-2.19 (and AC-1.4) superseded by AC-3.6: "rule 4 is replaced: A plan's upgrades take fewer than `slots` slots only when no set of upgrades of one deployment, which rule 3 allows to be added to the plan together, would close an open exposure."
- AC-1.24/AC-2.3 (release record) extended by AC-3.1/AC-3.2 ("The release record always shows `requires`").
- AC-1.31/AC-2.3 (exposure record) extended by AC-3.4 ("Every exposure gains `via`").
- AC-1.32/AC-2.5 extended by AC-3.8/AC-3.9; AC-1.35 by AC-3.10; AC-1.29/AC-2.4 by AC-3.11 (`as_of`).
- AC-1.38/AC-2.25/AC-2.26 extended by AC-3.13/AC-3.14 (stage-2 documents accepted; as_of floor).
- AC-2.35 superseded by AC-3.15 (stage-3 starting policy).
- AC-1.10/AC-2.36, AC-1.11/AC-2.37, AC-1.6/AC-2.38 extended by AC-3.16..AC-3.18 (inputs this stage widens: releases with up to 10 requirements; reads of any past day).
- Dashboard ACs (AC-2.27..AC-2.34) unchanged; the dashboard keeps reading the current fleet.

### Assumptions
- **A18** `requires: null` is a wrong type → 422 (only an absent `requires` means "requires nothing"). A requirement entry carries no `ecosystem` key (it is the release's); an `ecosystem` key there → 422 like any unnamed field. Entries are shown in the order given, range bounds as written.
- **A19** `as_of` uses the same integer syntax the service already accepts for `limit` (decimal digits). Values below 0, above the highest accepted day, or empty → 422.
- **A20** Error order: `as_of` is a query-format check like `limit`, `after` (A9) and `ecosystem` (A17): on `GET /exposures` its 422 comes before the `deployment_id` 404; on `GET /deployments/{id}` the path 404 comes first (§4: ids in the path before the request check); 401/403 always first. All query 422s share one code, so their order among themselves only follows "after `limit` and `after`".
- **A21** "The highest `day` the document records" = the highest accepted day in the imported document. The floor applies after importing a stage-2 document (spec) and, by the same reasoning, a stage-1 document; it does not apply after importing a stage-3 document (history is kept, AC-3.14).
- **A22** A requires-edge exists whether or not the requirement holds; a requirement on a package the deployment does not run gives no edge (edges are "between packages the deployment runs") and does not hold.
- **A23** Rule 3/4 use the releases and yanks the service has accepted when the plan is asked (as A5).
- **A24** Starting policy: the walk list is ranked once per plan as in §14; on each walk, exposures whose deployment and package already have an upgrade on the plan are skipped; among sets with the fewest upgrades, and among versions for them, the choice is free. Slots never stop the policy by themselves: an upgrade or set is added whenever the plan stays within `slots` slots (an upgrade sharing an existing wren/heron/crane slot costs 0 and is still added to a full plan); the policy stops only when a walk adds nothing and no exposure on the list has a closing set (ruling 2026-12-18; replaced text: "the policy stops adding when the plan's slots are used up").

### Plan changes
- 2026-12-18: A24 corrected after a Verifier question: the spec says "Stop when there is none" and the stage-2 policy "the walk goes on to the end of the list"; the old A24 text "stops adding when the plan's slots are used up" added a stop the spec does not state. Ruling sent to all seats.
