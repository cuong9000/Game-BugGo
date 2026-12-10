# Spider transition latency fix

Scope: subsequent user-authorized loading bugfix, not TASK09. No production deployment/data operation.

Root cause: Spider `load(next,true)` completed local loading, then `start()` awaited online `POST /api/rounds` before starting simulation/hiding the loading overlay. The earlier diagnostic with a4s fixture produced4.077s blocking delay.

Fix: start gameplay immediately; open an independent online session per puzzle concurrently. Store an immutable trace snapshot on finish, wait for its own round response and then submit. Multiple level transitions cannot attach a late reply/score to a different puzzle. Duplicate submissions share one promise. Disposing cancels deferred submission timers; changed accounts cannot submit the previous account's result.

Server replay/time checks remain unchanged. Because a round may be created after local gameplay started, score submission conservatively waits until the response-receipt age covers the actual replay duration. This may delay online synchronization after a slow response, but never delays gameplay/navigation. Failure displays the existing online error; no fake local success or score fabrication.

Measured final browser checks (`check.mjs`, isolated fixtures, score writes intercepted):

| Device | API scenario | Start | Next1→2 | Next2→3 | Score result |
|---|---|---|---|---|---|
|Desktop1440×900|4s response|287ms|107ms|45ms|round1 and2 saved once each|
|Desktop1440×900|4s then503|71ms|78ms|64ms|No score submitted; level3 playable|
|Mobile390×844|4s response|57ms|56ms|71ms|round1 and2 saved once each|
|Mobile390×844|4s then503|56ms|61ms|57ms|No score submitted; level3 playable|

All scenarios: no page errors, loading overlay hidden while playing. Full results/screenshots in this directory. These are local Chrome fixture measurements, not live Supabase/network or physical-device performance guarantees.

Final regression:`npm test`353/353 PASS,0 failures/skips/cancellations,33.23s. Includes actual server replay/API fixtures, all prior gameplay checks and five online-session tests covering response delay, trace ownership, concurrent levels, idempotency, failure/account change and cancellation while a save timer waits. `git diff --check` PASS.

Rules, physics, scoring, timers, level data, server validation and cross-chapter map walk animation are unchanged. GIF remains the visual for actual asset loading. API account restoration before initially mounting the game remains a separate existing gate.

Changed runtime: `public/spider/game.js`, new `online-round.js`. Tests: `spider-online-round.test.mjs`; historical source-hash tests explicitly exempt the newly authorized adapter change, retaining exact core/config/server hashes and independent network-session tests. No baseline file was rewritten.
