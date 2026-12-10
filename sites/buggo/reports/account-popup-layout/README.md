# Logged-in account popup layout

Release update: owner requested Git push and deployment. Sourcec99eede is now production/READY on the main site; post-release4/4 production-asset UI checks PASS. See ../account-popup-release/README.md. The local implementation/testing history below retains its original scope.

2026-12-10. Implemented the owner's reference layout in the existing account popup on local source.

## Changes

- Remove the logged-in privacy paragraph, old subtitle and account high-score box. The login-screen public leaderboard disclosure remains in the sign-in flow; no sign-in behavior changes.
- Avatar, escaped user name and logout share a compact single row. Long names truncate visually with the full name in the title. Preserve logout retry/error status and the conditional pending-score action.
- Replace caught-fly count with game name in the first column. Resolve real entry.gameId using the existing score/room registry, including legacy room IDs, and reuse existing3D character icons. Unknown IDs have an escaped text fallback.
- Three semantic table columns: Game50%, Time30%, Score20%. Time uses Vietnamese formatting and the existing Vietnam timezone, split into time/date lines. Keep the existing API ordering and score values; no API/database changes.
- Sticky table header and keyboard-focusable independent history scroll. The account row, title and exit footer remain fixed within the popup; no outer popup/page scrollbar in the checked states/viewports. Preserve existing title asset and green/cream theme.

## Files

- Runtime: public/app.js,public/framework/cozy-platform-popups.css.
- Regression compatibility: test-support/pre-loading-art-source.mjs and account-popup-ui-diff.json. Four exact approved presentation hunks are reversed only for historical Spider source-hash comparisons. The reconstructed app exactly matches HEAD before this UI change; all code outside the hunks and all gameplay/engine hashes remain checked. No baseline fingerprints were overwritten and no entire-file exemption added.
- Documentation: docs/TASKS.md,docs/CHANGELOG.md; this report, browser script/results/screenshots.

## Actual verification

- `node reports/account-popup-layout/check.mjs`:4/4 viewport scenarios PASS:1440x900,390x844,320x568,844x390. Local Chrome uses isolated API account/history/logout fixtures; no production account or score writes.
- Each scenario verifies all6 game names, exact50/30/20 widths, timezone output, long-name single-row identity,30-row independent scrolling with fixed footer, absence of privacy/high-score/old list, no horizontal overflow, short/empty/error histories, footer visibility, logout error/retry and return to sign-in. No captured pageerrors. The original QA selector referenced the hidden legacy navbar; it was corrected to the actual House profile HUD button.
- Screenshots visually inspected on desktop, mobile portrait and landscape. Evidence: results.json and four viewport screenshots alongside this file.
- `npm test`:359/359 PASS,0 failed/skipped,33.8s. The first run's two historical app-hash failures were resolved by the exact UI-diff normalization described above, without changing game rules or skipping tests.
- `node --check public/app.js` and `git diff --check`:PASS.

No migration, commit/push, production deployment or real Google login was performed for this UI change. The live site remains on its previously published version until separately released.
