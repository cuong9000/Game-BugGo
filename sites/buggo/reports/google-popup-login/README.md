# Google login without reloading BugGO

Release update: explicit owner request published028038a to production/READY. Real OAuth startup/cancellation and5 production-asset Chrome scenarios verified; successful Google identity remains simulated. See ../google-login-release/README.md. The local implementation evidence below retains its original scope.

2026-12-10. User requests keeping the current position/scene when Google login completes.

## Behavior

The existing Google action inside Account opens a520x680 secondary OAuth window. The main page never navigates or calls render/mountHub during account refresh. On success it reads the server's HttpOnly session via GET/api/me, updates the account button/profile and any already-visible ranking only. Existing House scene, camera controller, gameplay iframe, route and running game remain mounted. Starting as guest still follows existing round ownership rules; this change does not convert guest rounds into authenticated rounds or change scoring.

The same Supabase PKCE callback verifies Google identity and issues the same server login cookie. A browser-bound random64-hex attempt cookie chooses the static auth-complete bridge. Only status/attempt is sent to the original page, never session/access tokens. Message origin AND window source are checked; a per-attempt BroadcastChannel and bounded server-session polling handle browsers that sever opener. Callback query parameters cannot override the attempt cookie. Traditional non-popup callbacks retain their existing redirect behavior, so Google/Supabase callback URLs do not need changing.

Cancellation/errors remain in the existing account popup. Blocked popups show an instruction and do not navigate the main tab. Duplicate clicks focus the current window; manually closed windows can be retried. Pending checks/listeners/channels clean up after success/failure/pagehide, with a five-minute timeout even offline. If a browser cannot auto-close a secondary tab, its completion page shows an explicit Close action and a return-to-BugGO instruction.

## Files

- public/framework/google-login.js: isolated popup lifecycle, session refresh and source validation.
- public/framework/google-login-complete.js,public/auth-complete.html: CSP-compatible static completion bridge, removes attempt/status hash before display, no inline scripts.
- public/app.js: intercept only existing account Google action and reuse applyAccount without rebuilding scenes.
- server.mjs: popup-attempt cookie and success/failure redirect to bridge; existing PKCE, account upsert, session cookie and legacy callback preserved. No database/schema change.
- test/google-login.test.mjs,test/google-popup-auth.test.mjs: source validation, blocked/closed/offline timeout, actual callback cookies/PKCE behavior.
- test-support/google-popup-ui-diff.json and pre-loading-art-source.mjs: reverse only exact user-authorized app.js hunks for old source-hash baselines, then existing account presentation hunks; no whole-file exclusion.

## Actual checks

- Browser check.mjs:6/6 PASS.1440x900/390x844 House and gameplay preservation;1440x900 opener-detached completion;390x844 blocked popup. Real local Node app and PostgreSQL fixture, simulated Supabase provider exercising actual server PKCE and cookie issuance. Success/error/retry tested without any top-level main-page navigation. Same surface/canvas/iframe object references, House state and route preserved; account updates and session cookie established. No captured pageerrors.
- Four direct source screenshots and detached completion screenshot saved in this directory. results.json contains scenario outcomes. A canceled popup is awaited until closed before testing a new-window event; fixture identities are kept consistent with their unique Supabase user ID. Bridge intentionally clears the hash; detached test waits for the authenticated main UI rather than that transient hash.
- `npm test`:364/364 PASS,0 failed/skipped,31.8s; full final result in local ignored tests.log. Includes expired offline polling cleanup, forged-message rejection and compatibility with legacy callbacks. Syntax checks for app/server/bridge and git diff --check PASS. BugGO local restarted with the new callback implementation.

No real Google login, hosted account mutation, production migration, commit/push or deployment performed. Google provider behavior is simulated; physical mobile/browser policy remains a live-auth verification limit. The earlier local icon replacement for Muỗi đột kích is preserved outside this auth change.

Reference consulted: [Supabase Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google) and [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow). Existing server-managed OAuth remains the source of authenticated identity.
