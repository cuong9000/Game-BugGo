# Module Map — actual source 2026-12-03

| Layer | Files | State |
|---|---|---|
| Platform/House | `public/app.js`, `public/house/hub.js`, `rooms.js`, `view.js`, `public/ui.js` | One 3D hub; registry lookup and shared renderer loop |
| Registry/lifecycle | `public/framework/registry.js`, `session.js`, `adapters/*.js` | Six stable room IDs, lazy game mount, abort/cleanup/pause; full SDK context pending |
| Shared gameplay | `public/framework/core.js` | Countdown, ScoreBook, level lookup; tested with Cockroach; broader shared status/combo/scheduler pending |
| Gecko | `public/gameplay/`, existing arena modules | Reference rules unchanged; adapter only |
| Ant | `public/ants/`, `public/assets/ants/` | Existing Ant game, adapter only |
| Cockroach V1 | `public/cockroach/engine.js`, `game-v1.js`, `game-v1.css` | Preserved for reference; old `cockroach-survival-v1` scores remain isolated |
| Cockroach V2 | `public/cockroach/runner-engine.js`, `game.js`, `game.css` | Default Endless Runner MVP, `cockroach-runner-v2` replay and separate leaderboard group |
| Mosquito V1 | `public/mosquito/engine.js`, `game-v1.js`, `game-v1.css` | Preserved reference implementation and separate `mosquito-mission-v1` replay/leaderboard |
| Mosquito V2 | `public/mosquito/heist-engine.js`, `game.js`, `game.css` | Preserved historical 3D flight/feeding/escape MVP and replay rule `mosquito-heist-v2`; no longer default in the bedroom |
| Muỗi đột kích | `public/home-defender/config.js`, `engine.js`, `game.js`, `game.css`, `engine-v1.js`, `config-v1.js`, `framework/adapters/home-defender.js` | Default bedroom 3D arena survival; V2 Pet purchase and range-based weapons; V1 replay retained; online production pending manual migration `009` |
| Mouse V2 | `public/mouse/engine.js`, `game.js`, `game.css`, `framework/adapters/mouse.js` | Cheese Racing with server-validated replay and account-bound score submissions; production awaits manual database migration |
| Spider V2 | `public/spider/levels.js`, `engine.js`, `game.js`, `game.css`, `framework/adapters/spider.js` | 50-level physics puzzle with server-validated replay; ranks each player's best stars per level, production awaits manual migration |
| Services | `server.mjs`, `migrations/`, `public/auth/` | Session, auth, replay and per-game leaderboards; migrations remain manual and are never auto-applied |
| Verification | `test/`, `scripts/qa-*.mjs` | Automated tests and Chrome desktop/mobile smoke flows; see TASKS for current counts |

Architecture remains composition/adapters and incremental extraction. The `src/` tree in `ARCHITECTURE.md` is a reference, not a mandate to move working modules.
