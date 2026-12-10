# TASK 02 — Independent QA Review

Date: 2026-12-09. Reviewer: native `qa_reviewer`, independent from the implementation Orchestrator. Branch `feature/spider-level-upgrade`; baseline `32cffce`. Prerequisite: TASK01 approved by Product Owner. TASK03 not authorized by this review.

## Scope / assumptions

Read Lever task02, QA-REVIEWER, approved audit/plan, LEVEL_SCHEMA, task-02-report and workflow state. Reviewed current schema/catalog/simulation/lifecycle diff, frozen historical verifier, server import and three new test files. Only this QA report is written by Reviewer; no gameplay changes, approval, commit, deploy or production data operation.

## Acceptance checklist

| Criterion | Evidence and independent verification | Verdict |
|---|---|---|
| Versioned data-driven contract covering level/chapter/difficulty/time/gravity/actors/ropes/stars/objects/win/fail/reference solution | `level-schema.js` adapts detached legacy configs and validates schemaVersion1, canonical geometry, finite nested values, IDs/refs/types, activation cycles, target/capture ordering and action targets/order. Unsupported time/win semantics fail closed. Existing simulator/renderer separation retained | PASS |
| All 50 migrated configurations valid | Schema tests validate all50 and JSON roundtrip; independent comparison against `git show 32cffce:.../levels/NN.js` confirms normalized current config equals detached normalization of every original raw module | PASS |
| Baseline gameplay unchanged | Compatibility test compares tick, cuts, bodies, ropes, objects, stars, targets, trace, result, captureOrder and lossReason against frozen v1 for all50, plus restart. Physics diff removes inline validator and adds pre-reset normalization only; movement/collision equations unchanged | PASS |
| Historical/pending v1 replay remains valid | Frozen engine/physics source independently matches Git32cffce exactly after the provenance-comment line and LF normalization; all50 frozen data objects independently equal original Git configs. Server imports frozen engine. API fixture checks replay-calculated3stars instead of forged score, idempotent duplicate and one ranking entry; mutation-isolation test confirms mutable campaign cannot affect historical replay | PASS |
| Load/reset/restart/next supported safely | Invalid reset/load checked before replacing state; detached JSON accepted; async next advances only won non-final levels into Ready, tests duplicate calls, stale completion and 10→11 chapter boundary. Existing UI next/start/progress flow preserved | PASS |
| Data edits require no engine edits | Tests move valid canonical actor/anchor data and observe simulation changes; editor browser evidence records3star solution, verifies, exports/imports, drags geometry, connects anchor and invalidates stale proof after edit | PASS |
| No player-progress loss or collateral game changes | Authored50 files, chapter files, game.js, progress keys, leaderboard SQL, migrations and other games have no diff. Browser reference keeps seeded progress untouched; real-input guest fixtures retain unlock2 and unlock11. Full regression tests pass. This is source/isolated-test evidence, not production data inspection | PASS |

## Tests actually run by Reviewer

`npm test` with child-process execution allowed: **263/263 PASS**, 0 failed, approximately 8.77 seconds. Includes all existing game regressions, new schema/lifecycle/50-level compatibility and isolated database/API fixtures.

Initial restricted-sandbox run produced **262 PASS / 1 FAIL** solely because `spawnSync node.exe` in the historical-mutation child-process test was denied with EPERM. Retried the same command with authorized process execution; all263 passed. No source change was made to suppress that test or its assertion.

Independent read-only inline Node verification also passed:

- Read all50 original authored configs directly from Git32cffce, compared them to frozen-v1 snapshot and to normalized current catalog.
- Compared both frozen engine and physics source to actual original Git source, independently of the new provenance hash file.
- Verified current50-level replay result JSON has3stars, serverReplay, deterministicRepeat and reset evidence for each level.
- Checked browser JSON desktop50/mobile6 results and editor result flags/errors. These checks do not rerun the browser; browser executions were performed by Orchestrator and reviewed below.

`git diff --check`: PASS (line-ending warnings only, no whitespace errors). Tracked runtime diff is limited to `public/spider/adventure-catalog.js`, `engine.js`, `physics.js` and the Spider historical import in `server.mjs`; new runtime modules are schema and frozen-v1 files. Pre-existing/unrelated untracked reports and skills are outside this task. No meaningful gate.js change is introduced by TASK02.

## Browser / build evidence reviewed

Orchestrator-run `npm run build:house` passed; this reviewer did not independently rerun the build. No lint/typecheck npm scripts exist, so these are unavailable rather than passed.

- `reports/spider-task-02/browser/browser-solutions.json`: Chrome desktop1440×900 all50 real reference simulations /150stars; mobile390×844 samples1/11/21/31/41/50 /18stars. Both preserve seeded developer progress and report no errors. Reference harness collects page/console errors and checks no overflow/lazy chapter loading. Visually inspected mobile level50 screenshot; actors and timer render in the existing scene.
- `reports/spider-task-02/input/input-results.json`: actual CDP touch swipe wins1 with3stars/unlock2; actual mouse wins10, advances11 with chapter transition, unlock11 and paused clock frozen. Touch pageerror list empty; mouse harness has no independent console collector, so no blanket mouse-console claim is made.
- `reports/spider-task-02/editor/editor-results.json`: record, threeStarVerification, importExport, drag, anchorConnection, invalidatedVerificationAfterEdit, developerGate and progressUntouched true; errors empty. Editor is local-only and writes neither source levels nor player progress.

Browser checks use guest fixtures in isolated browser storage; score POSTs are blocked where configured. Database/API tests use isolated test fixtures, not production accounts or Supabase data.

## Findings / limitations

No blocker found within TASK02 acceptance. Current rules remain v1 because normalized campaign behavior is identical; **before changing physics or level behavior in later tasks, introduce separately approved new rules/catalog and define leaderboard/progress continuity**. Frozen-v1 source/config must not be edited for new content.

Zero-star leaderboard exclusion, cross-device map hydration/account merge, authoritative unlock checks, first-action timer, shallow baseline difficulty and missing future mechanics remain explicit audit decisions, not silently fixed here. Schema validation does not prove solvability or general anti-cheat security; only actual replays supply win evidence.

Live OAuth/Supabase production validation, account switching/merge, physical mobile FPS/GPU/memory, 20-cycle scene stress and human balancing remain NOT VERIFIED. No assertion of production release readiness is made.

## Verdict / next action

**QA verdict: PASS — TASK 02 Data-driven Level Engine only.** All task acceptance criteria have source, engine/API and browser evidence with limitations stated. No implementation correction is required by this reviewer.

Orchestrator should finalize task report/progress indexes and mark TASK02 WAITING_APPROVAL. Wait for Product Owner `APPROVE TASK 02` or `REVISE TASK 02`. Reviewer does not approve task progression or start TASK03.
