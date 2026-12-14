# BugGO House V2 · 14/12/2026

Bản kiểm tra cục bộ tại [127.0.0.1:4173](http://127.0.0.1:4173/) trên nhánh main, nền 32cffce. Chưa triển khai production.

## So sánh trực quan

| Cảnh | Trước | Sau |
| --- | --- | --- |
| Cửa chính | ![Cổng cũ](before-welcome.jpg) | ![Nhà sân vườn](after-welcome.jpg) |
| Home | ![Home cũ](before-home.jpg) | ![Nhà sáu phòng](after-home.jpg) |

Ảnh Home cũ có nhãn vì dùng bàn phím để vào. Ảnh mới dùng chuột. Xem thêm [mở cửa](after-doors.jpg), [trỏ vào phòng](after-highlight.jpg), [trở về sau khi chơi](after-returned.jpg) và [về sân](after-reverse.jpg).

## Hiệu năng

Chrome headless trên Windows, Intel UHD Graphics 770 qua ANGLE D3D11. Cùng máy, viewport CSS, DPR 1. Đếm số lần WebGL xóa màu framebuffer đích của canvas House trong khoảng 1,25 giây khi đứng yên. Đây là ước lượng nhịp vẽ trong mẫu ngắn, phụ thuộc tần số quét. Các kích thước cảm ứng là mô phỏng Chrome trên PC.

| Mẫu | Welcome FPS | Home FPS | Dữ liệu |
| --- | ---: | ---: | --- |
| 1280×800 trước | 25,6 | 24,6 | [JSON](before.json) |
| 1280×800 Auto → High | 74,4 | 74,7 | [JSON](after.json) |
| 1440×900 High | 61,8 | 61,9 | [JSON](tools.json) |
| 820×1180 Auto → Medium | 73,8 | 75,4 | [JSON](tablet.json) |
| 390×844 Auto → Medium | 74,8 | 75,1 | [JSON](mobile.json) |
| 844×390 Low | 30,1 | 30,2 | [JSON](landscape.json) |

Mã gốc giới hạn nhịp cảnh chờ ở 27 FPS. Bản mới bỏ giới hạn này ở Medium và High, ẩn nội thất sau khi khởi tạo cảnh sân và dùng chung tài nguyên nhân vật. Mẫu desktop cuối ghi nhận 248 draw calls và 337.872 tam giác ở sân, 309 draw calls và 343.652 tam giác ở Home. GLB tăng từ 6.927.480 lên 10.748.560 byte, gzip tăng từ 2.518.180 lên 4.022.652 byte. Chưa đo trên mạng di động.

## Kiểm thử

- Build production của dự án bằng `npm run build:house` thành công. `npm test` đạt 252/252, gồm 2 test mới kiểm tra GLB, gzip, bản lề, phòng, vật liệu và thay đổi chất lượng. File game-original.js dùng LF đúng checksum Git, đã loại CRLF do checkout Windows.
- Chrome kiểm tra nhấn nhanh hai lần, mở cửa, chọn phòng, quay về sân, cài đặt, tài khoản, đổi âm thanh và bảng xếp hạng. Không có lỗi JavaScript hay shader trong các lượt cuối. Có lỗi HTTP 503 do dịch vụ trực tuyến chưa cấu hình. Xem [tài khoản](tools-profile.jpg) và [bảng xếp hạng](tools-leaderboard.jpg).
- Desktop dùng chuột và bàn phím. Các viewport cảm ứng đã chạm phòng, chạm ngoài để bỏ chọn, chọn lại, bấm nút 3D, chơi Tắc kè, thoát về Home rồi quay về sân. Xem [tablet](tablet-home.jpg), [dọc](mobile-welcome.jpg), [chọn phòng](mobile-highlight.jpg) và [ngang](landscape-home.jpg). Không ghi nhận tràn ngang. Hai màn hình toàn cảnh không có slider hoặc nội dung cuộn.
- [12 lượt vào và thoát](cycles.json) với reduced motion, mỗi game hai lượt. Đã bấm nút bắt đầu, thấy nút về Home và chụp ảnh [Chuột](cycles-game0.jpg), [Tắc kè](cycles-game1.jpg), [Gián](cycles-game2.jpg), [Nhện](cycles-game3.jpg), [Muỗi](cycles-game4.jpg), [Kiến](cycles-game5.jpg). Không kiểm hết các màn, điểm số hoặc các kết thúc. Khi reduced motion bật, cảnh tĩnh có thể báo 0 FPS vì renderer chỉ vẽ khi cần.
- Một canvas House ở tất cả các lần đo. Sau lượt 6 và 12 đều có 437 geometry và 5 texture do Three.js theo dõi. JS heap sau ép GC tăng từ 32,78 lên 33,50 MB giữa hai mốc đó. Chưa đủ bằng chứng để loại trừ rò rỉ dài hạn. Không thấy khung đen trong ảnh mẫu, chưa kiểm từng frame.
- Các ảnh foundation, environment, portrait và cycles-issue là bằng chứng trung gian. Đã sửa shader tường, mép đồng cỏ, lựa chọn nút bản đồ nhện của script QA và nhịp Low trên màn hình 75 Hz.

## Đồ họa và cách chạy

Trong sites/buggo, dùng Node 24+, `npm ci`, `npm run build:house`, `npm start`. Nhấn tam giác hoặc Enter. Nút nhà ở góc trái phía dưới đưa người chơi về sân. Cài đặt cho phép tắt chuyển động môi trường. Tùy chọn giảm chuyển động của hệ điều hành bỏ qua chuyến camera.

| Cấu hình | Shadow map | DPR tối đa | Hiệu ứng |
| --- | --- | --- | --- |
| [Low](http://127.0.0.1:4173/?quality=low) | 512 | 1 | 30 FPS mục tiêu, tắt quầng sáng |
| [Medium](http://127.0.0.1:4173/?quality=medium) | 1024 | 1,5 | Quầng đèn |
| [High](http://127.0.0.1:4173/?quality=high) | 2048 | 1,75 | Quầng đèn và tia sáng cửa sổ |

Bỏ tham số để tự điều chỉnh. Nếu trên 55 trong 100 mẫu vượt 24 ms ở High hoặc 32 ms ở Medium, hệ thống giảm một mức. Tham số cố định khóa mức đã chọn. Các mini game dùng cấu hình riêng.

Để chạy lại QA, trỏ biến PLAYWRIGHT_PATH tới index.mjs của playwright-core hoặc cài gói này ngoài bản build. Chạy `node scripts/qa-cottage.mjs after 1280 800`, thay đối số bằng `mobile 390 844`, `tablet 820 1180`, `landscape 844 390 normal low`, `tools 1440 900 tools high` hoặc `cycles 1280 800 cycles`. Cần Chrome và server cục bộ.

## Tệp và tài nguyên

- scripts/welcome-art.mjs, scripts/interior.mjs, scripts/build-house-model.mjs, scripts/house-art.mjs tạo kiến trúc, thảm cỏ, cây, hoa, đồ đạc và khớp nhân vật. Kết quả nằm ở public/assets/house/buggo-house.glb và buggo-house.glb.gz.
- public/house/daylight.js, surfaces.js, world.js, medallion.js, gate-layout.js, gate.js, camera.js và view.js xử lý vật liệu, ánh sáng, camera và tương tác 3D. public/house/ambient.js, residents.js, interior-motion.js điều khiển hoạt cảnh. public/house/hub.js và hub.css xử lý HUD, bàn phím và chạm.
- public/audio/audio-manager.js thêm âm phản hồi chọn phòng. public/arena-engine.js được build lại do dùng chung module âm thanh. Không sửa luật chơi, API, xác thực hay cơ sở dữ liệu.
- scripts/qa-cottage.mjs, test/cottage.test.mjs, docs/TASKS.md, docs/CHANGELOG.md, reports/frontend-interaction-qa.md và reports/cottage/ lưu kiểm thử, tài liệu và minh chứng.
- Các mô hình, khối chữ nổi theo đường viền logo và phản chiếu môi trường được tạo bằng mã từ tài nguyên dự án, gồm public/assets/buggo-logo.png và rig gốc. Không tải asset ngoài.

## Giới hạn nghiệm thu

Giữ phòng theo registry, gồm nhện ở phòng tắm, kiến ở kho và gián ở phòng ăn. Hai cảnh dùng hai cụm hình học trong cùng scene, camera đi qua cửa và chuyển tới nhà cắt lớp. Ánh sáng dùng bóng PCF, vật liệu procedural, cubemap tự tạo, vùng sáng cục bộ và bóng tiếp xúc. Chưa có HDRI chụp thực tế, SSAO, bloom hậu kỳ toàn màn hay mô phỏng vải. Một số hành vi được giản lược, như chuột lùi về hướng hang và kiến di chuyển theo nhóm. Chưa thử trên điện thoại thật, đăng nhập Google, lưu điểm hoặc xếp hạng trực tuyến. Máy chủ local trả HTTP 503 cho /api/rounds và /api/leaderboard.
