# Kiến vận chuyển — local implementation and QA

## Scope

- Added a 120-second, ten-level ant colony game in the storage room. The former storage-room spider entry is now in the bathroom, so the six-room house remains intact.
- Reused the house's Three.js renderer, camera, room navigation, BugGO controls, audio manager, account session and score API. Gecko gameplay files were not changed.
- Added deterministic colony rules, AI companions, food weights, obstacle routing, hazards, skills, combo scoring, Food Rain and enemy invasion. The game uses procedural 3D models and pooled ants, food and particles. `public/assets/ants/ant-portrait.png` is an AI-generated transparent ant portrait for the Ready and Game Over panels.
- Added a separate `ant-colony` game ID, server-side replay of player commands, independent high scores and leaderboard, and database migration `migrations/005-ant-colony.sql`.

## Phase checks

1. **Core gameplay:** Unit tests cover food delivery at the nest, movement routing, 120-second completion and final score.
2. **Colony:** Unit tests cover ten-level growth, companion capacity, heavy food reservations and pause-safe timers. Ten seeded autoplay simulations reached level 10 in two runs; this is a balance sample, not a guarantee for every player.
3. **Challenge:** Unit tests cover Food Rain duration, hazards through replay, skills and server-side validation of commands.
4. **Visual and audio:** Browser screenshots were captured at 1440 × 900 and 390 × 844. The game uses the existing audio manager and procedural effect tones. Sound quality and device FPS have not been measured on physical devices.
5. **Integration:** `npm test` passed 30/30. Chrome headless checked start, pause (timer frozen), restart, Game Over, second restart and Game Over, return to house, mobile layout, no overflow and no page errors. The browser QA script substitutes a 3-second round *only in the test browser*; source and production remain 120 seconds. The backend integration test runs against an isolated test database.

Screenshots: `desktop-ready.png`, `mobile-ready.png`, `desktop.png`, `mobile.png`, `desktop-over.png`, `mobile-over.png`.

The house overview also has matching 3D Play markers for Gecko and Ant. `node scripts/qa-house-markers.mjs` checks the Ant marker by mouse and touch, confirms the Gecko marker still opens its game, and saves `house-markers.png` and `house-markers-mobile.png`.

Portrait asset was generated with the built-in imagegen tool. Final prompt: “One adorable orange-red cartoon ant for BugGO, oversized round head, very large expressive white eyes with glossy brown pupils, two curved antennae, happy open mouth, segmented body and six short legs; three-quarter frontal full-body view, polished rounded low-poly 3D toy style, warm soft lighting, transparent background, no text or props.”

## Run and release

From `sites/buggo`: `npm start`, then open `http://127.0.0.1:4173/`. Run `npm test` for rules and server checks. Run `node scripts/qa-ant-colony.mjs` for Chrome QA.

The connected database currently has **no** `ant-colony` entry in `public.games`. An attempt to run the additive migration through the local runtime connection was denied with PostgreSQL permission code `42501`, as expected for the restricted runtime role. Apply `migrations/005-ant-colony.sql` with the database migration owner before testing signed-in score submission or deploying this game. No production database migration or deployment was performed as part of this local implementation.
