# TASK05 — Independent QA review

Date: 2026-12-10. Reviewer: `qa_garden`, independent of implementation. Branch `feature/spider-level-upgrade`, baseline `32cffce`. TASK04 is PO-approved. This verdict covers Garden01–10, chapter-one scenery and the explicitly approved retained-progress/merged-ranking continuity work; it does not approve a release or TASK06.

## Scope reviewed

Read Lever/AGENTS.md, ORCHESTRATOR.md, agents/05-green-garden.md, agents/QA-REVIEWER.md, workflow state, task05 implementation report and approved task04 QA. Reviewed Garden data, evidence and authoring approach, scenery, current/legacy rules dispatch, leaderboard SQL, adapted fixture tests and new Garden/campaign/art tests. Reviewer changed this report only. No production, account, schema, deployment or commit operation was performed.

## Acceptance checklist

| Criterion | Evidence and assessment | Verdict |
|---|---|---|
| Ten valid, distinct Garden puzzles | Current configs validate with ten distinct layouts, 1–3 ropes/actions, at most one obstacle in these designs, three stars and 20 seconds. Designs cover straight drop, release order, swing, high star, leaf detour, direction choice, elastic rope, spikes, three ropes and combined finale | PASS |
| Actual winning/three-star replay with initial state and timestamps | `garden-design.json` contains raw initial configs and tick/second input traces; tests compare them to current source and actual simulation output. Ten reference wins finish in 44–170 ticks (about .73–2.84s), earning all30 stars | PASS |
| Deterministic reset and timing | Full suite exercises deterministic repeat and twenty final-cut variants at ±6 ticks. Reviewer additionally restarted every current Garden game and reapplied its actions; all10 reproduce bodies, ropes, objects, stars, targets, trace, events, result, cuts and time exactly, with20 seconds and empty trace restored before replay | PASS |
| Actual mechanics and retained swipe interaction | Wrong order loses intended star outcome; high star is above initial prey; wrong direct release hits level05 leaf; elastic events occur07/10; direct drops08/10 lose to real hazards. Actual mouse/CDP touch harness solves every Garden level through existing hitboxes rather than injecting reference cuts | PASS |
| PC/mobile and chapter transition | Reviewed real-input results: desktop1440×900 all10 and touch390×844 all10 win3stars, no console/page errors; next from10 enters11. Full browser reference regression solves50 desktop and6 mobile chapter samples, retains progress and reports no overflow/errors | PASS |
| Chapter-one Three.js environment without interaction interference | Scenery uses existing art cache/batching, owns no colliders/input/renderer/loop, remains behind/outside tested central gesture volume. Art tests verify bounded mesh batches, shared caches and cleanup. Actual gameplay screenshot shows low-poly garden, clear rope/star/actor area and preserved UI | PASS |
| Chapters11–50 and immutable historical v1 | Independent `git diff 32cffce -- public/spider/levels/11.js ... 50.js` is empty. Compatibility suite hashes frozen engine/physics and all50 configs against provenance, matches original physics and verifies historical replay stays independent of mutable current data. All50 current and50 historical witnesses validate | PASS |
| Retain IDs, local progress, best stars and unlocks | Game/level IDs and existing browser save key retained. Reviewed isolated legacy fixture: unlocked27, level7 best3; actual mouse replay earns2, stored best remains3/unlock27 and full seeded save survives reload unchanged | PASS |
| Correct v1/v2 verification and approved merged ranking | Server recognizes both versions for validation, score projection and perfect handling; current client usesv2. Authenticated fixture tests replay both versions, ignore forged score, preserve perfect result and deduplicate repeated submissions. PostgreSQL fixture ranks once per user/level across versions by best stars and original attainment; explicitv1 query remains historical. No record rewrite/migration | PASS |

## Actual independent verification

- `npm test` run independently with required process permission: **307/307 PASS**,0 failed/skipped/cancelled, duration10094.9809ms. Includes API/SQL, immutable-v1, current Garden, generic physics, all-game regressions and scenery tests.
- Additional read-only reset/replay probe: **10/10 current Garden full state matches**, as described above. It also parsed completed `browser/browser-solutions.json`:50 desktop and6 mobile wins, every sample3stars, progress untouched/lazy loading true, errors empty.
- `git diff --check`: PASS (line-ending notices only). Chapters11–50 have no baseline diff. Existing non-Task05 changes were not edited by reviewer.
- Reviewed completed `reports/spider-task-05/build.log`: house/vendor/arena build completed (House6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes). Reviewer did not rerun the asset-writing build. No lint/typecheck scripts exist; neither is claimed PASS.

Generic physics tests deliberately use historical explicit layouts when checking their original geometry semantics; no assertions were removed. Fresh Garden tests cover current content, evidence matching, variants and distinct mechanics. Auth/API tests use an isolated test database and fake provider, not live Google/Supabase.

## Browser and visual evidence

Reviewed harness source alongside `input-results.json`, `progress-results.json` and `browser/browser-solutions.json`. Input harness uses real Playwright mouse strokes and Chrome CDP touch events projected through the actual scene bounds; reference-regression harness instead uses developer reference playback. These are separate forms of evidence, not human solves. Browser sessions are isolated guests with score submission blocked.

Visually inspected `browser/desktop-chapter-1-level-1.png` and `screens/touch-win-10.png`. The former is actual in-game garden scenery with existing HUD and developer replay strip; the latter shows mobile level10 three-star chapter completion and usable continuation controls. Art clearance/lifecycle assertions and successful real swipes support noninterference beyond screenshot appearance. Browser regression scene statistics are snapshots, not device performance certification.

## Limits and carried risks

The ±100ms final-cut tolerance is measured evidence, not human balancing certification; ±200ms is not uniformly successful. Not every rope timing combination was explored. Level05 leaf physically blocks the wrong drop but is not proven indispensable to every win. Level07 replacing the elastic config with rigid can still achieve3stars; its elastic event and early-cut star difference are verified, not strict physical necessity. Level10 rigid mutation cannot get3stars. Targets/stars are fixed runtime data; offline trajectory fitting is not runtime result fabrication.

Physical-device GPU/FPS/memory, human difficulty, live Google login/Supabase/cloud hydration/account merge and production leaderboards remain NOT VERIFIED. Known zero-star aggregation policy, authoritative unlocks and first-action timer behavior stay as audited and are outside this task. v2 is unreleased; protect/version it before publication or subsequent changes to released content.

## Verdict

**QA PASS — TASK05 within the stated scope.** Mandatory acceptance has source, actual simulation, reset, input/progress and browser evidence. No implementation blocker found.

Orchestrator should finalize task report/indexes (the browser audit entry is still written as in progress despite completed evidence), set WAITING_APPROVAL and await Product Owner `APPROVE TASK05` or `REVISE TASK05`. This review grants no approval, deployment or TASK06 authorization.
