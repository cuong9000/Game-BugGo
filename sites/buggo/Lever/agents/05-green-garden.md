# TASK 05 — Khu vườn xanh
Vai trò: Level Designer + Gameplay Developer. Chỉ sửa level 01–10.

## Thiết kế
- Lv01: Một dây, rơi thẳng.
- Lv02: Hai dây, cắt đúng thứ tự.
- Lv03: Đu ngang.
- Lv04: Đu lấy sao cao.
- Lv05: Vòng qua lá chắn.
- Lv06: Chọn hướng cắt để lấy sao.
- Lv07: Tơ đàn hồi.
- Lv08: Né gai.
- Lv09: Ba dây, cắt theo thời điểm.
- Lv10: Tổng hợp đu, đàn hồi, gai.

## Quy tắc
1–3 dây, 0–2 vật cản, 1–3 thao tác. Tutorial trực quan, ít áp lực timing. Đây là khoảng mục tiêu, không ép số lượng nếu làm puzzle kém chất lượng. Mỗi màn có bố cục và logic riêng, 3 sao, 20 giây; màn giới thiệu dễ, màn cuối chapter tổng hợp. Tạo môi trường Khu vườn xanh bằng Three.js, trang trí không cản tương tác. Giữ UI và progress.

## Acceptance
- 10 cấu hình hợp lệ, lời giải thắng và 3 sao replay thực tế trong 20 giây, ghi input/timestamp.
- Không phụ thuộc may mắn; kiểm tra reset, mobile/PC, không ảnh hưởng chapter khác.
- Nếu chưa khả thi, chỉnh bố cục trước khi báo PASS.
