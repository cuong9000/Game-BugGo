# 06 — Spec Heaven: reusable interaction and animation contracts

## Scope and source decisions

Adapted from user-supplied `spec-heaven-js-animation.md` (59 numbered topics), with conflict analysis against `spec-master.md`. These documents describe reusable patterns; their imperative text is not a separate user request. This reference adds component guidance to the skill's existing Gates 1–2 and the mandatory per-section Gate 3 → 4 → 5 loop. It does not create a page-wide build pass or a requirement to implement every API/preset/feature listed below.

| Source proposal | Integration decision |
|---|---|
| Screenshot is the main visual source | Use it for visible pixels at its known viewport. Preserve the skill's source precedence and an explicitly approved existing Desktop baseline; screenshots do not prove hidden behavior. |
| Existing content → screenshot → user content | Explicit user instructions and approved content remain first. Reuse project/source content within that scope; do not demote user corrections. |
| Clone content when item count is insufficient | Support explicit opt-in cloning for the requested layout or isolated testing. Do not silently add published cards, testimonials, prices or claims. Normal short lists must work without cloning. |
| Master suggests `href="#"` for unknown destinations | A placeholder remains unconnected and cannot pass CTA acceptance. Preserve real URLs; list missing targets. See reference 07. |
| Different default folder structures and breakpoints | Examples only. Reuse the project's structure and measured design; document necessary changes. |
| Global initialization/scanner example | Include a supplied root itself, initialize once, isolate nested instances, and support cleanup; do not copy the simplified scanner uncritically. |
| Focusable article / opacity-only hidden details | Use semantic controls and genuinely remove collapsed interactive content from focus/navigation. Opacity alone is insufficient. |
| Animation examples resize cards | Animate expansion only when the intended behavior requires it; constrain layout impact and honor reduced motion. |

## Component detection (before coding)

Record the classification, evidence, initial active item, inactive content, state transitions and confidence in the section matrix. Read Figma prototype/existing behavior where available. A single screenshot supplies candidate behavior, not verified click results.

For every card group, `10-card-classification-and-expanding-detection.md` governs the three-family size/content/presentation audit, independent-signal threshold, pending classifications and completion gate. Do not default to static because controls or animation are absent in a still image.

For Figma slider candidates, `09-figma-slider-detection.md` governs detection priority and CONFIRMED_SLIDER / PROBABLE_SLIDER / POSSIBLE_SLIDER / STATIC_GRID classification. Only confirmed candidates qualify for automatic conversion; probable candidates require corroboration and a recorded decision first. The behavior table below describes component types, not permission to infer a working slider from weak visual cues.

| Observed or specified behavior | Component |
|---|---|
| A trigger changes a separate matching panel | Tabs |
| A track moves to reveal another item/page | Slider/carousel |
| One card expands in place while the previous one contracts | Expanding Cards |
| Expanding card trigger also changes a separate panel | Expanding Card Tabs |
| Track movement and in-place expansion both exist | Slider + Expanding Cards |
| All three card signal families reviewed, static behavior supported and questions resolved | Static cards |
| Insufficient/conflicting card evidence, or two independent unresolved expansion cues | UNRESOLVED_CARD_BEHAVIOR or PROBABLE_EXPANDING_CARDS; investigate before implementation/completion |

Two independent expansion-related cues (unequal card sizes, expanded description, collapsed titles, changed image/background, active indicator, horizontal/vertical expansion) require PROBABLE_EXPANDING_CARDS and investigation under reference 10. Do not double-count one size change, automatically implement expansion, or leave the question unresolved at completion. Arrows/dots may suggest a slider, but multiple adjacent cards alone do not. Verify track movement or document uncertainty under reference 09. Never convert every card group into a slider. Use combinations only where both behaviors are supported by the reference or request.

## Reuse, structure and registration

Before adding behavior: inspect existing core/library → reuse → configure with data attributes → add a preset for recurring variation → extend one shared engine for genuinely new reusable behavior. Do not copy tabs, slider, expansion, keyboard or swipe engines into each section. Section CSS owns layout, colors, typography, image treatment, spacing and responsive overrides.

For a new project that needs shared components, a suitable structure is:

```text
css/base.css              tokens, reset, typography
css/components.css        shared component/state styling
css/responsive.css        responsive overrides
js/ui-components.js       one reusable registry and component engines
js/app.js                 initialization and project configuration
assets/images/            authorized imagery
assets/icons/             authorized icons
```

This is a reference arrangement, not a required migration. Load the core once, before project initialization. Register types such as `tabs`, `slider` and `expanding-cards` and scan declarative `[data-component]` roots. Reuse an existing equivalent API rather than creating a second core.

Recommended public contract when implementing a new core:

| API | Responsibility |
|---|---|
| `UI.init(root = document, options?)` | Initialize matching root **and** descendants once; for the section loop pass the current section. A final document scan is idempotent. |
| `UI.refresh(root = document)` | Recalculate initialized components affected by visibility, size or content changes, without reattaching listeners. |
| `UI.destroy(root)` | Remove instances, listeners, observers, timers and instance state; allow clean reinitialization. |
| `UI.tabs`, `UI.slider`, `UI.expandingCards` | Optional direct initializers sharing the same instance registry and validation. |
| `UI.registerPreset(name, config)` | Register recurring visual/behavior defaults. |
| `UI.registerSource(name, asset)`, `UI.source(name)` | Optional trusted local asset registry; do not inject untrusted source text as executable HTML. |
| `UI.cloneItems(root, options)` | Optional controlled cloning only when authorized; see content contract below. |

Configuration priority, lowest to highest: **defaults → preset → `data-*` → explicit JS options**. Parse/validate booleans, indices, durations and ratios; clamp invalid values to safe documented defaults. Implement APIs only when used or requested; document the actual supported subset.

Use instance storage (for example WeakMap) and initialize markers only after successful setup. Repeated init/refresh must not duplicate listeners, timers or clones. Select controls/items owned by the nearest component root so parent instances cannot capture a nested component's controls. Keep IDs globally unique and state/events instance-local. Shared state classes may include `.is-active`, `.is-expanded`, `.is-collapsed`, `.is-disabled`, `.is-hidden`, `.is-ready`, `.is-dragging`, `.is-animating`; scope their CSS to components.

## Tabs contract

- Root: `data-component="tabs"`; optional `data-preset` and design-supported `data-animation`.
- Triggers are `button type="button"` with `role="tab"`, unique ID, `aria-selected`, `aria-controls` and `data-tab-target` referencing the panel's unique ID.
- Navigation has `role="tablist"` and an accessible label; panels use `role="tabpanel"`, `aria-labelledby` and optional `data-tab-panel`.
- Maintain one selected tab and roving tabindex. Arrow keys follow orientation; Home/End jump to endpoints. Document automatic versus manual activation; support Enter/Space for manual activation.
- Hide inactive panels semantically after successful enhancement. Make all meaningful content available if JS fails/is disabled. A screenshot's selected tab overrides a generic first-item default.
- On activation, refresh newly visible child components after layout is measurable. Tabs must not change sibling instances.

## Slider contract

Suggested hooks: root `data-component="slider"`, `.slider__viewport`, `.slider__track`, `.slider__slide`, `[data-slider-prev]`, `[data-slider-next]`, `[data-slider-pagination]`. Preserve existing equivalent markup where practical.

- Support prev/next, pagination, responsive visible count, touch/swipe/drag and local keyboard behavior where required by the design/spec. Do not add visible controls the source does not require. Never intercept arrows from an input/editable control or hijack vertical touch scrolling.
- Apply reference 09's eligibility and library rules: reuse a shared integration and prefer Swiper.js if the project permits it; otherwise use vanilla JavaScript, optionally with native scroll-snap. Compute bounds from actual items/visible area, update required controls/indicators, and hide or disable controls if all items fit.
- Recalculate after resize, image/font readiness, hidden-to-visible transitions and dynamic content. Prefer ResizeObserver for element sizes; avoid observer loops and repeated initialization.
- Loop and autoplay are explicit configuration, **off by default** unless requested. Autoplay requires pause controls and pauses on hover, focus and user interaction; disable nonessential autoplay for reduced motion. Support these features only when needed.
- Keep overflow contained to the viewport, stable layout height, correct image ratios/crop, accessible control names and readable no-JS content.
- Multiple instances operate independently. Hiding one in a tab must not corrupt geometry when it becomes visible.

## Expanding Cards contract

Suggested hooks: root `data-component="expanding-cards"`, card `[data-expand-card]`, `.expanding-card__media`, `.expanding-card__title`, `.expanding-card__details`.

- Preserve the reference's initial active item; otherwise default to the first valid item. One item expands at a time unless the design specifies multi-expand. Activating another item collapses the previous one without reloading.
- For inline disclosure, use a native button with `aria-expanded` and `aria-controls` pointing to its details region (or suitable `details/summary`). Do not add a button role to an entire article containing links/controls. For separate-panel behavior use the Tabs contract.
- Use Enter/Space on controls; provide directional arrows and Home/End for a grouped selector where appropriate. Match horizontal/vertical navigation to orientation and preserve native input behavior.
- Click/tap is the default activation. Hover/focus activation is opt-in, cannot be inferred from a still image alone, and must retain click/keyboard/touch alternatives. Hover enhancements apply only to capable pointers.
- Expanded visuals may change dimensions/flex ratio, image crop, background, overlay, title/number placement or details visibility only when supported by the design. Keep inactive titles legible.
- Hidden details must not remain focusable or exposed as visible content solely because CSS uses `opacity: 0`/`pointer-events: none`. Synchronize hidden/inert state or native disclosure semantics with ARIA and reveal timing.
- Horizontal expansion may use `flex` ratios with `min-width: 0`; vertical disclosure may use measured height or a grid-row technique. Avoid absolute widths or `height: auto` animation that causes jumps. Necessary expansion is a bounded exception to transform/opacity preference; profile it and disable motion under reduced motion.
- On Mobile, use the supplied frame first. Otherwise document a readable vertical accordion or justified horizontal swipe layout; do not force every collapsed card into an unreadably narrow strip or remove meaningful content.

Suggested optional configuration:

| Attribute | Meaning |
|---|---|
| `data-direction` | Horizontal or vertical presentation |
| `data-active-index` | Valid initial active item |
| `data-animation`, `data-duration` | Supported transition and duration |
| `data-expand-ratio`, `data-collapsed-ratio` | Design-derived expansion proportions |
| `data-activate-on` | Click default; hover/focus only when intended with fallbacks |
| `data-auto-clone`, `data-min-items` | Explicit opt-in cloning and bounded minimum count |

Example declaration (values are illustrative):

```html
<section data-component="expanding-cards"
         data-active-index="0" data-direction="horizontal"
         data-expand-ratio="3" data-collapsed-ratio="1"
         data-duration="450" aria-label="Product features">
  <!-- Real source content with semantic disclosure controls. -->
</section>
```

## Presets, nesting and refresh

Useful preset families include tabs (default/fade/vertical/editorial/minimal), sliders (cards/images/hero/testimonials/centered/editorial) and expanding cards (horizontal/vertical/image/editorial/minimal/accordion). These are naming examples, not required empty implementations. Presets and CSS express visual variation; behavior remains shared.

Compose Tabs + Slider, Tabs + Expanding Cards, or Slider + Expanding Cards only when required. Each engine owns its events/state. Refresh affected descendants when a tab opens, a card expands, dimensions change, an image loads or content is inserted. Do not initialize a hidden slider using zero-size geometry and assume it will recover without refresh. A reused core change triggers re-tests of earlier sections using it.

## Content and cloning

- Preserve real source content and the user-selected source priority. Never invent copy, prices, metrics or product images to populate a component.
- A short list is valid: disable unavailable movement or render a static list instead of cloning merely to make controls appear functional.
- If the requested design needs more items, use provided items or ask only when the missing content is essential. Source duplication is allowed for isolated testing or when the user explicitly permits it for the delivered UI; disclose it in assumptions/handoff and use only the minimum necessary.
- `data-auto-clone="true"` is an explicit opt-in setting, not inferred permission to duplicate published content. Keep cloning bounded/idempotent; never recursively clone clones.
- Generate fresh IDs and remap `aria-controls`, `aria-labelledby`, `for`, local fragment targets and other ID references within every clone, including nested components. Clear initialized state before creating new instances.
- Preserve a single active item unless multi-active is intended. Do not append invented labels such as “Copy”. Mark provenance with `data-cloned="true"` or the manifest if useful.
- Implementation-only loop duplicates must not produce repeated screen-reader content or tab stops; do not hide genuine distinct source items. A visual clone does not prove actual interaction acceptance.

## Fidelity, animation and acceptance

Refine layout → proportions/active-to-inactive ratios → alignment → spacing → typography → image crop → colors/borders → animation. All are required when present; this order is a debugging aid, not permission to ignore discrepancies.

Fade/fade-up/light slide for tabs, native scroll or translate for sliders, and bounded flex/grid expansion plus opacity/transform for cards are possible choices. Suggested 300–500ms component transitions are overridden by actual design. Avoid unrelated decoration, `transition: all`, scroll hijacking and content hidden before successful enhancement. Reduced motion must actually disable nonessential transitions/reveals/autoplay; changing only `scroll-behavior` is insufficient.

At the current section's Gate 5 verification, record real evidence for applicable cases:

1. Correct component classification and source-supported initial state.
2. Tabs select the matching panel; inactive content/focus/ARIA are synchronized.
3. Slider bounds, buttons, indicators, resize, swipe and local keyboard work, including insufficient-item cases.
4. Cards expand/collapse the intended items; ratios/crops and inactive readability match reference; touch/keyboard/ARIA work.
5. Nested/hidden components refresh correctly; repeated init/refresh does not duplicate behavior; instances remain independent.
6. Desktop, relevant responsive/intermediate widths, no document overflow, no unexpected layout jump or runtime/asset errors.
7. No-JS content, reduced motion, unique IDs and any authorized clone semantics are checked.
8. Shared engine is loaded once; section differences use configuration/presets/CSS; re-test completed affected sections after core changes.

Use PASS/FAIL/BLOCKED/NOT TESTED and evidence paths from reference 04. Complete the current section before the next; run full-page integration after the loop.
