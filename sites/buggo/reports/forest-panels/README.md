# Forest ready and pause popups — 2026-12-09

The six active games now reuse the Home Defender Forest Green frame, cream panel, glossy green/orange buttons and generated mascot/title crowns for their ready and paused screens. The skin moves the existing DOM controls rather than replacing their action handlers. Engine, progression, scoring, saving, timers and replay rules are unchanged by this update.

Home controls are removed inside game popups; the shared top-right Home control is hidden in ready, paused, loading and result phases. Existing gameplay navigation remains available according to each game's previous rules. Spider's map reports a presentation phase of `map` so its existing map navigation stays available. Defender graphics settings are hidden on ready and remain accessible on pause, with preferences preserved.

## Artwork

- Tool mode: built-in imagegen, transparent-background edits of the existing per-game Game Over crown.
- Twelve distinct PNG sources: `public/assets/game-panels/{defender,gecko,mouse,ant,spider,roach}-{ready,paused}-v1.png`.
- Runtime assets: corresponding `.webp` files, encoded at original dimensions with alpha and quality .94 via Chrome canvas. PNG originals and native generated files are retained.
- Exact prompts and native output paths: [image-prompts.json](image-prompts.json).
- Ready titles identify each game; paused crowns say **TẠM DỪNG** and retain the corresponding character.

## Validation

- `node scripts/qa-forest-panels.mjs`: all six games at 1440×900 and 390×844, ready → play → pause → resume → pause → restart → exit. Verified artwork decoded, frame and art fit viewport, touch targets ≥44px, no Home buttons, paused clock frozen, existing Spider map button and Defender settings visibility.
- `BUGGO_QA_COMPACT=1 node scripts/qa-forest-panels.mjs`: same checks at 320×640 and 844×390 with normal animations. All 24 game/viewport runs passed, 48 popup captures in `results.json` and `compact-results.json`.
- `node scripts/qa-classic-forest-panels.mjs`: canvas fallback ready/start/pause/resume passed at 390×844 and 844×390, no JS errors.
- `node scripts/qa-forest-game-over.mjs`: six Game Over flows at desktop/mobile passed after shared CSS changes, including replay, exit, per-game extra actions and deduplicated score writes.
- `node scripts/qa-classic-forest-result.mjs`: fallback Game Over/replay passed on portrait and landscape.
- `node scripts/qa-defender-player-hit.mjs`: desktop/mobile HP50 →30, opaque stable player and restart50 regression passed.
- `node --test --test-isolation=none test/forest-panels.test.mjs test/forest-game-over.test.mjs`: 22/22 passed.
- `npm.cmd run build:house`: passed. The sandbox initially denied esbuild reading an ancestor directory; retry with the existing approved build permission succeeded.
- Full `npm.cmd test`: **236/237 passed**, see `test-output.txt`. The existing original-engine file hash mismatch caused by CRLF remains; the protected `game-original.js` was not edited.

Browser checks ran in installed headless Chrome with software/device viewport emulation, not physical mobile hardware. No FPS or device memory claim is made. Generic UI checker dependencies were unavailable in this workspace; direct browser interaction checks and screenshots provide the UI evidence.
