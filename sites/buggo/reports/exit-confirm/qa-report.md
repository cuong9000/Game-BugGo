# Exit confirmation QA

Operational follow-up after this independent review: the owner authenticated the official CLI and migration012 was applied to hosted BugGO, including column-scoped backend UPDATE and restrictive incomplete-row RLS. Parent full regression359/359 PASS; actual runtime upsert planning and6 production leaderboard APIs PASS. See `GIT_AND_HOSTED_STATUS.md`. The review below describes the earlier fixture/browser evidence and does not claim a new real Google save-flow test or application deployment.

Review date: 2026-12-10. Scope: shared Home confirmation, six game adapters, exact-tick replay and Spider partial ranking.

## Result

PASS for the local checks listed below. No unresolved code blocker found in the final source review. Production rollout remains dependent on manually applying migration 012; this review did not apply it or deploy.

## Executed and inspected evidence

- Independent focused run: `node --test --test-isolation=none test/early-exit.test.mjs test/spider-online-round.test.mjs` PASS, 9 tests, 0 failures, approximately 4.8 seconds on the latest run.
- Final full regression evidence inspected in `tests.log`: PASS, 358 tests, 0 failures/skips, approximately 29.1 seconds, including final input guard and completed-Gecko handling changes.
- Parent-run browser evidence inspected in `browser-results.json`, `browser.log`, and `browser-check.mjs`: PASS, 18 scenarios across all six games: authenticated desktop 1440x900, guest desktop 1440x900, authenticated mobile 390x844. Each scenario verified the modal title, guest-note visibility, frozen ticks, Continue, Escape, Save & Exit returning to House, and no page errors. Authenticated scenarios injected one failed save, verified the modal remained open/frozen, resumed play, then retried with a newer endTick. Double-click Save produced one final save attempt. Guest scenarios sent zero online score requests.
- Independent final run: `node --test --test-isolation=none test/gecko-exit-session.test.mjs` PASS, 1 test, 0 failures. The test executes actual `connectClassic`: initial completed report throws; first Save retry throws and rejects; next retry succeeds; subsequent Save does not duplicate reporting.
- These browser scenarios use fixture `/api/me`, `/api/rounds`, and `/api/scores` responses. Score requests are independently replayed with `replayEarlyExit`; this proves browser payload correctness, not hosted account login or persisted production rows.
- Screenshots exist for all 18 scenarios. Independent visual spot-checks of `mobile-online-spider.png` and `desktop-guest-gecko.png` show readable copy and both actions inside the viewport without clipping. Mobile Save & Exit wraps onto two lines.

The default isolated test command initially failed before tests with sandbox `spawn EPERM`; rerunning with the repository's `--test-isolation=none` succeeded.

## Verified scope

Focused integration tests cover all six exact-tick replays; invalid/future commands; authenticated endpoint ownership/browser/wall-time checks; server-authoritative score and completion; repeated saves; provisional Spider result upgrading to a verified completed result after resume; immutable completed result; partial Spider stars without completion; best stars counted once per level; and old-schema compatibility without runtime DDL.

Source review confirms:

- Title `KẾT THÚC LƯỢT CHƠI?`, description and `Chơi tiếp` / `Lưu & Thoát` labels match the request. Guest note limits saving to the device.
- Modal keydown propagation stops existing bubble-phase gameplay handlers. Escape uses Continue, and saving disables both buttons. Rejection retains the dialog with an alert and enables retry.
- Native adapters, Gecko arena and Gecko canvas fallback distinguish an already paused round from a round paused for this confirmation. Continue restores only the latter.
- Spider partial local stars use `partialStars`; saving them does not set `best`, `completed` or `unlocked`. SQL groups by user/level, sums one maximum star result per level, and counts completed levels separately.
- Server partial replay stops at endTick. Spider score uses stars actually collected by that tick; completion requires an actual win. Verified partial records can upgrade after resumed gameplay, without duplicate score rows; completed records remain immutable.
- Hub skips score saving when no active round exists, allowing ready/menu Home to leave cleanly. The short post-exit selection guard prevents a second Save tap from selecting a House room.
- Completed Gecko result states remain eligible for saving. The no-trace path awaits the completed report, retries a prior failed report, and throws if that retry fails. Report exceptions persist a retry outcome. This final completed-result path has independent executable unit coverage; the 18 browser scenarios exit active rounds.

## Findings resolved

1. Defender swallowed API rejection and retained the fulfilled score promise. Fixed by rethrowing and evicting rejected saves; browser failed-save retention/retry passed on desktop and mobile.
2. Gecko canvas fallback pause returned undefined, preventing Continue restoration. Fixed by returning whether a playing round was paused. The 18-scenario browser matrix exercises the arena path; fallback restoration is source reviewed.
3. Gecko guest-start followed by login silently succeeded without an online owner. Fixed with an explicit unavailable/ownership error. Account-change handling is source reviewed; browser scenarios keep a fixed identity.
4. Inactive Gecko ready/menu could reach save without a round owner. Fixed by the hub's active-round guard.
5. Completed Gecko report exceptions could be forgotten. Fixed by storing retry outcomes and awaiting/retrying the completed report before exit. The actual connection unit test independently passed its throw/reject/success/no-duplicate sequence.

## Documentation review

`README.md`, `docs/TASKS.md` and `docs/CHANGELOG.md` accurately distinguish local fixture QA, final 358-test regression, manual migration prerequisite, unverified hosted persistence and the unchanged Spider chapter approval gate. Their completed-Gecko executable-coverage claim is supported by the independently run test.

## Production limitation and unverified coverage

Migration `migrations/012-early-exit.sql` is additive and manual. It has NOT been applied to production by this task. Without the completion column, new partial saves explicitly return 503 and leave the dialog available for retry/Continue; completed scores and rankings retain compatibility. Local fixture tests verify that behavior, not the live hosted schema.

Not verified: real hosted PostgreSQL/Supabase state, actual Google login and production persistence, production migration/deployment, physical mobile devices, mobile guest scenarios, canvas-fallback browser flow, starting from an already paused/shop/level-up state, and completed-Gecko browser error/retry flow. These limits do not invalidate the explicitly listed passing local checks.
