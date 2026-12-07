# BugGO Spider — Premium ocean map

Date: 2026-12-08. Implemented in the local running game, not a mockup.

## Scope and rendering

- The original S route coordinates, camera composition, 50 puzzles, unlock rules, saved progress, stars, account services and APIs are preserved.
- Procedural ocean shader: turquoise/cyan depth gradient, shallow channel and island shelves, gentle vertex swell, warped caustics, sun glints, shoreline foam and outward-moving rings. Fish sit beneath the transparent water surface.
- Eight authored scenery recipes combine curved layered palms, sand/rock islands, tropical flowers, shells/starfish, branching coral, docks, sailboats, treasure, lanterns, lighthouse, ruins and BugGO mascots. Placement, rotation, scale and composition vary by region. Milestones 10/20/30/40/50 have gates; level 50 includes treasure.
- Smooth coral-pink tube path with a warm rim for opened links; muted blue links for locked areas. Completed disks have warm gold rims and actual saved stars; the current disk pulses with an expanding light ring; locked disks have a blue-grey face and lock, without stars.
- Scoped sunlight, hemisphere fill, PCF soft shadows, contact-shadow gradients and ocean atmospheric fog. Emissive lanterns and local additive halos supply controlled glow without a full-screen bloom render target or SSAO pass.
- Boats, palms, flags, lanterns, fish, crabs, butterflies, distant birds and a fixed pool of treasure motes animate within the existing game loop. Reduced motion freezes the scene's visual animation.

## Performance and ownership

- Static scenery and repeated shapes use `InstancedMesh`; geometry/materials are shared per map. Three ten-level chunks are active, with distance LOD, normal frustum culling and bounded moving actors. Each chunk releases its instancing buffers, road geometry and DOM buttons when removed.
- Quality tiers cap DPR at 1.5 / 1.15 / 0.85, subject to an additional 1.8-million-pixel budget. Low tier disables the sun shadow target, reduces shader work and hides small/far decoration. Higher tiers use 512/1024 shadow maps. Sustained frame time adjusts the tier with recovery hysteresis.
- No separate animation loop, external image assets or new package dependencies were introduced. Closing the map restores fog, lights, sun position, shadow camera/size, exposure and renderer resolution. The session is also closed by mini-game cleanup and House renderer destruction.

## Measured Chrome results

These are short four-second headless Chrome samples on this execution machine. The mobile rows emulate viewport/DPR; they are not measurements on physical mobile devices and do not establish a universal 30/60 FPS guarantee.

Screenshots use isolated browser test-progress fixtures to show completed, current and locked nodes together. They do not write to the user's browser progress or production data.

| Scenario | Measured FPS | p95 frame interval | Actual DPR | Main-frame calls | Triangles |
|---|---:|---:|---:|---:|---:|
| 1440×900, requested DPR 1.5 | 60.0 | 16.9 ms | 1.179 | 266 | 92,687 |
| 390×844, requested DPR 2 | 60.0 | 16.8 ms | 1.15 | 238 | 82,229 |
| 320×740, reduced motion, requested DPR 2 | 60.0 | 16.8 ms | 1.15 | 233 | 81,251 |

For each scenario, three map→game/ready→House→map cycles retained 513 total renderer geometries and two textures. Counts include already loaded House assets. The constrained-device fallback used DPR 0.85 and one texture. No growing GPU resource count was observed in these runs.

## Validation

- `node --test test/map-render-session.test.mjs test/spider-map-quality.test.mjs test/spider-web.test.mjs`: **17/17 PASS**. Includes renderer restoration/idempotence and adaptive-quality behavior, plus existing physics/progression rules.
- `npm test`: **114/115 PASS**. The existing byte-for-byte original-game hash test fails because Windows checkout CRLF differs from the expected LF ZIP bytes. This task does not change `game-original.js`.
- `scripts/qa-spider-premium.mjs`: desktop/mobile/narrow PASS. Checks contiguous unique node numbering, actual saved stars, disabled locked levels, map/game selection, pause/resume, navigation, cleanup and console/WebGL errors. Five regions and level 50 selected successfully.
- Existing Spider browser regression: desktop/mobile PASS, including real rope swipe, three-star victory, map selection, pause/resume, restart and timeout.
- Existing House return regression: **50 game enter/exit cycles PASS**, one canvas, viewport matches drawing buffer, no JavaScript errors.
- Constrained-device shader path and reduced motion: PASS. Two screenshots 600 ms apart were byte-identical in reduced motion.
- Generic `check-ui` could not run because its Playwright/axe dependencies are absent; Bash/stylelint is also unavailable. Physical-device long-duration FPS and thermal behavior remain unmeasured.

Run the browser QA with Playwright installed or set `BUGGO_PLAYWRIGHT_PATH` to its `index.mjs`, then run `node scripts/qa-spider-premium.mjs`. Optional `BUGGO_CHROME` and `BUGGO_URL` select the browser executable and local server.

## Evidence and source

- `results.json`: browser checks and measured frame samples.
- `fallback-results.json`: low-quality/reduced-motion checks.
- `touch-restore.json`: real touch dispatch and low-quality→House viewport restoration.
- `desktop-map.png`, `mobile-map.png`, `world-5.png` … `world-50.png`: final scene views. `*-gameplay.png` verifies the existing gameplay after leaving the map.
- Map art: `public/spider/map-art.js`, `map-scenery.js`, `map-ocean.js`.
- Nodes, navigation and quality: `public/spider/adventure-map.js`, `map-quality.js`, `map.css`.
- Renderer scope: `public/house/map-render-session.js`, `view.js`.
- Vendor exports/build: `scripts/house-vendor.mjs`, generated `public/house/vendor.js`.
