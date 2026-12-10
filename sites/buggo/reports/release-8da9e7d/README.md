# BugGO production release

2026-12-10, Asia/Saigon. Product Owner explicitly requested production publication after the real Supabase migration.

## Released

- Main site: https://game-bug-go.vercel.app/
- Immutable deployment: https://game-bug-otu4hjww9-bug-go.vercel.app/
- Deployment ID: dpl_BQsAAbg273LeFXtJKsJtQ4wXt6bX, target production, READY.
- Exact Git source:8da9e7da85dd007499547d454ff27b2aaa81582b, branch feature/spider-level-upgrade. Deployment uses committed Git content, not the working tree or local environment files. No main merge or further Spider chapter implementation occurred.
- Project root sites/buggo; Vercel Node26.x. Existing production environment settings retained; no secrets or token values stored in this report.
- Earlier production deployment retained for rollback: dpl_9za6i83Dntk4n1EueUxa46rymi7o, source32cffce71ff6addff97cf18f2b9a5786cc1a65ae. See project-check.json.

Vercel CLI refreshed the existing authenticated session after the initial REST request returned403. The authenticated API then verified the project/repository and created the requested production Git deployment. No additional login or production configuration change was required. Deployment/status metadata: deployment.json,status.json.

## Executed production checks

- Five released assets match the local committed source (text line endings normalized): shared exit JS/CSS, Spider online session, Gecko title WebP and loading GIF. All HTTP200. See http-results.json.
- GET/api/me200, anonymous user and Google enabled. Current Spider v2 leaderboard200. Unauthenticated POST/api/scores correctly401; no score inserted.
- All six existing production leaderboard APIs200 with valid JSON shape. Same deployed Supabase project already migrated; actual buggo_runtime upsert EXPLAIN without ANALYZE succeeds.26 existing score rows remain26, all completed, no null flag.
- Real Chrome guest flow12/12 PASS: all6 games at1440x900 desktop and390x844 mobile emulation. Real production APIs, no routing mocks. Gate→House→Ready→Play→Home confirmation→Continue→Home→Save&Exit→House. Exact accessible title, loaded mascot artwork, vertically stacked buttons, no horizontal overflow and no captured pageerror. No guest score POST requests. See browser-results.json and fourteen screenshots.
- Visual spot-check: desktop Gecko and mobile Defender exit confirmation; full text and both buttons visible.
- Pre-release full suite359/359 PASS (from hosted permission follow-up; source unchanged). Vercel production build completed successfully (READY). No repeat of the unchanged local suite was needed for deployment-only work.

## Scope and limits

No player score writes/deletes, fake accounts, resets or further schema changes in this release. Browser guest play creates ordinary guest round sessions, not online leaderboard entries. Local browser checks use reduced motion and emulated mobile; they are not physical-device performance benchmarks. No real Google-authenticated partial save→Continue→improved save was performed in this release; account save validation remains covered by isolated PostgreSQL/backend-role tests and actual hosted permission/query planning, not a claimed live user score write.

Supabase migration012 was applied in the preceding authorized operation. This release activates its application code on the main site. It does not silently approve remaining Spider workflow tasks or start TASK09.

Deployment uses the [Vercel deployment API](https://vercel.com/docs/rest-api/deployments/create-a-new-deployment); vercel-release.mjs defaults to read-only check mode and reads CLI authentication locally without printing credentials.
