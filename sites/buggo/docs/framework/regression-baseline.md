# Regression Baseline — 2026-12-03

Commit `26497a5`, dirty working tree. Local server `127.0.0.1:4173`; headless Chrome desktop 1440×900 and mobile 390×844; PGlite test database. Prior to the framework change `npm test` passed 30/30. After changes it passes 38/38. Browser screenshots are in `reports/cockroach/` and `reports/ants/` (local artifacts).

| Scenario | Evidence / result | Limit |
|---|---|---|
| Gecko gameplay rules, score/level/timer, Bonus/Freeze, shield, replay | `npm test`: existing game-specific tests PASS | Unit simulation; not a full visual playthrough |
| Hub → Gecko and Ant room markers | `node scripts/qa-house-markers.mjs`: all 3 marker checks true, no JS errors | Headless Chrome only |
| Ant Ready → Play → Pause → Game Over/restart; mobile UI | `node scripts/qa-ant-colony.mjs`: desktop/mobile, no errors or overflow | Timer shortened only by QA route override |
| Cockroach V2 Ready → Play → Pause → Game Over → Restart → Home | `node scripts/qa-cockroach.mjs`: desktop/mobile, no errors or overflow; distance stops during Pause | QA browser uses one life and forced safe pattern to reach Game Over; real game keeps 3 lives, no timer |
| Cockroach score replay, auth and separate leaderboard | `node --test test/api.test.mjs`: 2/2 PASS in PGlite | Production migration not applied; live Google flow not retested |
| Exit/switch/reopen cleanup | `test/framework.test.mjs` abort and cleanup PASS; browser Home flow PASS | Long duration GPU memory still unmeasured |
| FPS/load/memory/draw calls | Not measured | Device profiling required before release |

Runner V2: `npm test` 48/48 PASS after adding V2 unit and API replay checks. V1 replay and score tests remain PASS; V2 rule group is separate. Chrome screenshots are in `reports/cockroach/*-runner*.png`.
