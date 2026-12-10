# GAME AUDIT — Nhện giăng tơ

TASK 01, 2026-12-09. Baseline `32cffce`, branch `feature/spider-level-upgrade`. Audit read-only đối với runtime; chỉ thêm tài liệu và scripts/bằng chứng trong reports. Không commit, deploy hoặc ghi dữ liệu production.

## Hướng dẫn đã đọc và điều phối

Đọc START, AGENTS, ORCHESTRATOR, README, toàn bộ 13 agent briefs và hai template trong Lever; đọc AGENTS/README và MASTER_PROMPT, PRODUCT_REQUIREMENTS, ARCHITECTURE, TASKS của app; đối chiếu hai đặc tả Nhện trong docs/games. Tài liệu product cũ có Dynamic Web Building, trong khi Lever và source hiện tại là Cut the Web; dùng source + brief Lever cho audit này, không quay lại game xây mạng tơ.

Chỉ TASK 01 được thực hiện. Agent Audit độc lập đã rà kiến trúc/dữ liệu; Orchestrator chạy audit 50 level/browser/regression; QA Reviewer độc lập đối chiếu báo cáo và tiêu chí trước khi chuyển WAITING_APPROVAL. Không chạy TASK 02–12.

## Source map và kiến trúc tái sử dụng

| Mảng | Bằng chứng source | Hiện trạng / hướng giữ lại |
|---|---|---|
| Catalog | `public/spider/adventure-catalog.js:1–11`, `chapters/1.js`–`5.js`, `levels/01.js`–`50.js` | 50 level có dữ liệu riêng, 5 chapter, import lazy/cached/retry; giữ IDs 1–50 và đường dẫn chapter. |
| Engine | `engine.js:1–32`, `physics.js:1–138` | Wrapper nhỏ, simulation không phụ thuộc DOM/Three.js, fixed step 1/60, reset deep-clone. Không cần viết lại engine. |
| Physics | `physics.js:62–124` | Trọng lực, quán tính, clamp vận tốc, ít nhất 2 substeps, 5 vòng constraint projection, lực đàn hồi, collider xoay/chuyển động; test chống xuyên vật mỏng có sẵn. Không phải thư viện rigid-body tổng quát. |
| Input | `game.js:83–86`, `physics.js:54–57` | Ray/project về mặt phẳng puzzle 2D trong scene 3D, pointer capture, swipe cắt dây giao đoạn; tolerance touch .20/mouse .13; tap pop bubble. |
| Timer/state | `physics.js:49–60,126–133`, `game.js:49–54,91` | Ready → playing ↔ paused → won/lost; 1200 tick/20s; kết thúc một lần, không cắt sau terminal. Hiện timer chạy khi bấm Chơi ngay, không đợi thao tác đầu tiên. |
| Win/stars | `physics.js:120–133`, `game.js:70–72` | Mọi ruồi phải được nhện bắt đúng thứ tự nếu có; có thể thắng 0–3 sao. Perfect phụ thuộc đủ sao và số lần cắt. Stars/best lưu bằng max; chơi lại không giảm thành tích. |
| Map | `adventure-map.js:19–116`, `map-art.js`, `map-scenery.js`, `environments/` | Bản đồ liền mạch 50 nodes, 5 theme, drag/wheel/touch/keyboard; focus latest unlock; giới hạn camera, chỉ giữ 3 chunks gần camera. |
| Render/lifecycle | `game-scene.js:1–23`, `game-objects.js:5–111`, `game.js:87–99`, `house/view.js:645–660` | Dùng renderer và frame callback của House, không thêm renderer gameplay. Pool actor, cache geometry/material, generation guards, abort listener/dispose. Editor riêng có renderer riêng theo thiết kế, không nhầm leak gameplay. |
| Guest progress | `game.js:15–16,70–72`, `ui.js:51–54` | Browser-global localStorage `buggo.spider.50-level.progress`, best/stars 50 entries, unlocked monotonic, completed cuối hành trình. Developer reference không lưu progress. |
| Online | `game.js:49–59`, `server.mjs:314–389` | Tạo round cho tài khoản, kiểm tra owner/visitor/rules, replay server, duration sanity và idempotency; leaderboard từ PostgreSQL. Chưa có hydrate per-level cloud progress xuống map. |
| Ranking | `spider-leaderboard.mjs:4–27`, `public/spider/leaderboard-row.js` | Best theo từng user/level, hoàn thành DESC → tổng sao DESC → đạt sớm ASC → id. UI flag + số màn, sao dưới tên. Đang loại score 0 khỏi phép đếm. |

## Mechanics thực tế và khoảng thiếu

Đã có: dây thường/đàn hồi/tự đứt; neo động và tự gắn; nhện động; nấm bật/nấm động/lò xo; gió/spore/dragonfly; gear; moving platform; conveyor; pulley/counterweight; switch/door; falling rock/crystal; bubble; gravity switch; ant carrier/beetle; nhiều ruồi, Golden Fly và capture order. Xem `physics.js:2` và ma trận level để phân biệt cơ chế được hỗ trợ với level đang dùng.

Chưa có loại cơ chế rõ ràng cho portal/cooldown, bẫy điện theo chu kỳ, ong tuần tra, spike riêng, sao biến mất theo thời gian. Crystal đã là hazard và motion trên target đã làm nhện động; ưu tiên mở rộng các capability đang có thay vì tạo bản trùng lặp.

## Phát hiện cần PO quyết định trước task liên quan

1. **P0 — compatibility replay:** rules `spider-web-master-v1` đang dùng cùng level files với client. Đổi level sẽ làm trace cũ/pending bị xét theo bố cục mới. Trước redesign cần freeze catalog/replay cũ, version nội dung/rules mới và xác định cách giữ leaderboard. Không đổi schema hoặc di chuyển dữ liệu ở audit.
2. **P1 — thắng 0 sao:** simulation/local unlock nhận 0 sao, SQL `s.score BETWEEN 1 AND 3` loại lượt thắng này. Test leaderboard hiện codify điều đó. Cần phê duyệt semantics tính mọi win hợp lệ và regression SQL. Không tự sửa dữ liệu.
3. **P1 — account progress:** online ranking có, cross-device unlock hydration chưa có; local key dùng chung giữa tài khoản trên một browser. Cần chính sách merge guest/account theo từng level, giữ sao tốt nhất và không reset tiến trình.
4. **P1 — authority:** server chỉ giới hạn level 1–50, chưa bắt buộc tuần tự mở khóa; UI khóa node thôi. Cần định nghĩa xử lý guest/legacy trước khi thêm check server.
5. **P1 — Level 50:** cờ completed được lưu ngay cả khi thắng 0 sao, nhưng caption map dùng `best[49]>0`; có thể hiện 49/50. Cần thống nhất nguồn completion flag sau PO duyệt.
6. **P1 — hợp đồng timer:** Lever TASK 10 muốn bắt đầu cùng thao tác đầu tiên, baseline bắt đầu khi bấm Chơi ngay. Thay đổi này thuộc Game Design, chưa làm ở audit.
7. **P1 — độ khó:** 27 lời giải chỉ 1 thao tác; Level 35 tự thắng 0 thao tác; tất cả lời giải dưới 3.6s. 50 bố cục khác nhau không chứng minh độ khó tăng/logic đa dạng; xem LEVEL_AUDIT.
8. **P2 — validator:** chưa schemaVersion, validate action ID/order hoặc world/ID consistency đầy đủ; không gọi validator từ mọi load/reset. Mở rộng validator hiện tại ở TASK 02, giữ compatibility.
9. **P2 — performance:** clone vector mỗi rope/frame trong game-objects; đây là điểm cần đo, chưa kết luận bottleneck. Kiểm thử FPS/GPU stress trên thiết bị thật còn chưa xác minh.

## Verification và giới hạn

Kết quả lệnh, browser và verdict được ghi tại `task-01-report.md` và `task-01-qa-report.md`. JSON `reports/spider-task-01/level-results.json` có initial state + trace timestamps đầy đủ cho từng màn. 50/50 reference engine replays thắng 3 sao; không dùng kết quả tự khai trong asset để kết luận PASS.

Google OAuth thật, Supabase production, đồng bộ qua hai thiết bị thật, kiểm tra memory/GPU 20 vòng, FPS mobile thật và human playtest chưa được chứng minh bởi audit source/unit; không gắn nhãn release-ready. Không có migration/deploy/production score write trong TASK 01.
