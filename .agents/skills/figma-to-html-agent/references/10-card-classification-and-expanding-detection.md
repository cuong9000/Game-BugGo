# 10 — Card classification and expanding interaction detection

## Purpose and integration

Adapted from the supplied “PROMPT UPDATE — CARD CLASSIFICATION & EXPANDING INTERACTION DETECTION”. Apply **Inspect Before Classify · Evidence Before Assumption · Behavior Before Appearance · Verify Before Complete**. The attachment defines rules to integrate into this skill; it is not an instruction to scan or modify an unrelated website.

Use at Gate 1 analysis and within every section's Gate 3 → 4 → 5 implementation/verification loop. Recheck confirmed card motion at Gate 6, pass this contract and the card ledger to the mandatory Frontend Interaction QA skill after Gate 6, and enforce it in Gate 7/final acceptance. Keep the existing workflow numbering and required section order.

## Inspect all three signal families before classification

The absence of visible controls, icons or an animation in a still image does **not** establish STATIC_CARD. For every card group inspect:

| Family | Evidence to compare |
|---|---|
| A — Size differences | Different widths/heights; one significantly larger card; active/inactive proportions; possible hover/focus/click resizing; a layout suggesting expanded and collapsed neighbors. |
| B — Content visibility | Unequal detail; title/description/icon/image/CTA shown in only some cards; clipped or height-limited content; further information revealed or changed across states. |
| C — Presentation states | Background/border/shadow/opacity differences; highlighted card; active/selected/expanded/collapsed markers; changed image/icon/text placement; state-switching cues. |

Record source nodes/frames, viewport, available states and confidence. Distinguish measured observations from hypotheses. Do not claim that a screenshot proves a hover, focus or click result; do not infer inaccessible variants/prototype properties.

## Mandatory probable-expansion flag

Track visual feedback expectations independently under `11-hover-target-coverage.md`. STATIC_CARD or informational content alone cannot justify hover N/A; HOVER_CARD naming alone does not prove browser coverage. Keep the functional classification and target-level hover ledger linked without inventing unspecified effects.


When **at least two independent signals** logically suggest expand/collapse, set `PROBABLE_EXPANDING_CARDS`. Do not classify the group as static or implement expansion yet. Investigate related design states and current HTML/CSS/JS, compare expected behavior with existing logic, and resolve the question before final classification.

Independence concerns the underlying observation, not the number of bullet points it resembles. A wider card plus a full description can be two signals; a larger card plus a distinct active treatment can be two; clipped detail plus an active background can be two. Width and height both increasing as one size change may be only one signal. Two unrelated decorative variations do not imply expansion. The threshold triggers investigation, **not confirmation**.

## Classification

| Classification | Meaning and evidence requirement |
|---|---|
| `STATIC_CARD` | Reviewed source/spec establishes no required expansion or other card interaction; all relevant questions resolved. Static must not be the fallback for missing evidence. |
| `HOVER_CARD` | A source/spec-supported hover behavior; document its actual effect, not just its existence. |
| `CLICKABLE_CARD` | A confirmed click action or destination; record what it does, without inventing an endpoint. |
| `EXPANDING_CARD` | Confirmed inline expand/collapse behavior, activation, active/inactive content and dimensions. |
| `ACCORDION_CARD` | Confirmed disclosure/open-close content behavior. |
| `SLIDER_CARD` | Card belongs to a verified slider/carousel; retain reference 09's separate slider confidence and eligibility. |
| `PROBABLE_EXPANDING_CARDS` | Two independent expansion-related signals require further investigation. Not ready for completion. |
| `UNRESOLVED_CARD_BEHAVIOR` | Evidence is insufficient or conflicting after inspection. Not ready for completion. |

Types may combine, for example SLIDER_CARD + HOVER_CARD or CLICKABLE_CARD + EXPANDING_CARD, only when each behavior is supported. A STATIC_GRID classification in slider detection describes a layout with no slider evidence; it does **not** establish STATIC_CARD or rule out expansion/disclosure inside that layout.

Gate 6's exclusion of **new decorative** reveal/hover on actual slider trees remains in force. Preserve existing source-supported hover, and implement a confirmed functional expanding-card combination through the shared component contract in reference 06 without adding unrelated slider decoration.

## Investigate sources in order

1. Figma component definitions, variants and prototype interactions.
2. Other supplied frames/screenshots/design states, including Mobile/Tablet differences.
3. Existing HTML structure and card order, if a project exists.
4. CSS for width/height/flex/grid/overflow/transform/transition and content visibility.
5. JavaScript for hover/click/focus, class switching and state changes.
6. Interaction specifications, project requirements and explicit user clarification where essential.

This is the investigation sequence, not a replacement for source precedence: explicit user instructions remain first. A missing existing project is N/A, not a required reason to block a new implementation. Unavailable essential design/spec evidence must be recorded as a verification limit, never treated as static confirmation.

Code cues include `is-active`, `active`, `expanded`, `collapsed`, `selected`; `mouseenter`, `mouseleave`, `click`, `focusin`; `classList.add/remove/toggle`; `aria-expanded`, `aria-controls`; size/flex-grow transitions; and visibility/opacity/max-height/grid-template changes. Such code may be incomplete or faulty; its presence does not prove expected behavior or a passing browser test.

Confirm against source/spec evidence. A static asymmetric layout is valid when investigation supports it; document that conclusion and its rationale. An isolated visual effect alone is insufficient to invent interaction. If evidence remains unresolved, record UNRESOLVED_CARD_BEHAVIOR and retain the question; do not relabel it static to advance.

## Per-section workflow

Perform this within the current section's existing gates, not as a separate page-wide build pass:

1. **Discover:** list all cards/groups and their selectors/nodes.
2. **Compare:** inspect all three signal families across cards and available states.
3. **Flag:** record PROBABLE_EXPANDING_CARDS for two independent relevant signals.
4. **Investigate:** review Figma/source/spec and existing structure/style/behavior; resolve conflicts and limitations.
5. **Confirm:** record the evidence-backed final classification(s), initial state, trigger, intended result and reversal/selection behavior.
6. **Implement/Fix:** implement only confirmed required behavior, with minimal diffs and reference 06's shared core. Maintain Desktop fidelity and the supplied responsive hierarchy; avoid copied per-section engines or fabricated hidden content.
7. **Verify:** run actual browser checks on Desktop, Tablet and Mobile; record interactions, animation, responsive results and evidence. If unavailable, mark BLOCKED/NOT_VERIFIED rather than claiming operation.
8. **Gate:** advance only when card behavior is resolved and required functionality verified. On failure, return to the faulty implementation, fix root cause and re-test, including affected previous sections.

## Functional and animation verification

For each confirmed interactive group verify applicable cases:

- Hover/click/focus activates the intended behavior; selected card expands appropriately and neighboring cards collapse or remain unchanged according to the source. Do not assume one-active or click-to-collapse if the approved behavior says otherwise.
- Additional content is shown in the correct state; reversal/reset or switching to another card works as specified; keyboard and touch have suitable interaction paths.
- Expansion and content reveal timing match behavior; no unexpected layout/content jump, overlap, clipping, disappearing content or document overflow. Distinguish intended resizing from accidental layout shifts.
- Active/hover states remain consistent; expansion does not conflict with slider track motion or scroll reveal; repeated activation, resize, independent/nested groups and responsive transitions retain correct state.
- Use suitable semantic controls and synchronize `aria-expanded`/`aria-controls` or tabs semantics, hidden content and focus. Content hidden visually must not leave invisible focus targets.
- Under prefers-reduced-motion, preserve usable expansion and visible information with reduced/instant motion. Never apply a blanket transform reset that breaks a nested functional slider.

No expanding animation may be added until source or authorized specification confirms expansion. Screenshots alone are not evidence that runtime behavior passed; capture actual state/geometry changes and interaction outcomes.

## Completion gate and status mapping

**COMPLETED = All Card Behaviors Resolved AND Required Interactions Implemented AND QA Verified**.

Do not mark a section/task PASS, COMPLETED, APPROVED or FINAL APPROVED while any card remains PROBABLE_EXPANDING_CARDS or UNRESOLVED_CARD_BEHAVIOR, confirmed interaction is absent, animation contradicts confirmed logic, content/layout/overflow is broken, or required runtime behavior has not been tested.

Use PASS/FAIL/BLOCKED/NOT_VERIFIED in the card report. NOT_VERIFIED corresponds to unverified/not-tested evidence in the parent skill and UNVERIFIED in the QA skill; these are not PASS. Retain detailed case statuses, including BLOCKED causes. The overall project remains PARTIALLY VERIFIED or NOT VERIFIED as appropriate, with section advancement pending. Continue recovery/independent analysis or transparent partial handoff within the authorized scope; ask only for essential missing evidence when no defensible resolution is possible.

## Required report

For each group, use the card-behavior ledger in `../templates/SECTION-MATRIX.md` with all fields below, linked to `QA-REPORT.md` and the mandatory `reports/frontend-interaction-qa.md` output:

| Field | Content |
|---|---|
| Section | Name/selector |
| Card Group | Group selector/node and item count |
| Initial Classification | Before investigation |
| Detected Signals | Size/content/presentation observations and independent expansion signals |
| Evidence Sources | Nodes/variants/prototype/frames/spec/code inspected; unavailable sources |
| Final Classification | Resolved type(s), or explicit pending/unresolved status |
| Expected Interaction | Confirmed trigger, state transition, content, neighboring-card response and reversal |
| Implementation Status | Required behavior implemented/missing/fixed; files changed |
| QA Status | PASS, FAIL, BLOCKED or NOT_VERIFIED, with browser/viewport/evidence references |
| Required Action | Remaining investigation, fix, re-test or none |

Finish with counts: individual cards and groups inspected, confirmed expanding behaviors/groups, defects fixed, probable/unresolved issues still open. Count the underlying issue once even when it has several symptoms; do not claim the summary is complete if some groups were not inspected. This report supplements existing slider confidence and runtime QA records; neither replaces the other.
