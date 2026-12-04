# Source Code Audit — 2026-12-03

Repository: `C:\Users\cuongnm.RUNSYSTEM\Desktop\BugGO`, branch `main`, HEAD `26497a5`. Working tree already contained modified house/server files and untracked Ant/docs files before this framework slice; no reset, commit or production write. Stack: Node >=24, vanilla JS, Three.js 0.180, GSAP 3.13, Postgres/PGlite, Vercel rewrite. `npm start`, `npm test`, `npm run build:house` are the repository scripts.

| Area | Evidence | Current state | Decision / risk |
|---|---|---|---|
| Routing & House | `public/app.js`, `public/house/hub.js`, `public/house/rooms.js` | Six stable room IDs; Welcome Gate and room camera routes | Registry adapters keep existing IDs; room mapping conflict for Cockroach |
| Renderer & loop | `public/house/view.js`, `public/house/vendor.js` | One Three renderer and RAF; `beginMiniGame` mounts another scene group | Reused for Ant and Cockroach; WebGL context recovery not yet audited |
| Input/camera/collision | `public/house/view.js`, `public/gameplay/`, `public/ants/`, `public/cockroach/` | Different gameplay-specific controllers | Preserve Gecko; Cockroach fixed timestep and own hit checks |
| Score/level/timer | `public/gameplay/`, `public/ants/engine.js`, `public/framework/core.js` | Gecko and Ant retain validated rules; new shared primitives used by Cockroach | Do not migrate confirmed game rules merely to unify code |
| Assets/audio/UI | `public/assets/`, `public/audio/`, `public/ui.js`, `public/cockroach/game.css` | Existing Three assets/branding and sound manager | Cockroach has procedural 3D, uses existing room art and audio state; art/perf pending |
| Auth/database/leaderboard | `server.mjs`, `migrations/`, `test/api.test.mjs` | Supabase Google auth and server replay, per-game leaderboard | Added Cockroach game ID/replay; migration 006 un-applied to production |
| Tests/deployment/security | `test/`, `scripts/qa-*.mjs`, `vercel.json` | 30/30 baseline tests before this slice; 38/38 after; `npm run build:house` PASS | Chrome desktop/mobile scripts pass after build; no production deploy or device FPS measurement |

PO decision: Cockroach spec assigns kitchen, current House assigns Cockroach to dining and Mouse to kitchen. Preserve source mapping until decision. Later phases of Cockroach and other unbuilt games remain open.
