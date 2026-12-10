# Shared Home exit confirmation

Date: 2026-12-10. Latest operational update: hosted migration012 has now been applied and the backend permission gap fixed;359/359 tests PASS. Application deployment remains pending. See `GIT_AND_HOSTED_STATUS.md`. The original fixture/browser results below retain their original scope.

## Behavior

All six game Home/return actions use a shared native modal with the requested title, description, Continue and Save & Exit. An active round pauses; Continue/Escape restores only a round paused by this modal. Save & Exit waits for a verified result before returning to House. Failures remain visible with retry/Continue available. Buttons disable during saving. A short House selection guard prevents a double-click from entering another room immediately after exit.

Guests keep local best results and see an explicit local-only note. Google login is neither required nor opened. An account change or unavailable authenticated round produces an error rather than falsely reporting an online save.

Spider includes stars actually collected in an unfinished puzzle, per the owner's explicit decision. Best stars are merged per level; unfinished puzzles do not count as completed or unlock the next level. Local partial stars are stored separately from completed progress. Existing complete/historical replay engines and gameplay balance are preserved.

## Validation actually run

- `npm test`: **358/358 PASS**, 0 failed/skipped, approximately 29.1s. Includes all six exact-tick replay contracts, ownership/browser/wall-time validation, duplicate/updated submissions, Spider partial vs completed progress, old-schema compatibility, and completed Gecko reporting failure/retry.
- `node reports/exit-confirm/browser-check.mjs`: **18/18 PASS** in local Chrome: all six online desktop, all six guest desktop, all six online mobile. Desktop 1440x900; mobile 390x844. These use intercepted account/round/score APIs, with posted payloads checked by the actual `replayEarlyExit` verifier. They do not prove real Google login or hosted persistence.
- Browser checks: frozen ticks while open; Continue and Escape restore play; first online save fails and retains the paused modal; Continue then a later snapshot saves; double-click produces one request per attempt; House return; no captured JS/page errors. Screenshots are taken before the injected failure.
- Visual spot-check: mobile Spider and desktop guest layouts remain centered/readable, with the guest note and both actions visible.
- `git diff --check`: PASS (line-ending conversion warnings only).
- Independent QA: `qa-report.md`. Browser fixture results: `browser-results.json`. Full tests: `tests.log` (ignored by Git). Screenshots: `{desktop,mobile}-{online,guest}-{game}.png`.

Not run against hosted Supabase, real Google authentication, physical mobile hardware, or production. Browser matrix starts in active play, not an already-paused round or Defender Shop; those restoration paths were source reviewed. The completed Gecko error/retry path has an additional executable unit test, not a completed-result browser run. Canvas fallback was source reviewed, not forced in this browser matrix.

## Database release prerequisite

`migrations/012-early-exit.sql` was applied to hosted BugGO after explicit owner authorization and official CLI login. It adds `public.scores.completed BOOLEAN NOT NULL DEFAULT TRUE`, grants column-scoped updates to the trusted backend and adds a restrictive policy locking completed results. Existing26 records remain completed; RLS stays enabled. Production runtime migration lists are unchanged. Local server was restarted; the main application release is still pending.

Until this column exists, an authenticated partial save returns an explicit HTTP503 migration-required error and the confirmation stays open. Existing completed-round saving and ranking continue to work with the old schema. Never treat this local fixture QA as confirmation that production is migrated. Roll back application code first if necessary; retaining the additive column is safe and avoids deleting saved results.

## Files in this change

- Shared UI/lifecycle: `public/framework/exit-confirm.js`, `exit-confirm.css`, `session.js`, `public/index.html`, `public/house/hub.js`.
- Gecko integration: `public/framework/adapters/gecko.js`, `public/house/arena.js`, `public/game.js`, `public/classic-bridge.js`, generated `public/arena-engine.js`.
- Other adapters: `public/{ants,cockroach,home-defender,mouse,spider}/game.js`, `public/spider/online-round.js`.
- Server/replay/ranking: `early-exit-replay.mjs`, `server.mjs`, `spider-leaderboard.mjs`, `migrations/012-early-exit.sql`.
- Tests: `test/early-exit.test.mjs`, `test/gecko-exit-session.test.mjs`, `test-support/database.mjs`; Spider source-baseline exclusions in `test/spider-web.test.mjs` allow only subsequently authorized adapter/server/ranking edits while preserving engine/config/historical checks.
- Documentation/evidence: `docs/TASKS.md`, `docs/CHANGELOG.md`, this report, independent QA, browser script/results/screenshots.

Unrelated existing edits (including prior Spider chapters/loading artwork and `public/house/gate.js`) remain untouched by this feature. Spider TASK08 approval gate and TASK09 authorization remain unchanged. No commit, push, deployment, or production data write was performed.
