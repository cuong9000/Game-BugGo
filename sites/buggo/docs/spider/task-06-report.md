# TASK 06 — Rừng nấm 11–20

Date: 2026-12-10. Branch: `feature/spider-level-upgrade`. TASK05 approved by Product Owner. TASK07 not authorized. No commit, deploy or production data operation.

## Implemented

- Ten chapter-two puzzles: bounce, consecutive bounces, horizontal/reversing wind, bubble lift, spikes, moving mushroom, leaf gap, opposing winds and combined finale. Two ropes each, one to three mechanisms/obstacles, two or three actions, three stars and 20 seconds.
- Fixed source configs with real three-star solutions and full initial state, timestamps, physics events, negative probes and deterministic restart evidence. Offline authoring only; runtime goals remain fixed.
- Distinct lavender/teal forest scenery, side mushrooms/ferns and stationary spores; cached and batched, central gameplay plane unobstructed. No new renderer, loop, collider or lights.
- Sandbox mechanism examples now import their established frozen-v1 fixtures instead of mutable campaign levels. This preserves the developer examples when chapter content is redesigned.
- Tests that previously asserted chapters2–5 unchanged now protect chapters3–5, with dedicated new Forest tests. Garden data/scenery, engine, server and ranking are checked against the preTASK06 normalized-LF SHA256 baseline; all historical replay content is preserved.

## Files

Runtime: `public/spider/levels/11.js`–`20.js`, `public/spider/environments/forest.js`, new `public/spider/forest-scenery.js`, `public/spider/sandbox-levels.js`.

Authoring/evidence: `scripts/author-forest-chapter.mjs`, `reports/spider-task-06/forest-design.json`, protected-file `baseline.json`, browser/input/progress harnesses, logs and screenshots in the same report directory.

Tests: new `test/spider-forest-art.test.mjs`, `test/spider-forest-levels.test.mjs`; adapted chapter-boundary assertions in `spider-level-compatibility`, `spider-garden-levels` and `spider-garden-art` tests. Existing assertions remain covered by protected baselines or dedicated Forest tests.

Docs: `FOREST_LEVELS.md`, this report, independent QA report, `WORKFLOW_STATE.md`, `TASKS.md`, `CHANGELOG.md`.

## Validation

- Offline exact references:10/10 three-star wins in0.83–2.87simulation seconds, repeat/restart equal, final action ±6ticks three stars. Native browser testing found overly narrow timing in13,14,19,20; fixed level data, then reran timing probes. Level13's wind zone starts below the hanging fly;14 has refitted stars;19 has revised fixed fan zones/target/stars;20 pops earlier and has refitted target/stars. Physics equations are unchanged.
- Independent `npm test`:319/319 PASS,0 failed/skipped/cancelled,11.00s. Forest-specific tests include442 latency cases for13/14 (delay0–16ticks, final action−6..+6),39 for19 (delay0–12, final−6/0/+6) and72 independent corner cases for20 (delay0–8, each action±6). Required mechanism events and accepted inputs are verified. Full suite includes all-game/API regressions and legacy/current replay coverage.
- Authoring script also records19,773 successful20 combinations: delay0–8 plus every integer independent action offset−6..+6; all earn3stars and perform bubble capture/pop, wind and bounce, finishing152–203ticks. These are bounded measurements, not universal difficulty claims.
- Build: `npm run build:house` PASS; House6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes. No lint/typecheck scripts exist.
- Legacy progress browser check PASS: existing unlock27 and best3 remain after a real two-star replay and reload. Isolated guest; no score POST.
- Final native input: all10 desktop mouse and all10 Chrome CDP touch runs won3stars, then continued from20 to21 with no console/page errors. `input-results.json` stores each actual trace and full normalized config; all20 configs independently deep-equal the final source. Screenshots: `screens/mouse-11.png`–`mouse-20.png`, `touch-11.png`–`touch-20.png`. Harness only reads the live puzzle to aim gestures; it never cuts/pops via engine calls or changes simulation state.
- Final reference-browser regression PASS: desktop1440×900 all50 levels/150stars; mobile390×844 levels1/11/21/31/41/50,18stars. Lazy chapter loading, unchanged fixture progress, no viewport overflow and no console/page errors. `browser/browser-solutions.json`, `browser-test.log` and chapter screenshots record the final rerun. This uses developer reference playback, separately from real mouse/touch evidence.
- `git diff --check` PASS. Build-generated files have no meaningful Git diff; no source changes were made to other mini games by TASK06.
- Independent reviewer: **QA PASS within TASK06**. Reviewer independently reran319tests, compared every native config and replayed all20 actual input traces, checked final50desktop/6mobile reference results and inspected screenshots. See `task-06-qa-report.md`.

## Design limits

Level14 uses two moving opposite wind zones so the fly experiences both signs of net horizontal force;19 uses static zones. Both fans act physically in19 but neither is necessarily indispensable to the reference solution. Level18's wrong immediate release contacts the left leaf and times out. These probes are reported honestly rather than claiming every object is required for every possible route.

All browser QA contexts use isolated guest saves, stub account responses and block score submission. API/unit tests use isolated fixtures. Live Google/Supabase production, physical-device GPU/FPS and human balancing are not verified here. No production migration or data rewrite occurs. Current v2 is an unreleased development campaign; preserve/freeze its content before release.

Observed pre-fix native failures are retained in `reports/spider-task-06/input-findings.json`; final accepted runs use the fixed configs. Renderer statistics in the browser log are one end-of-run snapshot, not FPS/GPU-memory certification.

Status: **WAITING_APPROVAL**. Await Product Owner `APPROVE TASK06` or `REVISE TASK06`; TASK07 has not started. Local BugGO remains available at `http://127.0.0.1:4173/`.
