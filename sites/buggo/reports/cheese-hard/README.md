# Cheese Racing - Hard balance

Game5 only. Owner approved after Mosquito and requires confirmation before Spider. No production deploy or score writes.

## Before / after

-6racers,5laps, countdown3s, automatic driving/basic curve follow and all input/item bindings unchanged. Primary circular item button retained; Drift button stays hidden. Score/cargo/item values, player/AI speed caps, boosts, firstlap pacing and centre cheese unchanged.
-Fromlap2 AI underlying9-17s cooldowns /1.25 (7.2-13.6s), pending initial delay scaled once on transition. Context selects existing shield/boost/attack/trap by nearby rivals/projectiles; no new item effects or teleport/speed cheats. Finished AI no longer fires items.
-Each lap2-5 moves exactly one of four centre cheeses (slot8) to alternating +/-1.7lane. Quantity70, type/value/weight and longitudinal position unchanged; firstlap14centre cheeses retained.
-Cats unchanged. Sweeper absolute positions1.68,2.68,3.44923,4.21846,4.98769laps: secondlap unchanged, remaining interval1/1.3laps. Configured+30%rate yields4late encounters vs3 (+33.3%finite count). One moving narrow obstacle leaves lateral escape; warning based on1.5s approach horizon. Two preallocated meshes show hazards in[-24,+48]progress window using same positions/lane as collision, without extra renderer. No per-frame geometry/material creation.

## Validation

- npm test:410/410 PASS,0fail/skip, tests.txt. Tests cover exact item delay factor, firstlap/cheese/score/speed preservation, escape lane and warning, full/partial historical/current replay, authenticated account fixture and high-score retention across versions.
- Frozen combat-racing-v3.js SHA matches source hash captured before Hard in reports/cheese-accessibility/build.json. V2/V3/V4 accepted in existing v2 ranking group, one row/account; no database migration or rewrite.
- Scoped esbuild public/mouse/game.js PASS; build.json source hashes/size. Build-check bundle removed after recording.
-32paired legitimate-input bot races using items/Turbo/Nitro/Trick finish all5laps in both versions. Old32wins/32 vs Hard31/32; mean rank1?1.03125, mean time35.36?35.71s. These are bot observations, not human difficulty approval. Average total AI+player item uses26.75?28.875; affected by race length and finished AI, not a direct25%whole-race count target. Hard replay verified all32seeds; bot-results.json.
- Chrome1440x900 keyboard and mobile-emulated390x844 CDP touch: full real-time5lap races, item use/Turbo/Trick, cat dodge, sweeper warning, wall collision, pause frozen, Game Over/result/retry and4entry/exit cycles per mode PASS. Desktop keyboard also verifies Drift/Nitro; hidden mobile Drift is not used. Score trace matches Node replay. Both at least10picked cheeses; screenshots and raw rounds supplied.
- One canvas, stable warm return499geometries/3textures in both modes, no JavaScript/WebGL errors, guest score posts0. Desktop mean63.42FPS/p9526.7ms/max53.3ms, mobile emulation74.87FPS/p9513.5ms/max26.8ms. Whole-race rAF samples include screenshots/input and concurrent test load; not GPU or physical-phone benchmarks. No claim of zero slow frames.

## Files

public/mouse/combat-racing.js,combat-racing-v3.js(new),hard-config.js(new),combat-visuals.js,game.js. server.mjs,early-exit-replay.mjs add version binding. test/cheese-hard.test.mjs,test/api.test.mjs. scripts/qa-cheese-hard.mjs,evaluate-cheese-hard.mjs. docs/TASKS.md,CHANGELOG.md,games/06-cheese-heist.md and this evidence directory.

Local: npm start, http://127.0.0.1:4173/. QA: npm test; node scripts/evaluate-cheese-hard.mjs; node scripts/qa-cheese-hard.mjs. Human playtest/physical-mobile review pending. STOP before Spider until Product Owner confirms.
