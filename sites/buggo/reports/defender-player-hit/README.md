# Home Defender — player damage stability

Latest health revision: new sessions and Replay start at **50/50 HP**. Four five-HP hits leave 30 HP; loss/replay returns to 50/50 on desktop and mobile. `results.json` includes these checks. Healing caps at the actual maximum, and existing +20 max-health upgrades remain functional. Current gameplay/replay uses v5; frozen v4 engine/config/balance preserve 100-HP legacy score verification, covered by the server API test. Current ranking rule matches v5; no data migration/deletion.

Health-focused engine/API/balance tests: 18/18 PASS. Full suite: 214/215, with the existing CRLF/LF original-game byte-hash mismatch on Windows.

Removed camera shake on player `hit`, body roll, scale oscillation and the red screen vignette. Removed the translucent duplicate body shell used for hit flashes; the player now keeps its original opaque surfaces during damage. Health bars, floating damage numbers, movement/attack animation, invulnerability and HP simulation remain unchanged. Critical-hit/Boss camera effects remain independent.

Validation: 24 engine/presentation/VFX tests pass. Two regressions explicitly cover ignored player-hit camera feedback and stable opaque character rendering. `scripts/qa-defender-player-hit.mjs` runs the real House game on desktop and mobile viewports, applies four consecutive five-HP hits and samples the actual player scene transforms. It verifies HP decreases, visible opaque body, unit root scale and zero body roll, then returns to House without page errors. Fixtures do not submit online scores.

Results and screenshots are in this directory. No new build dependency, engine/API change or unrelated game modification.
