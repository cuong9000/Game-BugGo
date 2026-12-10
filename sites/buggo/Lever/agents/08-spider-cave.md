# TASK 08 — Hang động tơ nhện
Vai trò: Level Designer + Gameplay Developer. Chỉ sửa level 31–40.

## Thiết kế
- Lv31: Nhện di động.
- Lv32: Điểm neo di động.
- Lv33: Portal.
- Lv34: Portal đổi hướng phóng.
- Lv35: Đá rơi có cảnh báo.
- Lv36: Đảo trọng lực.
- Lv37: Tơ tự đứt có cảnh báo.
- Lv38: Khe di động hẹp.
- Lv39: Sao biến mất theo thời gian.
- Lv40: Portal, trọng lực, nhện di động.

## Quy tắc
3–6 dây, 3–5 vật cản, 4–6 thao tác. Timing dự đoán được, không may rủi. Đây là khoảng mục tiêu, không ép số lượng nếu làm puzzle kém chất lượng. Mỗi màn có bố cục và logic riêng, 3 sao, 20 giây; màn giới thiệu dễ, màn cuối chapter tổng hợp. Tạo môi trường Hang động tơ nhện bằng Three.js, trang trí không cản tương tác. Giữ UI và progress.

## Acceptance
- 10 cấu hình hợp lệ, lời giải thắng và 3 sao replay thực tế trong 20 giây, ghi input/timestamp.
- Không phụ thuộc may mắn; kiểm tra reset, mobile/PC, không ảnh hưởng chapter khác.
- Nếu chưa khả thi, chỉnh bố cục trước khi báo PASS.
