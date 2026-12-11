# Muoi dot kich - Hard balance

Game4 only. Owner approved Hard after Gecko; stop for explicit approval before Mouse. No production deploy or database writes.

## Changes

| Wave | Spawn-rate multiplier over V6 | Added enemy HP | Added enemy speed |
|---|---|---|---|
|1-2 |1 |0 |0 |
|3 |1.2 |0 |0 |
|4-5 |1.2 |2.86-5.71% |1.43-2.86% |
|6-8 |1.3 |8.57-14.29% |4.29-7.14% |
|9-10 |1.4 |17.14-20% |8.57-10% |

HP multipliers apply after original per-wave scaling (with integer rounding); elites and final boss included. Boss attack damage/timings unchanged. Spawn intervals and their random jitter shrink together. Existing75-enemy/warning cap, spawn warning,45seconds x10waves, player HP50, enemy damage, weapons/Pet/critical/economy/drop/XP/Shop/merge rules unchanged. More kills can earn more resources naturally; no resource nerf added.

## Measurements and limits

32identical seeds per Wave over45s, isolated scheduler: measured requests about+18.8-19.5% Wave3-5,+28.2-28.7% Wave6-8,+33.7-36.6% Wave9-10. Configured targets20/30/40%; discrete30Hz scheduling, initial delay and random jitter affect realized counts. These counts are edge-spawn requests, not live-enemy count or kills; Wave9 retains grouped spawns and cap still applies. balance.json.

Eight paired legitimate-input bot attempts per ruleset (no HP, damage, coins or XP overrides) reachedWave3-4 in both versions; no full10wave victory demonstrated. Hard runs replayed exactly against server simulation; bot-results.json and round-*.json. Increased density does not guarantee lower score every seed: input policy, drops, offers and opportunities differ. This is not a human difficulty/physical-mobile approval. Owner playtesting of late-wave economy remains valuable before release.

## Verification

- npm test:406/406 PASS,0fail/skip, tests.txt. Tests cover exact multipliers, all enemy types normal/elite, boss, damage/radius invariance, warning cap,45s transitions, skills/Shop/Pet and full/partial replay.
- esbuild public/home-defender/game.js bundle PASS, build.json source hashes/size. Verification bundle removed after recording.
- V6 engine/config/balance snapshots preserve old rules; historical versions remain accepted. V7 maps to existing V6 high-score group, one entry per account; API fixtures verify V6/V7 data and reject forged score. No SQL required.
- Chrome1440x900 and mobile-emulated390x844: real keyboard movement, pause timer freeze, real-input simulated full attempt through Shop and Game Over, lock/reroll retain item and charge3coins, next Wave reset, trace replay exact, retry reset. First real Shop had insufficient coins after reroll; purchase was explicitly checked in a separate funded Shop fixture, not reported as earned income. Merge button interaction checked; merge mechanics regression tests PASS.
- Separate late-wave render fixtures4/7/9/10 validate HP/speed appearance; not claims of naturally reaching or winning those waves. Screenshots named *fixture.png.
- Six entry/exit cycles per viewport, one canvas, final three return samples stable497geometries/3textures, no page/WebGL errors, guestScorePosts0. Warm caching initially settled from2to3textures; no continuing growth. browser-results.json. No FPS or physical-device performance claim.

## Files

Runtime: public/home-defender/hard-config.js (new), engine.js, gameplay-balance-config.js. Snapshots: engine-v6.js,config-v6.js,gameplay-balance-config-v6.js. Backend bindings: server.mjs,early-exit-replay.mjs. Tests: home-defender-hard.test.mjs,home-defender-api.test.mjs,home-defender-v6.test.mjs. QA scripts: defender-hard-bot.mjs,evaluate-defender-hard.mjs,qa-defender-hard.mjs. Docs: TASKS.md,CHANGELOG.md,games/04-mosquito-mission.md.

Run npm start; http://127.0.0.1:4173/. Re-run: npm test; node scripts/evaluate-defender-hard.mjs; node scripts/qa-defender-hard.mjs. STOP pending approval before Mouse.
