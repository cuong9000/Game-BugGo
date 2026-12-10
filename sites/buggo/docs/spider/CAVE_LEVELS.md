# Hang động tơ nhện — TASK08

Chapter4, IDs31–40. Fixed authored configs, three stars and20seconds. Existing click/touch cutting and fixed-step physics are retained. Most introductions need two manual cuts;40 needs three.35 and37 also contain a timed automatic release. Extra ropes/gestures are not added just to reach the brief's numerical target.

| Level | Mechanic |
|---|---|
|31|A moving spider target requires a predicted capture position.|
|32|A moving anchor changes the pendulum trajectory.|
|33|A paired portal transports the released fly.|
|34|Portal velocity rotation changes the exit direction.|
|35|A fragile suspension warns for one second before releasing a lethal falling rock.|
|36|A physical gravity switch flips the flight direction.|
|37|Two manual brace cuts prepare a rope that automatically breaks at2.1seconds.|
|38|A narrow moving gap requires predictable timing.|
|39|Timed star windows expire; the delayed reference misses the reward.|
|40|A portal pair, gravity switch and moving spider form the finale.|

The35 rock suspension breaks at1.2seconds, with its final1second visibly warned.37's main suspension breaks at2.1seconds with the same warning window. `visualStyle:'cave-warning'` opts the rock/ropes into amber-to-red coloring, warning triangles and three countdown beads. The cues use simulation time, freeze on pause, hide on release and reset cleanly. Reduced motion retains static color/countdown information. The renderer does not trigger a break, add an event, change physics or create a separate loop.

The40 anchors are separated by at least0.9world units after native input exposed overlapping cut hit areas. The successful path and physical results remain unchanged. Its portal return is part of a finite successful route; the existing portal cooldown/rearm protection remains in force.

Scenery: recessed lavender/slate stone, teal crystals and distant corner webs;133 primitive instances/21 batches. No lights, colliders, renderer, animation loop or input ownership is added. The full central actor volume remains clear.

`scripts/author-cave-chapter.mjs` produces fixed data and `reports/spider-task-08/cave-design.json`: exact initial states, accepted input ticks/seconds, events, restart proof, adverse probes and measured timing tolerance. All10 references win3stars;2,210 delay/final-offset trials pass and the finale passes459 independent jitter cases. Removing required movement, portal rotation, gravity or automatic release fails the reported three-star route. Runtime never fits or moves a target to manufacture a result.

Protected scope: approved01–30,41–50, physics/core/server/save/ranking and frozenv1 are unchanged. The only shared-renderer extension is opt-in warning feedback; all50 historical model fingerprints match the captured preTASK08 baseline. Currentv2 remains an unreleased development campaign. Human balancing, physical-device performance and live cloud-account acceptance are not certified by these finite tests.
