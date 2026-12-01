# 07 — Existing Desktop project preservation (Spec Master)

Adapted from user-supplied `spec-master.md`. Use when the user asks to complete responsive behavior/interactions on an existing HTML Desktop project. The document's request to unzip, code and deliver is not a standing instruction to modify another project. A ZIP is an input option, not mandatory for all skill usage; work from an authorized folder when supplied.

## Intake and baseline

- Inspect the authorized archive/folder before editing: HTML pages, CSS load order, JS initialization, fonts/images, relative paths, dependencies and existing interactions. If extracting, keep paths inside the intended destination and preserve the original archive/files.
- Read supplied reference images and functional specifications as source data; record the scope and conflicts with the user's requirements.
- Identify sections in document order, current containers/grids/type/spacing/breakpoints, missing assets, fixed sizes and overflow risks. Reuse working components and avoid double initialization.
- Briefly report the current structure, problems, expected component behaviors, proposed file moves and responsive/interaction work, and missing inputs. Continue within authorization; this is not an automatic approval gate.
- If browser tools work, capture the original approved Desktop at its reference viewport before modifying. Otherwise mark the visual baseline unverified. Preserve Desktop's content, order, typography, colors, dimensions, spacing and image proportions.

## File organization without destructive rewriting

Reuse a suitable existing structure. An optional arrangement is `images/`, `fonts/`, `assets/icons|videos|documents/`, `css/style.css`, `css/responsive.css`, `css/interactions.css`, `js/main.js`, and `vendor/`. Do not create empty directories or force a second convention alongside reference 06's shared core layout.

Move files only when useful to the requested task. Check filename collisions by content; do not overwrite differing assets. Update HTML/CSS/JS paths including `src`, `srcset`, `href`, `url()`, font and dynamically constructed paths. Preserve CSS cascade order, JS dependency order, existing pages, classes and IDs. Make only necessary semantic/accessibility/interaction markup changes; do not rewrite working HTML or migrate frameworks.

## Source and linkage decisions

For explicitly approved Desktop preservation, existing HTML/CSS is the Desktop visual baseline; supplied Tablet/Mobile screenshots govern their viewports and approved functional specs define behavior. User-selected source and corrections remain first. Log conflicts, assumptions and deviations rather than redesigning.

Keep real URLs and valid internal anchors. Use buttons for actions. The source document proposes `href="#"` for unknown destinations; this skill does not manufacture links or count placeholders as working CTAs. If placeholders already exist or are explicitly requested, prevent only their top-jump behavior, list them as unconnected in README/QA, and leave valid anchors functional. Ask for a mapping only when essential. Forms cannot report submission success without a real successful handler/backend response.

## Application inside the section loop

Gates 1 and 2 remain unchanged. After planning, process sections top to bottom: **Gate 3 Desktop preservation/completion → Gate 4 responsive → Gate 5 behavior → section checks**, then advance only after required checks pass. Do not perform a page-wide responsive or JS pass before finishing each section. Shared file moves/core changes require re-testing affected completed sections.

- Desktop: preserve all approved visuals and source assets. Do not replace imagery with emoji/generated alternatives, flatten content into a screenshot or add unrequested sections.
- Responsive: reuse existing responsive rules; follow supplied frames first. Defaults of 1024/768/480px are examples, not fixed requirements. Check actual source widths, intermediate widths, and adjacent breakpoint values. Do not mask layout defects with document-wide `overflow-x: hidden`; contain intentional wide tables/carousels.
- Without Mobile measurements, type suggestions (section heading 24px, description 16px, card heading 16–18px, body 14–16px) and 4/8px spacing rhythms are inference aids only. Preserve informative content, crop/ratio/object-position, usable touch targets (about 44px where suitable) and touch navigation without hover dependency.
- Use the contracts in reference 03 and reference 06 for applicable interactions. Autoplay is opt-in; few items disable movement. Keep labels, validation, focus restoration, modal focus/body locks, sticky-anchor offsets and clipboard outcomes truthful.
- Keep static responsive layout stable before optional animation. Hover may use 180–300ms transitions and 1–2px translation on capable pointers. Optional reveal may use IntersectionObserver, 20–32px translation, 500–800ms duration and bounded 60–100ms staggering. These are design-dependent suggestions, not a mandate to add animation.
- Do not delay first-screen primary content; show content by default if JS/observer fails. Reduced motion disables nonessential movement/autoplay. Avoid scroll hijacking, excessive `will-change`, layout shifts and unrequested parallax/glow/loops.

## Integration and handoff

After all sections pass Gates 3–5, complete Gate 6's per-section motion workflow, then invoke `$ui-ux-pro-max:frontend-interaction-qa` and reach FINAL APPROVED before Gate 7. Follow the mandatory handoff in `../SKILL.md`, preserving the project's layout and stricter motion exclusions. Run final page integration and recheck Desktop after Mobile/shared changes. Verify fonts/images are ready; compare reference viewports; test resize, all interaction states, no-JS, reduced motion, focus/keyboard, console/assets and document overflow. Example source widths 360/390/480/768/1024/1280/1440px supplement, rather than replace, required source and relevant skill coverage. Static inspection alone does not establish runtime/visual PASS.

Lazy-load appropriate below-fold images, retain intrinsic sizes/aspect ratios, and keep critical hero imagery eager. Preserve authorized original fonts and brand colors; document accessibility conflicts instead of silently changing branding. Avoid new large libraries if existing functionality suffices.

In Gate 8 document files changed/moved, dependencies, component configuration, animation, placeholders, backend gaps, original-vs-final Desktop evidence, responsive results, assumptions and unverified items. Supply source/assets and a verified ZIP if requested. Reuse the skill's QA and section matrix templates; never fabricate fidelity/performance scores or completed tests.
