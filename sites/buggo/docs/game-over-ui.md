# Shared Forest Game Over

Latest action revision (2026-12-09): Gecko, Mouse, Ant, Muỗi đột kích and Roach show Replay at full width above Exit/Ranking, matching the Ant reference. Spider explicitly keeps Replay/Exit/Map, without Ranking. Gecko Share remains an auxiliary text action below the three main controls. Correct-game leaderboard selection is passed through the existing panel callback; existing Ant/Roach/Defender ranking panels are reused. No game engine, score validation, database or save behavior changed. QA uses stubbed API requests, never production scores.

Latest PO request (2026-12-08): apply Muỗi đột kích's approved popup to the other active games, generate matching game-specific image titles, and remove Home controls from all Game Over screens.

The implementation uses `public/framework/forest-game-over.js` and `forest-game-over.css`. All six active games share the same green/cream shell and real Replay/Exit actions. Five generated image crowns identify Gecko, Mouse, Ant, Spider and Roach; Muỗi đột kích retains its approved crown. PNG sources and runtime WebPs live in `public/assets/game-over/`, with generation prompts in `reports/forest-game-over/image-prompts.json`.

Each game supplies its own actual result data and callbacks. Extra actions preserve Gecko Share, Ant/Roach Ranking and Spider Map; no Home control remains in a result popup. Upper-right House Home is hidden during Game Over, and Exit uses the established return-home path. Gecko's canvas fallback is covered too. Saving remains through each game's existing mechanism; pending saves are reused, not resubmitted by Exit.

Shared code adds no WebGL context, simulation or animation loop. Lifecycle, abort/double-click guards, desktop/mobile/short layouts and reduced motion are covered by tests. Full evidence, metrics, asset paths and limitations: `reports/forest-game-over/README.md`.
