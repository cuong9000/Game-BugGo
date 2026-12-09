# Muỗi đột kích — Completion popup and weapon visuals

Implemented 2026-12-09, local source only.

## Result

Wave Shop and final victory reuse the existing forest popup shell, green raised frame, cream surface and glossy buttons. Shop retains four offers, six slots, buy/lock/sell controls and the next-wave action. Merge sits beside reroll and its actual crystal cost. On short screens, only the Shop content scrolls; the page stays inside the viewport.

All eight weapon types have procedural Three.js models: electric racket, spray, swatter, vacuum, zapper, wind, trap and gun. Each preserves the established five visual levels. Basic is black line geometry with no filled surfaces or shadows; higher levels use green, blue, purple and gold materials. The held weapon and attack props use the shared factory. Forty transparent WebP UI icons are rendered offline from that factory, rather than running separate renderers in Shop/inventory/tooltips.

## Files

- `public/home-defender/weapon-models.js`: shared geometry/material cache, models and icon path mapping.
- `public/home-defender/completion-ui.js`: completion skin preserving original DOM/action identity.
- `public/home-defender/game.js`, `game.css`, `presentation.js`, `item-art.js`: Shop layout, model integration and UI art.
- `public/assets/home-defender/weapons/`: eight types × five levels, transparent WebP.
- `scripts/house-vendor.mjs`, generated `public/house/vendor.js`: required Three.js primitives.
- `scripts/render-weapon-icons.mjs`: offline icon renderer; local server must be running.
- `scripts/qa-defender-completion-weapons.mjs`, `test/home-defender-weapon-models.test.mjs`, `test/home-defender-weapon-visual.test.mjs`: coverage and evidence.

No engine, balance, database, pricing or other-game UI changes are part of this update. Existing pending changes from earlier requests are preserved.

## Verification

- `npm test`: 245 passed, 0 failed.
- `npm run build:house`: passed; Three.js vendor 684.1 KB, house/character assets built.
- `node scripts/qa-defender-completion-weapons.mjs`: passed at 1440×900, 390×844, 320×640 and 844×390. Checks all eight weapon types, six slots, icon loading, same-row Merge/Reroll, viewport bounds, buy/lock/reroll/merge/sell, next Wave, victory, replay and repeated Shop cycles. Zero browser errors and zero online score POSTs.
- `node scripts/qa-defender-vfx.mjs`: 20 lifecycle cycles, peak one game loop, zero loops after cleanup, one canvas, no errors. VFX renders 28 particles with three draw calls / 2,064 triangles. Measured update p95 about 0.30 ms in this headless run; this is not a device FPS certification.
- Repeated Shop cycles: one WebGL context, stable weapon cache (8 geometries / 8 materials for the warmed fixture) and seven textures. All-level model tests separately verify no cache growth on repeated creation and idempotent disposal.

The browser fixtures intentionally provide coins/items and trigger Wave completion/victory, exercising actual UI handlers without writing production results. They do not claim a manual ten-Wave playthrough or mobile-hardware performance measurement. No deploy was performed.

## Evidence

- `reports/defender-completion-weapons/results.json`: four viewport results.
- `reports/defender-completion-weapons/1440x900-shop.png`: desktop Shop.
- `reports/defender-completion-weapons/390x844-shop.png`: mobile Shop.
- Matching `*-gameplay.png` and `*-victory.png` for each viewport.
- `reports/home-defender-vfx/lifecycle.json`: cleanup and VFX rendering regression.

Run locally with `npm start`; open `http://127.0.0.1:4173/`, enter Muỗi đột kích and complete a Wave to see the updated Shop.
