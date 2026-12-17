# Reviewer checklist - stage 2 (prep)

Source: `challenges/exposure/spec/stage-2.md` (amends `stage-1.md`), PLAN.md @ a84b6a9
(AC-2.1..AC-2.38, OBJ-2.1, A10..A16; stage-1 ACs not listed as changed still apply).
Prepared before any stage-2 code exists. Code paths named below are the stage-1 ones at
`stage-1-pass` (c53f4fc) that stage 2 must change; at CHECK the same places are read in
`stage-2/`. Items marked (NB) are non-blocking unless they break a stated AC. Every blocking
finding at CHECK will quote the spec text or AC it breaks.

Diff base for the CHECK: `stage-1-pass`..<CHECK sha>, restricted to `stage-2/` plus a check
that `stage-1/` is untouched (`git diff --stat stage-1-pass <sha> -- stage-1/` empty) and that
`stage-2/` holds no `.git`.

## A. Package identity (AC-2.1..AC-2.5)
Stage-1 code keys everything by package name alone; each map must key by (ecosystem, name).
- [ ] `state.js` maps: `releases`, `advisoriesByPackage`, `deploymentsByPackage`, `dep.packages`,
      and the policy cache `packageMatrix(state, pkg, cache)` (`policy.js:19`) all keyed by
      (ecosystem, name). A cache keyed by name alone lets `wren libz` reuse `crane libz`'s
      versions/advisories (AC-2.2). Composite key must not collide (names are `[a-z0-9-]`, so a
      space or `\0` separator is safe).
- [ ] `ecosystem` optional on release, advisory, scan entry, yank; absent -> `plain`; any other
      value (other string, `"Plain"`, `""`, `null`, number, bool) -> 422 (AC-2.1). Allowed-field
      lists in `expectObject` calls (`validateRelease`, `validateAdvisory`, `validateScan` entry)
      extended, otherwise `ecosystem` itself is rejected as an unknown field.
- [ ] Scan duplicate check on (ecosystem, name), not name: same name in two ecosystems allowed,
      same pair twice -> 422 (AC-2.2). 100-package limit counts pairs (AC-2.36).
- [ ] Advisory publish matches only deployments running (ecosystem, name) (`publishAdvisory`
      walks `deploymentsByPackage`). Scan-side matching in `applyScan` uses `advisoriesFor` with the
      pair.
- [ ] `advisory_id` stays globally unique (409 already_exists across ecosystems), since exposures
      are keyed by (deployment_id, advisory_id).
- [ ] Every record naming a package carries `ecosystem` beside `package`, also for `plain`:
      release answer, advisory POST + GET answers (`advisoryView`), deployment `packages` entries
      (`deploymentView`), exposure, plan upgrade, yank answer (AC-2.3).
- [ ] Deployment `packages` sorted by ecosystem then name, each by plain code-point compare
      (`crane` < `heron` < `plain` < `wren`) (AC-2.4) - `deploymentView` sorts by name only today.
- [ ] `GET /exposures?ecosystem=`: filter applied before paging so `limit`/`after`/`has_more` are
      exact on the filtered list; combines with `deployment_id`; team scoping unchanged; `""` and
      any other value -> 422 (AC-2.5). Error order (ruling A17): a bad `ecosystem` (422) comes
      before an unknown or other team's `deployment_id` (404).

## B. Version parsers (AC-2.6, 2.8, 2.10, 2.12; A10)
All four: whole-string anchoring (no `$` before trailing `\n`; JS `$` without `m` is fine, but
check), ASCII digits only, > 64 chars -> 422 in every ecosystem, `number` = no leading zero,
<= 9 digits. No regex with nested quantifiers (`(a+)+`, `([0-9A-Za-z.+~]*)*`): a 64-char
version is in the stated sizes, so catastrophic backtracking there is a blocking hang.
Validation applies to release, yank, scan entry and range bounds (range bounds in the
advisory's ecosystem).
- [ ] plain: unchanged `MAJOR.MINOR.PATCH` (AC-2.7).
- [ ] wren valid: `1.4.0`, `1.4.0-rc.2`, `1.4.0+exp.7`, `1.4.0-rc.2+exp.7`, `1.0.0-0`,
      `1.0.0-a-b`, `1.0.0--`, `1.0.0+001` (build ids may have leading zeros), `1.0.0-x.7z.092x`
      (`092x` is alphanumeric, so allowed).
      Invalid: `1.0.0-01` (numeric pre-release id with leading zero), `1.0.0-`, `1.0.0+`,
      `1.0.0-a..b`, `1.0.0-a.`, `1.0.0+a+b`, `1.0.0-a_b`, `01.0.0`, `1.0`, `1.0.0.0`,
      `1.0.0-1234567890` (numeric id > 9 digits).
- [ ] heron valid: `2.0`, `1`, `1.4.2`, `1.2.3.4.5`, `1!0.3`, `0!2.0`, `2.0rc1`, `2.0a0`,
      `2.0b3`, `2.0.post3`, `3.1.dev0`.
      Invalid: `1.2.3.4.5.6`, `2.0.rc1`, `2.0-rc1`, `2.0rc`, `2.0RC1`, `2.0.post`, `2.0post1`,
      `2.0.dev`, `2.0dev0`, `2.0a1.post1` (two suffixes), `01!2.0`, `!2.0`, `1!`, `2.0rc01`,
      `v2.0`, `2.`, `.2`.
- [ ] crane valid: `1.2`, `1.2-3`, `2:0.9~rc1-1`, `1.10+dfsg.1`, `1.02`, `1.0-~`,
      `1.2-ubuntu1`, `0:1.2`, `1.000000001`.
      Invalid: `a1.2` (upstream must start with a digit), `:1.2`, `01:1.2` (epoch is a number),
      `1.2-`, `1.2-3-4`, `1:2:3`, `1.0123456789` (digit run > 9), `1.2_3`, `-1`, `1.2:3`.
      `-` and `:` are not upstream characters, so there is at most one of each and they split
      unambiguously.

## C. Version order and "same version" (AC-2.7, 2.9, 2.11, 2.13, 2.14)
Read the comparator for each ecosystem against these order tables (oldest first; `=` same):
- [ ] wren - NOTE the spec reverses SemVer: "a numeric identifier is newer than an alphanumeric
      one". `1.0.0-alpha` < `1.0.0-alpha.beta` < `1.0.0-alpha.1` < `1.0.0-alpha.2` <
      `1.0.0-alpha.10` < `1.0.0-beta` < `1.0.0-rc.1` < `1.0.0` = `1.0.0+build.5` < `1.0.1-0`.
      Alnum ids compare as strings code point by code point: `1.0.0-RC` < `1.0.0-rc`;
      `1.0.0-a-1` vs `1.0.0-a1`: `-` (0x2D) < `1` (0x31). Prefix rule plus numeric-newer-than-alnum:
      `1.0.0-a` < `1.0.0-a.b` < `1.0.0-a.0`. Numbers compared as numbers
      (`rc.10` > `rc.9`). Build metadata never participates, including in the "same version"
      checks.
- [ ] heron: `1!0.1` > `99.0`; `2.0` = `2.0.0` = `0!2.0` = `2`; `2.0.dev1` < `2.0a0` <
      `2.0a1` < `2.0b1` < `2.0rc1` < `2.0rc10` < `2.0` < `2.0.post0` < `2.0.post1` < `2.0.1.dev0`;
      `2.0rc1` = `2.0.0rc1`; release padding with zeros before the suffix rule.
- [ ] crane: `1.0~rc1` < `1.0` < `1.0a` < `1.0.` < `1.0+`; `1.0~` < `1.0`; `1.2` = `1.02` =
      `1.2-0` = `0:1.2` = `1.2-00`; `1.9` < `1.10`; `1.10+dfsg.1` > `1.10`; `1:0.1` > `9.9`;
      `A` < `a` (letters as strings); `~~` < `~` < `` (end) < letter. A run missing at the end is
      an empty run (non-digit: "end"; digit: 0). Revision compared only after upstream ties
      (`1.2-9` < `1.10-1`).
- [ ] Parse once at ingestion (release, range, scan) and store the parsed key; comparisons in
      plans must not re-parse 64-char strings per compare (AC-2.36 time limits).
- [ ] Same-version lookups use the comparator, not text: stage-1 `isReleased` uses
      `entry.texts.has(versionText)` (`state.js`) - must become an order lookup (binary search on
      the sorted list) so that `heron 2.0.0` after `2.0` -> 409 already_released; a scan of
      `2.0.0` counts as released; `POST /yanks` of `2.0.0` finds release `2.0` and answers
      `"2.0"` (AC-2.14, AC-2.21).
- [ ] `firstIndexNewerThan` / sorted insertion use the ecosystem comparator.
- [ ] Ranges: bounds validated in the advisory's ecosystem; `introduced` strictly older than
      `fixed` by the order (same version spelled differently -> 422); membership
      `v >= introduced && v < fixed` by the order (AC-2.15) (`validate.js:134-136`,
      `versions.js insideRange`).

## D. Text kept as written (AC-2.16, A11)
- [ ] Release stored with its own text; ranges kept as published (`advisoryView`).
- [ ] Deployment `packages` and exposure `version` = latest scan's text; a respelling-only scan
      updates the text and keeps the exposure (`applyScan` continuing branch sets
      `continuing.version = running.text` - keep that, keyed by advisory id, membership by
      order). opened_day / fix_by unchanged.
- [ ] Plan upgrade `version` = release text as released (starting policy must; A11 says the
      improved one does too). Yank answer = release text.

## E. Plans: slots, rule 3, rule 4 (AC-2.17..AC-2.20; supersedes AC-1.3, 1.4, 1.33)
- [ ] Slot count: one slot per distinct (ecosystem, name, same version) among non-plain
      upgrades; one per `plain` upgrade. With A11 the key can be the release identity; if the
      code keys on text, confirm every upgrade text comes from the release list.
- [ ] `takeInOrder` (`policy.js:169`) stops at `upgrades.length >= slots` - must count slots, and
      must not stop while a further candidate could share an existing slot.
- [ ] Rule 3 per upgrade: windows (as of plan day) include plan day; deployment not frozen on
      plan day (any freeze with from <= day <= until); runs (ecosystem, name); target released,
      not yanked, strictly newer by the order; one upgrade per (deployment, ecosystem, name).
- [ ] Rule 4 fullness: if fewer than `slots` slots are used, no remaining allowed upgrade
      (counting the slot it would take or share) would close an open exposure. Frozen
      deployments and yanked releases excluded from that search too. Edge: `slots: 0` -> no
      upgrades at all.
- [ ] Plan record shape `{plan:{day, slots, upgrades:[{deployment_id, ecosystem, package,
      version}]}}`; 409 already_planned; plans never change what runs.
- [ ] Recorded upgrades (`entry.u`) replay still used on restart/import so a policy change can't
      alter stored plans; `u` entries from stage 1 have no `ecosystem` -> treated as `plain`.

## F. Yanks (AC-2.21, AC-2.22)
- [ ] Route `POST /yanks`, roles `['feed']` only (others 403); `Idempotency-Key` required (1..200).
- [ ] Body: `{ecosystem?, package, version, day}`, unknown fields 422; `version` validated in
      the ecosystem (422 before stale_time).
- [ ] State phase after stale_time: no release of the same version (incl. unknown package) ->
      409 unknown_release; already yanked (any spelling) -> 409 already_yanked. Answer 200
      `{"yank":{ecosystem, package, version (as released), day}}`.
- [ ] Effect: every plan after the yank excludes that release (rule 3 and rule 4 search, both
      policies). Policy cache stamp `${versions.length}:${advisories.length}` (`policy.js:22`)
      does not change on a yank - a stale cached matrix that still offers the yanked version is
      a blocking AC-2.22 break. Stamp must include yanks (or yanks filtered outside the cache).
- [ ] Scan reporting a yanked release accepted (no 409); exposures, releases, advisories
      otherwise unchanged; the yanked version still counts as released for already_released and
      unknown_release on scans.

## G. Freezes (AC-2.23, AC-2.24; A12, A13, A15)
- [ ] Route `POST /freezes`, roles `['team','ops']`; feed/scanner 403; `Idempotency-Key` required.
- [ ] Body `{deployment_id, from, until, day}`: strict ints (bool/float/string rejected),
      `from >= day`, `until >= from`, >= 0, else 422. A12: an unknown `deployment_id` -> 404 in
      the state phase, after stale_time; another team's to a team -> 404, not 403.
      `deployment_id` is in the body, not the path, so 404 comes after body/key/stale (A12).
- [ ] 201 `{"freeze":{deployment_id, from, until, day}}`.
- [ ] Frozen check covers every freeze of the deployment (overlaps all count), independent of
      when posted (A13). Lookup cost per plan bounded at A15 volume (<= 180 freezes per
      deployment x 300): fine if per-deployment list; not fine if a full scan of all freezes per
      candidate inside a per-slot loop with slots 1000.
- [ ] Keys scoped to the team caller (`team:<id>`), survive the team's token change (AC-2.37).

## H. Stage-1 import and byte-exact replay (AC-2.25, AC-2.26, A16)
Stage-1 export (`app.js exportDocument`) = `{format:"exposure-export", version:1, entries,
checksum: sha256("exposure-service/export/v1\n" + canonical(entries))}`, and `entries` are the
request journal (`t:'reset'|'m'`, caller, path, key, raw body, recorded upgrades). The responses
are NOT in the document; import re-derives them by replaying requests (`App.replay`). So:
- [ ] Stage-2 import recognises a stage-1 document (same format/version/checksum domain) AND its
      own, with a discriminator so a stage-2 document is never replayed as stage 1 or vice versa;
      any edit to either -> 422, nothing changes (journal not rewritten, state not replaced).
- [ ] Replayed stage-1 requests must re-create the stage-1 response bytes exactly: no
      `ecosystem` key, same key order (`{"release":{"package","version","day"}}`, advisory,
      deployment, plan upgrade `{deployment_id, package, version}`), same error `code` AND
      `message` text for stored refusals (stale_time message includes the days;
      unknown_release, already_released, already_exists, already_exploited, already_planned,
      token_taken, not_found). Any stage-2 rewording of a stage-1 error message breaks AC-2.25
      for a replayed stage-1 refusal.
- [ ] The "this came from stage 1" marker survives (a) the journal rewrite and a restart /
      `docker kill` after the import, and (b) a stage-2 export of the imported state followed by
      another import. If restart replays stage-1 entries with stage-2 response shapes, a repeat
      after restart is no longer byte-exact.
- [ ] Requests after import behave as stage 2 (records carry `ecosystem`, slots, yanks, freezes).
      Reads after import (GET deployment/advisory/exposures) are stage-2 shaped.
- [ ] Quarter continues: highest day, tokens current + ever-held, teams/deployments with change
      history, releases, advisories (exploited_day), exposures (opened_day, fix_by), plans (409
      already_planned on an imported plan day).
- [ ] A16: a stage-1 key replayed after import matches on path + JSON-equal body; same key with
      `"ecosystem":"plain"` added is a different body -> 409 idempotency_key_reuse.
- [ ] Import cost < 10 s at full volume including the stage-1 replay; JSON parse of import body
      never evaluated (no `eval`/`Function`).
- [ ] Stage-2 export includes yanks and freezes (they are journal entries) (AC-2.26).

## I. Dashboard (AC-2.27..AC-2.34; A14)
- [ ] `GET /dashboard` routed before authentication (stage-1 `route()` only lets `_test` and
      `health` through unauthenticated); 200 `text/html; charset=utf-8`.
- [ ] Page references no other host: no `http(s)://` or `//host` in `src`/`href`/`url()`/`@import`/
      `fetch`; no CDN fonts/scripts/images; fetches are relative/same-origin (AC-2.27).
- [ ] Token sent as `Authorization: Bearer <token>` header, not in the URL (NB if in URL).
- [ ] Open/refresh read both `GET /summary` and `GET /exposures?limit=50[&ecosystem=e]`. The
      "every ecosystem" option (`""`) must OMIT the parameter: `ecosystem=` is 422 (AC-2.5).
- [ ] Error (AC-2.29, A14): `/exposures` accepts team tokens (roles team+ops) and returns the
      team's subset with 200; only `/summary` is ops-only. A team token must still produce
      `dashboard-error` and no fleet - so the page must fail the whole read if ANY read gets 401/403,
      and must not render exposures from the `/exposures` 200 when `/summary` failed. After an
      earlier success, an error removes/hides all `summary-*` and `exposure-*` elements. Empty
      token -> error (no request with `Bearer ` and empty token silently succeeding).
- [ ] `dashboard-error` absent or hidden (not merely empty text) when no error.
- [ ] Before open succeeds: no visible `summary-*` / `exposure-*` (placeholders with `-` or `0`
      visible break AC-2.33). Note `exposures` and `exposures-ecosystem` do not match the
      `exposure-` prefix.
- [ ] Summary values as plain decimal integers: `String(n)` / `textContent`, no
      `toLocaleString`, no units.
- [ ] `exposures-ecosystem` is a real `select` with exactly 5 options, values `""`, `plain`,
      `wren`, `heron`, `crane` (AC-2.31); `change` triggers a read with the current token.
- [ ] `exposures` children are ONLY rows: no header row, empty-state message or loading text as a
      child of the container (put those outside it) (AC-2.32). Row testid
      `exposure-{deployment_id}/{advisory_id}`; `-package` = `<ecosystem> <package>`; `-version`;
      `-due` = fix_by; `-state` precedence exploited > overdue > open. Rows in API order.
- [ ] Refresh keeps token and filter; concurrent reads: a slower earlier response must not
      overwrite a later one (sequence guard) (AC-2.34).
- [ ] Rendering via `textContent`/DOM APIs, not string `innerHTML` with API data (NB: ids and
      names are pattern-restricted, so not exploitable within the spec, but versions/ids should
      not be HTML-interpolated).
- [ ] UI pass (procedure step 4): phone (390x844) and desktop (1440x900) screenshots of states:
      initial, loading, opened with rows, empty (no exposures in filter), error (bad token),
      error after success, each filter. Console clean; no placeholder text; no broken links.
      Run only when no container build or check run is going on.

## J. Starting policy (AC-2.35; supersedes AC-1.39)
- [ ] Env var (stage-1: `EXPOSURE_POLICY=baseline`) documented in `stage-2/RUN.md`; default the
      improved policy.
- [ ] List: open exposures on deployments whose windows include the plan day, NOT frozen that
      day, which some released, not-yanked version newer than the running one would close.
- [ ] Rank by weight on the plan day desc; tie deployment_id, then advisory_id (code-point).
- [ ] Walk the WHOLE list (stage-1 `takeInOrder` breaks at `slots`; stage 2 must not): skip if the
      plan already has an upgrade for (deployment, ecosystem, name); else the oldest released,
      not-yanked version newer than the running one, outside every range of THAT advisory, that
      keeps slots <= `slots` - so when slots are full the chosen version may be a later one that
      shares an existing slot rather than the oldest closing one; none -> pass over, continue.
      Stage-1 baseline precomputes one version per exposure before ranking (`policy.js:50-71`);
      that cannot honour the slot-dependent choice.
- [ ] Upgrade names the release as released.
- [ ] Improved policy also meets AC-2.17..AC-2.20 (slot counting in its fill loop, yank-aware
      cache, freeze filter in `eligibleDeployments`).

## K. Limits, durability, concurrency (AC-2.36..AC-2.38; carried AC-1.6, 1.10, 1.11, 1.37)
- [ ] Full stated volume across four ecosystems, 64-char versions, yanks, freezes (A15 bound),
      `slots` 1000: no per-compare re-parse, no O(slots x fleet) recompute, plan < 1 s.
- [ ] Yank and freeze go through `MUTATIONS` + `runMutation` (journal + idempotency + group
      commit `whenDurable`) - no side path that answers before fsync.
- [ ] Synchronous validate-stale-apply-record (no `await` between key lookup and record), so the
      same key in flight twice gives one effect and the first response to both (AC-2.38).
- [ ] Replay on restart is deterministic for yanks/freezes and for version texts of every
      ecosystem (AC-2.37).

## L. Carried-forward stage-1 risks (re-check in stage-2/)
- [ ] Error order (AC-1.19, A2, A9, A12): 401 -> 403 -> path 404 -> body/key 422 -> replay/reuse ->
      stale_time -> state (now also unknown_release/already_yanked for yanks, 404 for a freeze's
      body deployment).
- [ ] Highest day rises only on 2xx (yank 200, freeze 201), never on refusal or replay.
- [ ] Request target parsing inside the guard (stage-1 R1 fix, `server.js parseTarget`); `//` is a
      path; keys compare the normalized path (stage-1 N1/N2) - including `/yanks`, `/freezes`,
      `/dashboard`.
- [ ] Import trusts recorded callers/upgrades only behind the checksum (stage-1 N4) - still true
      for both document kinds.
- [ ] Journal torn-line truncation and `rewrite` temp+rename unchanged.
- [ ] No runtime network calls; no new third-party deps fetched at runtime; Dockerfile builds from
      a fresh clone; RUN.md single build-and-start command for `stage-2/`; LF endings.
- [ ] Tests: every AC-2.x has a test that can fail (version tables per ecosystem incl. the wren
      numeric>alnum rule, same-version spellings, slots, yank/freeze effect, stage-1 import
      byte-exact replay incl. after restart, dashboard). No stage-1 test deleted/loosened except
      for superseded ACs (AC-1.3, 1.4, 1.14, 1.15, 1.29, 1.33, 1.39). No special-casing of
      shipped-check values; product code never reads `test/`.
- [ ] `stage-1/` byte-identical to `stage-1-pass` (frozen).

## Open interpretation points (non-blocking unless the Lead rules)
- RULED (AC-2.9 corrected, PLAN.md @ ab1b7f8): a numeric wren pre-release identifier is NEWER than
  an alphanumeric one (spec text; the earlier AC wording copied SemVer). `1.0.0-alpha.beta` <
  `1.0.0-alpha.1`; `1.0.0-a` < `1.0.0-1`. Section C already reads it this way; the SemVer order is
  blocking (AC-2.9).
- RULED (A17, PLAN.md @ 6d4d883): on `GET /exposures` the `ecosystem` value check (422) is a
  query-format check like `limit`/`after` (A9) and comes before `deployment_id`
  existence/ownership (404). Invalid `ecosystem` + unknown `deployment_id` -> 422. Now blocking if
  broken (AC-2.5, AC-1.19).
- wren alnum identifier made of `-` only (e.g. `1.0.0--`): valid by the identifier grammar
  (non-digit -> alphanumeric). Rejecting it would be a 422 the spec does not allow; I will flag it
  as blocking only if a version the grammar admits is refused.
- A yank's `day` vs plans: plans on the yank's day are after the yank in request order; "from the
  yank on" read as request order (days are monotonic, so no plan for an earlier day can follow).
