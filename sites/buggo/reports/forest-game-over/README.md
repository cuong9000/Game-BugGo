# Shared Forest Game Over — 2026-12-08

Applied Home Defender's approved Forest Green result to all six active games: Gecko Hunt, Cheese Racing, Ant Colony, Spider Web, Home Defender and Roach Runner. Existing ready/pause/gameplay and Spider victory behavior remain separate from this result component.

## Architecture and behavior

- `public/framework/forest-game-over.js`: common markup, per-game artwork manifest, real result metrics, Replay/Exit, optional specialized action, preload and abortable action controller. No new renderer, WebGL context, timer or animation loop. Pending save/navigation is guarded against double activation and unmount.
- `public/framework/forest-game-over.css`: the former Home Defender result styles extracted into an opt-in component. Shared green bevel/cream panel/gold-and-green buttons, mobile/short-screen/reduced-motion layouts. Secondary actions share the last row; mobile labels remain unwrapped. The overlay covers the game's HUD as well as the scene.
- `home-defender/game-over.js` now composes the same component while keeping its existing save/count-up behavior and action attributes.
- Ant/Mouse/Roach/Spider use their existing restart, save and navigation callbacks. Mouse keeps a reference to the existing finish/save promise so Exit can await it without another score POST.
- Gecko's native result dialog uses the shared component instead of a portrait renderer. Its existing share flow and save-report queue remain active. Canvas fallback also composes the shared result, with its original engine controls retained behind the new UI; the obsolete Home link is removed.
- House hides upper-right Home for terminal phases, including the canvas fallback's `result` phase. Home Defender retains its previously requested hide behavior throughout gameplay. Other ready/playing/map views retain their normal Home visibility. Exit invokes the existing House navigation handler.

## Actual result data

| Game | Main value | Badge metric | Optional action |
|---|---|---|---|
| Home Defender | Actual score | Completed waves | — |
| Gecko Hunt | Actual score | Reached level | Share |
| Cheese Racing | Actual score | Actual rank / 6 | — |
| Ant Colony | Actual score | Delivered food | Ranking |
| Spider Web loss | Collected stars / 3 | Current level | Level map |
| Roach Runner | Actual score | Travelled meters | Ranking |

There are no hardcoded sample results or changes to scoring, physics, unlocks, replay rules, APIs or database schema in this UI update.

## Image generation

Built-in `image_gen.imagegen` created five independent transparent crowns using the approved Home Defender image as the style reference. Each combines its own mascot/leaves with exact Vietnamese title lettering. No CLI/API-key fallback. Original PNGs and runtime WebPs are saved in `public/assets/game-over/`; Home Defender retains its existing image.

| Asset key | PNG | Runtime WebP | WebP bytes |
|---|---|---|---:|
| gecko | `gecko-header-v1.png` | `gecko-header-v1.webp` | 330,532 |
| mouse | `mouse-header-v1.png` | `mouse-header-v1.webp` | 340,460 |
| ant | `ant-header-v1.png` | `ant-header-v1.webp` | 351,778 |
| spider | `spider-header-v1.png` | `spider-header-v1.webp` | 345,072 |
| roach | `roach-header-v1.png` | `roach-header-v1.webp` | 324,194 |

Runtime copies use original dimensions and 94% WebP encoding with transparency retained. Full final prompts, reference, tool mode and saved paths: `image-prompts.json`.

## Verification

- Shared result/component tests **14/14 PASS**: six actual WebP assets, per-game images and values, escaping, zero results, optional actions, one Exit/save on double activation and no late navigation after abort.
- Full suite **223/224 PASS**. Existing `test/engine.test.mjs` fails its ZIP-byte hash on the untouched CRLF working copy of `game-original.js`; LF normalization matches the expected ZIP hash. No original game script edits.
- `npm.cmd run build:house`: PASS.
- `scripts/qa-forest-game-over.mjs`: all six games at **1440×900, 390×844, 320×640 and 844×390**. Real House selection/start/replay/exit controls; deterministic isolated end fixtures. Normal animations on compact sizes, reduced motion on desktop/mobile portrait. Exact live result value, decoded artwork, two main controls, preserved map/ranking/share, ≥44px buttons, viewport fit, no overflow and hidden Home verified. Forty score POSTs across four isolated contexts, with each round submitted once inside its context and no page/console errors. No fabricated results sent to the real backend: round/score/ranking routes are mocked for this UI run; existing API tests verify replay persistence.
- `qa-classic-forest-result.mjs`: canvas Gecko fallback at 390×844 and 844×390, result layout and replay PASS without page errors.
- Evidence: `results.json`, `compact-results.json`, `classic-results.json` and viewport screenshots beside this report.

Generic UI skill checker cannot run because its local dependencies/Bash are missing. Direct browser layout, interaction and reduced-motion checks were used. This is not a claim of a complete automated WCAG audit or physical-device performance benchmark.
