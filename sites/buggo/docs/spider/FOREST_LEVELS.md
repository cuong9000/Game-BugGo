# Rừng nấm — TASK 06

Chapter 2, IDs 11–20. All layouts use fixed configuration, three stars and the existing 20-second timer. Two ropes per level; levels15,16,20 also require a bubble tap. No new runtime physics or save format.

| Level | Mechanic | Intended route |
|---|---|---|
|11|Bounce mushroom|Release the secondary rope, then drop onto a mushroom that launches the fly upward.|
|12|Two mushrooms|Follow two consecutive physical bounces.|
|13|Horizontal wind|Let the fan carry the released fly sideways.|
|14|Reversing wind|Two moving opposite wind zones change the net force experienced by the fly.|
|15|Rising bubble|Capture the fly in a bubble, then tap it after rising.|
|16|Bubble over spikes|Use the bubble lift to avoid a lethal spike patch.|
|17|Moving mushroom|Time release onto a horizontally moving bounce pad.|
|18|Leaf gap|Swing and release through a narrow opening between two physical leaves.|
|19|Opposite winds|Travel through two stationary opposing wind zones.|
|20|Forest finale|Combine ropes, bubble capture/pop, wind and a final mushroom bounce.|

The new environment uses cached/batched Three.js mushroom silhouettes, ferns, lavender air and teal ground. Scenery has no collider, input handler, light, renderer or independent animation loop. The central interaction plane remains clear.

`scripts/author-forest-chapter.mjs` is an offline authoring helper. It probes real trajectories to choose fixed star/target coordinates; the shipped runtime does not fit or move goals. `reports/spider-task-06/forest-design.json` records complete initial configs, accepted inputs and timestamps, event traces, reset verification and adverse/timing probes. Exact references and final-action ±6-tick variants are independently replayed in `test/spider-forest-levels.test.mjs`.

This is a development chapter under the existing unreleased v2 rules. Frozen v1 remains unchanged. Garden01–10, chapters3–5, storage keys, best-star/unlock handling and merged online ranking policy are preserved. Do not publish later content under an already released replay version without freezing/versioning it first.

Timing probes and automated input demonstrate specific successful routes; they do not establish human difficulty, exhaustive solvability or every obstacle's mathematical necessity. Level14 changes wind direction through moving spatial zones, while19 uses stationary zones. Level18's premature release contacts a leaf and times out. See the task and QA reports for the measured limits and final validation.

Native-input corrections:13's wind zone begins below the hanging fly,14's stars have additional delay tolerance,19's fixed zones/route allow a delayed first gesture, and20's bubble pops at tick100 with a higher final target. Independent tests protect measured delay windows;20's authoring evidence additionally checks19,773 integer timing combinations with all required mechanism events.
