# TASK06 - Independent QA review

Date: 2026-12-10. Reviewer: `qa_final_forest`, independent of implementation. TASK05 is approved. This verdict covers Forest11-20 and chapter-two scenery only. It grants no release, deployment or TASK07 authorization.

## Verdict

**QA PASS - TASK06 within the stated scope.** Mandatory acceptance has current-source simulation, reset, physical input, browser and regression evidence. No implementation blocker remains. Orchestrator may set WAITING_APPROVAL and await Product Owner APPROVE TASK06 or REVISE TASK06.

## Scope and review

Read root/Lever AGENTS, Lever ORCHESTRATOR, task06 and QA reviewer instructions, workflow state, task05 review, Forest configs/design evidence, scenery and art tests, protected baseline, native/browser harnesses and progress evidence. Reviewer changed only `test/spider-forest-levels.test.mjs`, this report and the expressly requested complete test log. No runtime implementation, production data, account, schema, deployment or commit operation was performed by reviewer.

| Acceptance | Verified evidence | Verdict |
|---|---|---|
| Ten valid distinct Forest puzzles | Configs11-20 validate, use chapter2/forest-v2, three stars and 20 seconds; distinct layouts have 2-4 ropes/actions and 1-3 objects. Mechanics cover mushroom bounce, chained bounce, horizontal wind, reversing wind, bubbles, spikes, moving mushroom, leaf gap, opposing winds and combined finale | PASS |
| Actual winning and three-star references | Every reference runs in the actual simulation before20 seconds. `forest-design.json` initial states and tick/second inputs match current source and actual traces/results; removal/adverse-route/timing probes are rerun and compared | PASS |
| Deterministic restart and useful timing tolerance | Every full mutable final state is reproduced after actual restart, with20 seconds, empty trace/events and zero cuts restored. All ten final actions tolerate +/-6ticks. Additional independent delay/jitter checks below verify accepted actions and actual mechanics | PASS |
| PC/mobile interaction and chapter transition | Final `input-results.json` contains10 mouse1440x900 and10 CDP touch390x844 three-star wins, no errors, both20 -> 21 transitions. Reviewer independently matched all20 full recorded configs to final source, then replayed every actual native trace and matched stars/state/end tick | PASS |
| Forest scenery and noninterference | Real Three.js lavender/mushroom scenery uses existing shared art/batching. No input, collider, renderer or loop ownership. Art tests verify bounded batches, central clearance, cache/disposal behavior, visual distinction and unchanged chapter3-5 scenery. Actual swipes/taps remain functional | PASS |
| Chapter and historical regression | Fifteen LF-normalized protected hashes match the task06 baseline, covering approved Garden data/scenery, server, engine and ranking. Configs21-50 equal historical raw content and replay for three stars. Full suite protects immutable legacyv1 and current/historical dispatch | PASS |
| Progress and UI continuity | Final reference browser regression solves50 desktop plus6 mobile chapter samples, matches current reference ticks, retains save data/lazy chapter loading and reports no errors or overflow. Separate progress fixture earns2 while retaining existing best3/unlock27 across reload | PASS |

## Independent verification

- Final `npm test`: **319/319 PASS**, zero failed/skipped/cancelled, 11003.548ms. Complete stdout is `reports/spider-task-06/tests.log`. This run used the final stable13/14/20 configs. Includes all9 Forest tests, generic physics, Garden, immutable legacyv1, ranking/API/SQL, scenery and other-game regressions.
- Levels13/14:442 independent combinations, initial delay0..16 crossed with every final offset-6..+6. All actions are accepted, all wins get3stars, expected events occur;14 experiences both actual net wind force signs in every case.
- Level19:39 independent combinations, delay0..12 crossed with final offset-6/0/+6. All get3stars with both wind events. Existing reference test verifies actual net force reversal.
- Level20:72 independent combinations, delay0..8 crossed with independent +/-6 corner offsets on all three actions. All accepted-input replays win3stars and physically emit bubble, pop, wind and bounce events. Author's larger exhaustive grid is evidence, separate from these independent cases.
- Final native traces:20/20 recorded full configs deep-equal current normalized source; independent replay of each recorded mouse/touch trace matches terminal state, stars and tick.
- Final reference browser output:50 desktop/150stars and6 mobile/18stars; reviewer independently checked sample counts, stars, current source duration ticks, lazy loading, retained progress and empty errors. Harness explicitly asserts no page overflow and final campaign continuation behavior.
- `git diff --check`: PASS, line-ending notices only. Reviewed completed `build.log`: house6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes. Reviewer did not repeat the asset-writing build. No lint/typecheck scripts exist.

## Review findings and final browser evidence

Native input exposed first-input latency and final-input jitter failures during implementation. Level data was refined, then all final native configs were captured and matched to source before this verdict. Earlier partial runs do not establish PASS; `input-findings.json` retains historical failures. Existing13 fan-removal necessity initially regressed during refinement; the unchanged assertion caught it, and final13 again loses without its wind. Level20 still requires its bubble/fan/mushroom for the reference three-star outcome.

A stale19 assertion required one fan to be indispensable. Final19 instead teaches opposite forces: both act and removing either changes x/vx, but either removal can still win3stars on this witness. QA now explicitly asserts those trajectory effects and retained wind reversal, rather than claiming physical necessity. Other mechanics, hazard/leaf, removal, reset, baseline and general physics assertions remain intact.

Reviewed native harness source: it uses actual mouse strokes and CDP touch events projected through scene bounds, reads live bubble coordinates, and schedules from observed first-input time. Its test-only reference to the live puzzle reads state; it does not inject cuts, physics state or outcomes. Developer reference playback in the broader browser harness is separate evidence. Browser runs use isolated guests with score submission blocked, not production writes.

Reviewer visually inspected `browser/desktop-chapter-2-level-11.png`, `screens/mouse-13.png` and `screens/touch-20.png`: actual forest framing leaves the gameplay area clear; desktop13 shows three earned stars; mobile20 shows three stars, chapter-two completion and usable continuation controls. Screenshot appearance is supported by actual native interaction and central-clearance tests.

## Limits and carried risks

Finite timing probes do not certify human difficulty or every possible input combination. Level19's two fans physically affect the witness but neither is indispensable. Offline trajectory fitting produces fixed runtime target/star positions; results are still computed by the actual physics engine.

Physical-device FPS/GPU/memory, human balancing, live Google/Supabase/cloud hydration/account merge and production leaderboards remain NOT VERIFIED. API/SQL checks use isolated fixtures. Browser renderer statistics are snapshots, not performance certification. Known first-action timer/zero-star/unlock policies remain as previously audited and outside task06. Currentv2 remains unreleased; protect/version it before publication or changes to released content.
