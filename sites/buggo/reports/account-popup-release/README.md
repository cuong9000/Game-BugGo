# Account popup production release

2026-12-10. Owner explicitly requested Git push and deployment.

- Source commit:c99eede97690f005156d8f24f57c0162d11d84df, pushed to feature/spider-level-upgrade.
- Main site:https://game-bug-go.vercel.app/.
- Production deployment:dpl_9UrSThDM6xQgM9iUg4dGvQWwCkr6, READY, immutable URL:https://game-bug-5iohgcjhv-bug-go.vercel.app/.
- Previous production:dpl_BQsAAbg273LeFXtJKsJtQ4wXt6bX (8da9e7d), retained in project-check.json for rollback.
- Deploy exact committed Git source via existing Vercel project; no main merge, environment changes or database migration/write. Authentication tokens are read locally by the release helper and never printed or committed.

## Verification

- Pre-release build: npm run build:house PASS. Existing unchanged source regression359/359 PASS,33.8s; see ../account-popup-layout/README.md and local ignored tests.log.
- Main-site app.js and cozy-platform-popups.css HTTP200, normalized source hashes match the released source. Real GET/api/me200 with Google enabled. Anonymous GET/api/history401. All6 production leaderboard APIs200/valid. Evidence:http-results.json and command output.
- Chrome4/4 production-asset UI scenarios PASS at1440x900,390x844,320x568,844x390. Exact50/30/20 columns, single avatar/name/logout row with a long name, all6 game labels, Vietnam time/date,30-row independent history scroll and fixed footer, short/empty/error states and logout retry. No pageerrors or viewport overflow. See results.json and four screenshots.
- Browser UI scenarios use account/history/logout fixtures against the real deployed assets; they do not access private player data, mutate real sessions or claim a real Google login/history test. The HTTP auth/leaderboard checks are real unmocked requests.
- Previous logged-in privacy paragraph and best-score UI removed; pre-login public-leaderboard disclosure and pending-save functionality retained. No gameplay/score changes.

Deployment/status metadata: deployment.json,status.json. Reusable browser harness now accepts BUGGO_QA_ORIGIN and BUGGO_QA_REPORT_DIR; its default remains local.
