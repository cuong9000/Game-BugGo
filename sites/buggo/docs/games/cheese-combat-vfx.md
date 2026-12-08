# Cheese Combat Racing implementation

Branch: `feature/cheese-combat-racing`. No production deployment.

## Reference audit

Cloned `https://github.com/888wing/pixel-vfx-codex` into a separate reference checkout. Inspected README, LICENSE, authoring guide, pxfx.js, kit.js, prompt.js, effect catalogue and concrete effect definitions. Gallery could not be opened through the web reader; repository definitions supplied the verifiable reference. No PXFX runtime or software renderer imported.

| Verified reference | Principle | Native implementation |
| --- | --- | --- |
| `fx/arcane-missile.js` | Release, flight and impact are separate stages | Engine projectile lifetime/motion; native pooled projectile models; event impact burst |
| `fx/aegis-weave.js` | Clear bubble centre with Fresnel silhouette | Three.js ShaderMaterial shield; shield-break event particles |
| `engine/kit.js` shockwave description | Rapid ease-out expansion, thinning aftermath | 12 pooled RingGeometry effects with cubic ease-out and opacity decay |
| `engine/kit.js` particle/charge helpers | Bounded motes and staged energy | Existing 80-instance particle pool, drift tier colours, turbo trails and pickup bursts |
| `engine/prompt.js` | Rebuild principles in destination renderer | No gallery embed, extra renderer, sprites or external runtime |

Copyright (c) 2026 Pixel VFX Codex contributors. Reference code is MIT; full notice in `pixel-vfx-codex-LICENSE.txt`. BugGO implementation is a native reimplementation of principles, not copied pixel rendering.

## Gameplay

Existing base racing engine accepts configuration while its default remains the legacy two-lap race, preserving replay tests. New CombatRacing subclass powers the existing mouse game with five opponents and three laps. Eight items, shield/invulnerability, cargo loss, AI item use, three drift tiers, rocket start/burnout, ramp jump/trick/landing boost, cheese energy turbo, inner-lane shortcut and a moving sweeper are implemented. Combat scores have a separate local best key; no database/schema/API changes.

Controls: existing steering/drift/nitro; E item, Q cheese turbo, F airborne trick. Touch buttons mirror these actions. Debug: localhost `/?raceDebug=1`, click quality output to cycle low/medium/high particle budgets (24/48/80).

## Verification and limits

172/172 tests passed before final visual-only quality changes. Desktop/mobile E2E completed race, pause/resume, result, retry and return without overflow or page errors. Actual navigation QA repeated House→race→House twenty times: one canvas each cycle, no page errors. No claim of measured target-hardware FPS or stable GPU allocations based on canvas count alone.

This is an incremental playable combat implementation. Still pending: five distinct track environments, full bespoke kart silhouettes/stats selection, spring camera, layered fire/lightning/ribbons for every item, full VFX tuning panel, GPU/FPS profiling and art acceptance. High/medium quality currently changes particle budget; AO/selective bloom are not implemented. Projectile item models and effects are currently simplified silhouettes. Synthetic item tests cover execution, not visual acceptance of all eight items.
