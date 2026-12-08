# Online score verification — 2026-12-08

Scope: all six active BugGO games, production https://game-bug-go.vercel.app/.

## Root causes and fixes

1. Production `public.games` lacked `ant-colony`, `home-defender` and `cockroach-survival`. The rounds table references this registry, so those game sessions could not be inserted. Applied the idempotent INSERT from migration 011 using the already authenticated Supabase SQL Editor. Only three registry rows were added; scores, users and RLS were preserved.
2. Games could mount before the initial account request completed and treat a returning authenticated player as a guest. The shared mount entry now waits for account restoration and cancels if navigation aborts it.
3. The five-second browser API deadline could expire on cold serverless/database requests. Raised it to twenty seconds.

## Observed production results

| Canonical game ID | Registered | Leaderboard GET | Round POST | Guest score POST |
| --- | --- | --- | --- | --- |
| hungry-gecko | Yes | 200 | 200 | 401 |
| cheese-heist | Yes | 200 | 200 | 401 |
| ant-colony | Yes | 200 | 200 | 401 |
| home-defender | Yes | 200 | 200 | 401 |
| spider-web-master | Yes | 200 | 200 | 401 |
| cockroach-survival | Yes | 200 | 200 | 401 |

The smoke test creates only guest session records, never leaderboard scores. No player information or authentication secrets are included in its output.

Recheck (from sites/buggo):

```powershell
node --env-file-if-exists=.env scripts/check-online-games.mjs
# Optional write smoke: creates guest rounds and verifies guest score exclusion.
node --env-file-if-exists=.env scripts/check-online-games.mjs --check-rounds
```

## Automated validation and limits

- `npm test`: 206 passed, zero failed. The API integration suite covers isolated Google auth, replay validation, all six score submissions, duplicate handling and per-game rankings. These use PGlite and an authentication fixture, not production Google identities.
- `npm run build:house`: passed.
- Production application, app.js, framework/account-ready.js and /api/me: HTTP 200; live app contains the restored-account gate and twenty-second deadline.
- Application release: commit `52d25cb`, Vercel deployment `dpl_ADrWiEK37oMgux4rNoFUhKEbKsPB` (READY, production alias assigned).
- A complete real Google-authenticated game-over → score-save flow has not been run in the production browser. This remains the final account-level acceptance check; the production smoke and fixture integration tests do not establish it.
