# Nhà kho bỏ hoang — TASK07

Chapter3, IDs21–30. Existing fixed-step physics, click/touch rope cutting, three stars and20seconds. Per-level gravity is4.8; the global equations and engine are unchanged. Layouts use2–4 ropes/actions and2–4 mechanisms/obstacles. The brief's3–5 action target is deliberately not padded with extra cuts for single-mechanism introductions.

| Level | Name | Causal mechanic |
|---|---|---|
|21|Đối trọng mở lối|Cut a counterweight rope; its existing `linkWeight` linkage moves the blocking bar out of the route.|
|22|Chạm nút mở cửa|Swing the fly through a pressure switch to open the lower door.|
|23|Dọn hòn đá treo|Release a lethal hanging rock before dropping the fly down the cleared corridor.|
|24|Cân hàng mở chốt|A counterweight physically contacts a scale switch and opens a door.|
|25|Khe bánh răng|Release through a gap between two rotating lethal bars.|
|26|Nhịp điện an toàn|Use the safe part of the existing safe-warning-active electrical cycle.|
|27|Hai công tắc nối tiếp|The first switch opens an access gate; the second weight then reaches its switch and opens the final door.|
|28|Băng chuyền lấy đà|Use conveyor contact and pendulum motion to collect three stars.|
|29|Đá đánh nút mở cửa|A falling rock physically contacts a switch and opens the escape door.|
|30|Ca cuối trong nhà kho|Combine counterweight linkage, falling-rock switch, door and cyclic electricity.|

Level27 enforces switch-contact order through geometry. It does not introduce an engine rule forbidding a reverse order of rope cuts: a released weight can wait on a closed gate. Level24 uses weight-to-switch contact, not a new mass-threshold calculation. Level21 uses the existing weight-linked translation, not a new pulley solver.

Level25 explicitly opts into `visualStyle:'warehouse-rotor'`. Its Three.js bar shows the full rotating rectangular collider; default gear models in all other layouts remain unchanged. No collider, timing, damage or scoring change accompanies this visual option.

The warehouse backdrop uses warm wooden boards, dusty teal shelving, crates, corner cobwebs and small static cogs:185 instances in17 batches. It owns no input, collider, light, renderer or animation loop. The central interaction plane is clear.

The offline helper `scripts/author-warehouse-chapter.mjs` emits fixed configs and `reports/spider-task-07/warehouse-design.json`: initial states, accepted trace/timestamps, three-star references, deterministic resets, mechanism-disable/skip/hazard probes and timing grids. Runtime never fits or moves goals. Every level passes221 measured delay/final-offset cases; the finale also passes729 independent four-cut timing cases. These checks do not certify human difficulty or every possible input.

Some introduction layouts admit multiple solutions:21,23,25 can also earn three stars with all cuts at tick0. This does not bypass required released weights or causal effects; skipped-cut/disabled-effect tests remain. In28 an immediate/reversed release wins only two stars. Exact adverse-probe outcomes are retained instead of claiming unique solutions.

Approved Garden/Forest, chapters4–5, frozenv1, unreleasedv2 rules, storage keys and merged best-star ranking policy remain unchanged. No production data operation occurs. Human balancing, physical-device performance and live cloud-account acceptance remain outside this task's evidence.
