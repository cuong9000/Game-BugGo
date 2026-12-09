# Game Over actions - 2026-12-09

## Result

- Gecko, Mouse, Ant, Muỗi đột kích, Roach: Replay full width, then Exit and Ranking side by side with icons, using the Ant reference style.
- Spider: preserve Replay / Exit / Map exactly. No Ranking or auxiliary action is added to its result. Its source module/adapter remain unchanged; markup was compared with Git HEAD and is byte-for-byte identical for equal inputs.
- Latest PO revision: Gecko Share is hidden, leaving only Replay/Exit/Ranking. The sharing implementation remains available internally; scoring is unchanged.

## Navigation

Ant, Roach and Muỗi đột kích retain their existing ranking views and return-to-result actions. Gecko and Mouse use the existing shared ranking modal with the correct canonical game tab selected. The optional game ID travels through the existing panel callback; closing rankings returns to the current result without restarting or exiting. The classic Gecko fallback also provides Ranking.

Replay/Exit callbacks, pending score saves, double-click guards and abort cleanup are retained. No game engine, score validation, database or production data changes. Victory/level-complete panels are outside this change.

## Verification

- `npm test`: 239 passed, zero failed.
- `npm run build:house`: passed.
- `scripts/qa-forest-game-over.mjs`: all six games at 1440x900 and 390x844, and compact mode at 320x640 / 844x390. All 24 cases passed.
- Checked action order, correct ranking tab, return from ranking, replay, exit twice without duplicate navigation/save, preserved Share/Map, touch target heights, viewport bounds and zero console errors.
- Browser API requests use fixtures; no test scores were inserted in production.
- Evidence: `reports/forest-game-over/results.json`, `compact-results.json`, and per-game screenshots.

## Files

Shared result markup/controller/styles; existing panel callbacks in app/hub/game bridge; Gecko result/arena/classic fallback; Mouse game/adapter; Ant/Roach result callback wiring; result tests and browser QA; TASKS/CHANGELOG and Game Over documentation. Spider game and adapter have no changes.

Changes are local and have not been deployed as part of this request.
