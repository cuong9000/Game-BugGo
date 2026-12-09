# Muỗi đột kích Game Over — Forest revision, 2026-12-08

## Shared framework revision

Muỗi đột kích now composes `framework/forest-game-over.js`; result CSS is extracted to `framework/forest-game-over.css` and class names use the `forest-result-` prefix. Its approved artwork, score count-up, save guard, Replay and Exit behavior are retained. Other active games now opt into the same framework with their own generated crowns and actual metrics. See `docs/game-over-ui.md` and `reports/forest-game-over/README.md` for the current cross-game implementation. Earlier standalone notes below document the preceding revisions.

## Latest: reference image artwork and House navigation

The latest PO request supersedes the Ready destination below: **Exit now calls the exact existing `onReturnHome` handler**, returning to House overview. The upper-right House button is hidden only while Muỗi đột kích is mounted; it remains usable in other games.

The title, sad green mascot and leaves now use generated transparent artwork at `public/assets/home-defender/game-over-header-v1.webp` (338 KB), with the source PNG retained beside it. The crown is generated with the built-in imagegen tool using the supplied glossy image as its style reference. No live portrait canvas/target is needed. Dynamic score, completed-wave count and real buttons remain HTML; reference colors are applied with scoped CSS. `reports/defender-exit/image-prompt.md` records the prompt and deliverable paths.

Build PASS, popup tests 5/5, full suite 212/213 (existing Windows CRLF hash mismatch); twenty exit/re-entry cycles on four viewport sizes pass with no duplicate score requests/page errors and stable GPU counts. The current `qa-defender-game-over.mjs` delegates to the updated Home-exit coverage. Earlier revision notes below are historical.

## Previous Ready revision

The latest request supersedes the blue pilot and the former ranking/continue action. Defeat now displays the green/cream theme, a popup-owned Three.js gecko, the exact Vietnamese heading, one result block with score and **completed** waves, green Replay and orange Exit. Other game popups and the victory layout remain scoped out.

Exit awaits the already-started score-save promise (one promise per engine instance), blocks repeated clicks, animates out, disposes the full active session and mounts a fresh **Ready** session without calling Start. The outer mount handle delegates pause/dispose to the current session, including after repeated exits. Existing abort handlers are removed during disposal; portrait-owned model assets, render target, scene effects, rig, audio context and scoped renderer state are released. API/rules/score computation are unchanged.

`reports/defender-exit/README.md` contains validation. `scripts/qa-defender-game-over.mjs` delegates to the current exit/replay coverage. Historical pilot notes follow.

## Previous blue pilot

The latest Product Owner brief supersedes the earlier minimal/no-mascot revisions. This implementation changes only the Muỗi đột kích defeat popup: layered blue frame, cream inset, existing 3D player above the frame, large score/completed-wave values and two glossy buttons. Replay is green, rankings blue. Other popups and victory UI remain unchanged.

## Source changes

- public/framework/game-popup.js: GamePopup3D, GamePopupHeader, GamePopupMascot, GameButton3D, GameIcon3D, GameCloseButton, GameStatDisplay, GameRewardCard, GamePopupAnimation.
- public/framework/game-popup.css: opt-in color, radius, bevel, shadow, highlight, typography, motion and button tokens; responsive styles and reduced motion.
- public/framework/game-popup-mascot.js: optional mascot renderer using the host model and existing WebGL renderer.
- public/home-defender/game-over.js: pilot composition and score count-up.
- public/home-defender/game.js, game.css: scoped integration and exit sequencing.
- public/home-defender/presentation.js: sad pose, downcast eyes and frown.
- public/house/view.js: optional fourth frame callback argument supplies the existing renderer; three-argument consumers remain compatible.
- scripts/house-vendor.mjs, generated public/house/vendor.js: export existing renderer target/light/vector classes.
- test/defender-game-over.test.mjs, test/game-popup.test.mjs, scripts/qa-defender-game-over.mjs: regression and browser checks.
- docs/TASKS.md, docs/CHANGELOG.md: tracking.

## Lifecycle and safety

The 256x256 portrait target paints to a 2D UI canvas at up to 24 FPS while open. It creates no extra WebGL context or animation loop. The existing presentation factory owns shared model materials/geometry. On close, ranking navigation, restart or unmount, portrait targets and transient references are released. Every portrait pass restores render target, viewport, scissor/test, clear color/alpha and autoClear in a finally block.

The current game score and game.completed drive metrics; total waves uses WAVE_SECONDS.length. Active wave is never substituted for completed waves. No engine, server, database, scoring or routing changes. Exit animation accepts only one action; aborted/disposed sessions cannot complete delayed navigation.

## Verification

- npm test: 211 passed, zero failed. Includes markup/result semantics, generic components, duplicate exit protection, cancellation and reduced motion; existing gameplay/auth/replay tests pass.
- npm run build:house: passed.
- node scripts/qa-defender-game-over.mjs: 1440x900, 390x844, 320x640 (reduced motion), 844x390. Each has five defeat/restart cycles plus ranking/result navigation.
- Verified real portrait pixels, mascot protruding from frame, no overflow/scrollbar, correct score and completed-wave values, two button variants, zero console/page errors, one WebGL context, seven textures after restart remaining seven after repeated cycles.
- Test result values are deterministic local presentation fixtures, never submitted online.
- Screenshots and JSON evidence: reports/defender-game-over/.
- Repeat browser checks against deployment: node scripts/qa-defender-game-over.mjs https://game-bug-go.vercel.app/

Only the pilot popup is enabled. Other popup types are ready to opt into these components after Product Owner review.
