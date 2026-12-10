# Mechanics library — TASK04

Local development / authoring only for the added mechanics until chapter tasks are approved. No redesigned campaign or new online rules version is released here. Original50 authored files, IDs, best stars, unlocks, database/schema and frozenv1 verifier stay unchanged.

## Reuse inventory

| Mechanic | Config/runtime | Sandbox witness |
|---|---|---|
| Elastic Rope | `ropes[].type='elastic'`, stiffness/damping, current tension/force | elastic |
| Bounce Mushroom | MushroomBouncePad/MovingMushroom/Spring; boost/restitution | bounce |
| Wind Zone | WindFan/SporeDraft/DragonflyWindZone; w/h/force | wind |
| Bubble | FloatingBubble radius/lift; `pop` input releases, no injected velocity | bubble |
| Moving Platform | MovingPlatform motion, collider velocity/support | platform |
| Falling Rock | FallingRock weight body, rope cut/gravity/hit loss | rock |
| Rope Pulley / Counterweight | Pulley decoration plus actual linkWeight/linkX/linkY movement | pulley |
| Switch / Door | PressureSwitch activates; MovingDoor requires/offset/openSpeed | switch-door |
| Conveyor | ConveyorBelt speed + linked mechanisms | conveyor |
| Gravity Flip | GravitySwitch gravity vector, triggered once | gravity |
| Timed Rope | `type='fragile'`, breakAfter in simulation seconds | timed-rope |
| Multi-fly | Multiple Fly/GoldenFly, targets.accepts and captureOrder | multi-fly |
| Moving Spider | targets[].motion, existing moving target/controller | moving-spider |
| Automatic Anchor | AutomaticAnchor attaches `auto-ID` rope with allowed ropeType | automatic-anchor |
| Spike Trap — new | SpikeTrap rectangular w/h, visible cones, lethal active collider | spikes |
| Teleport Portal — new | TeleportPortal paired circular triggers, cooldown/rearm, velocity rotation | portal |
| Electric Trap — new | ElectricTrap deterministic safe→warning→active cycle, active collider | electric |
| Patrol Bee — new | PatrolBee radius + deterministic sine motion, lethal round collider, animated wings | bee |
| Timed Star — new | `starWindows` per index controls visible interval, independent collected state | timed-stars |
| Combination | Portal + wind + electric + bee + spike + timed star | combined |

All20 samples contain real cut/pop reference inputs and are replayed by the actual simulator to prove win+3stars within20s. Existing samples clone baseline configurations; new samples are separate small developer demonstrations, not replacements or difficulty-balanced future chapter designs.

## New contracts

All entities use existing unique IDs/finite coordinates and schemaVersion1. Validators reject malformed config before reset/load. Added fields are optional capabilities, not permission to edit frozenv1 or publish new campaign behavior under its rules.

- `SpikeTrap`: explicit positive `w`,`h`; no radius (rectangular collider). Optional existing rotation/motion/requires work. Cones show the hazard before play; disabled state renders muted.
- `PatrolBee`: explicit positive `radius`, nonzero motion.x/y and positive speed (existing safe ranges). Physical circle follows the same pose rendered; body/eyes/stripes/wings face velocity. Disabled state is nonlethal and visually muted.
- `TeleportPortal`: explicit positive `radius`, `pair` points to another portal, never itself; cooldownSeconds defaults.35 and is positive<=5; exitOffset defaults[0,0] and each component<=10; velocityRotation defaults0 and abs<=2π. Offset/rotation belong to the SOURCE portal. Only released prey may enter: weight bodies, live tethers or a carrying bubble block teleport until cut/popped. Momentum rotates without a speed boost. Pair lock requires cooldown elapsed AND leaving both paired radii to rearm, preventing stationary ping-pong. Destination collision resolves immediately. The travelled segment resets at destination: no collection/capture through the space between portals. Inactive exits do not teleport.
- `ElectricTrap`: explicit rectangular `w`,`h`, no radius. period defaults3 and is<=20; warningSeconds/activeSeconds default.6. Supported minimums: warning>=.1s, active>=1/60s and safe remainder>=1/60s, so simulation cannot skip a complete default-phase warning. Phase is finite abs<=20. Cycle ends with active, warning precedes active, remaining time safe. Defaultphase0 gives a safe start; explicit phase offset intentionally changes starting phase. Switch activation restarts its cycle via enabledAt so a default trap does not become lethal without warning merely because global time was late. Paused simulation freezes the cycle. These are simulation guarantees, not a promise every phase remains visually sampled during a very long main-thread stall.
- `starWindows`: up to3 `{index,from,until}` entries; unique index0–2, from defaults0, 0<=from<until<=20. Only specified stars get visible/expired runtime flags; ordinary stars retain their exact original shape/state. Collected stars remain collected when the window ends; no retroactive score/progress removal.

New optional mechanics live in `mechanics.js`, called only by the Spider simulator. No level-ID branches, random win outcomes, extra render loop or persistence manager added. Teleports/electric transitions/star changes emit events; gameplay audio whitelist and local Three.js factory consume them. The existing editor remains a silent developer tool; it does not launch gameplay audio or API sessions.

## Local sandbox / editor

Open `http://localhost:4173/spider/editor.html?dev=1`. Select “Mechanics sandbox · chỉ local”, then Chạy thử, Chạy lời giải or Kiểm chứng lời giải3sao. Each Chạy thử / Chạy lời giải reloads a clean sample. Portal insertion adds a valid pair; removal deletes its connected portal component, then validates remaining refs (otherwise rolls back). Export/import remains JSON-based.

Sandbox routes/code are not registered in the campaign map or score verifier. Editor is gated by localhost/127.0.0.1/[::1] + `dev=1`; the ordinary route shows restriction and creates no canvas. Browser contexts used for QA are isolated and do not read actual player progress. Developer-only state attributes aid visual QA; no dashboard/debug panel is added to real gameplay.

## Rendering / cleanup / acceptance limits

Reuse the existing actor pool/cached geometry/materials. New portal rings/motes/impact pulse, spike cones, electrical state halo/arcs and striped bee are Three.js models with state feedback and reduced-motion readability. Timed-star disappearance follows simulation. Reset restores phase/locks/visibility and existing replay state. Disposal frees owned resources without another renderer; standalone editor retains its one existing renderer by design.

Fixtures/tests verify each mechanic, combinations, actual hazards, safe/warning phases, portal loops/segment/momentum, timed stars, pause/reset/repeatability and old50 exact replays. Browser captures are evidence of local rendering, not approval of future chapter difficulty or real-device FPS. General extreme-geometry CCD, production cloud sync, human balancing and release remain outside this task. Before chapter redesign, get approval of version/ranking continuity and preserve historicalv1.
