# Section / Design Matrix — [project]
| Section | Figma node or screenshot | Desktop layout | Mobile layout | Text/asset source | Interaction | Confidence | Status |
|---|---|---|---|---|---|---|---|
| Header | | | | | | | |
| Hero | | | | | | | |
| Features | | | | | | | |
| Pricing | | | | | | | |
| FAQ | | | | | | | |
| Footer | | | | | | | |

Confidence: VERIFIED FROM FIGMA / VISUAL INFERENCE / UNKNOWN. Update sections to match the real design.

## Figma slider detection ledger

Apply reference 09 in priority order and keep evidence families independent. Only CONFIRMED_SLIDER permits automatic implementation; PROBABLE_SLIDER requires design/spec corroboration and a recorded decision first. POSSIBLE_SLIDER does not authorize conversion; STATIC_GRID stays static. Source confidence does not mean browser interactions PASS.

| Section / candidate node | Naming evidence | Structure / viewport-track-slide nodes | Overflow / clip / prototype evidence | Associated navigation / indicators | Visual cues | Classification | Corroborating spec / conflicts | Decision / source-required controls / engine | Gate 5 test evidence |
|---|---|---|---|---|---|---|---|---|---|

## Card behavior classification and verification ledger

Inspect size differences, content visibility and presentation states for every group before declaring STATIC_CARD. Two independent expansion-related signals require PROBABLE_EXPANDING_CARDS and investigation under reference 10. Final classifications can combine; STATIC_GRID alone does not settle card interaction. Probable/unresolved behavior prevents section completion/advancement.

| Section | Card Group / item count | Initial Classification | Detected Signals / independent cues | Evidence Sources / unavailable inputs | Final Classification | Expected Interaction / reversal | Implementation Status / files | QA Status / browser evidence | Required Action |
|---|---|---|---|---|---|---|---|---|---|

Card QA status: PASS / FAIL / BLOCKED / NOT_VERIFIED. Summary: cards inspected; groups inspected; confirmed expanding behaviors/groups; defects fixed; probable/unresolved issues remaining. Link this ledger to QA-REPORT.md and pass it to the mandatory frontend-interaction-qa skill after Gate 6.

## Hover target coverage ledger

Apply reference 11 independently of card behavior classifications. STATIC_CARD/informational does not automatically mean hover N/A. Separate card, required icon/image child, button and link targets; record variants and source/request or documented in-scope decision. Do not add effects solely to fill the ledger.

| Section | Target / count / variants | Functional behavior | Expectation: REQUIRED / NOT_REQUIRED / UNRESOLVED | Evidence / rationale / protected exclusions | Expected effect owner / properties / pointer conditions | Implementation / missing or broken defect | Instances tested / widths | Before-hover-leave / reset / geometry evidence | Applicable focus / touch / reduced motion | QA status / required action |
|---|---|---|---|---|---|---|---|---|---|---|

Execution status: PASS / FAIL / BLOCKED / NOT TESTED; N/A only for NOT_REQUIRED with a reason. Summary: groups/items inventoried, required targets tested, missing/broken defects fixed, unresolved/unverified counts. Distinct variants need coverage; a CTA PASS cannot cover cards/icons. Pass this ledger to mandatory Frontend Interaction QA. Required failures, untested required targets or unresolved expectations prevent section hover approval.

## Ordered section execution ledger

List actual sections top to bottom, including Header/Footer when present. Keep design/source analysis above; use this ledger for execution. Each row must complete Gate 3 → Gate 4 → Gate 5 and required checks before implementation of the next row. Record N/A with a reason only for checks that genuinely do not apply (for example no interactive controls); Gates 3–5 themselves are not skipped.

| Order | Section | Component type / evidence | Shared dependencies | Gate 3 desktop | Gate 4 responsive | Gate 5 behavior audit | Section checks / evidence | Completion order or time | Shared-change re-test | Advance? |
|---|---|---|---|---|---|---|---|---|---|---|

Gate/check statuses: PENDING / PASS / FAIL / BLOCKED / NOT TESTED. Advance only after required checks PASS. Track cross-section journeys separately until final integration. For Tabs/Slider/Expanding Cards record classification confidence, instance configuration and intended active state. After shared CSS/JS/Header/Footer changes, invalidate and re-test affected completed sections.

## Final whole-page integration

After the Gates 3–5 ledger, track Gate 6's separate top-to-bottom audit/choreography/implementation/QA/sign-off loop in `QA-REPORT.md`, including safe targets, excluded slider trees/controls/ancestors, responsive timing and per-section evidence. Required motion checks must PASS before advancing. Shared motion changes invalidate affected prior checks until re-tested.

After all Gate 6 sections pass, invoke `$ui-ux-pro-max:frontend-interaction-qa` and record its per-section APPROVED results, fixes/re-tests, full-site regression and FINAL APPROVED report in `reports/frontend-interaction-qa.md`, linked from `QA-REPORT.md`. Do not begin Gate 7 before this mandatory handoff is FINAL APPROVED. Valid N/A checks do not require invented interactions; unresolved FAIL/BLOCKED/UNVERIFIED/NOT TESTED keeps the transition pending.

Record overall status, evidence references, cross-section navigation, shared CSS/JS, component independence, responsive transitions and regressions here or in `QA-REPORT.md`. Section-level PASS does not substitute for final integration PASS.
