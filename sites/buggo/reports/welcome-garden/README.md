# BugGO V2 · Cây ở màn hình chờ

[Chạy bản cục bộ](http://127.0.0.1:4173/?garden=v2) · [Trước](../cottage/after-welcome.jpg) · [Sau](trees-1280.jpg) · [Sau khi quay lại](returned.jpg)

![Vườn trước nhà](trees-1920.jpg)

Hai cây cam và bốn cây phía sau dùng thân phân nhánh thuôn dần, tán lá nhiều lớp và chuyển động nhẹ. Cây bụi, chậu trước thềm, bồn cửa sổ, cụm hoa và cỏ được dựng bằng hình học Three.js. Không có ảnh hoặc mô hình tải từ bên ngoài. Cây của [Home](home.jpg) vẫn dùng hàm dựng cũ.

## Tệp

- scripts/welcome-garden.mjs và scripts/welcome-art.mjs tạo cây trong lớp welcome-gate-garden.
- public/house/ambient.js điều khiển tán cây qua vòng lặp của House, hỗ trợ khôi phục tư thế tĩnh.
- public/assets/house/buggo-house.glb và buggo-house.glb.gz được dựng lại bằng node scripts/build-house-model.mjs. GLB tăng từ 10.748.560 lên 13.102.892 byte. Bản gzip tăng từ 4.022.652 lên 5.919.689 byte.
- test/cottage.test.mjs, scripts/qa-welcome-garden.mjs, docs/TASKS.md và docs/CHANGELOG.md ghi nhận thay đổi và kiểm thử.

## Kết quả ngày 14/12/2026

npm test đạt 252/252. Đã kiểm tra đủ ba tán mỗi bên, độ nghiêng khi có gió, đặt lại chuyển động, camera và tính đồng nhất giữa GLB và gzip.

Chrome headless, Intel UHD Graphics 770, dùng chuột bấm Play, đợi vào Home và bấm quay lại ở từng kích thước. [Dữ liệu lần kiểm tra tương tác](results.json) ghi nhận một canvas, không tràn ngang, không có lỗi JavaScript. Các kích thước nhỏ được mô phỏng trên PC.

| Kích thước | Vào và quay lại | FPS trong lần kiểm tra tương tác |
| --- | --- | ---: |
| [1280×800](trees-1280.jpg) | Đạt | 3,1 |
| [1920×900](trees-1920.jpg) | Đạt | 13,5 |
| [820×1180](trees-820.jpg) | Đạt | 18,8 |
| [390×844](trees-390.jpg) | Đạt | 35,4 |
| [844×390](trees-844.jpg) | Đạt | 22,9 |

FPS ước tính từ số lần xóa màu framebuffer chính trong 2 giây. Các lần đo có độ biến thiên lớn. [Lần chạy lặp](repeated-timing.json) ghi nhận 49,9 và 49,4 FPS ở 1280×800, 31,8 và 41,5 ở 1920×900. [Mẫu đầu](initial-timing.json) và [mẫu thứ hai](second-timing.json) có lúc dưới 5 FPS. Chưa xác định nguyên nhân hoặc xác nhận hiệu năng trên thiết bị thật.

Chạy lại bằng cách đặt PLAYWRIGHT_PATH tới index.mjs của playwright-core, khởi động game tại cổng 4173 rồi chạy node scripts/qa-welcome-garden.mjs từ sites/buggo.