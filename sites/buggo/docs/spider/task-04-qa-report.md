# TASK04 — Independent QA Review

Date2026-12-09. Reviewer: native `qa_reviewer`, independent of implementation. Branch `feature/spider-level-upgrade`; TASK03 PO-approved. This verdict covers the Mechanics Library and local sandbox, not redesigned campaign chapters or production release readiness.

## Scope / files reviewed

Read Lever task04/QA instructions, task-04-report and MECHANICS_LIBRARY. Reviewed mechanics.js, simulator hooks, schema extensions, Three.js factory, game feedback/audio whitelist, sandbox samples, editor integration and three new test files. Reviewer writes this report only; no application edits, approval, next-task execution, commit, deployment or production operations.

## Acceptance checklist

| Criterion | Evidence / independent assessment | Verdict |
|---|---|---|
| Required configurable mechanics present, no hard-coded campaign-level branch | Existing elastic/bounce/wind/bubble/platform/rock/pulley/counterweight/switch/door/conveyor/gravity/fragile/multi-fly/moving-spider/automatic-anchor retained; SpikeTrap, TeleportPortal, ElectricTrap, PatrolBee and timed-star windows added via supported types/properties and generic hooks | PASS |
| Schema, collider, state/reset and feedback | New types validate explicit radius or rectangular dimensions and refs; sim implements real hazards/triggers/timing. Three.js actors/render updates and event cues/hints are wired; art tests cover all new actors, safe/warning/active states, reduced motion and timed-star visibility | PASS |
| Portal loop safety / collision semantics | Tests exercise cooldown AND leaving both radii to rearm, stationary ping-pong prevention, source velocity rotation, live-rope/bubble exclusion, no collection across the teleport gap and immediate destination-hazard loss. Per-body portal lock resets with cloned state | PASS |
| Electric telegraph and pause behavior | Safe→warning→active events, physical lethal phase, pause freezes and switch activation resets local cycle. QA-found too-short cycle acceptance fixed and retested; final supported minima prevent the reproduced missing-warning sample | PASS after correction |
| Deterministic repeat/reset and combinations | Twenty actual sandbox3star routes, JSON roundtrip and references pass; combination physically teleports and applies wind; negative tests prove hazards lethal. Independent restart+same-input run matches full original physical/event result for all20 samples | PASS |
| Separate sandbox, campaign/data safety | Sandbox available only in gated local editor, not catalog/map/server. Twenty samples do not overwrite authored50. Gate denial creates no canvas; browser progress untouched. Golden50,300FPS cases, frozen-v1/API and all other-game regressions pass | PASS |
| Reusable rendering/lifecycle | Actor pool/cache and bounded owned geometry/materials reused; frames do not create a renderer. Reset/dispose tests clean pool/root. Editor keeps its existing one standalone renderer and uses shared fixed-step scheduling | PASS within tested ownership scope |

## Actual independent tests

1. First `npm test`: **297/297 PASS**, approximately9.35s. Reviewed new10simulation/6art/5sandbox tests and existing baseline/API suites.
2. Independent read-only verification of all20 sandbox fixtures: schema validation, real simulator wins3stars, evidence SHA256/tick/trace timestamp matching. Then restart each completed game and reapply the exact reference actions: all20 match original bodies/objects/ropes/stars/result/trace/events/tick byte-for-byte. **20wins,60stars,20reset+replay matches.** No report/source file was rewritten by this probe.
3. QA reproduced an actual schema-valid telegraph defect, reported to Orchestrator, then checked the fix. Final independent `npm test`: **298/298 PASS**,0failed, approximately9.53s, including the new negative/minimum-cycle regression. No test was suppressed.
4. `git diff --check`: PASS. Authored50 levels/chapters, frozen-v1, other-game runtime directories, migrations and leaderboard SQL have no diff. Server change remains TASK02's frozen replay import; TASK04 does not register sandbox scores or a new online campaign.

## QA defect, correction and retest

Before correction, cloning the electric sandbox and setting period.01s, warning.001s, active.004s and the trap at prey position[0,4.5] passed validateLevel. One simulator step caused hazard loss with only electricActive→lost events; no warning sample occurred. This contradicted the validated-telegraph contract despite not affecting current shipped/sample timing.

Orchestrator corrected schema support to warning>=.1s, active>=1/60s and safe remainder>=1/60s (finite period<=20), added rejection of the exact repro/no-safe/sub-tick phases and a minimal accepted.2/.1/.05 cycle test. Independently checked exact repro now rejects and the accepted default-phase test emits warning before active/hazard. Docs now describe these bounds and distinguish simulation guarantees from visual sampling through long stalls. **Issue closed.** Explicit phase offsets are intentional authoring controls and may start later in the cycle.

## Browser / visual evidence reviewed

Orchestrator reran the final browser harness after precise pause-state capture correction. `reports/spider-task-04/browser-results.json` records desktop1440×900 all20 samples and mobile390×844 six new samples (portal/spikes/electric/bee/timed-stars/combined), each actual browser reference replay wins3stars. Both report warning/active captures, portal JSON roundtrip, progress untouched and no page/console errors. Desktop portal pair add/remove check passes; mobile pair add/remove was not exercised and is marked false rather than misreported.

Visually inspected `screens/desktop-combined.png`, `mobile-electric-warning.png` and `mobile-electric-active.png`: portal rings, spikes, striped bee and electric state art are real scene objects; warning is amber and active cyan/arcs, including reduced-motion captures. These are editor screenshots, not proof that any future campaign level has been redesigned.

The harness also checks ordinary editor URL without developer flag creates no canvas. Editor regression JSON confirms actual mouse recording,3star verification, export/import, reference playback, drag/anchor insertion, stale-proof invalidation and unchanged progress/errors[]. Browser reference runs real simulation/rendering; they are not human solves of every fixture.

Reviewed completed build log: `npm run build:house` PASS (House6765KB/gzip2459KB, Evolution1117KB/gzip463KB, arena65694bytes). Reviewer did not independently rerun the asset-writing build. No lint/typecheck scripts exist; not claimed PASS.

## Limitations / risks carried forward

Some sandbox hazards are intentionally outside their winning route; separate lethal-collision tests provide hazard evidence. Only portal+wind are required by the combined witness; this is not proof every displayed object is necessary or that every possible mechanics combination has been tested. Twenty demos are not50 redesigned/difficulty-balanced levels.

General extreme-geometry CCD, physical mobile FPS/GPU/memory/prolonged stress, human timing difficulty and live Google/Supabase/account sync remain NOT VERIFIED. No hardware listening test was performed for the new SFX; source event wiring is reviewed and visual feedback is exercised. Editor intentionally remains silent.

Original campaign behavior/progress remains unchanged, including known audit risks. Before TASK05 edits shipped content, obtain the approved rules/catalog and legacy leaderboard/progression continuity decision; frozenv1 must remain immutable. No production data/schema/ranking query changes were made.

## Verdict / next action

**QA verdict: PASS — TASK04 Mechanics Library, after telegraph-schema correction.** All mandatory task criteria have source, simulation/art tests and local-browser evidence within the stated scope; no remaining implementation blocker found.

Reviewer changed this report only. Orchestrator should finalize task report/indexes and set WAITING_APPROVAL, then wait for Product Owner `APPROVE TASK04` or `REVISE TASK04`. No self-approval or TASK05 execution is authorized by QA.
