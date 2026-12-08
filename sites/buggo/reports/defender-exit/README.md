# Home Defender — reference artwork / Home exit, 2026-12-08

Implemented in the existing Home Defender runtime. No API, database, score/Wave rules, dependency or player-data schema changes. The newest request replaces the preceding Ready destination with House overview and replaces the procedural portrait/text with generated reference-style artwork.

## Implementation

- `game-over.js`, `game.css`: exact heading, shared result block, actual score/completed count (no active or maximum Wave), two glossy capsule buttons. Exit has a white door/outward arrow; Replay remains green. Scoped styles preserve other overlays and games.
- Generated transparent PNG/WebP crown: glossy green frog/gecko, leaves and exact Vietnamese title in two lines. No separate portrait scene, canvas, WebGL target or mascot loop; built-in imagegen, with no API/CLI fallback. Runtime WebP is 337,946 bytes at 1374×1145, preloaded on entering Home Defender. Source/prompt/paths: `image-prompt.md`.
- `game.js`: one save promise per completed engine instance. Exit disables repeat activation, retains the popup while an existing save is pending, animates out and invokes the existing `onReturnHome` handler. House performs its normal abort/dispose/navigation sequence. Abort listeners, animation driver, WebAudio, VFX, owned resources and renderer scope are cleaned up.
- Replay retains the existing reset/start behavior. `house/hub.js` hides upper-right Home only during Home Defender and restores its visibility rules for other games.

## Validation

- `npm.cmd run build:house`: PASS. Generated House/gecko model content unchanged; vendor normalized diff empty.
- Focused popup/result tests: **5/5 PASS**.
- Full test suite: **212/213 PASS**. Existing `test/engine.test.mjs` exact ZIP-byte hash differs on Windows because untouched `public/game-original.js` uses CRLF; its LF-normalized hash matches the expected ZIP hash. No original-game edit made.
- Browser test: `BUGGO_PLAYWRIGHT_PATH=<playwright/index.mjs> node scripts/qa-defender-game-over.mjs`. Four viewports: 1440×900, 390×844, 320×640 (reduced motion), 844×390.
- Coverage: real House navigation, deterministic local loss fixture, real click Replay/Exit, score/completed count, exact labels, two buttons, touch targets, decoded artwork, zero popup canvases, no overflow, double activation, **House overview after exit**, old engine frozen/detached, closed session AudioContext and local best preserved. Twenty cycles across four viewports; six unique round results per viewport (including Replay), one POST per round. One existing WebGL context, seven textures and stable 505/508 shared geometries. Home is hidden in Home Defender and visible/functional in Spider.
- API requests are intercepted in isolated browser contexts to test a delayed online result without submitting fabricated scores to a real leaderboard. Each round ID produces exactly one score POST. Production API replay/persistence behavior is covered by the existing suite rather than fabricated online results.
- Evidence: `results.json` and viewport screenshots in this directory. Resource stability across these finite cycles is evidence against regression, not proof against all possible memory leaks or a real-device benchmark.
- Generic UI skill checker could not start because its local dependencies are absent and Bash is not installed. Direct browser interaction/layout/resource checks were used; no claim of a full automated accessibility audit.
