# Figma → HTML Agent Knowledge Base

Start with `SKILL.md`. References cover extraction, responsive architecture, interactions, QA, and exception handling. Templates hold initial project audits and evidence-based test reporting.

Gates 1–2 analyze and plan the page. Then process each section top to bottom through Gates 3 (Desktop), 4 (responsive), 5 (behavior) and section verification before starting the next. Re-test affected completed sections after shared changes; finish with whole-page integration in Gate 7. The ordered ledger and QA template record both levels of evidence.

For reusable Tabs/Slider/Expanding Cards, read `references/06-spec-heaven-js-animation.md`, adapted from the supplied Spec Heaven. For preservation/completion of existing Desktop HTML, read `references/07-existing-desktop-project.md`, adapted from Spec Master. These references document conflicts and preserve explicit user instructions; examples are not blanket permission to clone content or leave CTAs unconnected.

For Gate 6 scroll reveal and micro-interactions, read `references/08-spec-heaven-scroll-animation.md`. After Gates 3–5, each section completes its own motion audit → choreography → minimal implementation → QA → sign-off before the next. New reveal/hover must exclude actual slider trees, associated controls and affected ancestors; preserve existing slider behavior. Use responsive bounded timing and the motion QA ledger before final integration.

Once Gate 6 is complete, invoke `$ui-ux-pro-max:frontend-interaction-qa` using [its skill](../qa-animation/SKILL.md) and [protocol](../qa-animation/references/qa-protocol.md) on the same project. Complete Slider → Hover → Scroll → Regression per section, fix/re-test failures and finish full-site regression. Record FINAL APPROVED in `reports/frontend-interaction-qa.md` before Gate 7; preserve the stricter slider/ancestor exclusions above. Keep this sibling skill available when copying the skill bundle; a missing dependency must not be silently skipped.

For Figma Slider/Carousel detection, read `references/09-figma-slider-detection.md`. Record source evidence and the four confidence classes in the section matrix before deciding to implement. Automatic conversion requires CONFIRMED_SLIDER; probable candidates need corroboration first. Use the project's permitted shared slider integration and verify real interactions separately from detection confidence.

For every card group, read `references/10-card-classification-and-expanding-detection.md`. Inspect size, content visibility and presentation states before calling it static. Two independent expansion-related signals require PROBABLE_EXPANDING_CARDS and source/code investigation, not automatic expansion. Resolve behavior, implement confirmed interactions and verify in the browser before completion; carry the card ledger through the mandatory post-Gate-6 QA handoff.

## Usage
Copy this folder into the skill directory supported by your AI Coding Agent, or point your Agent to `SKILL.md` as working instructions. Give the Agent an authorized Figma URL and/or screenshots, project ZIP if one exists, required behavior and expected output destination. Require it to fill the templates and deliver source ZIP + QA evidence.

## Source references
- Figma API: https://developers.figma.com/docs/rest-api/file-endpoints/
- Figma node properties: https://developers.figma.com/docs/rest-api/files/
- Figma Dev Mode: https://help.figma.com/hc/en-us/articles/15023124644247-Guide-to-Dev-Mode-in-Figma
- Playwright visual snapshots: https://playwright.dev/docs/test-snapshots
- MDN reduced-motion accessibility: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using_for_accessibility

Values, viewport widths and motion defaults are suggested operational constraints; real Figma/user instructions take precedence.
