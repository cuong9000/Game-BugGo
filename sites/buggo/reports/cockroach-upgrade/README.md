# Gián sinh tồn — Kitchen Escape upgrade

Date:2026-12-11. Scope: the owner's attached gameplay-upgrade request. Local source only; no production deployment, migrations or player-data writes.

## Audit and baseline

- Inspected approved architecture, current runner/input/render/UI/save lifecycle and game spec. Shared House renderer, HUD, forest popups, audio and exit confirmation retained.
- Actual pre-change Chrome1440×900 session: lane-left + jump, then idle; lost all3 lives after10.233s,82.10m,41points. This is one recorded test, not a claim about all players/seeds. See `baseline.json` and `before-desktop.png`. Reproduce the old source via `node scripts/qa-roach-baseline.mjs` (reads commit5ab3345 from Git).
- Root causes:8-unit initial speed; obstacles starting at25m; XP/food-dependent acceleration; generic boxes/spheres; tutorial/hit text hidden by CSS; Dash accelerated toward obstacles without clearing any; water emitted a slow event but applied no slow; pause had no Exit; results omitted context. These are corrected within the owner's requested scope.

## Implemented balancing and gameplay

| Setting | New value |
|---|---|
| Lives |3 |
| Speed at0/30/90/180/300s |5.4 /7 /11 /15 /17.6 units/s, linear between keys |
| Intro obstacle crossings |8s lane/slipper,17s jump/water,26s slide/low beam |
| Intro safety |Only authored tutorial obstacles preserve the final life before30s; no extra score or life awarded |
| Procedural patterns |From35s; intervals gradually3.25→2.15s; max2 blocked lanes, reachable safe lane |
| Lane switch |0.17s per lane |
| Jump / slide |0.86s with1.6-unit jump height /0.85s slide; jump clearance checked against actual height |
| Dash |0.6s clears boxes/brooms,4s cooldown; does not accelerate, bypass slippers/water/low gaps or defeat the chasing hand |
| Damage immunity |1.8s; one obstacle resolves once |
| Chase |From95s, three warned hand/slipper strikes; next chase after roughly27s; each leaves an escape lane |
| Warning |2.8s tutorial /3.2s chase lead time |
| Areas |Every250m: kitchen floor → under table → food shelves → sink, then repeat |
| Milestones |200 /500 /1000m, then every500m; visual feedback only |

Food values, distance-point increments and combo multipliers remain unchanged. XP still controls character evolution but cannot raise speed early. Obstacles/food/particles use fixed render pools and shared geometry/materials. Contact shadows, hit flash/HUD feedback, modest shake, dust and Dash ring retain reduced-motion support. No extra renderer, RAF or timer.

Nine food appearances distinguish sugar, bread, rice, cookie, fruit, wrapped candy, cheese and golden variants. Hazards have recognizable slipper straps, low frames, puddles/cleaner, broom bristles and a late hand. Four modular scenery sets are chosen by their actual track distance.

HUD shows score, lives, distance/current goal, kitchen area and local best. Results retain shared Replay/Exit/Ranking and add actual distance, local best, next milestone and final damage cause. Pause Exit calls the existing shared confirmation/save hook; cancel preserves pause, save remains idempotent.

## Data compatibility

- `runner-engine-v2.js` is a frozen copy of the original source, verified equal to commit5ab3345 after newline normalization. Historical complete and partial replays remain supported.
- Current rounds use `cockroach-runner-v3`; server replays the correct engine, including early exits. Client cannot supply a trusted score.
- Both versions use the existing `cockroach-runner-v2` leaderboard group. Existing rows remain untouched, and the same account still appears once with its best score. `public/app.js` remains unchanged. Formula compatibility is retained, though easier onboarding can affect future achievable scores as intended by the new balance.
- API fixture tests verify both versions, shared ranking, ignored forged score, replay timing, idempotency and cross-game independence. They use isolated test databases, not production Supabase.

## QA evidence

- `npm test`:369/369 PASS,0fail/skip; output `tests.txt`. Includes250seeds ×200pattern validations, eight five-minute safe-route simulations, tutorial protection, Dash specificity/cooldown, height-sensitive jumping, invulnerability, immutable historical replay, all-game API/partial-save and Spider regression checks.
- `esbuild public/cockroach/game.js --bundle --format=esm`:PASS. This checks imports/buildability without regenerating unrelated House assets.
- `node scripts/qa-roach-upgrade.mjs`:Chrome1440×900 desktop and390×844 mobile emulation. Real keyboard and CDP touch-swipe commands verify left/right/jump/slide/Dash. Desktop additionally plays the actual opening27s using timed keyboard inputs and retains3lives.
- Pause freezes ticks; resume/restart works; results show real collision; pause Exit → Continue remains paused; Save & Exit returns to House. Seven entry/exit cycles per viewport retain one canvas and stable renderer memory after caching. No JS/WebGL errors, document overflow or guest score posts. Exact counts/performance samples in `browser-results.json`.
- Both initial performance samples are around75FPS on this headless Chrome host. These are1.5s local measurements, not physical-phone benchmarks or a universal FPS guarantee. Geometry/texture counts include the cached House. Late scenes are advanced through deterministic engine ticks with a safe-lane test driver, not real-time human gameplay. Read-only engine/renderer probes exist only in the browser harness; runtime exports no debug globals.
- Screenshots: `before-desktop.png`, `after-desktop.png`, `after-mobile.png`, desktop/mobile table/shelves/sink and result PNGs. Same viewport for before/after; camera intentionally changed for better forward visibility.

Remaining validation: actual novice-player comprehension, long play sessions on physical low-end phones, listening quality on real speakers, and an authenticated production-Google score submission. No claim that these were completed. No production deployment has been performed.

## Changed files and running locally

- Gameplay/art/config: `public/cockroach/{runner-engine.js,runner-engine-v2.js,runner-config.js,runner-art.js,game.js,game.css}`.
- Version-aware verification only: `server.mjs`, `early-exit-replay.mjs`.
- Tests: `test/{roach-runner,api}.test.mjs`; scripts `qa-roach-baseline.mjs`, `qa-roach-upgrade.mjs`.
- Documentation: `docs/{TASKS,CHANGELOG}.md`, `docs/games/03-cockroach-survival.md`, this report and evidence files.

Run `npm start` from `sites/buggo`, open http://127.0.0.1:4173/ and select Gián sinh tồn. After changing replay/config modules restart the Node server, so static client and server verifier use the same source. No environment-variable changes are needed.
