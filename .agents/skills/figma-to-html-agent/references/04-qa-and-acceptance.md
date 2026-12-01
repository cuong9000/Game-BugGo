# 04 — QA plan, acceptance, evidence

## Section checks and final integration

Apply this reference at two levels. First, after Gates 3 → 4 → 5 for each section in top-to-bottom order, run applicable visual/responsive/functional checks and record evidence before implementing the next section. A static section records no applicable interaction without inventing one. FAIL requires correction; BLOCKED/NOT TESTED keeps the section pending rather than permitting advancement. Cross-section journeys are separately recorded as pending until their targets can be tested at integration.

Second, after all sections pass and Gate 6 is complete, invoke `$ui-ux-pro-max:frontend-interaction-qa` through [its skill](../../qa-animation/SKILL.md) and [protocol](../../qa-animation/references/qa-protocol.md). Run its section-by-section Slider → Hover → Scroll → Regression checks, fixes/re-tests and full-site regression; record FINAL APPROVED and link `reports/frontend-interaction-qa.md` before proceeding to Gate 7. FAIL/BLOCKED/UNVERIFIED/NOT TESTED keeps that transition pending. Preserve this skill's stricter slider/ancestor motion exclusions.

Then run Gate 7 on the entire page. Verify Header/Footer, navigation destinations/offsets, section order, common CSS/tokens, shared UI Core, nested and multiple instances, body/focus state and resizing. Changes to a shared dependency invalidate affected section results until re-tested. Final integration evidence is required even when individual section checks passed. Reuse overlapping current-code evidence from the mandatory handoff; run remaining checks and re-test invalidated results rather than repeating unchanged verified cases unnecessarily.

Gate 6 has its own section-by-section audit/choreography/implementation/QA/sign-off loop after Gates 3–5. Apply `08-spec-heaven-scroll-animation.md` for required motion viewports, slider/ancestor exclusions, hover-after-reveal, bounded delays, first/fast/reverse scroll, anchor/bfcache, no-JS/error recovery and runtime reduced motion. Record evidence in the Gate 6 ledger; new motion must not invalidate the earlier behavior/layout results.

Enforce `10-card-classification-and-expanding-detection.md` at section checks, Gate 6 review, the mandatory QA skill handoff and final integration: every group must have resolved evidence-backed behavior and verified required interactions. PROBABLE_EXPANDING_CARDS or UNRESOLVED_CARD_BEHAVIOR prevents PASS/COMPLETED/APPROVED/FINAL APPROVED; missing evidence is BLOCKED/NOT_VERIFIED, never default STATIC_CARD. Link the card ledger and final counts (cards/groups inspected, expanding behaviors, fixes, unresolved issues) across QA reports.

## Test matrix

Apply `11-hover-target-coverage.md` before Hover QA and carry its ledger through the mandatory handoff/final acceptance. Resolve expectations per card, required child icon/image, button and link; STATIC_CARD is not hover N/A, and CTA PASS is not card/section PASS. Required feedback needs before/hover/leave browser evidence, reset and applicable variant/geometry/focus/touch/reduced-motion coverage. Missing/broken/untested required feedback or unresolved expectations prevents approval; NOT_REQUIRED needs a rationale, not an invented effect.

- Desktop: source frame width + 1025, 1152, 1280, 1366, 1440, 1536, 1600, 1728, 1920, 2560 where relevant.
- Tablet: 769, 820, 1024.
- Mobile: 320, 360, 375, 390, 414, 480, 768.
- Browser priorities: Chromium; optionally Firefox/WebKit if environment supports it.
- Conditions: fresh load, scrolled states, keyboard-only, touch simulation, reduced motion, slow asset load if feasible.

## Visual compare
Use screenshots at identical viewport/browser/font readiness, page zoom and stable dynamic state. Verify overall sections, heading wraps, exact imagery/crops, container boundaries, card heights/gaps, color and shadow, whitespace, overlay stacking, sticky positions and no accidental clipping. Pixel difference thresholds depend on project and browser rasterization; no universal '99% accuracy' claim.

## Automated browser cases
1. Page loads with no uncaught JS exceptions and no broken essential assets.
2. `document.documentElement.scrollWidth <= window.innerWidth` except intentional contained scroll containers.
3. Every menu/tabs/accordion/slider/modal/copy CTA works by mouse and keyboard; touch where relevant.
4. Navigation scrolls to correct target and content is not covered by sticky header.
5. On all key viewports, important text is visible, cards do not overlap, controls are reachable and focus is visible.
6. `prefers-reduced-motion: reduce` disables non-essential motion.
7. Screenshots saved with explicit viewport names; references and diffs reviewed.

## Evidence requirements
Include commands run, device/browser/runtime versions if available, screenshots/diffs paths, console errors, failed requests, interaction pass/fail table, known browser restrictions and test limitations. A screenshot by itself is not evidence every interaction works.

## Definitions
- PASS: actually executed, result meets stated expectation.
- FAIL: executed, observed contrary outcome.
- BLOCKED: tool/environment dependency prevented execution; document attempted recovery.
- NOT TESTED: deliberately omitted or unsupported; never report as PASS.

## Release gates
Critical: crashes, missing primary content/assets, nonworking primary CTAs, severe visual displacement, navigation lock, uncontrolled horizontal overflow, severe accessibility trap. Major: mismatched responsive layout, broken interaction state, stale content. Minor: tolerable small visual discrepancies due to rasterization. Deliver `PASS` only when no critical blockers and required validation actually ran; otherwise `PARTIALLY VERIFIED` or `NOT VERIFIED`.

## Playwright sample
```js
import { test, expect } from '@playwright/test';
for (const width of [375, 768, 1024, 1366, 1920]) {
  test(`layout ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('http://127.0.0.1:4173');
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    expect(overflow).toBe(false);
    await page.screenshot({ path: `screenshots/${width}.png`, fullPage: true });
  });
}
```
Adjust URL/height and account for intended document scroll regions. Screenshots need reference comparison, not merely capture.
