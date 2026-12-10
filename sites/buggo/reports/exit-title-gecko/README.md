# Gecko title and matching popup placement

Latest follow-up: the two action buttons now stack vertically, Continue above Save & Exit, with equal full widths. Re-ran `check.mjs`:4/4 viewports PASS including new vertical-position/equal-width checks, visible actions and no popup scrollbar. Only the scoped action grid CSS changed; handlers/title placement remain unchanged. Screenshots/results reflect this latest layout.

2026-12-10. Follow-up request: use the Tắc kè săn mồi ready-title mascot and placement, changing only the popup name; correct spelling and prevent clipped text.

## Final artwork

- Built-in image_gen using the imagegen skill. The existing Gecko ready artwork supplied the character/style reference; subsequent generated variants corrected typography and safe padding. No Google Imagen API or credentials used.
- Final text: `KẾT THÚC` / `LƯỢT CHƠI?`, with the green Gecko above, paws on the title, orange spots and green leaves. Final rendered image visually inspected for accents, letters and complete outlines.
- Source: `public/assets/platform-titles/exit-confirm-gecko-v2.png` (1,349,449 bytes). Runtime: `exit-confirm-gecko-v2.webp`,880x733,108,832 bytes, transparent alpha. Final exact edit prompt and original generated file path: `image-prompt.json`.
- Earlier v1 title assets remain available but are no longer referenced by the exit popup. The earlier generated intermediate images were not integrated into the site.

## Implementation

Only shared exit-popup presentation changed. `public/framework/exit-confirm.js` uses the new asset and the same `forest-result-art forest-panel-art` header classes as Gecko ready. The exact title remains as screen-reader text; image is decorative. Existing description, buttons, pause, save/retry and account logic remain unchanged.

`public/framework/exit-confirm.css` removes the previous inside-card title positioning. It uses the shared header's widths and negative top margins. Transparent padding in the native dialog accounts for the protruding mascot so it remains visible and centered without scrolling. Shared Gecko ready CSS and all other game UI are unchanged.

## Executed checks

- `node reports/exit-title-gecko/check.mjs`:4/4 PASS,1440x900,390x844,320x568,844x390. Checks decoded image, alpha, accessible heading, entire title inside viewport, title protrusion above frame, both buttons visible, no popup scrollbar or horizontal page overflow, Continue and abort cleanup. Computed header width and margin-top match a reference card using the existing Gecko ready classes at every viewport. Geometry measurements use reduced motion.
- Actual game exit browser regression: Gecko online desktop, guest desktop and online mobile3/3 PASS with fixture APIs; no captured page errors. Includes pause/Continue/Escape, failed save, resume/new snapshot/retry and House return. Current evidence: `../exit-confirm/browser-focused.json` and Gecko screenshots.
- `node --test --test-isolation=none test/gecko-exit-session.test.mjs`:1/1 PASS. `git diff --check`: PASS. The full358-test suite passed before these presentation-only edits and was not rerun for the new image.
- Final responsive screenshots and computed placement evidence: `results.json` and the four screenshots alongside this file. Visual inspection includes desktop, mobile portrait and mobile landscape.

One browser rerun initially failed its fixed140ms post-Continue timing assertion. The harness now waits for an actual advancing simulation tick (bounded5s) instead of assuming a rendered frame arrives within140ms. All three Gecko scenarios then passed. No game-loop or resume code was changed for this harness correction.

No gameplay or database changes, commit, push, deployment or production write.
