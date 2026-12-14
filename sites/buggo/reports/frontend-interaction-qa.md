# Kiểm thử chuyển động hero BugGO

**Ngày kiểm thử** 30/11/2026, giờ Việt Nam. Môi trường là Chrome headless trên Windows, bản tích hợp chạy qua HTTP cục bộ và bản HTML preview chạy trực tiếp từ đĩa.

| Khu vực theo thứ tự trang | Slider | Tương tác | Cuộn và chuyển động | Kết quả |
| --- | --- | --- | --- | --- |
| Header | Không áp dụng | Điều hướng Ngôi nhà và Trò chơi | Điều hướng qua lại giữa các màn | Đạt |
| Hero | Không áp dụng | CTA vào game, hover và trả màu trên bản preview, nút Cách chơi | Chạy khi minh họa vào viewport, dừng khi cuộn khỏi hero hoặc đổi màn, giữ ảnh tĩnh khi giảm chuyển động | Đạt |
| Sáu căn phòng | Không áp dụng | Mở chi tiết game và popup Sắp mở trên cả hai bản | Nút Xem các phòng cuộn và chuyển focus đến tiêu đề | Đạt |
| Màn chơi từ CTA | Không áp dụng | Mở màn Tắc kè và bắt đầu với bộ đếm 45 giây. Bản cục bộ đã thử tạm dừng | Hủy lớp chuyển động hero khi rời trang | Đạt |

## Bằng chứng

- Kịch bản chuyển động chạy ở 375, 480, 768, 1024, 1025 và 1440 px. Kịch bản hồi quy trang chủ chạy thêm ở 320, 1280, 1920 px và 844 × 390 px.
- Tại 1440 px, mẫu `requestAnimationFrame` ghi nhận 65 khung trong cửa sổ đo. Trung vị là 13,3 ms và p95 là 13,8 ms. Tổng layout shift trong đoạn đo là 0. Kích thước khối ảnh trước và sau chuyển động trùng nhau.
- Đã xác nhận ảnh nền và nội dung ở trạng thái cuối khi bật giảm chuyển động trước hoặc trong lúc chạy.
- Bản preview mở từ đĩa đã chạy lại animation, mở hướng dẫn và popup, vào game cục bộ và hiển thị ở 320 px khi bật giảm chuyển động.
- Các kịch bản trên không ghi nhận lỗi JavaScript. Năm kiểm thử lõi BugGO đều đạt.
- Ảnh đối chiếu nằm trong `shots/buggo-motion-active-desktop.png`, `shots/buggo-motion-final-desktop.png` và `shots/buggo-motion-final-mobile.png`.

## Tệp thay đổi

`public/hero-motion.js` quản lý timeline và vòng đời. `public/hero-motion.css` chứa mặt nạ tách chú ruồi. `public/index.html`, `public/app.js` và `public/home.css` nạp tài nguyên, khởi tạo theo màn và bỏ hiệu ứng khởi động cũ.

Các lệnh kiểm thử trong workspace là `node .taste-skill/hero-motion-qa.mjs`, `node .taste-skill/home-qa.mjs` và `node --test --test-isolation=none`. Số liệu khung hình là mẫu của môi trường kiểm thử desktop. Tốc độ trên thiết bị di động vật lý và các cấu hình GPU khác chưa được đo.

## 2026-12-14 · BugGO House V2

[Ảnh và báo cáo Chrome](cottage/README.md). Welcome và Home là cảnh toàn màn hình, không có slider hoặc scroll reveal. Kiểm tra click liên tiếp, quay lại, hover, bàn phím, reduced motion, chạm chọn và bỏ chọn, mở từng game và trở về. Chưa xác minh trên điện thoại thật và môi trường online. Dịch vụ cục bộ trả 503 cho lượt chơi và bảng xếp hạng.
