# Spider Web Adventure — 2026-12-08

Implemented in the existing House/Spider runtime, without new dependencies, API/database changes or player-progress keys. Specification: `docs/games/05-spider-web-adventure.md`.

## Implementation

- Fifty independent configurations in `public/spider/levels/01.js`–`50.js`, five lazy chapter modules. Each has three stars, a 20-second deadline, Vietnamese hint and verified physical input trace. Each chapter was authored and replayed before proceeding (`chapter-*-solutions.json`). Offline authoring is deterministic; gameplay does not generate random puzzles.
- `physics.js`: fixed 60 Hz integration, adaptive collision substeps and swept collection; distance/elastic/fragile/automatic ropes, momentum, bounce pads, moving anchors/platforms, fans, gears, linked counterweights, switches/doors, bubbles, gravity, hazards, multiple flies/spiders and capture order.
- `game-objects.js`, `game-scene.js`, `game-environment.js`: shared Three.js geometry/materials, pooled actors, instanced decoration, five environments, character expressions, rope retraction, impact deformation and bounded final celebration. Existing ocean map preserved.
- Scoped renderer settings restore through `map-render-session.js`; adaptive DPR/shadows, one existing animation driver, abortable listeners and generation guards, scene/audio disposal. Chapter environments load on demand.
- Milestones move through the map and start the next chapter directly; reduced motion skips travel. Level 50 summarizes stars out of 150 and saves completion. Developer reference playback never saves player progress.
- Owned procedural WebAudio ambience/harmonic beds vary by chapter and respect global mute. No external audio assets.

## Internal editor

`http://127.0.0.1:4173/spider/editor.html?dev=1` requires localhost and the developer flag. `/?developer=1` exposes its link and reference playback. Normal game navigation has no editor entry.

Drag Three.js objects, add objects/anchors/ropes, edit JSON properties/gravity, place stars, test, record real inputs, verify a three-star solution, import/export JSON. Edits invalidate verification. Validation rejects nonfinite forces, duplicate IDs and broken links. No player-progress writes.

## Verification

- Focused physics/render-scope/quality: **68/68 PASS**; all 50 solutions/150 stars, exact input use, real mechanism necessity, momentum, pause/retry, timeout, capture order, thin-hazard collision and object-pool disposal.
- Full suite **165/166 PASS**. Existing `test/engine.test.mjs` ZIP-byte hash failure: untouched `game-original.js` working copy has CRLF, supplied ZIP has LF. Original gameplay file was not edited.
- `qa-spider-adventure.mjs`: **50/50 desktop**, six mobile samples across five chapters plus final level, all three stars. Lazy loading, final summary, unchanged developer progress, no overflow/page errors. `browser-solutions.json` and chapter screenshots.
- `qa-spider-input.mjs`: actual mobile touch swipe wins level 1, saves three stars/unlocks 2; actual mouse wins level 10 with three stars; chapter travel starts 11 directly; pause freezes tick. `input-results.json`.
- `qa-spider-editor.mjs`: developer gate, drag, add rope, manual recording, verification, JSON download/import/replay, invalidation; no progress writes/page errors. `editor-results.json`.
- Fifty entries/exits across six House games: one canvas, correct WebGL viewport, no page errors. `house-return.log`.
- Final scene samples: desktop 118 draw calls / 25,328 triangles; mobile viewport 117 / 23,944. Shared House geometry count 521, textures 2. These include the House runtime.

## Limits

Tests use headless Chrome on the execution machine with desktop/emulated mobile viewports. The requested 60 FPS desktop / 30 FPS physical midrange phone target is **not certified on real devices**. Chapter sound is procedural ambience, not recorded music. Optional generic UI skill checker unavailable because local dependencies/Bash are missing; direct browser checks used instead.
