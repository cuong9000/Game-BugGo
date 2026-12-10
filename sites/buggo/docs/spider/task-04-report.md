# Task04 report — Mechanics Library

Date2026-12-09; branch `feature/spider-level-upgrade`. Dependency: TASK03 QA PASS and Product Owner `APPROVE TASK03` received. TASK05 not started.

## Scope / assumptions

Extend configurable Spider mechanics and local authoring/3D feedback. Reuse existing mechanics, not redesign the campaign. All50 authored levels, IDs, progress/stars, live account/leaderboard/database, historicalv1 remain unchanged. No production writes, new online rules rollout, commit or deploy.

## Implementation

- New `mechanics.js` and simulator hooks: SpikeTrap, TeleportPortal, ElectricTrap, PatrolBee, timed-star windows. Deterministic collision/state/reset, portal cooldown+leave-pair rearm, released-prey requirement, velocity rotation, no phantom sweep between endpoints, immediate destination hazard resolution. Electric activation clock/telegraph freeze on pause; timed-star collection never revoked.
- `level-schema.js`: supported types/refs/cycle/timing/window validation, explicit collider dimensions/radii so visuals and physical shape agree. Missing from defaults0 for timed stars, tested after integration review.
- Reuse original elastic/bounce/wind/bubble/platform/falling-rock/pulley/counterweight/switch/door/conveyor/gravity/fragile/multi-fly/moving-spider/automatic-anchor implementation and existing Three.js factory. No level-ID branching or win randomness added.
- `game-objects.js`, `game-audio.js`, `game.js`: pooled real3D new models/animations, readable safe-warning-active electric states and reduced motion, portal pulse, bee wing/facing, timed-star visibility, event cues and concise existing hint feedback. No new renderer or RAF in gameplay.
- New `sandbox-levels.js` has20 independent developer samples with actual win+3star traces, including combo. Editor-only selector/import/export/insertion/deletion support; portal add creates a pair, linked deletion validates/rolls back on other bad refs. Reuses TASK03 fixed-step clock in editor. Campaign/map and server never import sandbox.

## Files changed / created

Runtime: `public/spider/{mechanics.js,physics.js,level-schema.js,game-objects.js,game-audio.js,game.js,sandbox-levels.js,editor.js,editor.html}`. New tests: `test/spider-mechanics.test.mjs`, `spider-mechanics-art.test.mjs`, `spider-mechanics-sandbox.test.mjs`.

Docs: MECHANICS_LIBRARY.md, this task report, independent QA report, WORKFLOW_STATE, TASKS and CHANGELOG. Evidence/harnesses/logs/screens: `reports/spider-task-04/`. Original Lever/task01–03 documents remain history; no user work was overwritten.

## Actual verification

| Command/evidence | Result |
|---|---|
| `npm test` |298/298 PASS after independent QA's timing-edge fix; all prior game/API regressions plus22 new mechanics/art/sandbox checks |
| `npm run build:house` |PASS: House6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes |
| `node reports/spider-task-04/replay-sandbox.mjs` |20/20 real simulator wins,60stars; JSON contains full initialState/SHA256/input ticks+seconds/events/outcome/duration |
| `node reports/spider-task-04/qa-sandbox.mjs` |Desktop1440×90020 samples and mobile390×8446 new samples render/replay win3stars; precise paused electric warning/active captures, portal JSON export/import plus paired add/remove on desktop, restriction route, progress untouched and no console/page errors |
| `node reports/spider-task-04/editor-regression.mjs` |Old editor flow PASS: actualmouse recording,3star verification, export/import, reference playback, drag, anchor creation, stale-proof invalidation, gated route/progress/noerrors |
| Existing golden/FPS/API suites in full run |50 current campaign levels retain exact frozenv1 results;300 multi-FPS simulations and historical replay/API behavior remain intact |
| Lint/typecheck |No npm scripts defined; unavailable, not claimed PASS |

Browser cases use local ephemeral contexts. Editor does not create game sessions or submit scores. Reference playback runs real simulation and renderer but is not a human solve. The editor's existing standalone renderer is retained; no second renderer added to House gameplay. Unit art tests verify pool/geometry/material reuse, reset and disposal. Browser screenshots confirm visible portal, spike, bee and electric state art; see screens/desktop-combined.png and mobile-electric-warning.png / active counterpart.

## Integration corrections / decisions

Integration review found that an omitted timed-star `from` was accepted by schema but initially treated as undefined by simulation; corrected both reset/update to default0 and added regression. New types now require explicit circle radius or rectangular w/h to avoid mismatched defaults in art/collision. These changes apply only to newly added config, not legacy levels.

Independent QA reproduced an accepted electric cycle period.01/warning.001/active.004 that entered lethal phase before any warning sample. Hardened supported timing minima: warning.1s, active1/60s, safe remainder1/60s. Negative tests reject the exact repro and a cycle with no safe start; minimal accepted default-phase trap has a real warning event before active/loss. Existing samples/campaign are unchanged. Explicit phase offsets remain an authoring choice and may intentionally start later in the cycle.

Portal policy: only free prey, not tethered/bubbled/weight, can teleport; no automatic rope destruction. Explicit phase may offset an electric trap's starting phase; defaultphase0 gives safe start and warning before active. Parent accepted these routine mechanic semantics and documented them in MECHANICS_LIBRARY. No new online campaign version is activated by this task.

## Limits / future PO gates

These are mechanism demonstrations, not replacement difficulty designs for50 levels. Several safety demonstrations position a hazard away from the winning path; separate negative tests prove its real lethal collision. Not all demonstrations require every displayed hazard to solve. Portal+wind combination asserts actual teleport/wind events. Broad extreme-geometry CCD, physical-device FPS/memory/stress, human timing difficulty and liveGoogle/Supabase remain NOT VERIFIED. Editor audio is silent by its existing design; future gameplay configs receive the new SFX events.

Before TASK05 changes shipped level content, approve rules/catalog version and legacy progression/leaderboard continuity; keep frozenv1 immutable. No database or ranking query changed here.

- QA verdict: **PASS — TASK04 only**, independent Reviewer reran298/298 tests after reproducing/retesting the corrected electric timing edge; independently verified20 sandbox initial-state hashes/timestamps/restart replays and browser/visual evidence. See `task-04-qa-report.md`.
- Next action: **WAITING_APPROVAL**; wait for `APPROVE TASK 04` / `REVISE TASK 04` per Lever/ORCHESTRATOR before TASK05. Version/continuity decision must precede redesign of shipped campaign. No commit/deploy/production write performed.
