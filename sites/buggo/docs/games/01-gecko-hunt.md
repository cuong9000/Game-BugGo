# 01 — Tắc kè săn mồi / Gecko Hunt

> Current runtime2026-12-11: owner-approved Hard, progression-v4. Fly configured speed +20% Level3-5/+35% Level6-10; shield odds +10pp Level3+, bees +5pp only Level5+. Original Level1/2, hitboxes, exposure minimums, scores,5s bee penalty and Insect Rain remain intact. Historical v1/v2/v3 replay accepted. Reports/gecko-hard/README.md contains evidence; older requirements below retained for reference.

ID đề xuất: gecko-hunt. Game tham chiếu đã hoàn thành theo thông tin PO; source chưa được xác minh. Không thay đổi gameplay hiện tại nếu chưa duyệt.

## Yêu cầu đã trao đổi
- Tắc kè phóng lưỡi bắt côn trùng; click/aim theo luật hiện có.
- Khi phóng lưỡi mở miệng, lưỡi xuất phát đúng trong miệng, animation thu hồi tự nhiên.
- Côn trùng bay nhiều hướng, đa dạng kích thước; ruồi có animation sinh động.
- 10 cấp độ biểu diễn bằng hình ảnh tắc kè phát triển, không dùng progress bar chính.
- Từ level 3, ruồi thường và ruồi vàng có khiên ngẫu nhiên, cần click nhiều lần để bắt; số hit đối chiếu cấu hình hiện có.
- Mưa côn trùng 5 giây; Freeze 2 giây; nhạc dồn dập trong bonus, không nhạc nền gameplay thông thường.
- Nhân vật làm trọng tâm, gameplay full viewport, Game Over theo thiết kế hiện có.
- Dùng tài khoản, avatar, leaderboard hiện tại, login chỉ tại popup tài khoản.

## Migration
Ghi nhận chính xác timer, score, level threshold, spawn, combo, shield, điều khiển, UI, âm thanh, asset và leaderboard hiện có. Không tự suy ra số điểm hay thời lượng. Tách adapter và module dùng chung từng phần; giữ ID/schema cũ. Gameplay đặc thù: tongue attack, insect spawn/capture, shield hit.

## Acceptance
So sánh baseline trước/sau: hit detection, animation miệng/lưỡi, spawn nhiều hướng, shield, bonus 5s, freeze 2s (nếu đã triển khai), score/level, Game Over, leaderboard, input desktop/mobile, pause/restart/cleanup. Không đổi hành vi ngoài phạm vi duyệt.
