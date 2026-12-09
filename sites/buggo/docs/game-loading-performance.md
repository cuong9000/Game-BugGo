# Game entry performance — 2026-12-09

Local implementation; not deployed by this task.

**Latest PO override:** room-entry camera is now 900ms instead of 220ms to make travel easier to see. Preload/render optimizations remain. The sub-second figures below describe the earlier 220ms camera configuration and are historical; current entry intentionally includes the longer journey. Current 24-case measurements: ready UI <=1,448ms, first scene <=1,825ms. See `smooth-camera.json` and its explicit `smooth-camera-assessment.json` (new allowance: 900ms camera plus 1s preparation).

## Measurement contract

Measure selection from a ready BugGO House overview through an actual game ready screen with loaded title artwork and an enabled, visible Start button (>=90% opacity), followed by animation frames. Also record the first real gameplay-scene render separately. Spider may expose its level map on re-entry according to its existing saved state. No placeholder is counted as a loaded game.

Normal animation is enabled. First entry and re-entry are exercised for all six games at 1440×900 and 390×844. Network run uses Chrome CDP 10Mbps down / 80ms latency / 4Mbps up and actual anonymous `/api/me`, with no data writes. It does not intercept requests because Playwright routing disables ordinary HTTP cache. Normal local measurements use an intercepted guest identity only.

The target starts after the House is available. Cold website download, GLB parsing and the intentional welcome-gate cinematic are separate; this work does not claim a cold website load under one second or certify physical-device performance. `hubMs` includes welcome behavior; the original baseline waited for automatic gate entry while the revised harness opens it explicitly, so those initial-load numbers must not be compared as an optimization claim.

## Findings and changes

1. Room-entry camera alone took 1.62s. It now follows the same curve/easing in 220ms; return takes 650ms. Ready-only popup/button animation is shortened without redesigning result screens.
2. Adapter imports previously deferred the full game import until after the camera finished. `game-preload.js` warms module graphs and decoded ready images during the gate/House phase, deduplicates concurrent requests, retries failures and skips bulk warmup when Save-Data is enabled. Selected-game warmup remains available. It never mounts a game or instantiates speculative renderers/engines.
3. Ready art totaled 1,968,410 bytes. Six 680px WebPs total 636,248 bytes (68% less), sufficient for 2× normal 340px presentation. Original PNG/WebP sources remain intact.
4. Initial rendering could block on GPU shader preparation. `compileAsync(gameplayGroup,camera,scene)` limits preparation to actual game objects using existing lighting/environment, excluding the hidden House. The last valid room frame is retained until compilation completes. One render loop is retained; cleanup prevents stale completion from touching a later session.
5. Gecko's invisible controller loaded a full classic UI stylesheet/module graph. `build-arena-engine.mjs` derives its HTML/DOM from classic, combines unchanged original scripts in an external base file, and bundles the unchanged bridge. Runtime sizes: bridge 65,589 bytes; base 14,044 bytes; HTML 2,592 bytes. No inline script exception is added. `arena-engine.html` accepts only same-origin embedding, like classic; House itself remains non-embeddable.
6. Restoring account identity remains mandatory for correct online ownership. A pending score retry no longer delays mounting after identity is known.

## Results

Maximum observed ready-screen timings per game, milliseconds:

| Game | Baseline desktop | Optimized local, desktop/mobile | Network ready UI | Network first 3D scene |
|---|---:|---:|---:|---:|
| Tắc kè săn mồi | 1972 | 359 | 700 | 694 |
| Chuột trộm phô mai | 2384 | 659 | 711 | 704 |
| Kiến vận chuyển | 1952 | 561 | 540 | 539 |
| Muỗi đột kích | 2306 | 410 | 429 | 1000 |
| Nhện giăng tơ | 2045 | 496 | 711 | 337 |
| Gián sinh tồn | 2017 | 342 | 353 | 327 |

Baseline used locator completion plus frames, so includes some tool polling overhead. Revised timing records browser timestamps on frames, avoiding that overhead; raw baseline still establishes the fixed camera alone exceeded the target. Treat the table as observed samples, not universal timing guarantees. Early optimization attempts exceeded one second and were corrected; final network results have an empty `over1s` list.

## Validation

- `npm test`: 248 passed, 0 failed. Includes preloader deduplication/retry/no speculative mounting, account ownership, gameplay replay and real HTTP CSP/packaging checks.
- `npm run build:house`: passed, including generation of the new engine bundle/HTML/base script.
- `node scripts/qa-game-loading.mjs after`: 24 normal-local cases passed; images and an actual rendered game scene verified before screenshots. The local report predates addition of the separate scene timestamp field; its ready timings remain valid.
- `node scripts/qa-game-loading.mjs network`: 24/24 cases pass both UI and first-scene deadlines. No page errors; no extra WebGL renderer. Gecko retains its existing hidden 2D canvas alongside the single shared WebGL canvas.
- `node scripts/qa-arena-engine-parity.mjs`: original and packaged engines produce identical seeded snapshots at seven checkpoints: menu, start/advance, aimed catch, paused advance, resume, timeout and replay. No engine/CSP errors. Only standalone classic's missing favicon is intercepted by this fixture.
- Gecko forest-result QA: desktop/mobile Game Over, scoring display, replay, ranking and return Home pass with unchanged submit callbacks (intercepted test endpoints).
- `node scripts/qa-cozy-hud-buttons.mjs`: all six games at 1440×900, 390×844 and 320×640 pass actual Start/Pause/Resume/Home and utilities; zero browser errors.
- `git diff --check`: no whitespace errors.

## Files and reproduction

- `public/framework/game-preload.js`, six `public/framework/adapters/*.js`, `public/house/hub.js`: warmup.
- `public/house/view.js`: camera duration, scoped asynchronous shader preparation and first-scene timestamp.
- `public/framework/forest-panels.js`, `.css`, `public/assets/game-panels/*-ready-fast-v1.webp`: artwork/ready entrance.
- `public/house/arena.js`, generated `public/arena-engine.html`, `.js`, `public/arena-base.js`, `scripts/build-arena-engine.mjs`, `package.json`, `server.mjs`: existing-engine packaging/security.
- `public/index.html`, `public/app.js`: early House resource hints and nonblocking score retry.
- `scripts/prepare-ready-art.mjs`: local, Chrome-based image optimization. Outputs are committed assets; Vercel does not require Chrome to build.
- `scripts/qa-game-loading.mjs`, `scripts/qa-arena-engine-parity.mjs`, `test/game-preload.test.mjs`, `test/arena-packaging.test.mjs`, updated Gecko frame selectors in existing QA.

Start with `npm start`. Rerun the loading script with `after` or `network`; `BUGGO_QA_URL` can choose another deployment. Keep performance measurements separate from CPU-heavy build/test jobs. Results/screenshots are under `reports/game-loading/`; core evidence: `before.json`, `after.json`, `network.json`, `engine-parity.json`.

No balance, damage, scoring, level progression, auth policy, online schema, production records or result layout changed. Pending earlier instruction-scroll edits remain in the workspace.
