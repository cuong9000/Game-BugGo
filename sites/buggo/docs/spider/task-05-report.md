# Task05 report — Khu vườn xanh01–10

Date2026-12-10 (continued from2026-12-09 tool interruption). Branch `feature/spider-level-upgrade`; baseline `32cffce`. TASK04 PO-approved. TASK06 not started; no commit, deploy or production data operation.

## Scope / approved continuity

Redesign only Garden levels01–10 and chapter-one scenery. Before content change, PO explicitly chose: retain unlocked levels/best stars and merge v1+v2 ranking by best stars per level. New rounds use `spider-web-master-v2`; existing game/level IDs and browser save keys stay unchanged. Frozenv1 keeps validating historical/pending v1 rounds. Ranking change is a query, not data rewrite/migration.

## Implemented

- Ten distinct Garden layouts with Vietnamese names/hints and physical three-star references: one-rope drop; ordered release; horizontal swing; high star; leaf detour; direction choice; elastic rope; spike avoidance; three-rope timing; elastic/swing/spike finale. Level01 keeps its original geometry. All have1–3 ropes/actions and0–1 obstacles,20s,3stars.
- Low-pressure tutorial data: gentler gravity4.8 for ordinary swing layouts, existing10.8 for first/elastic cases; target radius max.6. No global integration/collision equation change. Reference+±6tick trajectories guide spaced star placement, rather than relying on one exact-frame route. Every level wins3stars with final-cut error±100ms;±200ms is not uniformly successful. This is measured tolerance, not human difficulty certification.
- New chapter1 scenery: soft mint layers, distant hills, low fence/lawn, restrained side leaves/shrubs/flowers; central interaction area stays clear. Cached/batched Three.js geometry; no collider/input, new renderer or frame-loop changes. Chapters2–5 builders untouched.
- Current client rules/tab query usev2. Server dispatches both versions to their correct verifier. Historical v1 query remains v1-only; current v2 ranking includes verified v1+v2 rounds, grouping user+level once and keeping best stars/first attainment. Other games retain existing queries. No save-key/account/Google/UI redesign.
- Stable generic physics/schema tests now use explicit legacy fixtures where their purpose is testing the original rope layout, so chapter design can change without deleting those checks. New campaign tests cover current01–10 and assert11–50 unchanged.

## Files changed

Garden data: `public/spider/levels/01.js`–`10.js`; authoring script `scripts/author-garden-chapter.mjs` and evidence `reports/spider-task-05/garden-design.json`.

Garden art: `public/spider/environments/garden.js`, new `garden-scenery.js`, `test/spider-garden-art.test.mjs`.

Version/approved ranking continuity: `public/spider/engine.js`, `public/app.js`, `server.mjs`, `spider-leaderboard.mjs`; no database migration. Tests: new `spider-garden-levels.test.mjs`, `spider-campaign-v2.test.mjs`; adapted `spider-web`, `spider-level-compatibility`, `spider-level-api`, `spider-level-schema`, `spider-physics-hardening` tests. Existing frozenv1 files remain unchanged.

Docs: this report, QA report, GARDEN_LEVELS.md, WORKFLOW_STATE, TASKS/CHANGELOG and UPGRADE_PLAN continuity decision. Test/build logs, screenshots/harnesses and real-input/progress evidence under `reports/spider-task-05/`.

## Actual verification

| Command/evidence | Actual result |
|---|---|
| `npm test` |307/307 PASS,0failed, ~17.22s; all games/API regressions,50 current+50 historical traces,307total includes Garden art/data/version/ranking tests |
| `npm run build:house` |PASS: House6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes |
| `node scripts/author-garden-chapter.mjs` (designer run) |Ten actual win+3star references; current raw initial-state, actiontick/timestamps, duration, negative/timing probes saved. Current unit tests independently match evidence to source and rerun it |
| Garden data tests |10exact wins +20last-cut±6tick wins; deterministic repeat; ordered release, high star, leaf contact, elastic events, lethal spikes;01 geometry and11–50 config preserved |
| API/PostgreSQL fixtures |Both v1/v2 real authenticated fixture rounds save replay-calculated stars/perfect, reject reliance on forged score, duplicate idempotent. Merged leaderboard has one user/level, best stars, earlier tie retained; old query/history unchanged |
| `node reports/spider-task-05/qa-garden-input.mjs` |All10 levels won3stars with real mouse on desktop1440×900 AND Chrome CDP touch on mobile390×844. Actual world projection/hitboxes used; next from10 enters11; no console/pageerrors |
| `node reports/spider-task-05/qa-progress.mjs` |Guest fixture with legacy unlock27/level7best3 replays new7 with actualmouse earning2; best stays3, unlock stays27; reload retains full seeded progress, no errors |
| `node reports/spider-task-05/browser-audit.mjs` |PASS: desktop1440×900 all50 reference runs/150stars, mobile390×844 sample1/11/21/31/41/50/18stars; lazy loading, developer progress unchanged, no page/console errors or overflow |
| Lint/typecheck |No npm scripts available; not claimed PASS |

Automated browser contexts are isolated guests; `/api/me` fixture and score blocking prevent production writes. They do not manipulate the user's running Chrome profile. API tests use fake Google provider + isolated PostgreSQL-compatible test DB, not actual Supabase. Opening the ordinary local site for the user's play request is separate from QA fixtures.

## Design evidence / limits

`garden-design.json` contains full initial states, real tick/timestamp traces, elapsed/result and negative/timing probes per level. References finish in roughly0.73–2.84simulation seconds. Wrong order/direct release fails intended star outcome;07 immediate cut gets fewer stars;08/10 straight drop hits actual spikes.04 has a star above initial height. Leaf05 blocks the wrong straight-drop path (platform event); without the leaf that path still misses the off-side goal, so do not claim leaf presence is mathematically necessary for every successful route. Replacing07elastic with rigid config can still win3stars;10rigid variant cannot get3stars. These are configuration-mutation probes, not player actions.

The authoring helper probes trajectories offline to fit fixed target/star data and writes only01–10. Runtime does not fit targets, move goals or manufacture results. Targets/stars are fixed in shipped configs; sameinput/ticks deterministically reproduce outcomes. No player win-rate, globally minimum-action or exhaustive timing-window claim is made.

Initial integration tests found legacy-only server checks still compared against current rules, causing historical queries to lose level/perfect handling when current becamev2; corrected routing/projection/save checks to recognize both versions and reran fixtures. No production record was changed.

## Remaining boundaries

Known zero-star aggregation behavior remains the existing audited policy pending TASK10; cloud map hydration/account merge, authoritative unlock and first-action timer are unchanged. Physical-device GPU/FPS/memory, human balancing and live OAuth/Supabase production validation remain NOT VERIFIED. v2 is an unreleased development campaign; freeze/version it before publication or subsequent released content changes. No task06 content redesign yet.

- QA verdict: **PASS — TASK05 only**, independent Reviewer ran307/307 tests and10/10 full reset/reapply checks with identical physics/events/trace/result; verified baseline11–50/frozenv1, API/mergedSQL, browser/progress evidence and actual screenshots. See `task-05-qa-report.md`.
- Next action: **WAITING_APPROVAL**; await `APPROVE TASK 05` / `REVISE TASK 05` per Lever/ORCHESTRATOR before TASK06. Local game is running; no commit/deploy/production write performed.
