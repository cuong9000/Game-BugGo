# Task 02 report — Data-driven Level Engine

Date: 2026-12-09. Branch `feature/spider-level-upgrade`; baseline `32cffce`. Prerequisite: TASK01 QA PASS + Product Owner `APPROVE TASK 01` received in this conversation. TASK03 remains pending.

## Scope / assumptions

Extend the already data-driven Spider engine instead of replacing it. Retain click/touch swipe, physics equations, 20-second timer starting on Chơi ngay, win/stars, difficulty labels, level IDs and local/online progression. No level redesign, new mechanic, storage migration, production data write, commit or deployment. Approved audit risks outside this task remain explicitly unresolved.

## Files changed / created

| Area | Files |
|---|---|
| Schema boundary | New `public/spider/level-schema.js`; updated `adventure-catalog.js`, `physics.js` (validator import/reset boundary only) |
| Lifecycle | `public/spider/engine.js`: async guarded `next()` using existing lazy chapter loader |
| Historical validation | New `public/spider/legacy-v1/{engine,physics,levels}.js`; `server.mjs` changes only Spider import to frozen historical verifier |
| Tests | New `test/spider-level-schema.test.mjs`, `spider-level-compatibility.test.mjs`, `spider-level-api.test.mjs` |
| Docs/progress | `docs/spider/LEVEL_SCHEMA.md`, this report, QA report, WORKFLOW_STATE, TASKS, CHANGELOG and UPGRADE_PLAN approval note |
| Evidence | `reports/spider-task-02/`: 50-level replay JSON, frozen-source/config provenance, actual test/build logs, browser/input/editor harnesses, results and screenshots |

The fifty authored `levels/NN.js` modules and chapter order are unchanged. No runtime/UI files of another game, account logic, SQL migration, leaderboard query or localStorage key changed. Pre-existing user work outside this scope is preserved.

## Implementation summary

1. Introduced schemaVersion1, chapter/difficulty/timeLimit and explicit supported win/fail metadata. Detached normalization adapts old files; catalog validates all ten chapter entries before publication, keeps lazy cache/retry behavior. Strict versioned data cannot silently downgrade to legacy.
2. Extended validation for finite nested numbers, IDs, dimensions, references, target/capture ordering, supported rope/body/object types, automatic-anchor generated IDs, activation cycles and ordered irreversible reference actions. Existing editor-facing validator imports remain compatible. Informational preview aliases may lag canonical geometry while editing.
3. Simulation validates before mutating reset/load state; JSON roundtrip retains results, tick/trace and bodies. Data-only valid edits affect simulation without modifying engine code. Unsupported time/win semantics reject rather than claim they are configurable.
4. `await next()` loads chapter boundaries, advances a won level to Ready, rejects non-won/final and guards duplicate/stale completions after load/reset. UI's current Next behavior is retained.
5. Frozen v1 simulation and exact fifty raw configs from Git32cffce are independent of current campaign. Server validates existing/pending v1 rounds there. Current client/ranking rules stay v1 because behavior is unchanged; no new v2 campaign or ranking split is introduced. Source/config fingerprints and golden comparisons protect the historical verifier.

## Decisions needing PO approval later

Before TASK03 changes physical behavior or TASK05 redesigns content, choose new rules/catalog version and legacy leaderboard/progress continuity, keeping v1 unchanged. Zero-star SQL exclusion, cloud unlock hydration/account merge, authority and first-action timer remain decisions for their scheduled scope; not silently fixed here.

## Test commands and actual results

| Command | Result |
|---|---|
| `npm test` | PASS: 263/263, 0 failed, ~8.56s; includes all games and isolated PostgreSQL/OAuth fixture API tests |
| `npm run build:house` | PASS: House6765KB/gzip2459KB; Evolution1117KB/gzip463KB; arena65694 bytes |
| `node reports/spider-task-02/replay-levels.mjs` | PASS: all50 normalized configurations validate and win3stars; 150stars; repeated/reset/server comparisons; 160 narrow timing probes; elapsed0.533–3.600s |
| New compatibility tests | Exact same tick/cuts/bodies/ropes/objects/stars/targets/trace/result/captureOrder/lossReason versus frozen v1 across50 levels; restart matches. Async Next duplicate/stale/chapter-boundary checks pass |
| New API fixture | Pending v1 round stores replay-calculated3stars despite forged client score, duplicate submission idempotent, one leaderboard row/level. Historical verifier independence from mutable campaign proven in isolated mutation probe |
| `node reports/spider-task-02/browser-audit.mjs` | PASS: desktop1440×900 all50 reference wins/150stars; mobile390×844 levels1/11/21/31/41/50 wins/18stars; lazy loading, unchanged seeded progress, no console/page errors or overflow |
| `node reports/spider-task-02/input-audit.mjs` | PASS: real CDP touch Level1→unlock2/3stars; real mouse Level10→11/3stars, pauseFrozen and resume |
| `node reports/spider-task-02/editor-audit.mjs` | PASS: record/verify3stars, JSON export/import/reference, drag, add anchor, invalidated stale proof, developer gate and unchanged progress; no console/page errors |
| Lint/typecheck | No scripts defined; unavailable, not claimed PASS |

Initial full run exposed test-fixture interference: a deliberately mutated global catalog overlapped other files under `--test-isolation=none`. Isolated the mutation probe in a child Node process and removed shared mutation from the API fixture; rerun263/263 passed. No gameplay equation was changed to resolve it.

## Level replay evidence

`reports/spider-task-02/level-results.json` stores full normalized initial state, SHA256, timestamped inputs and real outcomes for every level. `legacy-provenance.json` contains raw fifty-level fingerprints and frozen engine/physics hashes from32cffce. Compatibility tests compare simulation fields instead of merely trusting proof metadata. Original TASK01 report/evidence remain unchanged.

## Not tested / limitations

No live Google OAuth or Supabase production validation, account merge/cloud hydration or data migration. Physical-device FPS/memory/stress and human balancing remain NOT VERIFIED. Validation is an authoring/load boundary, not proof of solvability or an anti-cheat claim. All50 layouts/solutions remain baseline, including known zero-input Level35 and one-input references; TASK02 does not redesign them.

## Manual acceptance

Use local `/` to enter Spider, view map, start/swipe/pause/retry/advance and reload with existing progress; IDs and best stars should remain. Local-only `/spider/editor.html?dev=1` supports export/import/verify; malformed config should fail without replacing the current puzzle. Read LEVEL_SCHEMA before authoring; retain legacy-v1 files unchanged.

- QA verdict: **PASS — TASK 02 only**, independent Reviewer reran263/263 tests and verified current/frozen50 configurations against actual Git32cffce, plus browser/input/editor evidence. See `task-02-qa-report.md`. One restricted test attempt could not spawn Node (EPERM); rerun with process execution allowed passed. No gameplay fix was needed for that environment restriction.
- Next action: **WAITING_APPROVAL**; await `APPROVE TASK 02` / `REVISE TASK 02` per Lever/ORCHESTRATOR before TASK03. No commit/deploy/production write performed.
