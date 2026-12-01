# 01 — Figma inspection & design extraction

## Two ingestion paths

### A — Authorized Figma URL / node
1. Parse file key and node ID from provided link; validate permission/access. Use available Figma app/integration or official API, not inferred file contents.
2. Read node tree and frame dimensions, order, auto-layout direction/gap/padding/alignment, constraints, hug/fill/fixed behavior, visibility, clipping, corner radii, strokes/effects, text values/styles, imagery and export formats.
3. Gather components/variants and prototype interactions if exposed; note APIs may not expose every UI detail.
4. Export actual graphics with valid access and keep an asset manifest: source node ID, export scale, file path, usage, alt intent and crop.
5. Compare source version and screenshot capture; annotate disagreements.

When inspecting potential sliders, read `09-figma-slider-detection.md`. Apply explicit naming → component structure → overflow/prototype scrolling → navigation → visual pattern, and record CONFIRMED_SLIDER / PROBABLE_SLIDER / POSSIBLE_SLIDER / STATIC_GRID with node evidence and the implementation decision. A name alone or a horizontal row does not confirm a slider; inaccessible properties remain UNKNOWN.

### B — Screenshot only
1. Record image pixel dimensions, device scale if known, intended viewport (otherwise UNKNOWN), page vs viewport screenshot, cropping and any browser UI.
2. Infer broad hierarchy and likely spacing; avoid claiming exact padding, font weight, line-height, letter spacing, variable values or hidden responsive rules.
3. Identify images, icon types, text, overlays and likely sections. Preserve source copy when legible; mark unreadable text `UNVERIFIED` instead of fabricating.
4. Rebuild plausible semantic structure with CSS Grid/Flexbox. List every inferred property in assumptions log.
5. Missing mobile screenshot: implement content-first reflow and test real small viewports.

## Section data sheet
For EACH section record: section ID/name, Figma frame/node, reference image, target viewports, semantic role, content/text, typography, width/height behavior, container, columns, padding/gaps, assets, states, interactive behavior, responsive changes, known uncertainties, review status.

For every card group, apply `10-card-classification-and-expanding-detection.md`: inspect size/content/presentation states, record independent signals and initial/final classification, then resolve suspected expansion with variants/prototype/other states/specs and available code. A missing control or still screenshot does not establish STATIC_CARD. Two independent expansion-related signals require PROBABLE_EXPANDING_CARDS and further investigation; unresolved behavior cannot pass completion.

## Design system tokens
Group into `:root` CSS vars: brand/surface/text/border colors; font stacks; font weights/type ramp; container max width; grid gap; spacing ramp; radii; elevation/shadows; motion duration/easing; z-index naming. Prefer Figma variables where accessible, otherwise derive cautiously.

## Common mapping
- Auto Layout horizontal → `display:flex; flex-direction:row` (or grid where column alignment is primary).
- Auto Layout vertical → flex column.
- Fill container → `flex:1` or grid fractional sizing, accounting for min-content overflow (`min-width:0`).
- Hug contents → intrinsic size/fit-content when appropriate.
- Fixed width → constrained CSS width/max-width when reasonable, not absolute viewport positioning.
- Figma frame → semantic wrapper based on purpose, not mechanically another `div`.
- Overlay visual → positioned decorative layer, non-interactive unless design specifies otherwise.

## Design fidelity caveats
Rendered text changes with font availability, OS text rasterization, width and browser. Use verified font files or authorized web font and wait for `document.fonts.ready` during QA. Distinguish minor antialiasing differences from structural discrepancies.
