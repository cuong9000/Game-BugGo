# Spider level schema v1 — TASK 02

Schema version describes the data contract, not the gameplay/ranking rules version. This migration keeps `spider-web-master-v1`, the game ID, level IDs, 20-second rules, all physical coordinates/coefficients and existing storage/leaderboard semantics unchanged. No production migration is needed or run.

## Boundaries and authoring

`public/spider/level-schema.js` owns `normalizeLegacyLevel`, `normalizeChapter`, `validateLevel` and allowed object types. `physics.js` re-exports `validateLevel`/`OBJECT_TYPES` so the editor/tests keep existing imports. The simulator calls normalization/validation before replacing any state. Invalid `load` or `reset` leaves the live attempt intact.

The 50 existing `levels/NN.js` authored modules are intentionally unchanged. Catalog import normalizes a detached clone, adding metadata without changing gameplay values. Each chapter validates all ten ordered IDs before publishing any to `SPIDER_LEVELS`; failed imports remove their cache entry and can retry. Current raw files are supported as legacy inputs; normalized JSON can be exported and imported with the same validator.

| Fields | Contract / authority |
|---|---|
| `schemaVersion` | Version1. Missing legacy value normalizes to1; unsupported explicit version rejects. |
| `id`, `world`, `chapter` | ID1–50; world/chapter1–5 must equal ceil(id/10). |
| `difficulty` | Existing Easy, Normal, Hard, Expert, Master, Final Challenge labels. Not a measured difficulty score; Task10 owns balancing. |
| `roundSeconds`, `timeLimit` | Both20; legacy timeLimit defaults from roundSeconds. Other values fail closed instead of claiming configurable semantics the simulator does not support. |
| `gravity` | Finite 2D vector within existing safe gravity range. No physics formula changes. |
| `bodies`, `targets` | Canonical prey/weight and spider positions; unique nonempty IDs; valid types/roles, finite positions, optional velocity/motion, target accepts refs. |
| `ropes` | Existing distance/elastic/fragile types; body ref, finite anchor, positive length and safe properties. Automatic anchors may generate cuttable `auto-ID` ropes. |
| `stars` | Exactly3 finite 2D positions. Zero-star victory remains possible; count semantics unchanged. |
| `objects` | Existing supported obstacles/interactives/moving objects; finite dimensions/forces/motion; valid switch/door/weight refs. Activation cycles through activates edges reject. |
| `winCondition`, `failConditions` | Explicit baseline semantics: all-prey-caught; timeout/floor/hazard/rock/order. Unsupported alternatives reject. This does not add new win logic. |
| `captureOrder` | When present, each prey ID once; target accepts supports valid prey ID or type. |
| `solution` | Optional during editing. When present: sorted tick0–1199 cut/pop actions, known rope/automatic rope/bubble IDs, no repeated irreversible action; duration/verifiedStars metadata validated. Actual win/3stars must still be verified by simulation, never by metadata alone. |
| `prey`, `target` | Deprecated finite preview aliases retained for compatibility. Canonical bodies/targets win when editor moves geometry; aliases need not match coordinates. |

Coordinates remain 2D simulation data mapped to the existing 3D scene, not a conversion to 3D rigid-body gameplay. Deep numeric-finiteness checks apply to nested properties. IDs/refs and supported semantics are checked before load; JSON/schema validation alone cannot prove a level is solvable.

## Lifecycle API

- `loadChapter(1..5)` / `loadAllChapters()` remain async, cached and lazy at existing boundaries.
- `new SpiderPuzzle(idOrSpec)` and `load(idOrSpec)` normalize/validate. For a numeric ID, load its chapter first; this keeps existing synchronous construction behavior. A detached edited valid spec needs no engine changes.
- `reset()` returns Ready from the same config; `restart()` resets and starts using existing behavior. No timer/scores/progress persistence logic is introduced here.
- `await puzzle.next()` advances a won non-final level into Ready after loading the next chapter. Returns false for non-won/final, duplicate or stale completion after a reset/load. It does not auto-start or write progress. Existing gameplay UI next flow is retained.

## Historical score replay ownership

`public/spider/legacy-v1/{engine,physics,levels}.js` are frozen from Git `32cffce`. Fifty raw configurations are stored in a single immutable snapshot and deep-frozen in memory. Server imports that engine to validate v1 rounds, including already-started/pending rounds. Current campaign/schema changes cannot mutate this verifier. Provenance SHA256 per raw level is in `reports/spider-task-02/legacy-provenance.json`.

TASK02 does not invent v2 rules or move existing players to another ranking. Before TASK03 changes simulation or TASK05 changes level behavior, introduce separately approved new rules/verifier/catalog and explicitly choose progression/leaderboard continuity. Reusing v1 for changed gameplay is prohibited by the compatibility contract. Keep the frozen files unchanged.
