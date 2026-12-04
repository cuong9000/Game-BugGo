# Risk Register — 2026-12-03

| Risk | Evidence / mitigation | Status |
|---|---|---|
| Room mapping conflict | Cockroach spec says kitchen; current House `ninja-cat` dining, Mouse `mouse-smash` kitchen. Preserve IDs and ask PO before remap. | Open decision |
| Existing game regression | Gecko rules untouched; 38/38 automated tests, marker and Ant Chrome flows pass. | Reduced; real-device regression pending |
| Incomplete Cockroach V2 acceptance | Runner MVP has auto-run, 3 lanes, jump/slide/Dash, food, basic obstacles, segment pooling and replay. Predators, power-ups, events, Final Escape, art evolution and long-run profiling remain. | Open; do not release as complete |
| Score fraud | Server seeded replay recalculates score; early/foreign/duplicate submissions tested. | Reduced; real-world abuse/rate limits need review |
| DB migration | Existing score schema stores V2 score/level/time with separate `rule_group`; distance/Perfect Dodge/combo columns are absent. An attempted schema migration was rejected by auto-review due risk of production schema change; no DB change applied. Prior Ant 005 was denied by production DB role (42501). | DB owner approval required for extra stats and production setup |
| GPU/audio/listener leaks | Session abort/cleanup tests and short browser restart flow pass; existing renderer reused. | Long-session profile pending |
| Mobile performance | Headless 390×844 UI no overflow/errors. | Physical mobile FPS/input pending |
| Art/license and balance | Existing room character art reused; procedural geometry; V2 Runner speed, reaction distance and long-run difficulty have not been playtested on target devices. | Open |
| Endless session online limit | Runner frontend has no timer, but existing server round lifetime and V2 replay cap are 2 hours. Longer runs cannot currently submit an online score; segment-based verification needs separate design and load test. | Open; not production-ready for long sessions |

Rollback: remove Cockroach active manifest/adapter/API rule and leave room Coming Soon; do not roll back existing Gecko/Ant assets or score rows. DB rollback requires a separate reviewed plan before migration is applied.
