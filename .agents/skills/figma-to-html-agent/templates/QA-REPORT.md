# QA Report — [project]

## Overall result
`PASS / PARTIALLY VERIFIED / NOT VERIFIED`

## Test environment
- Date:
- Browser/version:
- OS:
- Server URL/protocol:
- Test command:
- Figma/screenshot reference:

## Coverage
Whole-page coverage below is separate from the required per-section checks. Do not mark it PASS based only on section screenshots.

| Viewport | Visual | Overflow | JS console | Functional | Screenshot/evidence |
|---|---|---|---|---|---|
| 375 | NOT TESTED | NOT TESTED | NOT TESTED | NOT TESTED | — |
| 768 | NOT TESTED | NOT TESTED | NOT TESTED | NOT TESTED | — |
| 1024 | NOT TESTED | NOT TESTED | NOT TESTED | NOT TESTED | — |
| 1366 | NOT TESTED | NOT TESTED | NOT TESTED | NOT TESTED | — |
| 1920 | NOT TESTED | NOT TESTED | NOT TESTED | NOT TESTED | — |

## Section execution and verification

Link to the ordered section ledger. Record top-to-bottom Gate 3 → 4 → 5 completion and evidence before starting the next section. FAIL/BLOCKED/NOT TESTED does not authorize advancing. List cross-section journeys pending final integration separately.

| Order / section | Gate 3 Desktop | Gate 4 responsive / widths | Gate 5 behavior / keyboard / states | Section result | Evidence / completion order | Affected completed sections re-tested |
|---|---|---|---|---|---|---|

## Card behavior resolution and runtime QA

Link the section matrix's card-behavior ledger (all required reference 10 fields). Confirm all three signal families were inspected, independent cues were not double-counted, suspected expansion was investigated and final classifications were evidence-backed. Test confirmed hover/click/focus/touch, expansion/collapse/reversal, neighboring-card state, visible details, reduced motion, responsive layout and slider/reveal conflicts.

- Individual cards / groups inspected:
- Confirmed expanding behaviors/groups:
- Defects fixed / before-and-after evidence:
- Remaining PROBABLE_EXPANDING_CARDS / UNRESOLVED_CARD_BEHAVIOR issues:
- Card QA status: `PASS / FAIL / BLOCKED / NOT_VERIFIED`
- Required actions / unavailable evidence:

No section/task PASS, COMPLETED, APPROVED or FINAL APPROVED while probable/unresolved behavior or required unverified interaction remains. Pass this ledger to the mandatory post-Gate-6 QA skill; include the counts and resolution evidence in its report.

## Hover target coverage and omissions

Link the section matrix's reference 11 hover-target ledger. Keep behavior classification independent of feedback expectations. Record actual card/icon/image/button/link coverage; do not infer section hover PASS from its CTA or from STATIC_CARD.

- Target groups / items inventoried, including variants:
- REQUIRED targets / instances actually tested, browser and pointer conditions:
- NOT_REQUIRED targets / rationale and exclusions:
- UNRESOLVED expectations / unavailable evidence:
- MISSING_HOVER_IMPLEMENTATION / BROKEN_HOVER_BEHAVIOR defects and fixes:
- Before / during / mouseleave evidence, reset and geometry/border invariants:
- Applicable focus / touch / reduced-motion checks:
- Hover result: `PASS / FAIL / BLOCKED / NOT TESTED / N/A with reason`

Every REQUIRED target must pass; unresolved or unverified required feedback prevents section approval. Include this ledger and counts in the mandatory frontend-interaction-qa handoff/report.

## Gate 6 — section motion verification

After the Gates 3–5 loop, complete 6.1 audit → 6.2 choreography → 6.3 implementation → 6.4 QA → 6.5 sign-off for each section top to bottom. Required checks must PASS before the next section's Gate 6 work. Record no eligible motion targets with the preservation checks actually run; do not invent effects.

| Order / section | Allowed targets / excluded slider trees, controls and ancestors | Preset / duration / delay caps / transform ownership | 6.1–6.3 / files changed | 6.4 checks / viewport evidence | 6.5 status | Shared-change regression |
|---|---|---|---|---|---|---|

Motion viewports: 375/390/480/768/1024/1280/1440/1920px plus source widths/breakpoint neighbors. Include first/reverse/fast scroll, dense grids/Mobile delay, anchor/bfcache/dynamic content, hover after reveal, touch, no-JS/observer/setup-error fallback, keyboard, reduced motion at load and on preference change. Compare slider computed styles/behavior in equivalent states and verify original controls/swipe/autoplay where applicable. Record actual evidence; FAIL/BLOCKED/NOT TESTED keeps sign-off pending.

## Mandatory Frontend Interaction QA — after Gate 6, before Gate 7

- Skill invoked: `$ui-ux-pro-max:frontend-interaction-qa` via `../qa-animation/SKILL.md` relative to the Figma-to-HTML skill directory; protocol read and executed:
- Authorized project root / code revision or state:
- Started after all Gate 6 sections passed:
- Report: `reports/frontend-interaction-qa.md` (or accessible substitute and write limitation):
- Per-section Slider → Hover → Scroll → Regression evidence and APPROVED statuses:
- Fixes / affected previous results / re-tests:
- Full-site regression evidence:
- Handoff result: `PENDING / FINAL APPROVED / FAIL / BLOCKED / UNVERIFIED`
- Gate 7 may start only after FINAL APPROVED; unresolved FAIL/BLOCKED/UNVERIFIED/NOT TESTED remains pending. Keep this skill's stricter slider-tree/control/ancestor motion exclusions; do not add wrapper reveal during QA.

## Shared changes and whole-page integration

| Change / journey | Affected sections or instances | Expected | Actual | Status | Evidence |
|---|---|---|---|---|---|

Cover Header/Footer, shared CSS/tokens, shared JS/UI Core, cross-section links/offsets, nested/multiple components, resize, body/focus locks and the final full-page regression. Invalidate affected earlier results after a shared change until re-tested.

## Interaction cases
For sliders, link the section matrix's detection ledger (classification/node evidence, corroboration and implementation decision). Separately record actual Previous/Next and pagination where source-required, touch swipe, keyboard, responsive bounds and insufficient-item outcomes. CONFIRMED_SLIDER is source confidence, not a runtime PASS. Confirm that no unrequested controls were added.

| Component | Expected | Actual | Status | Repro/evidence |
|---|---|---|---|---|

## Defects and source deviations
| Severity | Section | Expected | Observed | Fix/status |
|---|---|---|---|---|

## Constraints and blocked verification
- 

## Re-test results
- 
