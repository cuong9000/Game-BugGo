# Six-game Hard release - 2026-12-11

Owner authorized Git push and production deployment. Source commit: dad5ae95656f08c46f28e4473ab6b071044be1d8 on feature/spider-level-upgrade.

Production: https://game-bug-go.vercel.app/
Immutable URL: https://game-bug-21xjea3re-bug-go.vercel.app/
Deployment: dpl_EiEhURaAeWi934DWMmyosvUN8zd9, READY, exact source SHA and production alias verified. Previous production rollback metadata is in project-check.json. No database migration, account reset, secret/configuration change or main merge.

Build: npm run build:house PASS. Full regression: npm test, 416/416 PASS, zero failed/skipped, 39995 ms. Full local game-specific browser/replay/balance evidence remains in the six reports/*-hard folders and referenced upgrade folders.

Production read-only checks: all nine selected runtime asset hashes match the committed Git blobs; all six current-rules leaderboard GET requests return 200 with valid entries. See http-results.json. An initial leaderboard request failed the assertion during immediate post-deployment checks; the subsequent diagnostic and complete rerun passed. No claim of authenticated online score saving was added.

Browser smoke verification uses actual production assets in Chrome desktop1440x900 and emulated mobile390x844. GET /api/me is a guest fixture and all API POST requests are intercepted with401 to prevent database writes. See browser-results.json for completed scenarios and screenshots. This checks guest gameplay and lifecycle, not authenticated saving or physical-device performance. Initial harness assumptions about Gecko canvas count and Spider always opening its map were corrected; neither required application changes.

Vercel's previous CLI token was invalid; device login completed successfully before deployment. No credential is included in these reports.

Final production browser result: 12/12 scenarios PASS (six games x desktop/mobile), start/pause/resume/return Home, one canvas after returning Home, no captured JS/WebGL errors, no viewport overflow. Screenshots captured while playing. No production application source modification was needed during verification.
