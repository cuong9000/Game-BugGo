# 11 — Hover target coverage and missing-feedback detection

## Separate behavior from feedback

Use this reference at Gate 1 inventory, within each section's implementation/verification, at Gate 6 Hover QA, and in the mandatory frontend-interaction-qa handoff. It supplements reference 10's card classifications and reference 08's motion constraints.

Record two independent axes:

- Functional behavior: informational/static, link, expanding, tabs, slider, etc.
- Feedback expectation: hover, actionable-control focus, touch/active treatment and reduced-motion behavior.

STATIC_CARD means no required card-level selection/disclosure action; it does not settle hover eligibility. Informational cards may have restrained visual feedback without becoming clickable. Conversely, a card class, rounded box or missing hover selector does not authorize adding an effect.

## Inventory and resolve expectations

List each section's card groups, icon/image children, buttons and links. Record selector, item count, relevant variants, effect owner and viewport/pointer conditions. Review child feedback separately when required; do not count decorative descendants as independent requirements without a reason.

Set each target's expectation before testing:

| Expectation | Required basis |
|---|---|
| REQUIRED | Design state/prototype, explicit user request, approved existing behavior, or a documented in-scope engineering decision establishes the effect and conditions. |
| NOT_REQUIRED | Reviewed scope/design calls for no feedback, or feedback is not part of the task and no supported effect was identified. Record that rationale and any exclusion; STATIC_CARD/informational alone is insufficient. |
| UNRESOLVED | Available evidence conflicts or an expected effect/eligibility cannot yet be determined. Investigate sources/code; do not replace uncertainty with N/A or invented hover. |

An absent Figma hover frame alone neither proves an omission nor requires blocking an otherwise resolved implementation. A documented scope decision may resolve an ordinary unspecified effect. Preserve user authorization and avoid asking for approval for routine choices already within scope.

Apply reference 08's protected slider trees, controls and affected ancestors before adding decorative feedback. Preserve and test existing source-supported behavior there; a new requirement conflicting with an exclusion needs a recorded scope resolution, not silent implementation or N/A. Do not assign pointer cursors, click actions, tabindex or button roles to informational cards merely to support decorative hover.

## Detect missing or broken implementation

For each REQUIRED target, compare the expected owner/property/condition with existing CSS/JS and runtime behavior. Inspect direct, ancestor, child, inherited, pseudo-element, shared-utility and state-class rules; a literal `.card:hover` search alone is insufficient. Check media conditions, cascade overrides, overlays/pointer interception and transform ownership before diagnosing the cause.

- MISSING_HOVER_IMPLEMENTATION: required feedback is absent at runtime and inspection finds no implementation for it.
- BROKEN_HOVER_BEHAVIOR: implementation exists, but the expected activation, effect, reset or responsive/accessibility condition fails.
- An unavailable browser is BLOCKED/NOT_VERIFIED, not proof that an effect works or is missing.

Attach the issue to its selector/variant and expected effect. Fix with scoped CSS or existing behavior, preserving source layout, content, borders, brand styling and semantic actions. No automatic lift, zoom or icon transform is mandated; actual requirements govern.

## Browser evidence and coverage

For REQUIRED targets, verify:

1. On a capable hovering pointer, capture stable computed properties before hover, during hover after the specified transition, and after mouseleave. The expected properties must change and return to baseline. Move the pointer outside the target before collecting a baseline.
2. Measure child effects on their actual owner: a button shadow says nothing about its neighboring card or icon. A screenshot or `:hover` matching alone does not establish the expected response.
3. Cover every required instance, or document representative equivalence for a genuinely uniform group. Always include distinct variants such as VIP/featured/disabled cards; report actual tested counts without extrapolating untested variants.
4. Check geometry, adjacent content, overflow and any border/content invariants. Verify repeated entry/leave and feedback after existing reveal or functional state changes where applicable.
5. Test touch for sticky/unintended hover and reduced motion for usable feedback without prohibited movement. Check focus-visible on existing actionable controls; do not make informational cards focusable to create a test target.

Example regression, only when the following feedback is required: four `.level-card` items with shadow feedback and `.level-icon img` scaling require card/child coverage, including `.level-vip`. Confirm shadow/transform change and reset, stable dimensions/VIP border, and touch/reduced-motion behavior. Testing only the section's “Xem chính sách” CTA cannot establish any of these results. Scale and shadow values are project choices, not skill defaults.

## Ledger and acceptance

Use the hover-target ledger in `../templates/SECTION-MATRIX.md` and link it from QA-REPORT.md and the mandatory frontend-interaction-qa report. Keep expectation separate from execution status: REQUIRED + NOT TESTED is not PASS; NOT_REQUIRED may map to N/A only with its recorded reason.

Section Hover QA is PASS only when every REQUIRED target passes and all expectations are resolved. REQUIRED failures keep it FAIL; blocked/untested required targets or UNRESOLVED expectations keep it pending/unverified. Where no targets require hover, report N/A with reviewed reasons rather than a fabricated runtime PASS. Apply the parent skill's section advancement and final-acceptance gates.

Summarize target groups/items inventoried, REQUIRED targets actually tested, NOT_REQUIRED reasons, missing/broken defects fixed, and unresolved/unverified counts. Never use a passing CTA or functional card classification as a proxy for section-wide feedback coverage.
