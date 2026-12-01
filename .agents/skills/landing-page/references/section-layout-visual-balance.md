# ADDITIONAL UI/UX RULES — SECTION LAYOUT & VISUAL BALANCE

Apply these supplementary rules when using `landing-page` to design a website or landing page, or to build new sections. They supplement rather than replace the foundational `landing-page` guidance.

## 1. Section Layout Priority

- Limit left/right split layouts used only to separate a title from content.
- Do not default to placing the title on the left and content on the right.
- Avoid repeatedly alternating (zigzagging) layouts across sections.
- Group the title, description, bullet points and CTA into one coherent content block.
- Prefer **Image Left — Content Right** for product, service, feature, benefit or solution introduction sections.
- Do not apply this layout mechanically to every section. Testimonials, pricing, FAQ, statistics and grid-based sections may use more suitable layouts.

## 2. Preferred Desktop Layout — 35/60/5

For sections with an illustration and content:

- Left column: 35% width for the image.
- Right column: 60% width for all content.
- Column gap: 5% width, or an equivalent spacing from the design system.
- Prefer the image on the left.
- Keep the title, description, benefit list and CTA together in the right column.
- Align the columns vertically to create a balanced composition.
- Avoid unnecessary large whitespace between image and content.
- Use CSS Grid or Flexbox to maintain a stable ratio.

## 3. Image Generation — `banner-design` Skill

When a section needs a new image:

- Prefer using the `banner-design` skill to create a section-specific visual when suitable and available.
- Use `landing-page` to determine style, colors, typography and visual consistency.
- Make each image directly relevant to the section content.
- Design the image for the dimensions and aspect ratio of the 35% column; do not default to a traditional wide banner ratio.
- Prefer portrait or near-square images when appropriate.
- Choose illustration, 3D, product visualization, lifestyle imagery or abstract composition according to context.
- Keep titles, descriptions and CTAs out of images; render text as editable HTML for accessibility.
- Do not use random, irrelevant or placeholder images in the finished design.
- If image generation is supported, use it through the `banner-design` workflow.
- If image generation is unavailable, use a suitable existing image or CSS/SVG visual. Never claim an image was AI-generated unless it was actually generated.

## 4. Equal Visual Height — Critical Rule

**The image and content block should be visually balanced in height.**

- On desktop, the two columns should have similar visual height.
- The image should cover most of the content block's visual height.
- Determine image height based on the actual section content.
- If content is taller than the image, adjust image ratio, spacing and layout before increasing image height.
- If content is short, avoid an excessively tall image.
- Do not use fixed heights that clip, overflow or obscure text.
- Do not stretch or distort images to force a target height.
- `object-fit: cover` with suitable `object-position` may be used when it does not crop important content.
- Prefer `align-items: stretch` on the container and vertically center content when appropriate.
- Allow height to expand naturally as content changes.
- Check the balance with multiline content, translated text and different breakpoints.

## 5. Content Hierarchy

In the right content column, prefer this order:

1. Eyebrow / Section Label (if needed)
2. Section Heading (H2 or H3)
3. Description
4. Key Benefits / Features
5. Call To Action (if present)

Also:

- Align content to a consistent left edge.
- Maintain appropriate spacing between heading, description and CTA.
- Limit text line length for readability.
- Avoid adding so many elements that content height becomes unbalanced against the image.
- For information-dense sections, group content or split it into separate sections rather than shrinking typography.

## 6. Responsive Behavior

### Desktop (≥1024px)

- Prefer a 35% image / 5% gap / 60% content layout.
- Keep the two columns side by side.
- Prefer image left and content right.
- Balance the visual height of the columns.

### Tablet (768–1023px)

- Keep two columns only when there is enough room.
- Adjust proportions to maintain readability.
- Switch to one column if content becomes cramped.
- Do not force 35/60/5 when it causes overflow or makes content too narrow.

### Mobile (<768px)

- Switch to one column.
- Choose a logical reading order for the section purpose, such as heading, description, image, then supplementary content or CTA.
- Let the image use the available width and scale its height naturally according to a suitable aspect ratio.
- Do not force image height to match content on mobile.
- Prevent horizontal scrolling.

## 7. Visual Consistency

- Keep image styles consistent across sections.
- Align border radius, shadows, color palette and spacing.
- Use an 8px spacing system or project spacing tokens.
- Limit decorative effects that do not serve the content.
- Do not reuse one image for different content.
- Do not reverse image/text columns solely to create variety.
- Create variety through backgrounds, visual concepts, typography and section composition instead of continuously switching column order.
- Balance visual weight, negative space and content density.

## 8. Priority & Conflict Resolution

These rules supplement `landing-page`; they do not replace its foundational rules.

Priority order:

1. Accessibility and readability.
2. Responsive behavior and content accuracy.
3. Balance between image and content height.
4. Prefer image-left / content-right layout.
5. Consistency of visuals designed with `banner-design`.
6. Additional effects and decoration.

Adjust the 35/60/5 ratio when it harms readability or responsiveness. Honor explicit user requirements, approved references and existing designs; section-specific guidance (for example, a requested accordion layout) takes precedence over this general layout preference.

## 9. Pre-Delivery Checklist

Before finalizing the interface, check:

- Split title/content layouts are not overused.
- Sections with images prefer image-left / content-right when appropriate.
- Desktop proportions are close to 35% / 5% / 60% for suitable sections.
- Image and content heights are visually balanced.
- Images are not stretched or cropped in a way that removes important subjects.
- New images use the `banner-design` workflow when available.
- Images are relevant to the section.
- Typography and CTAs remain in HTML, not baked into images.
- The layout does not create excessive whitespace.
- Responsive behavior works on desktop, tablet and mobile.
- There is no text overflow or horizontal scrolling.
- Contrast, accessibility and loading performance are acceptable.

**Final instruction:** Prefer a consistent 35% left visual and 60% right content layout with a 5% gap for suitable desktop sections. Generate section-specific visuals using the `banner-design` workflow where supported. Maintain balanced visual heights without cropping important content or distorting images. Avoid repetitive alternating layouts and unnecessary title/content column separation. Preserve responsiveness, accessibility and flexibility across all screen sizes.
