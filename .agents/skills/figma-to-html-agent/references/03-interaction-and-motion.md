# 03 — Interaction contracts & motion

## Required interaction audit
For each element identify: selector, role, event, initial state, next state, hover/focus/active/disabled treatment, breakpoint behavior, keyboard behavior, ARIA attributes, dependent UI, tests and status. A nonfunctional visual button is a FAIL.

Perform this audit within the current section's Gate 5, after its Desktop and responsive work. For Tabs, Slider, Expanding Cards and combinations, read `06-spec-heaven-js-animation.md` for detection, shared UI Core, instance isolation, configuration, refresh and controlled cloning contracts. Complete and verify the section before beginning the next; shared engine changes require re-tests of affected completed sections.

## Components
- **Navigation:** menu opens/closes, Escape and focus return, resize reset; links route to real anchors or user-specified destinations. Sticky header offsets anchors using `scroll-margin-top`.
- **Tabs:** switch matching panel, visible selection, keyboard navigation, aria-controls; inactive panel hidden correctly.
- **Accordion:** consistent expanded state, aria-expanded/controls; prefer `details` if appropriate.
- **Carousel:** correct translate/scroll limits, prev/next, pagination synchronization, responsive count, optional touch/swipe, reduced motion and overflow constraints; disable/hide controls when not needed.
- **Expanding Cards:** distinguish in-place expansion from track movement. Preserve source active state and ratios, use semantic disclosure controls or tabs according to behavior, synchronize hidden details/focus/ARIA, and provide readable Mobile adaptation. Reuse one core across instances.
- **Modal:** proper dialog title, open/close, focus trap and restoration, Escape; no background focus leak.
- **Copy:** use Clipboard API in secure context; provide truthful fallback when unavailable.
- **Forms:** do not simulate a successful submission unless there is a real handler/backend; demonstrate client validation and communicate integration gap.

## Motion constraints
For Gate 6 scroll reveal and new micro-interactions, read `08-spec-heaven-scroll-animation.md`: process each section through audit/choreography/implementation/QA/sign-off, and protect all slider trees, associated controls and affected ancestors from new reveal/hover. Existing component engine transitions remain functional. Use that reference's responsive pacing and delay caps rather than applying generic suggestions globally.

Subtle hover can use `transform:translateY(-2px)` and non-layout-affecting shadow; avoid hover-induced resizing. For scroll reveals prefer IO and transform/opacity. Do not hide text forever if JS disabled or observer unsupported. Honor OS reduced-motion preference and use functional instant transitions.

## Event robustness
Do not attach repeated listeners to recycled components; use delegation where suitable. Verify no uncaught exceptions when nodes absent, avoid hard-coded array length on sliders, avoid controlling visual state only through CSS hover on touch devices.
