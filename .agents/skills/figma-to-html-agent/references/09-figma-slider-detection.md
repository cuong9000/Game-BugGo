# 09 — Figma Slider Detection Rules

## Goal and application

Recognize Slider/Carousel candidates in authorized Figma sources and convert eligible candidates into functional HTML/CSS/JavaScript without redesigning the source. Apply during Gate 1 analysis, record the decision in the section matrix, then implement within the current section's Gate 3 → 4 → 5 loop. This reference supplements component detection in reference 06; it does not change the section advancement gates or Gate 6's protection of actual slider trees.

## Detection priority

Inspect in this order, keeping node IDs/paths and the evidence available from each source:

| Priority | Signal | Inspection and limits |
|---|---|---|
| 1 | Explicit Naming | Case-insensitive meaningful layer/component names: `slider`, `carousel`, `swiper`, `slide`, `track`, `viewport`, `pagination`, `previous`, `next`. Match roles in the actual hierarchy, not incidental substrings or a text label elsewhere. Naming nominates a candidate; it cannot confirm one alone. |
| 2 | Component Structure | A Frame acting as viewport contains a horizontal Track with multiple similarly structured slide instances/items. Inspect parent/child relationships, sizing, positions, gaps and repeated component structure; distinguish a static Auto Layout row/grid from a moving track. |
| 3 | Overflow Behavior | Inspect Clip content and Prototype Horizontal Scrolling where exposed. Check actual content bounds beyond the viewport and the intended scroll direction; clipping alone may merely crop a graphic. If prototype behavior is unavailable, record UNKNOWN instead of inferring it as verified. |
| 4 | Navigation Detection | Previous/Next controls, pagination dots and active indicators belonging to this candidate; inspect prototype actions or approved specifications when available. A decorative arrow or dots alone do not prove track movement. |
| 5 | Visual Pattern | Cards in a horizontal sequence, a partly visible following slide, or content extending beyond a viewport. Treat these as visual clues; a row of cards alone cannot establish a slider. |

These are inspection priorities, not an instruction to accept the first name match or stop gathering corroboration. Distinguish independent observations from repeated descriptions of the same fact: clipping, cropped next-card pixels and inferred overflow may be one overflow cue, not three. Multiple naming keywords are one naming family. Independent overflow and associated navigation can support a probable classification.

For every candidate record the viewport/track/slide/control nodes, source viewport, observed overflow/clipping/prototype state, expected active item, visible item count, source-required controls and any uncertainty. Do not infer node names or prototype settings from a screenshot. Screenshot-only candidates can supply visual evidence and approved behavior specs, but not invented Figma properties.

## Classification and implementation eligibility

| Classification | Required evidence | Implementation decision |
|---|---|---|
| `CONFIRMED_SLIDER` | Clear role-appropriate layer naming **and** compatible slider structure or verified slider behavior. Generic names alone are insufficient. | Automatic slider implementation is allowed within the user's requested scope; still preserve original appearance and test the behavior. |
| `PROBABLE_SLIDER` | At least two independent slider signals, such as verified horizontal overflow plus associated navigation, without sufficient confirmation above. | Do not automatically implement. Cross-check design/prototype and authorized interaction specifications first; record corroborating evidence and the implementation decision. If still ambiguous, keep the slider decision pending rather than silently converting it; do not use static-card classification to bypass unresolved card behavior. |
| `POSSIBLE_SLIDER` | One or a few suggestive features without adequate independent evidence, or unresolved source conflict. | No automatic conversion. Preserve source layout, log uncertainty and inspect additional supplied sources. |
| `STATIC_GRID` | Ordinary grid/row arrangement with no evidence of slider behavior. | Preserve as grid/static layout. Do not add a carousel merely because cards share a row. |

A probable candidate may be implemented after a documented design/spec review supports that behavior; it is not automatic detection confirmation. Reclassify only when the classification criteria are actually met. Explicit user instructions to build a slider remain authoritative and must be recorded separately from inferred detection confidence. Ask only when unresolved behavior is essential to completing the requested functionality; do not create an approval gate for confirmed candidates.

Do not confuse in-place card expansion with track movement. A larger active card with collapsed neighbors can be Expanding Cards. A candidate can combine Tabs, Slider and/or Expanding Cards only when each behavior has supporting evidence. Consult reference 06 before choosing its component engine.

STATIC_GRID describes absence of slider behavior, not proof of STATIC_CARD. Apply `10-card-classification-and-expanding-detection.md` to card behavior independently: inspect size/content/presentation, flag two independent expansion cues and resolve them before completion. Grid arrangements can contain interactive/expanding cards; combined classifications are allowed only with evidence.

## Implementation rules

1. Reuse the shared UI Core and an existing suitable slider integration. Prefer **Swiper.js when the project allows it** (existing dependency or authorized addition consistent with its stack, licensing, dependency and delivery constraints). Otherwise use **vanilla JavaScript**, optionally with CSS scroll-snap. Do not add a second engine or load a duplicate library for each section; document the choice and dependencies. This preference does not authorize adding libraries to a project that prohibits them.
2. Preserve measured slide/card dimensions, gaps, container/viewport bounds, typography, images/crops and Desktop layout. Derive responsive visible count and control placement from supplied frames/specs, or document the adaptation when absent. Keep overflow inside the slider viewport.
3. Support Previous/Next, pagination, touch swipe, keyboard and responsive behavior as required. Render controls/indicators **only when the design or authorized interaction spec requires them**; do not invent arrows/dots or duplicate controls just because the engine offers them. Keep swipe/keyboard access usable when visible controls are absent.
4. Scope controls, keyboard handling, state and listeners per instance. Do not hijack page scrolling or arrow keys in text inputs/editable controls. Recompute bounds after resize, asset readiness and hidden-to-visible transitions; refresh nested instances as specified in reference 06.
5. If there are too few source items to move, disable/hide relevant movement controls or render a stable static list. Do not clone content to manufacture a working slider unless separately authorized under reference 06. Autoplay and loop remain opt-in, not detection defaults.
6. Carry actual slider roots, associated controls and affected ancestors into Gate 6's protected set. New scroll reveal/hover must not alter the functional engine or its content.

## Functional verification and evidence

At the current section's Gate 5, execute and record applicable checks:

- Initial state/visible count, content order, dimensions/gaps/crops match the reference.
- Required Previous/Next changes the displayed items, respects bounds/loop configuration, and updates disabled state and pagination correctly.
- Pagination selects the intended slide/page when supplied; no invented controls appear.
- Touch swipe, local keyboard/focus and responsive resize actually work; insufficient-item behavior is stable.
- Independent/nested/initially-hidden instances operate without shared state, duplicate listeners or geometry errors.
- No unintended document overflow, broken essential assets or uncaught JS errors; no layout regression in completed sections after shared-engine changes.

Record node evidence/classification separately from runtime verification. `CONFIRMED_SLIDER` describes source confidence, **not** a passing interaction test. Use PASS/FAIL/BLOCKED/NOT TESTED with commands/browser/viewport and screenshot/log references; never declare a slider functional solely from code review or a still screenshot. Gate 7 rechecks the integrated page, and Gate 6 separately verifies motion exclusions.
