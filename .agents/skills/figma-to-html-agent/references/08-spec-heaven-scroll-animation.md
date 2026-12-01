# 08 — Spec Heaven: scroll animation and micro-interactions (Gate 6)

## Scope and precedence

Adapted from supplied `spec-heaven-scroll-animation.md`, version 1.2 (Expressive Timing + Professional Hover Interactions). The attachment is reference material for updating Gate 6, not an instruction to modify a website now. Preserve explicit user requirements and the skill's source precedence. Existing approved layout/behavior is the baseline for this motion pass; no redesign, copy/asset replacement or unnecessary HTML restructuring.

Apply after the Gates 3–5 section loop. The source document's five workflow steps map to **Gate 6.1–6.5 within each section**; they do not change Gates 1–2 or replace the Gate 3 → 4 → 5 loop. Reuse existing working motion and add only design-aligned/in-scope effects. Timing here supersedes generic reveal suggestions in other references for this Gate 6 pass; functional component transitions remain governed by their contracts in reference 06.

## 6.1 — Audit the current section

Record heading/eyebrow/description, independent visuals, static card/grid/logo/statistic/FAQ groups and CTA, plus current reveal/hover/transform/opacity ownership, fixed/sticky elements, active overlays, sliders and dynamic canvases. Maintain explicit `allowedTargets` and `excludedSubtrees` per section. Capture pre-motion layout and component behavior/styles for comparison.

Allowed candidates: independent heading/description/CTA, static images, non-slider feature/statistic cards or logo groups, static banners, FAQ items without changing disclosure behavior, and harmless static decor. Candidate status is not permission to animate every item.

### Slider exclusion is structural and applies to reveal AND new hover

- Inspect real DOM and engines. Known candidates include `.swiper`, `.swiper-wrapper`, `.swiper-slide`, `.slick-slider`, `.slick-track`, `.slick-slide`, `.splide`, `.splide__track`, `.splide__list`, `.splide__slide`, `[data-slider]`, `[data-carousel]`, `[data-component="slider"]` and verified project-specific roots/controls. Do not rely only on class names or a generic `.slider` class that might mean something else.
- Exclude each real carousel root, wrapper, track and slide plus **all descendants**: cards, text, images/picture/SVG/video, icons/badges, links/buttons, pagination and arrows. Include associated controls outside the root via their actual ownership/ARIA/engine mapping.
- Also reject an animated ancestor whose opacity/transform/reveal/hover would affect any protected slider node. A static section containing a slider may reveal independent sibling heading/description/CTA, never the common wrapper. Do not add hover to that wrapper either.
- Exclude fixed/sticky anchors, open modals/toasts, dynamic canvas/WebGL and elements with their own motion logic. Check computed position/state, not just `.is-sticky`/`.is-fixed` names.
- Reject both targets inside protected trees and targets containing protected nodes. Check the final selector set at runtime and again after dynamic insertion; opt-out hooks such as `data-no-reveal` must be honored.
- Preserve current slider transitions/hover and all functionality. This exclusion prevents new decorative effects; it is not permission to remove engine transforms, swipe, keyboard navigation or existing motion accessibility behavior.

Do not animate parent and child simultaneously when their transforms/opacity compound. Never overwrite transforms used by hover, parallax, 3D, sticky or a library. Use an already safe independent wrapper, a tested transform composition, opacity-only or omit the effect. Do not introduce a wrapper that changes layout/semantics/containing blocks. Animation must not block pointer events, hide focus or remove content from the accessibility tree.

## 6.2 — Design the section choreography

Choose one main preset (normally reveal-up) and at most one supporting preset per section. Values below are defaults, overridden by measured/approved design; they are not a requirement to add effects absent from the scope.

| Preset | Initial → final | Suggested duration |
|---|---|---:|
| reveal-up | Opacity 0 → 1, Y 24px → 0 | 800ms |
| reveal-soft | Opacity 0 → 1 | 700ms |
| reveal-left/right | Opacity 0 → 1, X −20px/+20px → 0 | 850ms |
| reveal-scale-soft | Opacity 0 → 1, scale .98 → 1 on safe independent visual | 900ms |
| stagger | Grouped reveal-up, starts spaced 150–200ms on Desktop | Per target |
| divider-grow | Decorative line scaleX .94 → 1, opacity .4 → 1 | 750ms |

Default easing: `cubic-bezier(.22,1,.36,1)`; reveal-soft may use ease-out. Avoid per-letter/line reveal, large zoom, heavy blur/clip-path, bounce/spring excess, pervasive parallax or looping decor. Scroll reveal must not animate width/height/top/left/margin/padding.

### Expressive timing and bounded delays

Duration is animation running time; delay is time before it starts. Compute delays from the **same group activation time**, not by awaiting the prior animation's completion. Example start offsets: heading 0ms, description 180–240ms, independent visual 280–380ms, grid starts 320–420ms with 150–200ms item spacing, CTA 450–650ms. Example sequence: 0/200/320/400/570/740/600ms; animations overlap.

Cap the **total delay including the group's base offset** at 900ms for ordinary Desktop content and 650ms for important CTAs. For many items, group by row or use `min(base + index * step, cap)`. Never create an unbounded cascade. Each section activates independently when visible; do not wait for previous runtime section animations to finish or block scrolling. This differs from the implementation-time sign-off order.

| Suggested device tier | Travel | Duration | Group step |
|---|---:|---:|---:|
| Desktop >1024px | 20–30px | 750–900ms | 150–200ms |
| Tablet ≤1024px | 16–24px | 700–850ms | 120–160ms |
| Mobile ≤768px | 12–18px | 600–750ms | 90–130ms |
| Small Mobile ≤480px | 10–16px | 550–700ms | 70–100ms |

Use actual project breakpoints if different. On Mobile cap ordinary-content delay at 500–650ms (choose/document a cap within that range) and important CTA delay at 400ms. Initial-viewport/anchor/focused targets and rapid scrolling require zero/reduced delay so important content is immediately usable. Do not defer hero/LCP or essential first-screen information for choreography.

## 6.3 — Implement minimally and progressively

Reuse suitable existing CSS/JS and a shared reveal lifecycle; attach only audited classes/data attributes to independent targets. Keep motion CSS separate from layout and library overrides. Do not add JS for a CSS-only hover effect.

### Reveal lifecycle and failure handling

- Prefer IntersectionObserver; suggested `threshold: .12` or `rootMargin: '0px 0px -8% 0px'` needs adjustment for small viewports and tall targets. Choose observers per audited group where common start time is required.
- Content is visible by default. Feature-detect observer/media APIs, validate target safety, and successfully register observers before marking eligible offscreen targets pending. If setup/observe fails, remove any pending state and leave content visible. The attachment's simplified snippet hides before observe and omits complete lifecycle/error handling; implement the contract rather than copying it uncritically.
- Targets already visible at load/anchor restoration must not flash hidden. Reveal each target once, then unobserve. Track completion idempotently so repeated init/dynamic scans do not replay motion or duplicate listeners/observers.
- Restore stable visible states on bfcache/pageshow, anchor/hash navigation, late/lazy content and resize. Audit new nodes before enhancement; do not keep pending targets waiting forever after observer errors. On `focusin`, show the target and any pending ancestor promptly so keyboard focus cannot land on invisible content.
- Reduced motion: show pending content immediately and disable only the new reveal/hover translation/scale/decorative motion. React to preference changes at runtime; do not re-hide completed targets if the preference later changes back. Do not apply blanket `transform: none` or timer removal to functional slider nodes.
- Provide no-JS and unsupported observer/media API fallback, error cleanup and component teardown where the app removes sections. With JS disabled, all original content remains visible and useful.
- Prefer transform/opacity, avoid scroll listeners for reveal, layout reads during scrolling, `transition: all` and excessive shadow rendering. Use temporary `will-change` only if needed and remove it on completion/error. Check overflow/CLS/scroll smoothness; do not cover defects with document-wide overflow hiding.

### Micro-interactions outside protected slider trees only

Before deciding or testing hover, apply `11-hover-target-coverage.md` and its target ledger. Resolve feedback independently of static/expanding card behavior; record card/child/button/link coverage and reasons for N/A. A passing CTA is not section hover coverage. The existing protected-tree constraints below still apply.


Retain existing hover if appropriate. Scope enhancements to verified allowed elements, not global selectors such as `.card:hover img`. Do not apply hover to an ancestor containing a slider. Preserve palette, dimensions, typography, spacing, border radius and click/submit semantics.

| Target | Optional response | Duration |
|---|---|---:|
| Interactive card | Lift 2–3px, subtle shadow/border or tint | 240–320ms |
| Button/CTA | Lift 2px, subtle color/shadow; active returns to baseline or tiny .98 scale | 180–260ms |
| Card icon | Independent Y −3px / scale 1.06, or arrow X 2–3px | 250–350ms |
| Image inside card media | Scale 1.04–1.07, normally 1.05; clip only inside existing media frame | 350–500ms, normally 420ms |
| Text link | Color/underline or arrow X 2–3px, without text width change | 180–220ms |

- Restrict hover to `@media (hover: hover) and (pointer: fine)`; preserve touch usability without sticky hover. Give keyboard users visible focus/focus-within where semantic controls exist. Do not make informational cards focusable/clickable or add pointer cursors/button roles. Informational cards should use restrained styling that does not falsely signal an action.
- Focus-visible outline should be clear (for example 2px with suitable offset/contrast). Disabled/loading controls keep their current state and do not lift or animate. Do not replace keyboard focus with hover.
- Icon effects must not rotate/loop, distort SVG or change alignment. Keep branding; suggested subtle color/tint changes are not permission to choose new brand colors.
- Zoom only an image inside a safe media wrapper; preserve wrapper size/radius, source ratio, object-fit/crop and important information. Skip zoom for logos/certificates/functional icons/text-heavy graphics and unsafe contain/pan/3D/parallax imagery. Use border/shadow or no effect instead.
- Separate reveal and hover transform ownership with safe layers/composition, or use shadow/border-only. Test hover after reveal completion; remove residual reveal transform/inline styles that would suppress original hover. Do not reset an existing functional transform during cleanup.
- Reduced motion removes translation/scale immediately, not merely shortens duration to a near-zero value while still moving. Preserve color/focus/active usability.

## 6.4 — Verify the current section

Required motion viewport coverage: **375, 390, 480, 768, 1024, 1280, 1440, 1920px**, plus actual reference widths/project breakpoint neighbors. Record unsupported cases as BLOCKED/NOT TESTED; do not silently omit or declare them passed. Use Chromium/Playwright where available and reference 04's fallback and evidence rules.

| Case | Required observation |
|---|---|
| First scroll / reverse scroll | Safe content reveals once, with coherent group timing; no replay on return |
| Fast scroll / dense grid / Mobile | Bounded total delay, shorter Mobile pacing, important content promptly visible |
| Initial viewport / anchor reload / bfcache / late content | Stable visibility, no significant flash; no duplicate initialization or replay |
| Protected slider and associated controls | No newly added reveal/hover classes, transitions or ancestor effect; original engine behavior preserved |
| Slider interaction regression | Applicable prev/next/dots/drag/swipe/autoplay, keyboard/touch and hidden-to-visible refresh still work |
| Hover after reveal | Lift/icon/image behavior works without transform collision, overflow or clipping important content |
| Buttons/links/forms | Click, submit, active/loading/disabled, focus-visible and tab order unchanged |
| Touch / reduced motion and runtime preference change | No sticky hover or new decorative movement; focus/content remain available; slider functionality survives |
| JS off / observer unsupported / setup error | Original content visible; no pending-hidden targets left behind |
| Resize / scroll performance | No new document overflow, noticeable layout shift or scroll jank |
| Console / assets | No feature-induced JS errors or failed required assets |

Check slider/card/image/controls **computed styles**, selectors and ancestors before/after adding motion. Compare equivalent engine state or temporarily stabilize its own animation for measurement; a moving slider transform itself is expected. Do not claim all computed styles should be unchanged across different slides. Save screenshot/log evidence and actual outcomes; screenshots alone do not prove interaction performance or CLS metrics.

If shared motion code/styles changed, invalidate and re-test affected completed sections, including Gates 3–5 functional behavior. Fix failures and re-test before sign-off.

## 6.5 — Sign off, then move to the next section

Record section name/selector, allowed targets, excluded roots/descendants/affected ancestors, preset/choreography, duration/delay caps, transform ownership, files changed, tested viewports, result and evidence. Use **PASS / FAIL / BLOCKED / NOT TESTED**. No eligible target means no added motion, not a fabricated animation; still verify preservation and applicable performance/accessibility requirements.

Required checks must PASS before processing Gate 6 on the next section. FAIL requires correction; BLOCKED/NOT TESTED leaves the section pending and permits only recovery/independent analysis or transparent partial handoff. Reuse the QA template's Gate 6 ledger. After all sections pass Gate 6, invoke `$ui-ux-pro-max:frontend-interaction-qa` as required in `../SKILL.md`; complete its section checks, fixes/re-tests and full-site regression to FINAL APPROVED before proceeding to Gate 7. Preserve this reference's slider/descendant/control/ancestor exclusions even where that QA protocol permits optional wrapper reveal. Then Gate 7 checks whole-page consistency and regression; Gate 8 summarizes changed files, motion configuration, viewport results, remaining issues/assumptions and unverified items. Do not claim browser tests or numeric fidelity/performance scores without execution and evidence.
