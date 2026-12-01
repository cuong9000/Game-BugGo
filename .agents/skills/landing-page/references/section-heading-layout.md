# SECTION HEADING LAYOUT RULES — MANDATORY

## 1. Objective

Standardize the layout of section headings across landing pages and websites.

**Default rule: Prefer center-aligned section headings. Limit the use of left-right (split) heading layouts.**

## 2. Default Layout — Center Alignment

- Center alignment must be the default for section headings.
- Position the section label, title and description in a vertically stacked layout.
- Center-align the entire heading group horizontally within the section container.
- Use balanced spacing between the label, heading and description.
- Maintain a clear visual hierarchy.
- Limit the heading container width to ensure readability.
- Use generous negative space around the heading.

**Preferred structure:**

```text
              SECTION LABEL

          SECTION HEADING TITLE

       Supporting description text
             (if applicable)

          [SECTION CONTENT]
```

## 3. Limit Split Layouts

Avoid using left-right layouts for section headings by default.

Do not automatically place:

- Heading on the left and description on the right.
- Heading on the left and CTA on the right.
- Section label on one side and heading on the other.

Only use split layouts when they provide a clear functional or content-related advantage.

Acceptable exceptions:

- Editorial sections requiring asymmetric composition.
- Section headers with complex navigation controls.
- Data-heavy dashboards or enterprise interfaces.
- Existing designs that explicitly require a split layout.

## 4. Typography & Spacing

- Use Inter as the default font family.
- Maintain consistent heading sizes throughout the website.
- Use responsive typography with `clamp()` where appropriate.
- Apply balanced vertical spacing between section label, heading and description.
- Keep descriptions at a comfortable reading width.
- Avoid excessively wide or overly narrow headings.
- Do not insert unnecessary manual line breaks.

## 5. Responsive Behavior

**Desktop**

- Default to centered headings.
- Keep title and description vertically stacked.
- Maintain balanced spacing and a consistent max-width.

**Tablet**

- Preserve center alignment.
- Adjust heading width and spacing to the available viewport.

**Mobile**

- Prefer center alignment for marketing and landing-page section headings.
- Reduce font sizes and spacing appropriately.
- Allow natural text wrapping.
- Avoid horizontal overflow.
- Use left alignment only when it clearly improves readability or follows an approved design.

## 6. Visual Consistency

- Apply the same section-heading structure across related sections.
- Avoid randomly alternating centered and split layouts.
- Maintain consistent alignment, typography and spacing.
- Create visual variety through section content, card layouts, illustrations and backgrounds rather than unnecessary heading alignment changes.

## 7. Priority Rules

1. Center-aligned section heading — DEFAULT.
2. Left-aligned stacked heading — Allowed when content or layout requires it.
3. Left-right split heading — EXCEPTION ONLY.
4. Asymmetric editorial heading — Only when explicitly justified.

## 8. Quality Assurance

Before finalizing any section:

- Verify that the section heading follows the default centered layout.
- Check that the title, label and description form a coherent vertical group.
- Ensure spacing is visually balanced.
- Confirm typography consistency.
- Verify responsive behavior.
- Review any split heading layout and justify why it is necessary.

**Final principle:**

Use centered section headings as the primary design pattern.

Avoid left-right heading layouts unless they clearly improve functionality, readability or composition.
