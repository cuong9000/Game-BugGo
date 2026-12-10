# TASK07 — Nhà kho bỏ hoang 21–30

Date:2026-12-10. Branch:`feature/spider-level-upgrade`. Product Owner approved TASK06. TASK08 has not started. No commit, deploy, migration or production data operation.

## Implemented

- Ten distinct fixed layouts matching the warehouse brief: weight-linked pulley, pressure switch/door, hanging rock, scale contact, rotating gap, electrical cycle, two-switch access chain, conveyor/swing, rock-switch-door and combined finale. Three stars/20seconds, existing IDs and current unreleasedv2. Per-layout gravity4.8 gives time to observe causal sequences; no global physics equation is changed.
- Existing mechanics only. Level27 orders physical switch contacts with an access gate;24 uses actual weight contact rather than a new numeric mass threshold;21 uses existing `linkWeight` bar movement. No new engine/state/persistence system.
- Three.js warehouse backdrop:185 instances/17 batches, cached materials/geometries, warm wood/dusty teal, shelving/crates/cobwebs. No new renderer, loop, input, collider or light; central gameplay plane remains clear.
- Visual audit found the original gear disc did not show25's rectangular rotating hazard span. Added an explicit warehouse-only renderer option and metadata on those two gears. The visible bar now matches collider width/height and actual angle. All unflagged gear rendering remains the original branch; no collision or timing change.
- Retained all prior tests; adjusted chapter preservation assertions from21–50 to31–50 because21–30 are now authorized redesigns. Generic old-index mechanism/schema fixtures now use frozen legacy data, retaining those checks while dedicated warehouse tests cover the new campaign.

## Files

Runtime data:`public/spider/levels/21.js`–`30.js`.

Art:`public/spider/environments/warehouse.js`, new `warehouse-scenery.js`; the opt-in gear model in `public/spider/game-objects.js`.

Authoring/evidence:`scripts/author-warehouse-chapter.mjs`, `reports/spider-task-07/warehouse-design.json`,57-file normalized-LF `baseline.json`, browser/native/progress harnesses and screenshots/logs in the same report directory.

Tests:new `spider-warehouse-levels`, `spider-warehouse-art`, `spider-warehouse-rotor`; updated preservation boundaries in `spider-level-compatibility`, Garden/Forest data/art tests; stable legacy fixtures in `spider-level-schema`, `spider-mechanics`, `spider-web`.

Docs:this report, independent QA report, `WAREHOUSE_LEVELS.md`, workflow, upgrade-plan status, TASKS and CHANGELOG.

## Validation

- Authoring:10 exact3star wins, deterministic reset;2,210/2,210 delay/final-offset replays;729/729 independent finale timing cases with required mechanisms. Complete fixed initial state, accepted input ticks/seconds and adverse probes saved. Reference durations1.63–4.05simulation seconds.
- Skipping any reference cut loses. Disabling weight link/switch activation/conveyor speed loses in the reported probes. Frozen closed gears25 and unsafe electrical phases26/30 cause real hazard losses.
- `npm run build:house` PASS: House6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes. No lint/typecheck scripts exist.
- Final `npm test`:332/332 PASS,0 failed/skipped/cancelled,32.95s. Independent reviewer ran the full suite and added actual weight-to-switch contact checks. All57 protected normalized-LF hashes match; approved01–20,31–50 and continuity modules remain unchanged. Two scoped rotor tests check exact visual dimensions, simulation angle, reused geometry and restoration of default gear models across reset.
- Final native mouse/touch:all10 desktop1440×900 and all10 mobile390×844 runs won3stars, with no console/page errors and transition30→31. `input-results.json` stores full final configs and actual accepted traces; both parent and independent QA matched all20 configs to final source. Reviewer replayed all20 actual traces with identical terminal state,stars,tick. Screenshots in `screens/`.
- Legacy progress browser check PASS: seeded unlock27/best3 retained after a real two-star replay and reload; no browser errors. `progress-results.json`.
- `git diff --check` PASS. Build-generated files have no meaningful Git diff. Final active25 screenshot shows full-width rotor bars and a readable gap; mobile30 screenshot shows three-star chapter completion.
- Final reference-browser regression PASS:desktop1440×900 all50 levels/150stars; mobile390×844 levels1/11/21/31/41/50,18stars. Lazy chapter imports, unchanged fixture progress, no overflow or console/page errors. `browser/browser-solutions.json`, `browser-test.log` and chapter screenshots. These developer-reference runs are separate from the native mouse/touch evidence.
- Independent reviewer:**QA PASS within TASK07**. Reviewer ran332tests, checked57 protected hashes, replayed all20 native traces, matched final50desktop/6mobile reference ticks/results and inspected scenery/rotor/completion screenshots. See `task-07-qa-report.md`.

## Limits

Layouts22,25,26,28 need only two cuts; additional gestures are not invented to meet a numerical guideline. Levels21,23,25 also allow an all-at-zero three-star route, while28's immediate/reversed route earns2stars. Level27 ensures contact order, not a unique cut order. See `WAREHOUSE_LEVELS.md` and exact evidence for these distinctions.

Browser QA uses isolated guest saves, stub account responses and blocked score submissions. API/SQL tests use isolated fixtures. Live Google/Supabase/cloud hydration, human balancing and physical-device FPS/GPU/memory are not verified. No production data or other mini-game source is changed. Frozenv1 and current unreleasedv2 continuity are preserved; freeze/version content before publication.

Renderer statistics in the browser output are end-of-run snapshots, not FPS/GPU-memory certification. Local server was restarted after final data stabilization to avoid retaining an older chapter import in the replay validator cache.

Status:**WAITING_APPROVAL**. Await Product Owner `APPROVE TASK07` or `REVISE TASK07`; TASK08 has not started. Local BugGO is available at `http://127.0.0.1:4173/`.
