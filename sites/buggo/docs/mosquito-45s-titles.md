# Muỗi đột kích — 45s waves and title assets

Implemented locally on 2026-12-09; not deployed by this task.

## Gameplay scope

Each configured Wave now lasts 45 seconds instead of 60. Wave 10 retains the existing Boss encounter/defeat condition after the timer phase; no new automatic Boss defeat/loss rule is introduced. Total wave count remains ten.

`GameplayBalanceConfig.waveSeconds` drives the shared engine and HUD. Spawn cadence uses an explicit 60-second reference so reducing wave duration does not itself speed up spawns. All existing HP, damage, prices, rewards per enemy, upgrades and Pet settings are retained. There is less normal-wave play time and therefore fewer spawn opportunities per Wave; no compensating economy rebalance was added.

New rounds use `home-defender-v6`. Old V5 engine/config are frozen with their original 60-second duration and registered on the server. Older v1–v4 replays also remain supported. Current leaderboard uses v6, as the existing architecture separates scores by rules group; old scores remain stored in their prior group and history. No database migration or production write was performed.

## Generated artwork

Built-in imagegen, imagegen skill; one call per title. Existing title artwork was the typography/composition reference and `reports/house-mosquito/1168-house.png` the mosquito character reference. The prompts specified coral segmented abdomen, dark bands, six long legs, long mosquito proboscis, feathery antennae, large brown eyes, translucent veined wings, current glossy yellow/gold lettering with thick brown extrusion, existing green leaf frame, correct Vietnamese text and true transparent alpha. No Gecko/frog/human/fly, extra text, background rectangle or buttons.

| Title | Source under generated_images/01a22b62-7002-7fd3-95fb-ad2a944e6d8b | Runtime asset |
|---|---|---|
| MUỖI / ĐỘT KÍCH (happy) | exec-188fd11a-566c-4500-a32e-497def6346a6.png | assets/game-panels/defender-ready-mosquito-v1.webp |
| TẠM / DỪNG (resting) | exec-52396909-dba0-4f3b-bdaa-b9754ba20d6c.png | assets/game-panels/defender-paused-mosquito-v1.webp |
| TRÒ CHƠI / KẾT THÚC (mildly disappointed) | exec-538b5ec4-1990-48a8-99ae-2d81f14a2009.png | assets/home-defender/game-over-header-mosquito-v1.webp |

All text and composition were visually inspected. Original PNGs are copied beside the WebPs; previous assets are retained. `scripts/prepare-mosquito-titles.mjs` preserves alpha and produces ready/pause at 680px, result at 1374px. Runtime sizes: about 124KB, 123KB and 374KB. No renderer or animation loop is added for these images.

## Changed files

- Current `public/home-defender/engine.js` and `gameplay-balance-config.js`; new frozen V5 engine/config/balance files.
- `server.mjs`: V5 compatibility registration; `public/app.js`: current leaderboard rules.
- `public/framework/forest-panels.js`, `forest-game-over.js`, generated shared engine bundle and versioned art.
- New image-preparation/browser-QA scripts and V6 tests; updated wave-timer, result-art and API integration tests.

## Verification

- `npm test`: 250 passed, 0 failed. Exact tick boundary, pause/resume, next-wave reset, unchanged spawn cadence/health/economy and V5 60s configuration are covered.
- API tests use an isolated test database/Google fixture, validate v6 and legacy v5 traces and keep each ranking rules group separate. Existing v1–v4 checks remain.
- `npm run build:house`: passed, including unchanged existing-engine packaging.
- `node scripts/qa-defender-45s.mjs`: 1440×900, 390×844, 320×640, 844×390 all passed. Actual HUD max=45, paused timer unchanged, 1350 simulation ticks→Shop, next Wave 45, Game Over/replay and Home. Three new title images load and stay inside viewport; settings remain hidden; zero browser errors/score POSTs.
- Browser fixture disables spawns and fast-forwards simulation for the 45s boundary; it does not claim four manual 45-second wall-clock playthroughs. Floating-point accumulated time uses a 1e-6 tolerance; exact simulation boundary is separately tested in ticks.

Evidence: `reports/defender-45s/results.json` and per-viewport Ready/Pause/Over screenshots. No changes to other games, popup controls, result layout or production data.
