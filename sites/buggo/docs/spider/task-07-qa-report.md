# TASK07 - Independent QA review

Date: 2026-12-10. Reviewer: `warehouse_qa`, independent of level and scenery authors. TASK06 is approved. This verdict covers Warehouse21-30 and chapter-three scenery. It grants no release, deployment or TASK08 authorization.

## Verdict

**QA PASS - TASK07 within the stated scope.** Mandatory acceptance has current-source simulation, deterministic reset, causal mechanism, native input, browser and regression evidence. No implementation blocker remains. Orchestrator may set WAITING_APPROVAL and await Product Owner APPROVE TASK07 or REVISE TASK07.

## Scope and evidence

Read root/Lever AGENTS, ORCHESTRATOR, TASK07, QA reviewer, workflow state, repository requirements, prior QA, actual physics/mechanics, authoring script, final configs/evidence, protected baseline, scenery/rotor tests and native/reference/progress browser harnesses. Reviewer wrote only `test/spider-warehouse-levels.test.mjs`, this report and the explicitly assigned complete test log. No runtime implementation, production data, account, schema, deployment or commit operation was performed by reviewer.

| Acceptance | Independent verification | Verdict |
|---|---|---|
| Ten valid distinct puzzles |21-30 validate, chapter3/warehouse-v2, three stars and20seconds. Distinct physical layouts cover every requested mechanism. All references execute accepted real inputs and win3stars in98-243ticks, before20seconds | PASS |
| Replayable solution evidence | Final `warehouse-design.json` initial configs deep-equal source; tick/second inputs match actual traces. Terminal tick/time/stars/events and every recorded adverse/mechanism/timing probe are rerun and compared | PASS |
| Reset and timing | Actual restart restores every mutable field to a fresh started simulation and reproduces final state. All2210 delay/final-offset cases and729 independent finale-jitter cases accept inputs and win3stars with required events | PASS |
| Causal physical mechanics | Omitted reference actions prevent3stars. Disabling weight linkage, switch output or belt speed prevents reference3stars. Hanging rock, closed rotor bars and unsafe electric phases cause actual losses.27 physically orders switch contacts through access gates | PASS |
| Native desktop/mobile | Final10 mouse1440x900 and10 CDP touch390x844 wins have3stars, empty errors and30-to31 continuation. All20 complete recorded configs match final source; independent replay of actual native traces matches terminal state/stars/end tick | PASS |
| Scenery and visible hazard span | Warehouse has bounded cached Three.js batches outside the actor volume, no input/collision/loop ownership.25 visible rectangular rotor bars match actual collider dimensions/angle. Default gear model survives reset unchanged | PASS |
| Protected content and continuity | All57 LF-normalized hashes match approved01-20, untouched31-50/core/server/ranking/v1.31-50 deep-equal historical raw content and replay3stars. Full suite covers legacy dispatch, API/SQL and other games | PASS |
| Browser/progress regression | Fresh desktop50/150stars and mobile6/18stars match current reference ticks, lazy loading and retained save data; no errors or overflow. A native2star replay retains existing best3/unlock27 across reload | PASS |

## Checks and results

- Final `npm test`: **332/332 PASS**, zero failed/skipped/cancelled,32945.1603ms. Full stdout is `reports/spider-task-07/tests.log`. Includes eight independent Warehouse level tests, three scenery tests, two rotor tests, approved Garden/Forest, generic physics, immutablev1, ranking/API/SQL and other-game regressions.
- Every level: initial delay0..16 crossed with every final-action offset-6..6,221 cases per level. All2210 accepted-input runs win3stars and emit required events. Finale30: delay0..8 crossed with independent-6/0/+6 offsets on four actions,729 cases; all win3stars with required events. Tests also independently rerun all recorded timing evidence.
- Actual restart fingerprint covers state/tick/cuts/events/trace/result/loss/gravity/capture order/bodies/ropes/objects/stars/targets. Reset restores20seconds, empty events/trace and no result, then the exact terminal fingerprint.
- Independently checked final `input-results.json`: both mode counts are10, empty errors,30-to31 continuation; all20 full configs deep-equal final normalized source including25's renderer flag. Each actual trace is replayed through the simulation with every input accepted, reproducing3stars/state/tick.
- Independently checked final `browser/browser-solutions.json`: exactly50 desktop levels and mobile samples1/11/21/31/41/50, all3stars and current reference end ticks. Reviewed harness asserts unchanged save data, lazy chapter loading, no overflow and final campaign continuation behavior. Reference playback and native gesture evidence are separate.
- Independently checked `progress-results.json` and harness: actual mouse replay earns2stars while existing best3/unlock27 persist before and after reload, with empty errors. Browser guests isolate account state and block score submission.
- `git diff --check`: PASS, line-ending notices only. Reviewed completed `npm run build:house` log: house6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes. Reviewer did not repeat the asset-writing build. No lint/typecheck scripts exist.

## Review findings and design interpretation

The first full run found three tests coupled to superseded chapter-three indices: a schema object index, old feature-event witnesses and old wind23. Orchestrator moved generic historical fixtures to frozen legacy data, retaining original behavior checks; current all50 reference checks and new dedicated Warehouse causal tests remain. Final332 tests pass after these updates.

Orchestrator visual audit found25's original gear disk concealed the full rectangular hazard collider. The final warehouse-only rotor option draws its full width/height and follows actual simulation angle. Independent two-test review verifies those dimensions, stable geometry across updates, the original unflagged12-child gear model and exact geometry/material/transform fingerprint after scoped-to-default resets. No physics equation changed.

27 orders physical **contacts**, rather than requiring a unique cut order. First switch opens the right weight's access gate; the second switch then opens the final door. Independent observations prove switch-a precedes switch-b. Omitting the left release or disabling the first switch output prevents second contact and final opening. Releasing the right weight first may let it wait atop the gate; this is an allowed route, not unsupported engine ordering.

24 uses Counterweight contact with a PressureSwitch styled as a scale; there is no numeric mass threshold or balance simulation. Tests verify actual weight proximity at first switch activation and subsequent door movement.29/30 similarly use actual FallingRock contact.21 uses real weight-linked bar motion; Pulley is its visual fixture.25 freezes closed geometry to demonstrate an actual hazard;26/30 unsafe electrical phases collide lethally, while actual references show warning/active/safe transitions.

The brief explicitly treats object/action counts as design targets.22/25/26/28 use two meaningful cuts; finale30 uses five mechanism objects. Extra cuts or scenery were not required merely to meet suggested counts.21/23/25 also allow all-at-zero three-star alternatives. References are actual witnesses, not claims of unique routes.

Reviewer visually inspected `screens/desktop-scenery-preview.png`, final `browser/desktop-chapter-3-level-25.png` and `screens/touch-30.png`: shelving/crates frame a clear central play area;25 displays the full rotating bars and gap; mobile30 shows three earned stars, chapter-three completion and usable continuation controls. Visual appearance is supported by actual native interaction and clearance tests.

## Limits and carried risks

Finite timing probes do not certify human difficulty or every possible gesture. Offline trajectory fitting emits fixed target/star data; runtime outcomes still use actual physics. Physical-device FPS/GPU/memory, human balancing, live Google/Supabase hydration/account merge and production leaderboards remain NOT VERIFIED. API/SQL checks use isolated fixtures. Browser renderer statistics are snapshots, not performance certification. Currentv2 remains unreleased; protect/version it before publication or changes to released content. No production writes, commit or deployment occurred.
