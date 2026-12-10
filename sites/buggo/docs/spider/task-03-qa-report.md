# TASK 03 — Independent QA Review

Date: 2026-12-09. Reviewer: native `qa_reviewer`, independent of implementation. Branch `feature/spider-level-upgrade`. Dependency: TASK02 QA PASS and PO approval acknowledged by Orchestrator. This review does not approve TASK03 or authorize TASK04.

## Scope / assumptions

Reviewed Lever task03/QA instructions, approved baseline and TASK02 compatibility contract, task-03-report, PHYSICS_NOTES, simulation-clock, physics-debug, physics/game integration and three new test files. Only this report is written by Reviewer. No production operations, commit, deployment or code fixes were performed during review.

## Acceptance assessment

| Criterion | Evidence reviewed / independently exercised | Verdict |
|---|---|---|
| Fixed-step simulation independent of render FPS | Dedicated clock processes1/60 ticks using raw elapsed time rather than the visual80ms cap; bounded15ticks/.25s; beforeStep actions occur at exact tick. Tests run50 levels×6FPS10/15/30/60/120/144 and compare state/tick/trace/result/bodies/ropes/captureOrder exactly; mixed FPS/timeout/pause/reset also checked | PASS |
| Cut correct ropes, preserve momentum, multiple constraints | Tests cut all crossed live ropes once, distinguish unchanged mouse.13/touch.20 tolerance, preserve instantaneous velocity on cut, bound multiple rigid rope distances within1e-7 and keep tension finite/nonnegative. Elastic stiffness/damping tests exercise actual force response | PASS |
| Collision hardening / no reproduced tunnelling | Existing fast prey/thin rotated hazard test, moving platform landing/reset test and new fast moving thin hazard vs stationary prey fixture pass. New speed bound includes authored sine translation, rotation edge speed and door movement. Current50 bounds<=9.6 retain baseline minimum2substeps | PASS for tested supported cases; not a universal CCD proof |
| Input, reset and repeatability | Coalesced samples processed as a polyline; held paths clear on pause/load. Browser tests confirm real touch/mouse, chapter transition, pause, resetR and closed-loop coalesced swipe win3stars. Clock reset and terminal handling prevent accumulated old time from advancing a new attempt | PASS |
| Baseline50 and historical replay preserved | Full tests compare all50 normalized current results/physical fields to frozenv1; authored50/chapter modules and frozen files unchanged. Independent150-case delayed-input probe also matched exact current/frozen physical state and outcomes | PASS |
| Local diagnostics collider/anchor/velocity/tension/trajectory/reset | Both local developer and physics flags required; module import absent when either flag missing. Snapshot/prediction uses detached simulation, hardcap120ticks; caller predicts60 at10Hz. One pooled4096-segment mesh, no new renderer or RAF; disposal tested idempotent. Playing screenshot26 and JSON visibly confirm body/anchor/platform/target outlines | PASS |
| Other games/data unaffected | Runtime scope limited to documented Spider additions/changes above TASK02; no authored configs, account/progress keys, SQL/migration or other-game runtime edits. Server/frozen verifier changes belong to TASK02, not TASK03. Full276-test regression passed | PASS within local/test evidence |

## Actual verification by Reviewer

1. Ran `npm test` independently with child-process execution permitted: **276/276 PASS**, 0 failures, approximately9.88s. Includes all game/API regressions, frozen-source hashes,50-level equivalence and new3clock/8hardening/2moving-collision tests.
2. Ran independent read-only compatibility probe: for each of50 levels, ran current and frozenv1 with reference input timestamps shifted by0,+12,+90ticks. All **150 cases** matched `state,tick,bodies,ropes,objects,stars,result,trace,captureOrder,lossReason` exactly, including delayed failure routes. This expands coverage beyond golden wins but is not exhaustive over every possible input.
3. Parsed current browser/input/debug JSON and checked exact desktop50/mobile6 IDs,3star outcomes, empty reference errors, untouched developer progress, missing-flag import suppression and bounded diagnostic stats. Reviewed source/harness assertions behind those results.
4. `git diff --check`: PASS, line-ending warnings only. No diff in authored50 level files, chapter files, frozenv1, other-game runtime directories, migrations or leaderboard SQL. Legacy provenance/golden tests protect the frozen verifier.

## Orchestrator-run evidence reviewed

- `npm run build:house`: PASS; reviewed build log and completed outputs. This Reviewer did not independently rerun the asset-writing build. PowerShell log wraps npm stderr notices as NativeCommandError text; final build output completes normally and Orchestrator reports exit0. No claim of lint/typecheck PASS: no scripts defined.
- `reports/spider-task-03/browser/browser-solutions.json`: desktop1440×900 all50 reference simulations /150stars; mobile390×844 levels1/11/21/31/41/50 /18stars, no reference page/console errors, seeded developer progress untouched and no overflow assertion failure. These exercise real rendering/simulation, not pointer timing on every level.
- `input/input-results.json`: touch level1 wins3stars/unlock2; mouse level10 wins3stars, chapter10→11/unlock11, pause freezes. Touch has pageerror collection; mouse harness has no independent console collector, so no blanket console claim is inferred for that sample.
- `debug-input-results.json` and `qa-physics-debug.mjs`: local diagnostics enabled/resetR; neither `?developer=1` nor `?physics=1` alone imports debug; synthetic browser-coalesced loop path returns to its starting point yet cuts via the intermediate sample and wins3stars; each exit asserts one remaining canvas and no collected page/console errors.
- Initial `debug-overlay.png` was a Ready-popup capture and did not clearly show diagnostics. Reviewer requested stronger visual evidence. Added `debug-playing-level-26.png` and `debug-playing.json` were visually/structurally checked: stateplaying, tick12, body1, anchor1, collider1,86segments,21trajectory points, errors[]. Body/anchor/platform/spider-target outlines are visible without popup blur. No app change was needed for this evidence correction.
- Initial debug harness tried Home where current UI hides it; corrected test starts/restarts into Playing before pressing floating Home. This is a harness correction, not a gameplay regression fix.

## Risks / limitations

The collider-speed sampling fix resolves the reproduced supported-case miss; it does not provide formal continuous collision detection for arbitrarily small custom body radii, every extreme allowed speed/geometry combination or linked-object chains. No universal no-tunnelling claim is accepted. More extensive CCD/constraint behavior changes require separately reviewed rules/catalog version before online release.

Simulation catch-up intentionally caps long frames at250ms, so extreme main-thread stalls discard excess wall time. Twenty seconds means1200 simulation ticks; visibility/blur pause remains. This bound and simulation-vs-wall-clock distinction are documented rather than hidden.

Prediction assumes no future input and is diagnostic, not a winning hint. Snapshot allocations occur only in explicitly enabled local debugging; renderer geometry/materials are pooled and bounded. Tests do not prove physical-device60FPS, prolonged GPU-memory stability or20-cycle stress. Live OAuth/Supabase production, cloud progress/account merge and human difficulty remain NOT VERIFIED and outside this task.

Before later tasks change existing physical behavior or content, preserve frozenv1 and introduce the approved new version/continuity policy. Existing zero-star ranking, progression authority and first-action timer decisions remain unresolved in their scheduled scope.

## Verdict / next action

**QA verdict: PASS — TASK03 Physics hardening within documented supported-case scope.** No blocker found in the task implementation; the requested visual evidence correction is complete. Baseline replay equivalence is exact for tested fields, with rigid-rope tolerance1e-7 as stated in tests.

Reviewer changed this report only. Orchestrator should finalize task report/progress and set WAITING_APPROVAL, then wait for Product Owner `APPROVE TASK 03` or `REVISE TASK 03`. Do not self-approve or start TASK04.
