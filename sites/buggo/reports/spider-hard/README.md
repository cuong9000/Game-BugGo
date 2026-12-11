# Spider - Hard campaign V3

Game6 of owner-approved difficulty rollout. All six implementations now done; no deploy or production writes. This does not auto-approve separate pending Lever roadmap work.

## Design and scope

- Garden1-10 unchanged including exact normalized config hashes.50level IDs,20s timer, physics/input/collision/hitbox sizes, capture-order/zero-star semantics and Game Over style unchanged.
-11-20: moving catch targets require timing; existing bounce/wind/bubble interactions retained. Stars remain at authored physical positions, with existing timed visibility windows.
-21-40: existing motion/spin multiplied by1.15..1.25 according to level. Stationary doors/wind forces are not arbitrarily sped up; added target movement and timed stars supply timing pressure on static layouts.38jaw phase retuned to keep a real safe gap.
-41-50: one extra auxiliary distance rope per level, positioned so omitting its cut prevents the full result. Existing multi-prey, golden order and combination mechanics retained.44 keeps static target to focus on AntCarrier/support; catch point shifts+.025x/-.1y, same hitbox. Reference and perturbed traces still visit required carrier.18/49 movement amplitude tuned for touch tolerance.
-Targets reverse near the validated capture point; this avoids an arbitrary one-frame interception. No random generator or hidden physics changes. Timer starts exactly as before.

## Preservation/online

Original public/spider/levels/01-50.js and chapters are untouched. legacy-v2/levels.js loads originals; legacy-v2/engine.js keeps V2 rules against unchanged shared physics/schema. baseline.json stores all50normalized V2 hashes and original engine hash; tests verify all50. legacy-v1 unchanged.

Current rules spider-web-master-v3. Server accepts V1/V2/V3 completed replay, V2/V3 partial replay with correct catalog. V3 board merges best stars once per user/level across all versions; completed levels first, stars second, original attainment time third. Partial stars do not fabricate completion. Explicit V1/V2 historical views remain unchanged. app.js only updates ranking rule ID. No storage key reset, SQL migration or production DB writes.

## Automated evidence

- npm test:416/416 PASS,0fail/skip, tests.txt. Older chapter/evidence tests now explicitly exercise frozen V2; new Hard tests cover current config. Hash-normalization helper reverses only rules-ID/ranking-ID changes for historical source checks; actual V2 level hashes are separately verified.
-All50Hard reference solutions produce150stars, maximum reference duration5.133s (<20s); exact trace/reset/replay checked. Every11-50reference tolerates final-action +/-3ticks; all allow a0.2s initial delay and still win. This is an input tolerance floor, not permission to assume every larger delay wins.
-1200deterministic timing perturbations/version:3star outcomes1110/1200previous vs865/1200Hard. timing-comparison.json. Not human win rates. level-matrix.json includes individual timings and missing-support causal probes. Existing required-mechanic event tests still pass for current50levels.
-Scoped esbuild public/spider/game.js PASS; build.json bundle bytes/source hashes. No dependency or rendering-engine changes.

## Browser evidence

-node scripts/qa-spider-hard.mjs: real-time fixed-step Developer reference playback for all50desktop1440x900 and6mobile-emulated390x844 levels (1/11/21/31/41/50),3stars each. Lazy loading/chapter transitions and non-persistence of Developer references checked. browser/browser-solutions.json and screenshots.
-node scripts/qa-spider-hard-input.mjs: actual mouse/CDP-touch swipes/pop through existing UI at11/21/31/41/44/50. QA freezes automatic ticks and advances real physics to each authored input timestamp, then lets normal loop process terminal tick. This isolates input mapping, not a human reaction-time study. All six trace sets per viewport replay online as3stars.
-Guest progress fixture keeps existing3stars on level1, adds selected wins, preserves unlock50 and final completion marker. Actual pause/resume and5entry/exit cycles per mode PASS. One canvas; returned490geometries/2textures stable, no page/WebGL errors, guest score posts0. input/results.json and screenshots.
-No physical-phone benchmark, human playtest or real signed-in production score submission claimed. Reference/controlled input timings are not FPS measurements. Final catalog uses existing render/actor pools.

## Changed files

Runtime: public/spider/adventure-catalog.js,engine.js; new hard-chapters/2-5.js and legacy-v2/engine.js,levels.js. No physics/mechanics/visual model changes. public/app.js ranking ID; server.mjs,early-exit-replay.mjs,spider-leaderboard.mjs version bindings/query. Tests: spider-hard,spider-web; existing Garden/Forest/Warehouse/Cave/campaign-v2/compatibility tests now load snapshot; test-support/pre-loading-art-source.mjs exact version normalization. Scripts: author-spider-hard,qa-spider-hard,qa-spider-hard-input. Docs: TASKS.md,CHANGELOG.md,Spider game spec.

## Run and re-author

npm start; http://127.0.0.1:4173/. npm test; node scripts/qa-spider-hard.mjs; node scripts/qa-spider-hard-input.mjs. node scripts/author-spider-hard.mjs creates draft/evidence only; explicit --publish emits verified hard-chapters. Original catalog is always the authoring input, so repeat authoring does not compound difficulty.

STOP: owner review before further balance changes or publishing. No production deployment performed.
