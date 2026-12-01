# 05 — Exceptions, escalation, decisions

Recovery and partial-delivery options below do not waive the section advancement rule: if required checks for the current section are FAIL, BLOCKED or NOT TESTED, keep it pending and do not start implementing the next section. Continue recovery or independent analysis, or provide transparent partial handoff. An inaccessible Figma source alone need not block progress when authorized screenshots provide sufficient input and required section checks can actually pass.

| Problem | Response | Status |
|---|---|---|
| Figma access denied or authentication/permissions missing | Do not claim inspected nodes. Use screenshots if available, list inaccessible metrics and ask for authorized access only when it blocks essential completion. | BLOCKED source / screenshot inference |
| Node not found or wrong frame | Recheck URL/node ID and frame naming; do not substitute visually similar random node without documenting it. | BLOCKED or assumption |
| Screenshot blurry/cropped | Reconstruct only readable content. Mark illegible text and missing regions unverified. | PARTIAL |
| Figma and screenshot disagree | Compare version, viewport, zoom. Prioritize explicit user-selected source and document discrepancy. | decision log |
| No tablet/mobile frames | Infer adaptable content-first reflow, label inferred layout, test intermediate widths. | assumption |
| Font missing/unlicensed | Use allowed fallback, document impact on line wraps and fidelity; never distribute restricted font binaries. | deviation |
| Asset unavailable | Do not invent brand/product art; use explicit placeholder only if permitted; report missing item. | FAIL/partial |
| Interaction unspecified | Apply standard accessible interaction only where obvious; avoid inventing submission/navigation endpoints. | assumption |
| Browser fails localhost/file protocol | Try permitted HTTP host, then `page.set_content()` with embedded local resources; distinguish mock from full integration. | BLOCKED / partial |
| Browser cannot launch | Static audits only; report visual/runtime untested; do not claim full QA. | NOT VERIFIED |
| Pixel diffs due to rasterization | Compare layout geometry/typography/images visually before adjusting CSS; document variance. | reviewed |
| Huge source Figma file/API rate limits | Scope nodes by requested frames, batch calls where supported, record coverage. | partial |
| Existing project conflicts with Figma | Preserve existing working features, log deviations, implement minimal diffs with rollback notes. | reviewed |
| External dependencies or remote assets fail | Bundle authorized resources or provide a runbook and accurately flag remaining network requirements. | partial |

## Decision record template
`ID | issue | evidence | available options | selected decision | rationale | impact | needs user confirmation?`

## Stop-and-ask threshold
Ask at most a tightly scoped question when there is no defensible way to proceed (e.g., no usable design input at all; mutually exclusive source requirements; required private asset cannot be accessed). Otherwise proceed with documented defaults and mark any deviation for review.
