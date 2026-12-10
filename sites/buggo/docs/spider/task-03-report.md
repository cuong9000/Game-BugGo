# Task 03 report — Physics hardening

Date: 2026-12-09. Branch `feature/spider-level-upgrade`. Dependency: TASK02 independently QA PASS, Product Owner message `PPROVE TASK 02` accepted as an obvious approval typo and acknowledged before implementation. TASK04 remains pending.

## Scope / assumptions

Harden current fixed-step physics/input and add local diagnostics. Reuse gravity, constraints, pendulum momentum, elastic stiffness/damping and collision code; no new library, level redesign, score/unlock/storage migration or gameplay balancing. Preserve50 authored levels and historical v1 verifier. No commit, production data write or deployment.

## Files changed

- `public/spider/physics.js`: add authored kinematic collider-speed bound to adaptive substep calculation; retain integration/collision/rope equations.
- New `public/spider/simulation-clock.js`; `game.js`: fixed-step scheduling independent from capped visual delta, coalesced swipe path processing, clear held pointers on pause/load, local debug gate/update/dispose.
- New `public/spider/physics-debug.js`: detached predictor/snapshot and pooled Three.js line overlay, no renderer/RAF of its own.
- New tests `spider-simulation-clock.test.mjs`, `spider-moving-collision.test.mjs`, `spider-physics-hardening.test.mjs`.
- This report, `PHYSICS_NOTES.md`, QA report, WORKFLOW_STATE, TASKS/CHANGELOG; evidence/scripts/logs under `reports/spider-task-03/`.

## Implementation / actual fixes

1. The previous render loop passed at most80ms into simulation per frame: sustained10FPS dropped20ms every frame. A dedicated accumulator now processes fixed1/60 ticks, up to15 per frame/250ms catch-up budget, using the actual frame delta independently of visual animation clamp. Reference actions remain injected before their exact simulation tick. Pause/terminal/reset do not accumulate replayed time; House retains the only RAF.
2. Adaptive collision substeps previously considered body velocity only. A schema-valid fast moving thin hazard could cross stationary prey within a tick without collision. The new bound includes sine-motion amplitude×speed, rotational edge speed and moving-door travel. The actual failing fixture now ends once with hazard loss. Every current authored collider bound is <=9.6 units/s, so this addition does not exceed the original minimum two substeps for any current object; golden50 results remain exact. New fast future level data must get approved rules/content version before online release, as documented in TASK02.
3. Browser coalesced pointer samples are processed in order, preserving a fast curved/looped swipe instead of replacing it with the straight start/end chord. Existing mouse.13/touch.20 tolerance, cut IDs/trace and collision semantics remain. Held swipe state clears across pause/load; no old-screen segment is carried into a reset.
4. Local-only `?developer=1&physics=1` draws body/object/target colliders, anchors, velocity, tension-colored ropes and a forward trajectory without future player actions. One preallocated4096-segment line mesh, max60 prediction ticks per diagnostic update (hard cap120), throttled10Hz. Predictor clones the simulation; live state is unchanged. R uses the existing restart action. Debug imports/instances are absent without both local developer and physics flags; no production overlay or extra loop/renderer.

## Test commands / actual results

| Command | Actual result |
|---|---|
| `npm test` | 276/276 PASS after moving-hazard fix; full game/API regression, including frozenv1 golden50 |
| `node --test --test-isolation=none test/spider-simulation-clock.test.mjs` |3/3 PASS: 50 levels×6 frame rates (10/15/30/60/120/144), mixedFPS, pause/reset/terminal/stall boundaries; exact state/tick/input/result/bodies/ropes equality, tolerance0 for those fields |
| Physics hardening tests |8/8 PASS: momentum on cut, rigid-rope bounds tolerance1e-7, elastic stiffness/damping, fast swipe and touch tolerance, rotated thin hazard, physical moving platform/reset, immutable prediction, pooled cleanup |
| Moving collision tests |2/2 PASS: formerly missed fast hazard now loses correctly; all50 authored kinematic speed bounds preserve original substep budget |
| `node reports/spider-task-03/browser-audit.mjs` | PASS: desktop1440×900 all50 reference runs/150stars; mobile390×844 levels1/11/21/31/41/50/18stars, unchanged seeded progress, no page/console errors or overflow |
| `node reports/spider-task-03/input-audit.mjs` | PASS: real touch Level1→unlock2/3stars, real mouse Level10→11/3stars, pause freezes/resume succeeds |
| `node reports/spider-task-03/qa-physics-debug.mjs` | PASS: local debug enabled (82line segments/21trajectory points in Level1 snapshot), R reset, no import/overlay without either flag, coalesced loop-swipe wins3stars, Home cleanup keeps one canvas, no page/console errors |
| QA-requested active diagnostic capture | PASS: `debug-playing-level-26.png` and `debug-playing.json`: playing at tick12, 86line segments, 1body/anchor/collider, 21trajectory points, no errors; capture taken with the ready popup hidden |
| `npm run build:house` | PASS: House6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes |
| Lint/typecheck | No npm scripts available; not claimed PASS |

## Level/replay evidence

The debug harness first tried the hidden Home on ready/result and then a Pause Home that the shared popup intentionally removes. Corrected the harness to Start/Restart and use the existing floating Home while playing; final run passes. No application navigation change was made for these harness mistakes.

All50 current configs/reference solutions are unchanged and the existing compatibility tests compare against Git32cffce frozen v1. The frame-rate matrix runs300 actual simulations with identical tick/input/physical results; this is deterministic simulation testing, not a300-player playtest. Full initial-state/timestamp records remain in TASK02 evidence; new tests and browser evidence identify the actual execution in TASK03.

## Decisions / risks / limitations

- Bounds-based substeps address the reproduced fast moving hazard with baseline prey radius and normal supported objects, not a formal continuous-collision proof for arbitrarily tiny radii, extreme custom chains or all theoretically allowed data. More extensive CCD/constraint redesign would require a separately reviewed behavior version; not claimed here.
- Catch-up is bounded250ms per frame to avoid a spiral on long main-thread stalls. Beyond that, gameplay uses simulation time, not a hard wall-clock deadline. Visibility/blur pause stays unchanged.
- Prediction has no planned future cuts; it is a diagnostic continuation, not a guaranteed winning hint. Debug allocates detached snapshots only while explicitly enabled locally, not in ordinary play.
- Zero-star ranking/cloud progress/authority/human balancing remain untouched. Live Supabase/Google, physical mobile GPU/FPS, prolonged resource stress and production acceptance remain NOT VERIFIED.

- QA verdict: **PASS — TASK03 only**, independent Reviewer reran276/276 tests and compared150 normal/delayed input routes against frozenv1 exactly (50levels×tick shifts0/+12/+90). Playing-Level26 diagnostics screenshot visually confirmed. Scope/limitations are retained; see `task-03-qa-report.md`.
- Next action: **WAITING_APPROVAL**; await `APPROVE TASK 03` / `REVISE TASK 03` per Lever/ORCHESTRATOR; do not start TASK04 without PO approval. No commit/deploy/production write performed.
