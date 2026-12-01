# 02 — Markup, layout, assets & responsive

## Structure
Use one `h1` for primary page title where suitable, heading hierarchy for sections, landmark regions, unique IDs, no duplicated text hidden in image, descriptive alt for informative imagery and empty alt for decorative image elements. For icons inside labeled buttons use `aria-hidden="true"`.

## CSS priorities
1. Tokenized base/reset/typography.
2. Components and desktop section layout.
3. Responsive overrides organized by logical breakpoint.
4. Interaction state styles, then motion styles.
5. Prevent selector coupling and specificity wars; prefer predictable class selectors.

Do not override Desktop for mobile convenience. Avoid huge transform scales as a substitute for responsive layout. Avoid setting height on card text regions when strings wrap. Ensure grid tracks can shrink using `minmax(0,1fr)` and `min-width:0`.

## Responsive decisions
- Header → collapsible nav if links no longer fit; preserve navigation semantics.
- 3/4 column grids → 2 then 1 based on content.
- Split hero → stacked text and media; preserve priority from mobile design or content meaning.
- Tables → horizontal scroll container with accessible context or a deliberate semantic stacked alternative; never clip pricing details.
- Testimonials/slider → adjust visible items and interaction affordances.
- Absolute decoration → reposition/hide only nonessential visuals if crowded; preserve informational assets.
- Typography → fluid `clamp` if useful; match source breakpoint typography if given.

## Example CSS
```css
:root {
  --font-body: 'Inter', system-ui, sans-serif;
  --container: 1200px;
  --space-4: 16px;
  --space-6: 24px;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; font-family: var(--font-body); }
.container { width: min(calc(100% - 32px), var(--container)); margin-inline: auto; }
.features__grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 24px; }
@media (max-width: 1024px) { .features__grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
@media (max-width: 768px) { .features__grid { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
```
**Note:** Numeric values are examples, never a substitute for the design's measurements.

## Assets QA
Confirm all images resolve, no distorted aspect ratio, correct asset selection/crop, stable intrinsic image sizing to reduce CLS, correct export color/transparency and no remote ephemeral links. Verify SVG icon quality at target scale and WebP/AVIF fallback if browser target requires it. Do not use image generation to silently replace missing official product art.
