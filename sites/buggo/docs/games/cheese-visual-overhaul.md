# Cheese Racing — Visual Overhaul

Branch: `feature/cheese-visual-overhaul`. Local implementation; not deployed.

## Implemented

- Replaced the prototype assembly with six handmade Three.js karts. Shared sculpted head geometry, lathed body/ear shells, tube limbs/whiskers/tail, steering wheel hand placement, pink inner ears, eye highlights and blink/lean/boost/hit/win reactions. Distinct goggles, helmet, scarf and cap silhouettes.
- Bevelled chassis, bumpers, seats, engines, two exhausts, numbered plates, rubber tyres, instanced treads, metal rims and suspension details. Cheese, milk, cookie, peanut, soda and toy shells use different geometry. Static parts are merged by material; articulation remains independent.
- Critically damped spring follow with look ahead, turbo FOV, portrait adaptation and avoidance envelopes around large kitchen props. Projected player footprint and lower-centre framing are verified by a camera test.
- One arc-length CatmullRomCurve3 sampler now places cars, AI, items, checkpoints, camera, track meshes and minimap. A closed indexed road ribbon replaces overlapping box segments. Raised bridge/ramp samples, curbs, railing, checker start, direction signs, shelf passage and cutting-board deck are 3D geometry.
- Width is 8.4 world units. Kart-centre bounds ±3.35 and edge threshold ±3 account for wheel width. Edge limit remains 60% maximum; neutral acceleration remains shared. Five laps, automatic driving, skills, combat/score rules and results remain in place. Starting rows were repositioned to avoid mesh overlap on curves.
- Kitchen cabinets, fridge, window frames, sink/faucet, table, saucepan, milk carton, jars/cookies, fruit basket, bottles, plates and bread surround the racing line. Immutable props and curbs use instancing. No static background image replaces the 3D environment.
- Temporary ACES tone mapping, neutral daylight, soft shadows, contact shadows and a procedural cube environment map. The shared render-session helper optionally saves/restores tone mapping and environment; tests verify House restoration. Other games do not opt into these settings.
- New compact race HUD: large ordinal position, five-lap/cheese counters, item slot, spline minimap, speed/energy/drift readouts and countdown/lap banners. Existing steering and item actions remain; brake/drift/nitro/throttle touch buttons remain hidden as requested previously.
- Bevelled floating question boxes; Fresnel shield, pooled shockwaves, exhaust shader, rear-wheel skid marks, three drift spark colours, pickup feedback and finish burst. Particle quality budgets remain Low 24 / Medium 48 / High 80.

## Pixel VFX Codex reference mapping

| Verified source | Adapted principle | BugGO implementation |
| --- | --- | --- |
| `fx/aegis-weave.js` | Transparent centre, bright rim, pulse | Native Fresnel ShaderMaterial shield |
| `fx/arcane-missile.js` | Separate flight, impact, aftermath | Existing gameplay projectile events, pooled impact burst/rings |
| `engine/kit.js` | Ease-out shockwave, bounded layered particles | Ring pool, instanced particles, timed trails |

No PXFX renderer, gallery embedding or additional gameplay renderer. Existing `pixel-vfx-codex-LICENSE.txt` retains MIT and third-party notices. All vehicle and environment models in this overhaul are procedural original code.

## Evidence

- `reports/racing-overhaul/before-1440.png`, `before-390.png`: original follow-camera baseline.
- `after-1440.png`, `after-390.png`, `running-*.png`: final playable camera/HUD captures.
- `fixed-camera-before.png`, `fixed-camera-after.png`: same camera world position/FOV; baseline source read from Git commit `1b82a0b` using read-only browser request interception. Track layout changes are visible under the same viewpoint.
- `full-flow.json`: desktop and touch-mobile five-lap race, pause/resume, finish, retry and return passed without page errors. Results popup was retained.
- `resources.json`: twenty actual House→race→House cycles; one canvas each; no page/console errors; geometry/texture counts after returning plateau during the last five cycles. Counts include shared House assets and renderer caches, not GPU byte measurements.
- `qa.json`: measured frame intervals, draw calls, triangles, DPR and resource counts. These are Chrome headless measurements with reduced motion at 1440×900 / 390×900, not physical target-device benchmarks. They are not worst-case all-projectile stress measurements.
- Final production asset build passes. Whole-project regression suite: **183/183 PASS**, including geometry/camera/collider and shared renderer restoration tests.

Final headless sample: desktop median 13.5ms / p95 26.8ms, 705 draw calls and 590,596 triangles; mobile viewport median 13.3ms / p95 13.7ms, 541 draw calls and 550,304 triangles. These numbers describe the sampled scene, not a minimum-FPS guarantee. Twenty-cycle resource report returned to a stable final tail of 497 geometries / 3 textures after House restoration, with shared assets and renderer caching included.

## Performance decisions and limits

Heavy AO/Bloom/postprocessing and external HDRI downloads were not added. Reflections use the owned procedural environment map; shadows and particle budgets reduce with quality. Static instancing and material merges lowered draw calls substantially compared with the unbatched scene; visibility and shadow tier still affect the per-frame count.

The result is stylized low-poly geometry, not a replica of the reference's offline render. Full hardware mobile/desktop FPS certification and a worst-case simultaneous combat benchmark remain open. The tyre skid system is pooled; not every requested trail has a bespoke ribbon shader. Some shelf/bridge details are intentionally low-poly. No production account, database, leaderboard or deployment changes are part of this task.

## Reproduce

`npm test`

`npm run build:house`

`node scripts/qa-racing-overhaul.mjs`

`node scripts/qa-racing-full-flow.mjs`

`node scripts/qa-racing-resources.mjs`

`node scripts/qa-racing-compare.mjs`
