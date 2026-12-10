# TASK08 - Independent QA review

Date: 2026-12-10. Reviewer: `cave_qa`, independent of level/scenery authors and renderer integrator. TASK07 has Product Owner approval. This review covers Cave31-40, chapter-four scenery and opt-in warning feedback. It grants no release, deployment or TASK09 authorization.

## Verdict

**PASS — TASK08 acceptance evidence is complete.** Independent simulation, evidence, reset, timing, causal-mechanism, protected-file, scenery, warning, native desktop/mobile and final campaign browser checks pass. Product Owner approval remains required; this verdict does not authorize TASK09 or release.

## Scope and evidence

Read root/Lever AGENTS, ORCHESTRATOR, TASK08, QA reviewer, workflow state, repository requirements, prior QA, actual physics/mechanics, authoring script, final configs/evidence, protected baseline and art/warning tests. Reviewer writes only `test/spider-cave-levels.test.mjs` and this report. No runtime implementation, production data, account, schema, deployment or commit operation was performed by reviewer.

| Acceptance | Independent verification | Verdict |
|---|---|---|
| Ten distinct valid puzzles |31-40 validate, chapter4/cave-v2, three stars and20seconds. All references execute accepted real inputs and win3stars before20seconds | PASS |
| Replayable solution evidence | All ten `cave-design.json` initial configs deep-equal source; actual trace/timestamps, terminal ticks/time/stars/events and every recorded adverse/mechanism/timing probe independently rerun and match | PASS |
| Reset/timing | Actual restart restores every mutable field and reproduces terminal state. All2210 delay/final-offset cases and459 independent finale-jitter cases accept inputs and win3stars with required events | PASS |
| Causal mechanisms | Omitted actions prevent3stars. Portal removal,34 rotation removal,36/40 disabled gravity,31/40 frozen target and32 frozen anchor prevent reference3stars.35 actual falling-rock contact loses;37 expiry is automatic;38 unsafe gap phase causes hazard loss;39 stars expire and delayed input misses3stars | PASS |
| Warning feedback | Opt-in simulation-time amber/red countdown markers, pause/reset/reuse/disposal and zero simulation mutation tested;35/37 configs have1second warnings | PASS |
| Cave scenery | Opaque bounded cached Three.js batches outside complete actor clearance; deterministic rebuild and resource disposal, no collision/input/loop ownership | PASS |
| Protected content |58 strict LF-normalized hashes unchanged; prechange renderer hash retained separately for scoped visual extension. All50 historical unflagged initial renderer fingerprints match;41-50 historical configs/replays intact | PASS |
| Native desktop/mobile | Final10 mouse1440x900 and10 CDP touch390x844 wins have3stars, empty errors and40-to41 continuation. All20 complete configs match final source; independent accepted-input replay of actual native traces matches terminal state/stars/end tick | PASS |
| Campaign/browser | Final desktop50/150stars and mobile9/27stars, empty errors, lazy chapters and unchanged reference-mode progress. All59 recorded terminal ticks/stars independently match actual final-source simulation | PASS |
| Progress regression | Actual mouse replay earns2stars while stored best3/unlock27 persist across reload; empty errors | PASS |
| Full regression/build | Final348/348 tests pass and build completes | PASS |

## Checks and interpretation

- `node --test --test-isolation=none test/spider-cave-levels.test.mjs`: **10/10 PASS**, zero failed/skipped/cancelled,4967.4971ms on final authored configs/evidence.
- Independent scoped art/warning run: **6/6 PASS**, zero failed/skipped/cancelled,782.8249ms.
- Final `npm test`: **348/348 PASS**, zero failed/skipped/cancelled,46300.4897ms after final level40 spacing refinement and its guard. Full stdout is `reports/spider-task-08/tests.log`. Generic historical mechanic fixtures now use frozen legacy data, retaining their old behavior checks; old task preservation boundaries stop at the currently authorized Cave chapter. Current all50 reference checks and dedicated Cave causal tests remain.
- Every level: initial delay0..16 crossed with final-action offset-6..6,221 cases each. All2210 runs accept inputs, win3stars and emit required events. Finale40:17 initial delays crossed with independent-6/0/+6 offsets on three actions,459 cases; all pass. Evidence timing cases are also independently rerun and compared.
- Actual restart fingerprint covers state/tick/cuts/events/trace/result/loss/gravity/capture order/bodies/ropes/objects/stars/targets, including portal cooldown, timed-star visibility and automatic rope state.
-35 uses a fragile support that automatically drops an actual FallingRock. Delaying its break to3.2seconds causes the reference release to collide with the rock and lose with `rock`.37 requires automatic fragile-rope expiry; it is a `ropeBreak` event, excluded from player trace/cut count. Both use the existing engine timer.
-34's portal velocity rotation is physically necessary for the reference route.40 requires actual portal passage, gravity inversion and a moving spider; freezing target motion prevents reference3stars. No engine event or physics equation was added for these levels.
-39's three configured star windows close in actual simulation time. Reference collects all three;210tick delayed input produces expiration events and at least one expired/uncollected star.
- Independently checked final `input-results.json`: both mode counts are10, empty errors,40-to41 continuation; all20 full configs deep-equal final source. Every actual trace independently replays through the simulation with every input accepted, reproducing3stars/state/tick. An initial40 native failure exposed two anchors only0.1units apart; final opposite-side placement preserves physical route, spaces every anchor pair at least0.6units apart and has a dedicated regression assertion.
- Final evidence continuation independently reread `browser-audit.mjs`, `browser-test.log` and `browser/browser-solutions.json`: desktop IDs1-50 and mobile IDs1/11/21/31/35/37/40/41/50 all have3stars and no errors. Replayed all59 references against current source and matched every recorded terminal tick/star result; reran all20 native actual traces and deep-compared full configs against current source. All inputs accepted and terminal ticks/states/3stars matched. Browser harness asserts no overflow, final map total, lazy chapter loading and unchanged saved progress; these are harness checks, not physical-device certification.
- Visually inspected final desktop/mobile35 and37 screenshots in `browser/`: amber warning ropes, triangular markers and countdown beads are visible with gameplay actors and HUD clear. Mobile developer controls partially overlap the instructional hint in this developer-mode capture; warning indicators and gameplay remain unobstructed. Color urgency, pause/reset and lifecycle behavior are established by the warning tests, not by a single still image.
- Independently checked `progress-results.json` and its harness: actual mouse replay earns2stars while existing best3/unlock27 persist before and after reload, with empty errors. Guests isolate account state and score submissions are blocked.
- Brief rope/object/action counts are design targets.31-34/36/38/39 use two meaningful player cuts;37 uses two manual cuts plus automatic expiry;40 combines three manual cuts and four mechanism objects. Extra meaningless inputs are not needed solely to reach a suggested count.
- `git diff --check`: PASS, line-ending notices only.
- Reviewed completed `npm run build:house` log: house6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes. Reviewer did not repeat the asset-writing build. No lint/typecheck scripts exist.

## Limits

Finite timing probes do not certify human difficulty or every possible gesture. Offline trajectory fitting emits fixed data; runtime outcomes still use actual physics. Physical-device FPS/GPU/memory, human balancing, live Google/Supabase hydration/account merge and production leaderboards remain NOT VERIFIED. API/SQL checks use isolated fixtures. Currentv2 remains unreleased; protect/version it before publication or changes to released content. No production writes, commit or deployment occurred.
