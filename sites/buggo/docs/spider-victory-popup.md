# Spider completed-level popup - 2026-12-09

Won levels reuse the existing green/cream forest result frame and glossy buttons. The header is a responsive SVG crown of three rounded, beveled stars: actual earned stars are gold, remaining stars silver; the center star is larger and raised like the supplied reference.

`public/spider/victory-popup.js` exports the star renderer and a DOM skin function. It moves the existing title, descriptions, chapter/final-level messages, online-save status and action buttons into the shared shell. Buttons retain their original DOM identity and `data-spider` action attributes. `public/spider/game.js` invokes this skin only for state `won`. The `lost` popup is unchanged.

Next is still available only before level 50; Replay and Map keep their original handlers. The game engine, level configuration, score/save algorithms and database/API are unchanged. No new WebGL resources or loop; animation is CSS-only with reduced-motion support. Short landscape permits internal content scrolling if needed while retaining visible actions.

## Validation

- `npm test`: 243 passed, zero failed; includes SVG gold/silver counts for 0, 1, 2, 3 stars.
- `npm run build:house`: passed.
- `node scripts/qa-spider-victory-popup.mjs`: authored physics solutions at levels 1 and 50, Replay/Next/Map, final-level button set, viewport bounds, no outer scrollbar, console errors and unchanged trial progress. Runs at 1440x900, 390x844, 320x640 and 844x390.
- Browser runs use local Developer trial mode. They do not create online scores or change production data.
- The map's level 50 node is selected by its existing keyboard action in QA because pointer hit areas overlap in short landscape. This pre-existing map behavior is outside the popup change and is not claimed fixed.
- Screenshots and result report: `reports/spider-victory-popup/`.
- Existing adventure/web QA selectors were updated for SVG star headers; their complete historical suites were not rerun in this task.

Source files: `public/spider/game.js`, `game.css`, new `victory-popup.js`; new star unit tests and popup browser script; existing Spider QA star selectors; TASKS/CHANGELOG and this note. No other game UI changed by this task. Changes remain local.
