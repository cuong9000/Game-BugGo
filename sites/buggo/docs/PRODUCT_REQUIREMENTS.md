# BugGO — Product Requirements

## Vision
BugGO House là hub 3D tương tác, mỗi phòng dẫn tới một mini game động vật. Trải nghiệm casual arcade, dễ chơi khó thành thạo, nhân vật làm trọng tâm. Mở rộng thêm game mà không xây lại nền tảng.

| Game ID đề xuất | Game | USP | Trạng thái thiết kế |
|---|---|---|---|
| gecko-hunt | Tắc kè săn mồi | Tongue Attack | Người dùng báo đã phát triển |
| ant-colony | Kiến vận chuyển | Swarm Gameplay | Có đặc tả |
| cockroach-survival | Gián sinh tồn | Perfect Dodge | Prompt được xác nhận |
| mosquito-mission | Muỗi hút máu | Risk & Reward | Prompt được xác nhận |
| spider-web-master | Nhện giăng tơ | Dynamic Web Building | Prompt được xác nhận |
| cheese-heist | Chuột trộm phô mai | Heist & Escape | Prompt được xác nhận |

Room mapping phải đối chiếu source; không thay đổi ID dữ liệu cũ tùy tiện.

## Yêu cầu chung
- Hub → chọn phòng → chuyển camera → preview/start → loading → gameplay → result → hub. Game chưa nghiệm thu giữ Coming Soon.
- 10 cấp độ đề xuất cho game mới; tiến hóa ngoại hình thay cho progress bar chính. Thời lượng 120 giây và 3 mạng là mặc định đề xuất cho game mới, không áp đặt game cũ.
- Full viewport 3D, desktop/mobile responsive, stylized cartoon low-poly, không máu me, background bổ trợ.
- Điều khiển riêng từng game, cảnh báo nguy hiểm đủ thời gian phản ứng, không có đòn không thể né.
- Điểm chỉ ghi nhận khi điều kiện gameplay hợp lệ; phân biệt điểm pending và official; chống cộng trùng.
- Nhạc vui ở hub, không nhạc nền gameplay thông thường; nhạc sự kiện đặc biệt, SFX, mute/volume dùng chung.
- Google Login chỉ ở popup tài khoản; tên/avatar theo quyền cấp; một tài khoản, leaderboard riêng từng game.
- Kết quả: điểm, kỷ lục, level, chỉ số riêng, chơi lại, bảng xếp hạng, về hub.
- Pause/resume/restart, pause khi chuyển tab, cleanup khi thoát.

## Chưa phê duyệt / cần xác minh
Stack, room mapping, game IDs, schema, global ranking, analytics, achievements, ngưỡng level và balance. Không cộng điểm thô giữa các game để xếp hạng tổng. Không thay đổi game hiện có trước audit và phê duyệt.
