# REVIEW stage 1, attempt 2

Commit: c53f4fc9a463995a4dea453ef011a4bb84432036 (re-review of the changes since 7959e4f, plus the open items from REVIEW-1-1)
Verdict: **REVIEW OK** (0 blocking)
Spec: `challenges/exposure/spec/stage-1.md`; ACs: PLAN.md @ b45270e (AC-1.1..AC-1.39, A1..A9).

## Scope of the change

Product changes from 7959e4f to c53f4fc touch only `stage-1/src/server.js`, `stage-1/src/app.js`
and the new `stage-1/test/targets.test.js`. `git diff --quiet 7959e4f c53f4fc` shows no change to
any of these:

- `src/state.js`, `src/policy.js`, `src/journal.js`, `src/validate.js`, `src/versions.js`
- `Dockerfile`, `RUN.md`, `package.json`
- the other five test files and `test/helpers.js`

The attempt-1 spec walk in REVIEW-1-1 therefore still holds for them.

## Open items from attempt 1

### R1 (blocking in attempt 1): closed

`server.js` no longer uses `new URL`. `parseTarget` accepts only origin-form targets (starting with
`/`) and splits off the query by hand, with `URLSearchParams`, which never throws. Anything else,
including absolute-form, `*` or a missing `/`, gets 404 `not_found` as a JSON error body.

Path segments are decoded by `splitPath` (`app.js`), which still catches `decodeURIComponent`
errors and answers 404.

The `end` handler and the `whenDurable` send both run inside `guarded()`. A per-request exception
becomes a JSON 500 for that request, or a destroyed socket if headers were already sent, and is
never uncaught. `req.on('error')` is now handled as well.

The remaining throw paths are `journal.flush`, which runs from `setImmediate`, and replay at start.
They fail only on disk errors or a corrupt journal, are outside request handling, and are the same
as in attempt 1.

Test `targets.test.js:26-36` sends `//[`, `//a:b@`, `//:99999`, `//[::1`, `/%zz` and a truncated
UTF-8 escape. It asserts 404 `not_found` and `/health` 200 after each one, and it would fail
against 7959e4f, where the process exits.

### N1: closed

`//x` is now a path. Empty segments are dropped, so `//health` routes as `/health`
(test `targets.test.js:38-45`).

### N2: closed

`route()` passes `/${segments.join('/')}`, the decoded path with empty segments dropped, to
`mutate`. This path is stored in the idempotency record and in the journal entry (`entry.p`).

On replay, `splitPath(entry.p)` decodes a second time. That is safe: an entry is recorded only after
`pathCheck` has found the path id. Path ids match `^[A-Za-z0-9_.:-]{1,64}$`, which has no `%` or
`/`, and the other segments are fixed words, so a second decode cannot change a recorded path.

Journals written by attempt 1 stored the raw pathname. They still replay, because `splitPath`
normalizes them. Their records then compare against raw paths, which only matters for an
attempt-1 journal and not for this build.

Test `targets.test.js:47-60`: `/releases/`, `/%72eleases` and `/deployments/%64%31/scans` all
replay the first response.

### N3-N6: still open, non-blocking, unchanged

See REVIEW-1-1.

## Regression check of the changed lines

- §4 check order is unchanged. A non-origin target gets 404 before the token check, the same as
  any unknown route in attempt 1. For known routes the order is still 401, 403, path 404, body and
  key 422, replay or reuse, stale, then state.
- §12: the same key on a genuinely different path is still 409 `idempotency_key_reuse`, because
  the normalized paths differ.
- §13: export and import carry the normalized paths in `entry.p`, and import replays them the same
  way as a restart.
- §2 durability is unchanged. Responses are still released only through `journal.whenDurable`,
  after `fdatasync`.

## Non-blocking

- N3 `stage-1/test/helpers.js:63` - the restart test flushes through `journal.close()`, so it is
  not a true kill. The Verifier's `docker kill` run is the real check of AC-1.11.
- N4 `stage-1/src/app.js:372` - with a valid, unkeyed checksum, import trusts each entry's caller
  and recorded upgrades. A8 is met.
- N5 `stage-1/src/server.js` (`MAX_BODY_BYTES` branch) - bodies over 64 MiB get 413
  `validation_failed`. This is beyond the stated volume.
- N6 `stage-1/src/state.js:250` - `fix_by` loses exactness when `day` nears 2^53. This is beyond
  the 180 stated days.

No runs by the Reviewer for this attempt, per the CHECK ("Reviewer reads code only"). Whether it
runs and passes is the Verifier's call.
