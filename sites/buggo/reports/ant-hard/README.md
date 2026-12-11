# Ant Colony - Hard balance

Owner approved game2 after Cockroach. No other game's balance changed in this step. Wait for explicit approval before Gecko.

## Changes

| Parameter | Before v2 | Hard v3 |
|---|---|---|
| Duration |120s | unchanged |
| Learning / initial phase |12s /12s hazard interval | unchanged |
| Phase2 (40s+) |7s interval |5s |
| Phase3 (85s+) |4.5s interval |3s |
| Max visible hazards |12 |2 |
| Warning / damage window |1.35s /.65s | unchanged |
| Safe nest / respawn immunity |2.2radius /3s | unchanged |

Warning circles remain static and existing attack/damage logic is retained. Every candidate must be valid, outside protected nest, distinct from existing zones, and leave a path home for leader/loaded teammates. Placement checks occur only on spawn, bounded20attempts; failed placements are skipped. Freeze and invasion cannot bypass cap2. Late interval3s can overlap the previous3.8s visual lifetime; no claim of two attacking circles all the time.

Score values, food weight, rewards, skill cooldowns, movement and120s deadline unchanged. Historical v2 engine/config frozen; source normalized imports matches pre-change hashes. v1/v2/v3 completed and early exits use matching engine, with existing account ranking group and no production DB changes.

## Evidence

- npm test:398/398 PASS,0fail/skip; tests.txt.
- Scoped esbuild public/ants/game.js:PASS, unminified1494579bytes; build.json records source hashes.
-64seed full120s safe-nest simulations: mean warnings18?23 (+27.78%), by phase3/7/8?3/9/11. This is spawn count, not player success rate. balance.json.
-64seeds x12positions: repeated placement retains path home and max2zones; freeze preserves hazard ages.128additional high-level invasion/freeze probes PASS.128seed first-delivery checks and all seven skill tests PASS.
- Chrome desktop1440x900 and mobile-emulated390x844: actual tap food pickup/delivery, keyboard directions, skill, pause/resume, warnings/hit/respawn,120s result/retry,5entry/exit cycles per mode PASS. Resize320x640/844x390/1024x768 checked without overflow. Late phases advance deterministic ticks before short live samples; not a full real-time120s endurance test.
- browser-results.json: errors empty, guest score posts0, one canvas, stable491geometries/2textures after returns. Screenshots in this directory.
- Short3s transition samples near40/85s: about75FPS on host, p95around13.4-13.5ms. Mobile is browser emulation, not a physical-device benchmark.

## Files

Runtime: public/ants/engine.js,nest-config.js; added engine-v2.js,nest-config-v2.js. Shared replay binding: server.mjs,early-exit-replay.mjs. Tests: ant-hard.test.mjs,ant-nest.test.mjs,api.test.mjs. Browser script: scripts/qa-ant-hard.mjs. Docs: TASKS.md,CHANGELOG.md,games/02-ant-colony.md.

Local: npm start, http://127.0.0.1:4173/. No deployment or production score writes. Pending physical-mobile/human difficulty review and Product Owner confirmation before Gecko.
