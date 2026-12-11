# Gecko Hunt - Hard balance

Only Gecko difficulty changed in this step. Owner approved game3 after Ant and requires confirmation before game4 (Mosquito). No deployment or production writes.

## Configuration

| Parameter | Before v3 | Hard v4 |
|---|---|---|
| Level1-2 | original | unchanged |
| Level3-5 fly speed | original | x1.20 |
| Level6-10 fly speed | original | x1.35 |
| Normal/golden shield odds Level3+ | original | +10percentage points |
| Bee share Level5+ |10-14% |15-19% |
| Bee speed | original | unchanged |
| Bee penalty |5seconds | unchanged |

No changes to level thresholds, time grants,45s initial timer,60s timer cap, score values/combo, character/camera, Game Over, hitboxes, target scale, shield durability or tongue contact. Existing minimum exposure1.85s and shield exposure2.7/3.15s retained: configured speed increases can be limited by these reaction guarantees. balance.json records configured and effective sample speeds separately; not every path is exactly35% faster.

Bonus uses original profiles at Level5/9, not Hard profiles. Freeze2s, explosion.4s, rain5s, timer suspension, bonus score separation and no bonus shields unchanged. tests/insect-rain.test.mjs verifies both events through level10 on current Hard engine.

## Historical/online

Current rules progression-v4; progression-v3.js preserves old orchestration and original default config/helper semantics. replayProgression selects snapshot when hardMode:false; server explicitly chooses old modern/legacy and Hard modes per round.rules. Early exits v3/v4 use matching engine. Four rule versions share existing progression high-score group. Parameterized historical ranking uses matching placeholder count. No SQL migration, stored-score rewrite or real account/production submission.

## Checks

- npm test:402/402 PASS,0fail/skip (tests.txt). Includes speed/shield/bee configuration,3840paired flight samples, same scale/exposure, historical modern level10 full replay, partial exits and authenticated API fixture.
- Build: node scripts/build-arena-engine.mjs PASS;66218byte minified arena-engine.js, build.json source hashes. No dependency changes.
-5000paired seeds per kind/level at3/5/6/10, measured speed/shield shares in balance.json. Example Level10 golden shielding39.32%?48.90%, configured mean speed136.32?184.03; effective chord speed134.70?170.72 after exposure guarantees. Sample shares fluctuate around configured40%?50%.
- Chrome1440x900 and mobile-emulated390x844: real initial click/tap catch, pause freezes timer, deterministic simulated play across levels3/5/6/9/10 through both rain events, Game Over and replay validation against Node, restart resets level/score,4entry/exit cycles per mode PASS. Late hunt is fast-forward simulation through engine.advance, not real-time human endurance play.
- One returned canvas, zero returned iframes. Warm returned renderer resources stable: desktop579geometries/2textures, mobile577/2. No JavaScript/WebGL errors, guest score posts0. Browser-results.json and screenshots; raw round traces permit replay. No physical-phone performance claim.

## Files

Runtime: public/gameplay/hard-config.js (new), levels.js, progression.js, progression-v3.js (snapshot), spawn.js, insect-flight.js; generated public/arena-engine.js. Backend: progression-replay.mjs, early-exit-replay.mjs, server.mjs. QA: test/gecko-hard.test.mjs, test/api.test.mjs, scripts/qa-gecko-hard.mjs. Docs: TASKS.md,CHANGELOG.md,games/01-gecko-hunt.md.

Run npm start, open http://127.0.0.1:4173/. Browser QA: node scripts/qa-gecko-hard.mjs. STOP pending Product Owner approval before Mosquito.
