# Features Section: Accordion and Illustration

Use this pattern when the brief requests a Features section with a centered heading, an accordion list on the left, and an illustration on the right, or when multiple features need expandable descriptions. This is one layout option, not a requirement to turn every Features section into an accordion.

## Priority and Preparation

Apply decisions in this order:
1. Explicit user requirements.
2. Approved project design, screenshots, and completed UI.
3. Existing design system, components, and assets.
4. Defaults in this reference.

Do not change an approved Desktop design just to match suggested measurements. Treat dimensions as implementation guidance, not measurements inferred from a reference image.

Before implementation:
- Identify the approved feature titles, descriptions, order, and available illustrations.
- Inspect existing accordion components and interaction libraries; reuse them where suitable.
- Determine the default-open item and whether the interaction permits one or multiple expanded items.
- Unless specified otherwise, allow at most one item open at a time and open the first item by default. The user must still be able to close that item so all items can be collapsed.
- Preserve approved content and ordering. Do not invent specifications, performance claims, or marketing copy.
- Use the product's actual number of features; do not force a fixed count such as seven.
- When creating a new feature illustration, use the hero illustration as a visual-style reference. Do not replace an approved asset when the brief says to keep it.

## Layout and Heading

- Use a white or light surface consistent with the project design system.
- Center a flexible, max-width container. Do not set a fixed section or feature-list height.
- Preserve clear whitespace between the section heading, content, and section edges.
- Use the appropriate heading level in the page hierarchy, usually `h2`. Center it, use a bold weight and brand-primary color, and allow natural wrapping. Do not force uppercase or hard line breaks unless the brief or reference calls for them.
- On desktop, arrange the accordion on the left and illustration on the right, starting near a 50/50 split; adjust toward 52/48 when text needs more room.
- Use Grid or Flexbox, not absolute positioning for the entire content layout.
- Vertically center the illustration relative to the accordion. Prevent it from jumping abruptly when the expanded item changes. A minimum content-area height based on the longest description may help, but allow the section to grow naturally.

## Accordion Items

- Keep items equal in width and vertically ordered to match the approved content.
- Use a white item surface, with only a subtle shadow if appropriate to the existing design. Avoid heavy borders, strong gradients, and dark shadows.
- Make the entire title row a button for a generous click/tap target.
- Place a non-interactive feature icon on the left and an emphasized, high-contrast title beside it. A pale-blue circular icon background is optional when it fits the reference/design system.
- Prevent the icon from shrinking. When a title wraps, keep the icon aligned without overlapping the text.
- In the collapsed state, show a plus indicator and the title; hide the description from both visual display and keyboard focus order.
- In the expanded state, show a minus indicator and the description below the title. Align the description with the title text, not the icon. Use softer but readable text color, allow natural height, and never clip the content.
- Activating a collapsed item opens it and, in single-open mode, closes the previously open item. Activating the open item closes it.
- Keep focus on the activated trigger when changing items; do not scroll the page automatically.
- Do not open or close items on hover. Keep panel content, icon state, and accessibility attributes synchronized.

## Illustration and `banner-design`

- For visual images inside Feature cards and `bundle-section` cards, use a content-specific premium 3D glass illustration with a transparent background, created with the `banner-design` skill. Replace the card's existing generic visual/image when redesigning it, while preserving any asset explicitly approved to remain.
- Make each illustration depict the specific feature or content of its card; do not reuse one generic visual across unrelated features or add unsupported product details.
- In `bundle-section`, make each illustration represent the bundle or included offering shown in its card; retain the section's existing layout and content unless the user requests other changes.
- Keep the illustration visually contained within its card, preserve its aspect ratio, and avoid backgrounds, frames, or decoration that compete with the card content. Keep card text and controls as editable, accessible HTML.
- When a new primary illustration is required, use the `banner-design` skill to create an image relevant to the product or feature. Read and follow that skill's instructions; if it is unavailable, report the limitation instead of claiming to have used it or substituting an unapproved workflow.
- Inspect the actual hero illustration before prompting. Match its visual language, including 2D/3D treatment, palette, materials, lighting, shadows, perspective, and detail level. Do not infer the style from the product name alone.
- Adapt the subject and composition to explain the feature or bundle; do not copy the hero image or recreate the whole banner in the illustration area. Preserve relevant brand colors and lighting, but use the requested 3D glass treatment for Feature-card and `bundle-section` visuals.
- Specify the actual feature/product, main subject, hero reference, style traits to preserve, aspect ratio, and background requirements in the image prompt.
- If no hero illustration is available or it cannot be inspected, ask for a visual reference before generating an illustration that must match it. Layout work that does not depend on the missing reference may continue.
- Compare the generated illustration with the hero and correct noticeable style mismatches.
- Use a transparent background for generated Feature-card and `bundle-section` illustrations. Do not add a frame, card background, or oversized decoration unless the reference uses one.
- Preserve intrinsic aspect ratio; use responsive width, automatic height, and `object-fit: contain` where appropriate. Reserve image dimensions or an aspect ratio to reduce layout shift.
- Use empty alt text for purely decorative images; provide concise, accurate alternative text when the image conveys information.
- If authorized image generation or transparent PNG export is unavailable, clearly report which asset is pending; do not claim a CSS or HTML mockup is the requested rendered image.

## Default Measurements

Use these only when the project has no approved values or design system. Reuse an approved project font; otherwise use Inter. Maintain the existing project typography scale when one is already approved.

| Property | Desktop (>1024px) | Tablet (769–1024px) | Mobile (≤768px) |
| --- | --- | --- | --- |
| Section vertical padding | 64–80px | 48–64px | 40–48px |
| Container side padding | 24–32px | 24px | 16–20px |
| Container max width | 1280–1400px | Viewport-based | Viewport-based |
| Section heading | 36–44px | 30–36px | 24–28px |
| Heading-to-content gap | 48–64px | 32–40px | 24–32px |
| Column gap | 56–80px | About 32px if two columns remain | One column |
| Feature title | 18–20px | 18px | 16–18px |
| Description | 16px | 16px | 14–16px |
| Item padding | 20–24px | 18–20px | 16–18px |
| Item gap | 12–16px | 12–16px | 12px |
| Icon background diameter | 24–28px | 24–28px | 24px |

Use heading line-height around 1.25–1.4 and description line-height around 1.5–1.6. Keep text at least 14px in this section. Prefer a consistent 4px or 8px spacing scale.

## Responsive Behavior

- **Tablet (≤1024px):** Reduce column gap and padding. Keep two columns only while the title and description remain comfortably readable; switch to one column earlier when text becomes too narrow.
- **Mobile (≤768px):** Stack in this order: heading, accordion, illustration. Let the accordion fill the container; allow natural title wrapping; preserve all content; scale the image to the container and leave clear spacing after the list. Do not hide the illustration or convert the accordion to a slider unless requested. Each title-row target must be at least 44px high.
- **Small mobile (≤480px):** Reduce padding and gaps without sacrificing readability. Allow long words, domains, and URLs to wrap to prevent horizontal overflow. Do not shrink text just to force a title onto one line.
- If tablet or mobile reference images exist, use them instead of these defaults.

## Accessibility and Motion

- Use `button type="button"` for accordion triggers.
- Give every trigger `aria-expanded` and `aria-controls` pointing to a unique panel ID. Associate the panel with its trigger using `aria-labelledby` when appropriate.
- Support native button activation with Enter and Space; Tab follows interactive elements in DOM order.
- Provide a visible focus indicator. Do not remove the outline without a clear replacement.
- When a panel is closed, its links and buttons must not be keyboard-focusable.
- Maintain at least 4.5:1 contrast for normal text.
- If animating expansion/collapse, use a 200–300ms duration by default; avoid `transition: all`. Measure content height rather than using an arbitrary `max-height` that can clip descriptions.
- Respect `prefers-reduced-motion: reduce` by disabling or shortening transitions.
- Do not add default hover-lift, parallax, or floating effects to this pattern.

## Scope and Delivery Checks

- Add VAT/price notes only when requested and place them with the content they explain. Do not copy unrelated VAT notes into a Features section.
- Do not add CTAs, badges, or statistics that are not in the brief.
- Verify content and ordering, expanded/collapsed state, plus/minus indicators, focus behavior, responsive wrapping, image aspect ratio, no horizontal overflow, and no clipped descriptions.
- Test representative widths of 1440, 1280, 1025, 1024, 768, 480, 375, and 320px. Include long titles/descriptions and reduced-motion behavior.
- Check for JavaScript errors and failed asset loads. When updating an existing project, preserve approved Desktop appearance.
