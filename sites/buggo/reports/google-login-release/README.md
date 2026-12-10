# Google popup login production release

2026-12-10. Product Owner explicitly requested Git push and deployment, then continuation to finish verification.

## Deployment

- Source028038a01cf8d42624d42232c4f94495f75bf59d pushed to feature/spider-level-upgrade.
- Main site:https://game-bug-go.vercel.app/.
- Immutable production URL:https://game-bug-c3bhakm5i-bug-go.vercel.app/.
- Vercel deployment:dpl_8bU5NPJniK56dRtMXqFsFp3rKwEa,READY, production alias assigned. Exact committed Git source was deployed; no main merge, configuration/secret change or database migration.
- Includes secondary-window Google OAuth, in-place account refresh, static callback bridge and updated mosquito art for ranking/history.
- Previous production rollback metadata in project-check.json:dpl_9UrSThDM6xQgM9iUg4dGvQWwCkr6/sourcec99eede.

## Verification actually run

- Pre-release npm run build:house PASS; unchanged source full suite364/364 PASS,0 failed/skipped,31.8s (../google-popup-login/tests.log, local ignored log).
- Main-site hashes match all5 committed assets:app.js,OAuth controller,completion bridge,completion HTML and mosquito icon. HTTP200. See http-results.json.
- Real production GET/api/auth/google?popup=<attempt> returns302 to the configured Supabase with the existing callback URL and HttpOnly popup-attempt cookie. Actual canceled callback redirects to the static bridge, clears attempt and issues no login cookie. No real identity exchange/account write performed.
- All6 production leaderboard endpoints return200 with valid result shape.
- Production Chrome5/5 scenarios PASS:desktop/mobile House,desktop/mobile Gecko gameplay,and mobile popup blocked. Main document never navigates; same House surface/game iframe/state/hash remains. Error/retry exercises the actual production callback. Successful identity is simulated and GET/api/me/history are isolated fixtures. Deployed bridge/controller/HTML are real production assets. No pageerrors. See browser-results.json and5 screenshots.
- A first browser harness tried intercepting a cross-origin redirect chain after the initial OAuth URL; Chrome followed to Google's sign-in page instead. No Google credentials were entered. The corrected harness captures the initial same-origin OAuth response with real cookies, simulates only provider/identity success, and leaves canceled callbacks real. That rerun passed5/5.

## Limits and data safety

Real Google-account login success, physical-device popup policy and authenticated hosted score saving are NOT claimed verified. The local PKCE fixture suite covers successful server verification/cookie issuance; production checks cover real configuration and failure path plus simulated-success UI preservation. No account/score writes, resets, schema changes or gameplay modifications in this release. The deployment is complete; a manual real-account sign-in remains useful follow-up verification.

Operational proof is in deployment.json,status.json,http-results.json and browser-results.json. API helper reads existing Vercel CLI auth locally without printing or committing tokens. Subsequent documentation commits do not change the released application source028038a.
