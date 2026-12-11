# Cockroach Survival - Hard balance

Only Cockroach difficulty changed. Owner approved Hard and requires confirmation between games. Ant and all remaining games have not been started.

## Before / after

| Setting | Previous v3 | Hard v4 |
|---|---|---|
| Tutorial | 30s | unchanged |
| Speed milestones | 7/11/15/17.6 at30/90/180/300s | at30/69/127.5/205.5s |
| Pattern cadence multiplier | 1 | .8 |
| Minimum pattern spacing |19 |15.2 |
| Two-hazard odds | .3 to .65 | .5 to .8 |
| Lives / reaction / speed cap |3 /1.15s /17.6 | unchanged |

Spacing is evaluated against accelerated speed and lane-switch requirements. Every generated pattern retains a free reachable lane. The new acceleration compresses time AFTER the tutorial by35%, preserving all tutorial obstacle timings and protections. Existing obstacle combinations include lane changes, jump and slide; no new mechanic introduced.

## Measured comparison

100seeds, same180s horizon: previous5300patterns vs hard6600 (+24.53%); two-hazard share43.72%?60.17%. These are simulation observations, not player success statistics. Full numbers/config in balance.json. The250-seed reachability test and eight5-minute safe-lane runs pass without lost lives. No claim of human playtest approval.

## Validation

npm test:394/394 PASS,0fail/skip, tests.txt. Includes current/historical completed and early-exit replay, authenticated API fixture, rejection of forged score, one ranking row/account. Frozen v3 source normalized import matches the pre-change audit hashes. No production scores modified.

Scoped esbuild public/cockroach/game.js: PASS,1494089bytes (unminified verification bundle). Browser desktop1440x900/mobile-emulated390x844 PASS: keyboard/touch lane/jump/slide/Dash, real collision, food, pause/resume, game over/retry, Home-confirm cancel/save and7entry/exit cycles per mode. One canvas, stable491geometries/2textures after warm returns, no page/WebGL errors or guest score posts. Evidence in browser-results.json and screenshots; simulation fast-forward is explicitly used for late210s scenarios, not presented as real-time endurance play.

## Files

public/cockroach/runner-config.js and runner-engine.js; added runner-config-v3.js and runner-engine-v3.js. server.mjs and early-exit-replay.mjs add v3 binding while current import resolves v4. Tests: roach-hard,roach-runner,roach-visuals,api. Browser script scripts/qa-roach-hard.mjs. docs/TASKS.md,CHANGELOG.md,games/03-cockroach-survival.md.

Run npm start and open http://127.0.0.1:4173/. Local only; no deploy or SQL migration. STOP: wait for Product Owner confirmation before Ant difficulty work.

Short1.5s browser samples: desktop75.54FPS/p9513.5ms; emulated mobile75.39FPS/p9513.4ms. These are short host-machine samples, not real-phone/endurance benchmarks. Late210s scenarios use deterministic tick fast-forward.
