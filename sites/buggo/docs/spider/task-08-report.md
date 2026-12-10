# TASK08 — Hang động tơ nhện 31–40

Date:2026-12-10. Branch:`feature/spider-level-upgrade`. Product Owner approved TASK07. TASK09 has not started. No commit, deploy, migration or production data operation.

## Implemented

- Ten distinct fixed layouts: moving spider, moving anchor, portal, redirected portal exit, warned falling rock, gravity flip, warned automatic rope break, moving narrow gap, expiring stars and combined finale. Existing three-star/20second rules, IDs and unreleasedv2 preserved. Existing deterministic movement, collisions and portal/gravity mechanics reused without changing equations.
- Missing rock/rope anticipation implemented as an explicit cave-only renderer option. Amber/red threads, warning triangles and countdown beads use actual simulation time and rope expiry; pause/restart/reduced-motion behavior is covered.35 releases its rock automatically at1.2s after a1s warning;37's main rope breaks at2.1s with1s warning. No engine events, extra clock, renderer or collision effect.
- New cached/batched Three.js cave scenery: lavender/slate rocks, teal crystals and recessed corner webs;133 instances/21 batches. Clear actor volume and shared resource cleanup tested.
- Native testing found40's two left anchors were only0.1world units apart, so a swipe cut both. Moved only the third anchor to the opposite side, keeping slack length and physical reference path; all three anchors are now0.9+apart. Other nine configs remained byte-identical. No input tolerance or gameplay rule change.
- Updated preservation boundaries to unchanged41–50 and retained old generic mechanic checks on frozen fixtures.58 strict file hashes protect approved content/core/server/continuity. The renderer is an explicitly allowed visual extension, separately protected by50 pre-change historical render hashes and warning lifecycle tests.

## Files

Runtime:`public/spider/levels/31.js`–`40.js`, `public/spider/environments/cave.js`, new `cave-scenery.js`, opt-in warning support in `public/spider/game-objects.js`.

Authoring/evidence:`scripts/author-cave-chapter.mjs`, `reports/spider-task-08/cave-design.json`, `baseline.json`, `render-baseline.json` and its fingerprint helper; native/reference/progress harnesses, logs and screenshots in that directory.

Tests:new `spider-cave-levels`, `spider-cave-art`, `spider-cave-warning`; adapted untouched chapter assertions in prior Garden/Forest/Warehouse/compatibility tests; generic historical auto-anchor/elastic/fragile/bubble fixtures in `spider-web` remain tested independently of mutable campaign content.

Docs:this report, independent QA report, `CAVE_LEVELS.md`, workflow/upgrade-plan status, TASKS and CHANGELOG.

## Validation

- Exact references:10/10 three-star wins in2.35–5.13simulation seconds; deterministic reset.2,210/2,210 delay0–16ticks/final-offset−6..+6 cases pass. Finale459/459 independent three-cut jitter cases pass with required events. Fixed initial states, trace timestamps and mutation/omission probe outcomes recorded.
- Final full suite348/348 PASS,0 failed/skipped/cancelled,46.30s, including the new anchor-spacing guard. No lint/typecheck npm scripts exist.
- Warning tests3/3 PASS: actual automatic break, countdown/color urgency, pause, no state mutation, hide/restart/reuse/dispose and all50 historical render hashes preserved. Cave art tests3/3 PASS.
- Build PASS: House6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes.
- Final native input:all10 desktop1440×900 and all10 mobile390×844 runs won3stars with no console/page errors and transition40→41. `input-results.json` includes full configs and actual traces; parent and independent QA matched all20 to final source. Reviewer replayed each actual trace, accepting all inputs and matching terminal state/stars/tick. Screenshots in `screens/`.
- Progress persistence PASS:existing unlock27/best3 retained after a real two-star replay and reload; no browser errors. `progress-results.json`.
- Final reference-browser regression PASS:desktop1440×900 all50 levels/150stars; mobile390×844 nine samples1/11/21/31/35/37/40/41/50,27stars. Lazy chapter imports and fixture progress preserved, no overflow or console/page errors. `browser/browser-solutions.json` and `browser-test.log` record the final run. Reference playback is separate from the20 native input runs.
- Active warning screenshots captured on desktop/mobile for35 and37; amber triangles/countdown markers are visible before release, with central gameplay clear. `git diff --check` has no whitespace errors; Git emits CRLF normalization notices only.
- Independent final verdict:**QA PASS within TASK08**. Reviewer independently matched all59 reference ticks/stars, all20 native configs/accepted traces and result ticks against current source; checked348-test/build/progress evidence and visually inspected desktop/mobile35/37 warning screenshots. See `task-08-qa-report.md`.

## Limits

Most puzzles intentionally use two manual cuts, while40 uses three;35/37 include automatic releases. This deviates from a target gesture count without padding interactions. Recorded timing ranges are bounded tests, not human difficulty certification or proof of every possible successful route.

Browser QA uses isolated guest saves, stub account responses and blocked score submission. API/SQL tests use isolated fixtures. Live Google/Supabase/cloud hydration, human balancing and physical-device FPS/GPU/memory remain NOT VERIFIED. Existing first-action timer/zero-star/unlock policies are unchanged. Renderer statistics are snapshots, not performance certification. No production or other mini-game changes. Freeze/version unreleasedv2 content before publication.

Historical native findings are recorded in `reports/spider-task-08/input-findings.json`:stale moving-anchor coordinates were a harness issue;40's overlapping cut targets required a real layout correction. Final successful evidence uses the corrected harness and final data.

Local server restarted after final data stabilization to ensure the replay validator has current chapter imports rather than a cached earlier layout.

QA noted minor developer-only control/hint overlap on mobile screenshots; normal gameplay/HUD/warning clarity remains verified. This is not a claim that the developer editor overlay is fully polished.

Status:**WAITING_APPROVAL**. Await Product Owner `APPROVE TASK08` or `REVISE TASK08`; TASK09 has not started. Local BugGO:`http://127.0.0.1:4173/`.
