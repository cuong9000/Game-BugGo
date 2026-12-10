# Physics / input contract — TASK03

Fixed simulation step:1/60s. Round:1200 ticks/20 simulation seconds. Win/loss, scoring, IDs and stars remain unchanged. Every shipped golden reference must match frozenv1 exactly; no variable-delta force integration.

`createSimulationClock().advance(game,seconds,beforeStep)` accepts finite nonnegative elapsed time, caps a long frame at.25s, simulates at most15ticks, calls reference input before each exact tick, and clears remaining time at terminal state. `reset()` is required on loading/restarting a level. Visual animation can keep its independent80ms clamp. The clock creates no timers/RAF, and does not advance a paused game. Full elapsed10FPS frames now simulate6ticks, rather than discarding20ms/frame.

Rigid ropes retain five projection iterations and outward radial velocity removal; cutting does not change velocity. Elastic ropes retain existing stiffness/damping force and nonnegative tension behavior. Multi-rope, gravity, moving platforms and bubble release continue using current deterministic simulation. The authored forces/geometry are unchanged.

Adaptive substeps use max body speed and authored collider motion/rotation/door-speed bounds at.08 travel spacing, minimum2substeps. All current50 object bounds are<=9.6 so their budget remains baseline; fast future objects receive smaller samples. This fixes the measured stationary-prey/fast-wall miss. It is not full swept-geometry CCD for all extreme custom radii/data; do not treat schema validation as universal non-tunnelling proof.

Pointer coordinates still project to the puzzle plane via the current camera/world transform. Coalesced samples form a polyline in timestamp delivery order, followed by the final pointer event; cut IDs deduplicate in the engine. Pause/load clear held paths. Mouse tolerance.13, touch.20 remain; no hitbox expansion change.

## Local diagnostics

Open `http://localhost:4173/?developer=1&physics=1`, enter Spider. Both flags and a localhost/127.0.0.1/[::1] hostname are required by the existing developer gate. Without them the diagnostic module is not imported or updated.

Green: bodies. Cyan: velocity. Yellow/orange/red: anchors and tension-colored ropes. Blue: support colliders. Red: hazards. Orange: spider targets. Magenta: continuation trajectory with no future inputs. Press R while playing to restart using the existing action. Scene exits dispose its geometry/material once; House renderer is reused.

`physicsDebugSnapshot` clones current state and steps a detached simulator. Renderer overlay uses one pooled fixed-capacity line buffer, update<=10Hz, prediction60ticks/update (API hard cap120). Debug is for local inspection, not a player-facing hint or performance benchmark. Production instrumentation is disabled; no debug button is added to normal gameplay.
