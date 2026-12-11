# 02 — Kiến vận chuyển / Ant Colony Adventure

> Current balance2026-12-11: owner-approved Hard, ant-colony-v3. Phase2/3 hazards every5s/3s, max2visible hazards including invasion and freeze. Candidate must leave a return route for leader/loaded teammates.120s,12s learning, warning1.35s, food/skill/score and protection unchanged. v1/v2 replay preserved. See reports/ant-hard/README.md. Older notes below are historical.

> Cập nhật đã triển khai2026-12-11 theo yêu cầu “Xây tổ kiến trong120giây”: runtime `ant-colony-v2`, cùng gameId/route hiện có. Bảo toàn replay v1 và thành tích cũ. Food điểm/sức nặng, mốc XP và bảy skill cấp2–8 giữ giá trị cũ; thêm ba mẩu gần tổ (gạo15, bánh mì10, bánh quy25/cần2kiến),12s học an toàn, tổ an toàn bán kính2.2, cảnh báo1.35s, hồi sinh tại tổ miễn thương3s, bảo vệ giao hàng0.8s. Chạm sàn tránh vùng cảnh báo; WASD vẫn do người chơi quyết định. Phase0–40/40–85/85–120; mưa cao trào ở85s. Không cộng XP khi mới nhặt; XP/dinh dưỡng chỉ từ đồ giao. Progress bar dinh dưỡng không phải số lượng món. Tổ/đồng đội/skill mở theo giao thành công, UI hướng dẫn chỉ lần đầu trên thiết bị. Chi tiết và bằng chứng:`../../reports/ant-nest-upgrade/README.md`.

ID: ant-colony (đề xuất). Resource Management / Survival Arcade. Bối cảnh phòng kho, top-down/isometric 3D, 120s, 3 mạng, 10 level (đề xuất).

## Core loop & controls
Tìm thức ăn → nhặt → vận chuyển về tổ → xác nhận điểm → lên cấp → thêm kiến → vận chuyển nhóm. Desktop WASD/mũi tên, click-to-move, Space skill. Mobile joystick/touch-to-move và skill. Kiến đầu đàn do người chơi điều khiển, AI đồng đội hỗ trợ. Camera follow mượt, tránh overlap/vật cản.

| Thức ăn | Điểm | Kiến cần |
|---|---:|---:|
| Đường | 5 | 1 |
| Vụn bánh mì | 10 | 1 |
| Gạo | 15 | 1 |
| Bánh quy | 25 | 2 |
| Trái cây | 40 | 3 |
| Kẹo | 60 | 4 |
| Bánh kem | 100 | 5 |
| Thức ăn vàng | 200 | 3 |
| Kho báu | 500 | 8 |

Spawn hợp lệ, vàng phát sáng; tải nặng giảm tốc. Chỉ commit điểm khi giao tổ; dedupe delivery. AI FSM Idle/Follow/Search/Collect/Assist/Transport/Escape/Return; reserve food tránh tranh chấp, phối hợp vị trí quanh vật phẩm, cùng tốc độ, release reservation khi bị gián đoạn. Không xuyên vật thể. Tổ phát triển từ hang nhỏ đến vương quốc.

## Progression
Số kiến tối đa theo level 1–10: 1,2,3,5,8,12,16,20,25,30. Ngoại hình kiến đầu đàn, tốc độ, khả năng vận chuyển, kỹ năng và tổ tiến hóa. Level threshold cần playtest.

## Challenge & bonus
Vật cản: hộp/chai/khe/vũng nước/đồ rơi. Địch: nhện, gián, tắc kè, kiến đối thủ, bàn chân; cảnh báo trước, có đường thoát. Hit làm rơi thức ăn, mất đồng đội hoặc mạng, giảm tốc theo config. Skill: Speed Boost 5s, Super Strength 5s, Shield 1 hit, Freeze 2s, Double Score 5s, Food Magnet, Reinforcement trong giới hạn level. Food Rain 5s; Giant Food từ L5; Enemy Invasion từ L6; không chồng event. Combo x2/x3/x5/x10 có cap/reset.

## Visual/UI/audio
Kiến dễ thương, mắt lớn, 6 chân/râu chuyển động, đội hình tự nhiên, pickup/lift/carry/drop/escape/celebration/level up; vật phẩm rõ, phòng kho hỗ trợ. HUD score/timer/life/level/colony/skill, minimap nếu cần; full viewport. SFX pickup/delivery/combo/warning; nhạc event.

## P0 → P3 & acceptance
P0: movement, food, delivery, timer/score/result; P1: swarm coordination, level, tổ; P2: hazard/skills/events/combo; P3: polish nâng cao. Kiểm thử reservation, đủ kiến mới nâng, đồng bộ di chuyển, mất kiến giữa chuyến, không cộng điểm trước giao, giới hạn 30 kiến, restart/pause, mobile, leaderboard riêng. Tối ưu AI tick, spatial grid, pooling/instancing khi đo thấy cần. Result: score, best, level, kiến sống, food delivered, max combo, rank.
