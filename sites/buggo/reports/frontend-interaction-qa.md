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

## 15/12/2026 · Nhện giăng tơ

Chạy Chrome headless trên Windows, cổng 4174, chế độ khách với API mô phỏng. Kiểm tra giao diện thật ở bốn kích thước. Điện thoại và tablet dùng mô phỏng cảm ứng của Chrome. Chưa kiểm tra thiết bị thật, đăng nhập, lưu điểm qua tài khoản hoặc bản triển khai.

| Khu vực | Thao tác và kết quả | Ảnh |
| --- | --- | --- |
| Màn chờ | Nhện treo bằng tơ, nút Chơi ngay và Bản đồ dùng được. Có kiểm tra rê chuột trên desktop và bố cục ngang trên điện thoại. | [Trước](spider-3d/before-1440-ready.jpg) · [Sau](spider-3d/after-1440-ready.jpg) · [Ngang](spider-3d/after-844-ready.jpg) |
| Bản đồ | Kéo bằng chuột hoặc vuốt, dùng phím Home trở về đầu, chọn màn 1. Mở các chương bằng phím và chọn màn trong kịch bản kiểm tra nâng cao. | [Bản đồ](spider-3d/after-390-map.jpg) |
| Trong màn | Tạm dừng, chơi tiếp, cắt tơ ở tốc độ thật, đạt 3 sao, chơi lại với 0 sao rồi thoát về nhà ở cả 4 kích thước. Không thấy tràn ngang hay lỗi console. | [Trước](spider-3d/before-1440-level1.jpg) · [Sau](spider-3d/after-1440-level1.jpg) · [Dọc](spider-3d/after-390-level1.jpg) |
| Giảm chuyển động | Bật prefers-reduced-motion ở 820 × 1024. Có thể hoàn tất lộ trình chơi. Vệt vuốt và dao động trang trí được tắt trong mã. | [Màn chờ](spider-3d/after-820-ready.jpg) · [Chiến thắng](spider-3d/after-820-win.jpg) |
| Kết quả | Nút chơi lại và bản đồ hoạt động. Kiểm tra quay lại cùng màn và tiến trình khách. | [Tạm dừng](spider-3d/after-390-pause.jpg) · [Chiến thắng](spider-3d/after-390-win.jpg) |

Game dùng canvas WebGL toàn màn hình. Không có slider hoặc hiệu ứng xuất hiện theo cuộn trang. Bản đồ có thao tác kéo để di chuyển dọc đường đi.

### Hiệu năng màn 1

Mỗi lần đo đếm requestAnimationFrame trong khoảng 1,9 giây. Kết quả thay đổi theo tải máy và không đại diện cho GPU điện thoại. Chi phí dựng hình tăng khi thêm cây, hoa và mô hình nhân vật. Trên desktop, số tam giác tăng từ 35.268 lên 159.722 và số lệnh vẽ tăng từ 92 lên 132.

| Kích thước | FPS trước | FPS sau | Lệnh vẽ sau | JS heap sau |
| --- | --- | --- | --- | --- |
| [1440 × 900](spider-3d/after-1440.json) | 75,2 | 73,8 | 132 | 46,2 MiB |
| [390 × 844](spider-3d/after-390.json) | 75,2 | 75,0 | 128 | 38,1 MiB |
| [820 × 1024](spider-3d/after-820.json) | Chưa đo | 71,8 | 131 | 47,7 MiB |
| [844 × 390](spider-3d/after-844.json) | Chưa đo | 51,3 | 131 | 44,1 MiB |

### Kiểm thử hồi quy

- `npm.cmd run build:house` thành công. `npm.cmd test` đạt 419/419. Bài mới `test/spider-three-scene.test.mjs` dựng đủ 50 màn, kiểm tra tọa độ, chiều dài tơ, mô hình nhện, trạng thái mô phỏng và giải phóng đối tượng.
- `node reports/spider-3d/screens.mjs after` chạy luồng chơi thời gian thực. `node reports/spider-3d/input.mjs` dùng lời giải có sẵn, mở khóa 50 màn trong hồ sơ thử nghiệm và đưa đồng hồ mô phỏng đến thời điểm từng thao tác chuột hoặc cảm ứng. Hai kịch bản cần Chrome, playwright-core (hoặc biến PLAYWRIGHT_PATH trỏ tới index.mjs) và máy chủ tại http://127.0.0.1:4174/.
- [Kết quả kiểm tra thao tác](spider-3d/input/results.json) gồm các màn [1](spider-3d/input/desktop-1.jpg), [11](spider-3d/input/desktop-11.jpg), [21](spider-3d/input/desktop-21.jpg), [31](spider-3d/input/desktop-31.jpg), [41](spider-3d/input/desktop-41.jpg), [44](spider-3d/input/mobile-44.jpg) và [50](spider-3d/input/mobile-50.jpg). Mỗi màn đạt 3 sao trên cả hai loại đầu vào, kết quả phát lại trùng khớp. Sau 5 lượt vào và thoát game, số geometry và texture trong renderer ổn định ở hai lượt cuối và chỉ còn một canvas.

## 15/12/2026 · Muỗi đột kích trong BugGO v2

Chạy Chrome headless trên Windows qua http://127.0.0.1:4174/ với tài khoản khách. Chrome giả lập điện thoại và máy tính bảng. Chưa kiểm tra trên thiết bị thật, phiên đăng nhập, lưu điểm trực tuyến hay bản triển khai.

| Khu vực | Thao tác và kết quả | Bằng chứng |
| --- | --- | --- |
| Màn chờ | Rê chuột làm sáng nút, nhấn Enter hoặc chạm Chơi ngay đều mở game. Nút nằm trọn trong cả 5 khung hình. Đã ẩn lại cài đặt đồ họa từng hiện ở bản thử. | [Trước](raid-3d/before-1440-ready.jpg) · [Sau](raid-3d/after-1440-ready.jpg) · [Màn hình nhỏ](raid-3d/after-320-ready.jpg) · [Ngang](raid-3d/after-844-ready.jpg) |
| Phòng ngủ | Phím mũi tên và thao tác kéo cần bằng sự kiện cảm ứng di chuyển được nhân vật. Để so sánh ảnh, kịch bản thêm 8 kẻ địch thuộc 7 loài vào đợt đầu. | [Trước](raid-3d/before-1440-arena.jpg) · [Sau](raid-3d/after-1440-arena.jpg) · [Điện thoại](raid-3d/after-390-arena.jpg) |
| Tạm dừng | Đồng hồ mô phỏng dừng, tiếp tục và thoát về nhà thành công ở cả 5 kích thước. Bật giảm chuyển động ở 820 × 1024. | [Tạm dừng](raid-3d/after-390-pause.jpg) · [Máy tính bảng](raid-3d/after-820-arena.jpg) |
| Cửa hàng và kết quả | Kiểm tra khóa ô, đổi danh sách, nút ghép, đợt kế tiếp, kết quả và chơi lại. Kiểm tra mua hàng bằng một lượt riêng cấp sẵn tinh thể. | [Cửa hàng](raid-3d/desktop-shop.jpg) · [Kết quả](raid-3d/mobile-result.jpg) · [Nhật ký](raid-3d/browser-results.json) |

Các màn hình toàn khung không có slider hoặc hiệu ứng khi cuộn trang. Không ghi nhận tràn ngang, lỗi JavaScript hoặc WebGL. Hai lượt tự động dùng thao tác bàn phím rồi tăng tốc mô phỏng và đều hoàn tất 2 đợt. Điểm phát lại khớp cả hai lượt. Ảnh đợt 4, 7, 9, 10 dùng trạng thái dựng riêng, chưa xác nhận chơi thắng đợt 10. Sau 6 lượt vào thoát mỗi cấu hình, renderer còn một canvas, 403 geometry trên desktop và 391 trên điện thoại giả lập, cùng 5 texture, ổn định ở các lượt cuối.

### Đo trong phòng chơi

Mỗi mẫu đếm requestAnimationFrame trong khoảng 1,3 giây. Có thể có khác biệt về tải máy, số đối tượng và chất lượng tự động. Không dùng các số đo này để kết luận hiệu năng GPU điện thoại thật.

| Kích thước | FPS trước | FPS sau | Lệnh vẽ sau | Tam giác sau |
| --- | --- | --- | --- | --- |
| [1440 × 900](raid-3d/after-1440.json) | 46,0 | 58,3 | 152 | 70.114 |
| [390 × 844](raid-3d/after-390.json) | 74,8 | 75,3 | 146 | 68.494 |
| [820 × 1024](raid-3d/after-820.json) | Chưa đo | 74,3 | 124 | 68.918 |
| [844 × 390](raid-3d/after-844.json) | Chưa đo | 75,0 | 146 | 68.494 |
| [320 × 568](raid-3d/after-320.json) | Chưa đo | 74,9 | 146 | 69.046 |

### Tệp và lệnh kiểm tra

- Trong `public/home-defender/`, `moon-room.js` dựng cảnh, `coral-mosquito.js` dựng muỗi, `presentation.js` gắn mô hình và quản lý tài nguyên, `game.js` và `game.css` cập nhật giao diện riêng của game.
- `npm.cmd run build:house` thành công. `npm.cmd test` đạt 422/422, gồm 3 bài mới trong `test/home-defender-moon-room.test.mjs` về giải phóng tài nguyên, tư thế muỗi trên các màn hình và khả năng hiển thị cùng lúc 75 muỗi.
- `node reports/raid-3d/screens.mjs after` và `node reports/raid-3d/journey.mjs` đều thành công. Chạy từ thư mục BugGO với Chrome, máy chủ cổng 4174 và playwright-core hoặc biến PLAYWRIGHT_PATH trỏ đến tệp index.mjs của thư viện.

## 15/12/2026 · Trang bị Three.js trong Muỗi đột kích

Phạm vi gồm 8 mẫu trong BugGO v2, 5 cấp hình ảnh mỗi mẫu. Cấp 1 dùng màu men riêng theo món thay cho kiểu nét viền cũ. Bốn cấp màu tiếp theo là xanh lá, xanh dương, tím và vàng. [Bảng 40 ảnh](raid-gear/collection.jpg) gồm cả cấp 5 để kiểm tra hình ảnh. Quy tắc ghép trong game vẫn dừng ở cấp 4.

### So sánh và kiểm thử

| Hạng mục | Kết quả | Bằng chứng |
| --- | --- | --- |
| Nhân vật | Mặt vợt hướng lên góc máy, tách khỏi đầu nhân vật. Đã điều chỉnh vị trí 3 mẫu rộng sau lần chụp đầu. | [Trước](raid-gear/before-1440-electric.jpg) · [Sau](raid-gear/after-1440-electric.jpg) · [Máy hút bụi](raid-gear/after-1440-vacuum.jpg) |
| Bán và ghép | Nhân vật đồng bộ lại trang bị ở đầu đợt, kể cả khi chỉ còn pet. Đã kiểm tra bằng test mô hình. | [Kiểm thử](../test/home-defender-weapon-models.test.mjs) |
| Cửa hàng | Ảnh WebP nền trong suốt 256 × 256 dựng từ mô hình trong game. Kiểm tra giải mã, số điểm ảnh có màu và vùng đệm của cả 40 ảnh. | [Trước](raid-gear/before-1440-shop.jpg) · [Sau](raid-gear/after-1440-shop.jpg) · [Dọc](raid-gear/after-390-shop.jpg) |
| Tương tác | Đã kiểm tra mở thông tin bằng Enter, xem ô đồ, khóa, đổi, mua, ghép, bán, tiếp tục, kết quả và chơi lại. Thử ở 1440 × 900, 390 × 844, 320 × 640 và 844 × 390 với giảm chuyển động. Không tràn khung, không có lỗi console. | [Kết quả](raid-gear/shop/results.json) |
| Chơi trực tiếp | Đầu vào bàn phím và kéo cảm ứng giả lập đã di chuyển nhân vật. Thêm 7 muỗi vào cảnh thử để theo dõi chuyển động trong 5 khung hình ở mỗi kích thước. | [Máy tính](raid-gear/live-1440-0.jpg) · [Điện thoại](raid-gear/live-390-4.jpg) · [Số liệu](raid-gear/motion.json) |

Các lượt kiểm tra cửa hàng dùng số dư, ưu đãi và trạng thái cuối màn dựng sẵn. Các ảnh cận cảnh từng món dùng sự kiện hiển thị thử. Chạy Chrome headless ở chế độ khách, chưa thử máy di động thật hoặc tài khoản đăng nhập. Không có slider hay hiệu ứng cuộn trang mới.

### Kỹ thuật và hiệu năng

Áp dụng hướng dẫn dựng hình trực tiếp của `threejs-aaa-graphics-builder` và nguyên tắc kiểm tra hình dáng, kích thước của `threejs-3d-generator`. Tất cả mô hình đều dựng cục bộ, không gọi Tripo hay thêm phụ thuộc. Mỗi mẫu gộp các phần cứng theo vật liệu thành 6–7 mesh, từ 4.092 đến 7.328 tam giác. Các cấp dùng chung hình học. Sau khi xem đủ 8 mẫu trong kịch bản cửa hàng, bộ nhớ đệm có 54 hình học và 10 vật liệu, không đổi sau 3 chu kỳ cửa hàng tiếp theo. Chỉ có một WebGL context. Tổng dung lượng 40 ảnh tăng từ 231.718 lên 593.372 byte.

| Cảnh đầu đợt khi chưa có địch | Lệnh vẽ | Tam giác | Geometry toàn renderer | Texture |
| --- | --- | --- | --- | --- |
| [Desktop trước](raid-gear/before-1440.json) → [sau](raid-gear/after-1440.json) | 76 → 63 | 41.644 → 48.972 | 433 → 420 | 11 → 11 |
| [Điện thoại trước](raid-gear/before-390.json) → [sau](raid-gear/after-390.json) | 76 → 63 | 41.644 → 48.972 | 423 → 426 | 11 → 11 |

Trong cảnh có muỗi, 10 mẫu ghi nhận 75–108 lệnh vẽ và tối đa 79.258 tam giác. Các giá trị này trong ngưỡng tham khảo của skill. Số geometry của renderer dùng chung với ngôi nhà vẫn vượt mốc 300 desktop và 200 mobile ngay từ trước thay đổi. Không đổi pipeline, đèn hoặc chất lượng bóng chung. Chỉ số FPS đo ngắn trong môi trường headless không phải cam kết cho thiết bị thật.

Đánh giá nội bộ theo thang 0–3, chỉ chấm hạng mục đã sửa. Dùng hàm đo điểm ảnh và ngân sách renderer từ `inspect-threejs-canvas.mjs` trên ảnh chụp khi chơi. Entropy màu 6,17–6,67 bit, mật độ biên 0,331–0,364 và độ tương phản 156,4–167,6 trên toàn khung.

| Hạng mục | Trước → sau | Quan sát |
| --- | --- | --- |
| Trang bị nhân vật | 1 → 2 | Hình dáng rõ ở góc máy trên cao, có thể khuất thoáng qua khi xoay người. |
| Chất liệu | 1 → 2 | Các khối đặc có màu men, viền kim loại, mặt nổi và chi tiết sáng. |
| Ảnh cửa hàng | 1 → 2 | Cùng mẫu với sân chơi, góc chụp riêng, đủ viền trong suốt. |
| Hiệu năng | 2 → 2 | Ít lệnh vẽ hơn, nhiều tam giác hơn, bộ nhớ đệm ổn định sau các lần mua và chơi tiếp. |

### Mã nguồn và lệnh xác minh

- `public/home-defender/gear-art.js`, `weapon-models.js`, `presentation.js`, `game.js`, `item-art.js`, `game.css` và `public/assets/home-defender/weapons/`.
- `npm.cmd run build:house` và `npm.cmd test` thành công với 424/424 bài đạt. Đã thay yêu cầu kiểm thử cấp 1 chỉ có nét đen bằng kiểm tra khối đặc có màu, bổ sung kiểm tra chia sẻ, giải phóng hình học và đồng bộ sau khi đổi trang bị.
- Chạy `node scripts/render-weapon-icons.mjs`, `node scripts/qa-home-defender-weapon-visual.mjs`, `node scripts/qa-defender-completion-weapons.mjs` với BUGGO_URL trỏ tới http://127.0.0.1:4174/, PLAYWRIGHT_PATH trỏ tới index.mjs của playwright-core, GEAR_REPORT đặt thành reports/raid-gear/shop. Dùng `node reports/raid-gear/inspect.mjs after` cho ảnh cận cảnh và số đo đầu đợt.

## 15/12/2026 · Tắc kè đồng hành trong Muỗi đột kích

[Video chạy theo nhân vật và đổi hướng](raid-pet/follow.webm) · [Các khung hình chuyển động](raid-pet/motion.jpg) · [Bốn ngoại hình](raid-pet/collection.jpg) · [Cửa hàng](raid-pet/after-1440-shop.jpg) · [Chi tiết trên điện thoại](raid-pet/after-390-inventory.jpg)

### Phạm vi và cách kiểm tra

- Dùng skill `threejs-aaa-graphics-builder`. Mô hình ở `public/home-defender/raid-gecko.js` gộp từng bộ phận chuyển động thành một lưới. Bốn cấp dùng chung bộ khớp. Khi tiến hóa, mô hình đổi màu, tăng kích thước và hiện thêm sừng, vây, chùm gai đuôi. Mỗi mẫu cần 20–23 lệnh vẽ kể cả bóng. Không thay mô hình chung của trò chơi khác.
- `game.js` nối chuyển động với quãng đường trong mô phỏng và sự kiện kỹ năng. Chỉ dịch vị trí hiển thị khi hai nhân vật đi sát nhau. Các lượt đi, tầm đánh, lần gây sát thương và điểm vẫn do mã mô phỏng cũ quyết định. `item-art.js`, `game.css`, `public/assets/home-defender/pets/` dùng ảnh WebP trong suốt 256 × 256 đã kết xuất từ cùng mô hình. Không thêm WebGL canvas cho giao diện.
- `npm.cmd run build:house` thành công. `npm.cmd test` đạt 429/429, trong đó có 5 bài trong `test/home-defender-raid-gecko.test.mjs` kiểm tra hình học, chuyển động, đổi hướng bên trái, thu hồi tài nguyên và ảnh đại diện. Hai lệnh kiểm tra hình ảnh là `node scripts/render-pet-icons.mjs` và `node reports/raid-pet/screens.mjs after`. Đặt BUGGO_URL tới máy chủ cục bộ và PLAYWRIGHT_PATH tới playwright-core.
- Chrome headless ở 1440 × 900 và 390 × 844. Giả lập API khách và cảm ứng, cấp tinh thể, kết thúc đợt đầu, mua Tắc kè qua nút thật, mở ô trang bị và vào đợt 2. Đặt XP theo từng ngưỡng, tạm ngưng sinh địch ngẫu nhiên và thêm mục tiêu kiểm soát để quan sát từng kỹ năng. Đã xác nhận [cắn](raid-pet/after-1440-skill1.jpg), [phóng lưỡi](raid-pet/after-1440-skill2.jpg), [sóng âm](raid-pet/after-1440-skill3.jpg), [bão đuôi](raid-pet/after-1440-skill4.jpg), chạy bằng phím D và cần cảm ứng, tạm dừng, rút lui rồi trở lại, giảm chuyển động và về nhà. Hai lần chạy cuối không ghi nhận lỗi trình duyệt. Video phóng to vùng giữa sân, chỉ thu lớp 3D khi Tắc kè cấp 4 chạy theo nhân vật.
- Lần kiểm tra đầu cho thấy thân Tắc kè đè lên chân người chơi khi rẽ trái và thẻ thông tin bị khuất sau nút chuyển đợt trên màn hình cảm ứng. Đã điều chỉnh khoảng cách khi hai đường đi giao nhau và tự cuộn đến thẻ thông tin. Kiểm tra lại bằng video, ảnh và giới hạn vùng cuộn đều đạt.

### Số đo trong trận

Cùng đầu đợt 2 với Tắc kè cấp 1, chưa có địch. FPS là tần số hoạt ảnh của trình duyệt trong khoảng 1,2 giây, có thể dao động theo tải máy. Chưa đo trên điện thoại thật, khi đông địch hoặc trong phiên đăng nhập.

| Khung hình | Lệnh vẽ | Tam giác | Hình học toàn cảnh | Texture | FPS mẫu |
|---|---|---|---|---|---|
| [Máy tính trước](raid-pet/before-1440-playing.jpg) → [sau](raid-pet/after-1440-playing.jpg) | 95 → 83 | 90.226 → 71.306 | 467 → 456 | 11 → 11 | 67,6 → 65,6 |
| [Điện thoại trước](raid-pet/before-390-playing.jpg) → [sau](raid-pet/after-390-playing.jpg) | 95 → 83 | 90.226 → 63.372 | 457 → 446 | 11 → 11 | 68,2 → 75,5 |

[Chỉ số hình ảnh và ngân sách](raid-pet/metrics.json) từ bộ kiểm tra Three.js cho thấy độ tương phản P95–P5 của toàn khung tăng từ 159,2 lên 159,4 trên máy tính và 171,7 lên 173,6 trên điện thoại. Lệnh vẽ, tam giác và texture nằm trong ngưỡng tham khảo. Tổng số hình học của cảnh dùng chung giảm 11 ở mỗi khung nhưng vẫn vượt ngưỡng 300 và 200. [Dữ liệu máy tính](raid-pet/after-1440.json) và [dữ liệu điện thoại](raid-pet/after-390.json) có hướng quay, tọa độ, tư thế chân, đuôi và trạng thái khi ra đòn.

### Đánh giá trực quan trong trận theo thang 0–3

| Hạng mục | Trước → sau | Quan sát |
|---|---|---|
| Phong cách | 2 → 2 | Khăn đỏ và hình khối bo tròn đồng bộ với người chơi. |
| Nhân vật đồng hành | 1 → 2,5 | Mắt vàng, răng nanh và mào giúp nhận ra từng cấp ở góc nhìn từ trên. |
| Kẻ địch | 2 → 2 | Giữ mẫu muỗi và ruồi, vẫn có lúc giao nhau khi cắn ở cự ly gần. |
| Trang bị | 1 → 2 | Bốn ảnh cùng nguồn với mô hình trong trận. |
| Không gian | 2 → 2 | Giữ thảm xanh và bố cục phòng ngủ. |
| Vật liệu | 1,5 → 2 | Tách da mờ và giáp bóng, viền vây có màu tương phản. |
| Ánh sáng | 2 → 2 | Bóng tiếp xúc di chuyển cùng Tắc kè. |
| Chuyển động | 1 → 2,5 | Bốn chân bước chéo, đuôi uốn theo nhịp và hàm mở theo kỹ năng. |
| Giao diện | 1,5 → 2 | Cửa hàng, ô trang bị và huy hiệu đồng nhất. Thẻ trên màn hình cảm ứng tự cuộn vào vùng nhìn thấy. |
| Dữ liệu hiệu năng | 2 → 2 | Có mẫu trước và sau, giới hạn hình học toàn cảnh vẫn cần theo dõi. |

## 15/12/2026 · Kiến vận chuyển 3D

[Màn hình chờ](ants-3d/after-desktop-ready.jpg) · [Giao hàng](ants-3d/delivery.webm) · [Các khung hình chuyển động](ants-3d/motion.jpg) · [Phiên bản điện thoại](ants-3d/after-mobile-intro.jpg) · [Cảnh đông kiến](ants-3d/after-desktop-crowd.jpg)

### Thay đổi

- Dùng skill `threejs-aaa-graphics-builder`. Trong `public/ants/`, `foundry-kit.js` gom hình học theo từng nhóm InstancedMesh. `cargo-actors.js` dựng thủ lĩnh, kiến thợ, đồ ăn và đối thủ. `depot.js` dựng sàn, kho và tổ. `scene-art.js` cập nhật mô hình theo mô phỏng. `game.js`, `game.css` và `skill-art.js` ghép cảnh, camera, màn hình chờ và 7 nút kỹ năng.
- Dựng hình bằng mã Three.js và vẽ bề mặt sàn bằng CanvasTexture. Màn hình chờ dùng cùng mô hình với mức chi tiết cao hơn. Giữ giao diện tạm dừng và kết quả chung của BugGO. Không sửa mô phỏng, bản đồ va chạm, quy tắc tính điểm hay dữ liệu replay.
- Sau lần thử đầu, tăng khoảng cách máy quay dọc để tránh cắt râu kiến, làm rõ biểu tượng kỹ năng đang khóa và giảm số tam giác ở góc chơi. Kiểm tra 30 kiến, 48 món hàng và 2 đối thủ trong `test/ant-foundry.test.mjs` cho kết quả 190.294 tam giác ở cấu hình điện thoại, trước tối ưu là 399.418.

### Kiểm tra

- `npm.cmd run build:house`, `npm.cmd test` đạt 432/432, bao gồm ba bài mới kiểm tra giới hạn hình học, tái sử dụng bộ đệm, chuyển động, giải phóng tài nguyên, các loại hàng, kỹ năng và đối thủ.
- `node reports/ants-3d/check.mjs before` và `node reports/ants-3d/check.mjs after` với PLAYWRIGHT_PATH trỏ đến playwright-core, máy chủ cục bộ cổng 4174. Mốc trước lấy mã game từ c891954. Dùng Chrome headless 1440 × 900 và 390 × 844, kiểm tra thêm 1024 × 768, [320 × 640](ants-3d/after-size-320.jpg) và [844 × 390](ants-3d/after-size-844.jpg).
- Đạt với chạm và click đi nhặt gạo, bánh mì, giao về tổ, lên cấp, dùng kỹ năng, WASD, phím mũi tên, tạm dừng, chơi tiếp, chuyển giai đoạn, cảnh báo trước va chạm, hồi sinh, kết thúc ở giây 120, chơi lại và trở về nhà. Kiểm tra riêng [cần cảm ứng](ants-3d/joystick.jpg) bằng sự kiện chạm giả lập, di chuyển và thả cần. Video chỉ quay khu vực 3D ở giữa sân.
- Mô phỏng API khách, tăng tốc đến các mốc và đặt tình huống cho cảnh báo, hồi sinh, tải cao. Không có lỗi trình duyệt hay yêu cầu ghi điểm khách. Chưa thử tài khoản đăng nhập và điện thoại thật.

### Hiệu năng và giới hạn

[Số đo trước](ants-3d/before-browser-results.json) · [Số đo sau](ants-3d/after-browser-results.json) · [Kiểm tra hình ảnh và ngân sách](ants-3d/metrics.json)

| Khung hình | Lệnh vẽ | Tam giác | Hình học tính cả ngôi nhà | Texture |
|---|---|---|---|---|
| Máy tính ở giây 85, trước → sau | 240 → 24 | 31.268 → 72.652 | 413 → 424 | 6 → 6 |
| Điện thoại ở giây 85, trước → sau | 195 → 24 | 26.664 → 55.788 | 403 → 414 | 6 → 6 |
| Máy tính, 30 kiến và 48 món hàng | 25 | 282.014 | 424 | 6 |
| Điện thoại, 30 kiến và 48 món hàng | 25 | 195.806 | 414 | 6 |

Mẫu ba giây ở mốc 85 có 2 kiến và 48 món, vị trí và loại hàng ngẫu nhiên. Tốc độ callback trình duyệt gần 75 khung/giây ở cả hai bản, không dùng con số này để suy ra tốc độ trên máy thật. Số hình học lưu trong renderer vượt ngưỡng tham khảo 300/200. Riêng cảnh nhà đã giữ 407/397 hình học khi trở về, ổn định qua bốn lần vào lại. Lệnh vẽ, tam giác và texture của cảnh đông kiến nằm trong giới hạn tham khảo.

### Đánh giá từ ảnh chơi thực tế, thang 0–3

[Máy tính trước](ants-3d/before-desktop-intro.jpg) · [Máy tính sau](ants-3d/after-desktop-intro.jpg) · [Điện thoại trước](ants-3d/before-mobile-intro.jpg) · [Điện thoại sau](ants-3d/after-mobile-intro.jpg)

| Hạng mục | Trước → sau | Bằng chứng |
|---|---|---|
| Phong cách | 1 → 2,5 | Tông xanh thép, vàng cảnh báo và mũ giáp đỏ giúp tách kiến khỏi sàn. |
| Kiến đầu đàn | 1 → 2,5 | Mắt xanh, hàm bạc, râu sáng và vòng vàng giúp tìm thủ lĩnh giữa đàn. |
| Đối thủ | 1 → 2 | Vòng cảnh báo có dấu chấm than và các cung chuyển động, giữ bán kính gốc. |
| Hàng hóa | 1 → 2,5 | Chín kiểu hàng riêng, điểm nhặt đầu tiên có vòng và mũi tên. |
| Không gian | 1 → 2,5 | Thay vùng trống ngoài sàn bằng đường ống, ray và khe thông gió. |
| Vật liệu | 1 → 2 | Vết xước, mối nối, đinh tán trên sàn, giáp bóng và viền kim loại. |
| Ánh sáng | 1 → 2 | Viền lạnh và bóng tiếp xúc. Độ tương phản P95–P5 của ảnh đầu trận tăng từ 94,4 lên 147,7 trên máy tính và từ 105,9 lên 193,4 trên điện thoại. |
| Chuyển động | 1 → 2 | Chân chạy luân phiên, râu đung đưa, thức ăn nâng lên khi đi theo nhóm. |
| Giao diện | 1,5 → 2 | Màn hình chờ 3D và biểu tượng kỹ năng nhất quán giữa các thiết bị. Khi đàn đông, một số kiến thợ vẫn che nhau. |
| Kiểm chứng hiệu năng | 2 → 2 | Có đo trước và sau, kiểm tra bộ nhớ sau khi thoát. Chưa đo trên GPU điện thoại thật. |

<a id="gecko-hunt-3d"></a>
## Tắc kè săn mồi · Phế tích dưới trăng · 15/12/2026

[Trước trên máy tính](hunt-3d/before-desktop-ready.jpg) · [Sau trên máy tính](hunt-3d/after-desktop-ready.jpg) · [Trước trên điện thoại](hunt-3d/before-mobile-ready.jpg) · [Sau trên điện thoại](hunt-3d/after-mobile-ready.jpg) · [Video cảnh 3D](hunt-3d/hunt.webm) · [Khung hình trích từ video](hunt-3d/motion.jpg)

### Phạm vi và kết quả

- Hai module mới `public/house/hunt-models.js` và `hunt-temple.js` tạo nhân vật, côn trùng và cảnh đền đổ. Các tệp tích hợp trong `public/house` gồm `arena-actors.js`, `arena-intro.js`, `arena.js`, `arena.css` và `view.js`. Cảnh được giữ lại giữa các ván. Khi hủy trình xem, Three.js giải phóng cả bộ đệm của các nhóm vật thể lặp.
- `npm.cmd run build:house` và `npm.cmd test` đạt 436/436. Bốn ca trong `test/gecko-hunt-models.test.mjs` kiểm tra hình dáng qua 10 cấp và chơi lại, khớp miệng và ánh mắt, hai cánh độc lập khi dùng chung hình học, vị trí tiêu đề khi kéo về miệng.
- `node reports/hunt-3d/check.mjs` dùng Playwright Core và Chrome headless. Chạy từ thư mục game, mặc định dùng http://127.0.0.1:4174/ hoặc đặt `BUGGO_URL`. Có thể đặt `PLAYWRIGHT_PATH` trỏ tới tệp vào của Playwright Core. Chế độ khách được giả lập ở API nhận diện, chặn gửi điểm. Dùng chuột ở 1440 × 900 và cảm ứng giả lập ở 390 × 844 để bắt mồi đầu ván, kiểm tra tạm dừng, thời gian đứng yên, tiếp tục và chơi lại ở cấp 1 với 0 điểm.
- Sau lần bắt đầu tiên, kịch bản tự động chọn mục tiêu và tăng tốc mô phỏng qua các cấp. Hàm kiểm tra phát lại trên máy cục bộ xác nhận đúng cấp 10 và số điểm [8.310](hunt-3d/after-desktop-round.json) và [8.920](hunt-3d/after-mobile-round.json). Mỗi cấu hình vào ra bốn lần, còn một canvas và không còn iframe sau khi thoát. Không có lỗi trang, lỗi WebGL hay yêu cầu ghi điểm.
- Kiểm tra riêng với chế độ giảm chuyển động ở [320 × 640](hunt-3d/reduced-320.jpg), [768 × 768](hunt-3d/reduced-768.jpg) và [844 × 390](hunt-3d/reduced-844.jpg). Nút chơi nằm trong màn hình, chạm để [vào ván ngang](hunt-3d/reduced-play.jpg). Video WebM ghi riêng canvas 3D, đã giải mã được 102 khung hình ở 960 × 600 trong 6,06 giây. Bảng điểm HTML có trong ảnh chụp toàn màn hình.
- Chưa thử trên thiết bị vật lý, tài khoản đăng nhập hoặc production. Không thay đổi thuật toán tính điểm, bộ phát lại, hộp tạm dừng hay kết quả chung. Không triển khai.

### Hiệu năng

[Đo trước](hunt-3d/before-results.json) · [Đo sau](hunt-3d/after-results.json) · [Chỉ số ảnh và ngưỡng Three.js](hunt-3d/metrics.json)

| Mẫu | Lệnh vẽ | Tam giác | Hình học trong bộ nhớ | Texture |
|---|---|---|---|---|
| Máy tính, màn chờ | 133 → 55 | 151.564 → 137.788 | 438 → 440 | 5 → 7 |
| Điện thoại, màn chờ | 118 → 55 | 137.320 → 137.788 | 428 → 430 | 5 → 7 |
| Máy tính, cao nhất trong các mẫu | 216 → 103 | 182.782 → 181.034 | 497 → 469 | 5 → 7 |
| Điện thoại, cao nhất trong các mẫu | 226 → 97 | 182.652 → 169.880 | 485 → 459 | 5 → 7 |

Lấy giá trị lớn nhất riêng từng cột trong tám ảnh mỗi cấu hình. Các ván có mục tiêu ngẫu nhiên và thời điểm chụp chuyển cấp khác nhau. Nhãn level-11 là lần chờ hết ván ở cấp 10. Mẫu sau nằm trong mức tham khảo cho lệnh vẽ, tam giác và texture. Tổng số hình học trong renderer dùng chung với ngôi nhà vượt ngưỡng 300/200 của skill, giữ ở 469/459 qua ba lần vào lại. Các phép đo này chưa thể hiện tốc độ khung hình trên GPU điện thoại.

### Đánh giá trực quan theo thang 0–3

| Hạng mục | Trước → sau | Quan sát |
|---|---|---|
| Phong cách | 1 → 2,5 | Mắt vàng, khăn đỏ, nanh và mào gai nổi trên nền xanh chàm. |
| Nhân vật | 1,5 → 2,5 | Từ [cấp 1](hunt-3d/after-mobile-start.jpg) qua [cấp 5](hunt-3d/after-desktop-level-5.jpg) đến [cấp 10](hunt-3d/after-mobile-level-10.jpg), vai, sừng, diềm và vương miện thay đổi rõ. |
| Đối thủ | 1,5 → 2 | [Trùm tím đội vương miện và ong có sọc đậm](hunt-3d/after-desktop-level-10.jpg). Khi nhiều mục tiêu giao nhau, thân có thể che nhau. |
| Vật thể tương tác | 1,5 → 2 | Ruồi vàng có đĩa sáng, giữ khiên và chỉ báo lượt trúng. |
| Không gian | 1 → 2,5 | Cột đá, đèn lồng và bệ ngọc tạo chiều sâu trước lớp núi và thác nước. |
| Vật liệu | 1 → 2 | Giáp bóng, bụng sáng, đá nhám, gờ bệ phát sáng. |
| Ánh sáng | 1,5 → 2 | Độ tương phản P95–P5 đầu ván từ 151,3 lên 169,3 trên máy tính và 126,3 lên 206,1 trên điện thoại. |
| Chuyển động | 1,5 → 2,5 | Mắt nhìn mục tiêu, hàm mở khi phóng lưỡi, đuôi uốn và hai cánh đập theo pha. |
| Giao diện | 1,5 → 2,5 | Màn chờ dùng trực tiếp nhân vật 3D. Tiêu đề dịch sang trái trên màn ngang và lên trên trên màn dọc. |
| Kiểm chứng hiệu năng | 2 → 2 | Có số đo trước và sau cùng kiểm tra tài nguyên qua nhiều ván. Cần đo thêm trên điện thoại thật. |

<a id="gecko-star"></a>
## Tắc kè săn mồi · Chiến binh nhỏ · 15/12/2026

[Màn chờ cũ](hunt-3d/after-desktop-ready.jpg) · [Màn chờ mới](hunt-3d/star-desktop-ready.jpg) · [Màn dọc](hunt-3d/star-mobile-ready.jpg) · [Cấp 10](hunt-3d/star-mobile-level-10.jpg) · [Video 3D](hunt-3d/star-hunt.webm) · [Các khung hình đã giải mã](hunt-3d/star-motion.jpg)

### Thay đổi và kiểm tra

Mô hình và môi trường được tạo trực tiếp trong Three.js. `public/house/hunt-models.js` dựng khuôn mặt, đường cong môi, huy hiệu, đuôi, cánh và các khớp. `arena-actors.js` điều khiển chào, nghiêng đầu và chuyển sang săn. `hunt-temple.js` tách đèn lồng và hoa khỏi tỉ lệ cột ở màn dọc. `arena.js` và `arena.css` cập nhật lời hướng dẫn, màu và biểu tượng trang trí. Giữ giao diện dùng chung của màn tạm dừng và kết quả.

- `npm.cmd run build:house` và `npm.cmd test` đạt 438/438. Sáu ca trong `test/gecko-hunt-models.test.mjs` gồm hai ca mới cho động tác chào, tư thế trở lại, hình học hàm và vị trí đầu lưỡi.
- `node reports/hunt-3d/check.mjs` trên Chrome headless ghi tệp tiền tố `star-`. So với bản phế tích có tiền tố `after-`. Chế độ khách giả lập, dùng chuột trên máy tính và mô phỏng chạm trên điện thoại. Đã kiểm tra bắt mồi, tạm dừng, tiếp tục, tự động săn tăng tốc tới cấp 10, chơi lại từ cấp 1 và vào ra bốn lần. Phát lại cục bộ bằng hàm xác thực điểm trùng khớp cả [máy tính 8.140 điểm](hunt-3d/star-desktop-round.json) và [điện thoại 8.200 điểm](hunt-3d/star-mobile-round.json). Không có lỗi trang, WebGL hay yêu cầu ghi điểm.
- Chế độ giảm chuyển động hiển thị đúng nút chơi ở [320 × 640](hunt-3d/star-reduced-320.jpg), [768 × 768](hunt-3d/star-reduced-768.jpg), [844 × 390](hunt-3d/star-reduced-844.jpg). Đã [vào màn săn ngang](hunt-3d/star-reduced-play.jpg). Video 960 × 600 ghi canvas 3D riêng, dài 9,58 giây, giải mã được 219 khung hình. Ảnh chụp trình duyệt có lớp giao diện HTML.
- Chưa đo trên thiết bị thật, thử tài khoản đăng nhập hoặc triển khai lên production.

### Chi phí hiển thị

[Trước](hunt-3d/after-results.json) · [Sau](hunt-3d/star-results.json) · [Phân tích ảnh và giới hạn tham khảo](hunt-3d/star-metrics.json)

| Giá trị cao nhất theo cột trong 8 ảnh | Lệnh vẽ | Tam giác | Hình học trong bộ nhớ | Texture |
|---|---|---|---|---|
| 1440 × 900 | 103 → 93 | 181.034 → 191.964 | 469 → 469 | 7 → 7 |
| 390 × 844 | 97 → 96 | 169.880 → 197.320 | 459 → 459 | 7 → 7 |

Màn chờ tăng từ 55 lên 61 lệnh vẽ khi tách nhóm hoa và đèn. Các ván có số lượng và vị trí côn trùng ngẫu nhiên nên chênh lệch giữa các mẫu không cho biết tốc độ khung hình. Lệnh vẽ, tam giác và texture nằm trong ngưỡng tham khảo. Số hình học của renderer chung với ngôi nhà vẫn vượt mốc 300/200, ổn định sau ba lần vào lại.

### Đánh giá cảnh chơi theo thang 0–3

[Máy tính cũ](hunt-3d/after-desktop-start.jpg) · [Máy tính mới](hunt-3d/star-desktop-start.jpg) · [Điện thoại cũ](hunt-3d/after-mobile-start.jpg) · [Điện thoại mới](hunt-3d/star-mobile-start.jpg)

| Hạng mục | Trước → sau | Quan sát |
|---|---|---|
| Phong cách | 2,5 → 2,5 | Màu bạc hà và khăn đỏ tương phản với phế tích tím hồng. |
| Nhân vật | 2,5 → 2,5 | Đầu tròn, má hồng, mắt mật ong và nanh ngắn giữ được nét mặt khi có giáp và vương miện. |
| Đối thủ | 2 → 2 | Mắt côn trùng có đốm sáng, giữ màu thân và sọc riêng. Mục tiêu bay giao nhau đôi khi che nhau. |
| Tương tác | 2 → 2 | Đĩa vàng, khiên và phản hồi khi bắt mồi tiếp tục theo mục tiêu. |
| Môi trường | 2,5 → 2,5 | Đèn lồng có gương mặt, hoa hồng và trăng vàng ở các lớp khác nhau. |
| Vật liệu | 2 → 2,5 | Huy hiệu sao nhiều lớp và tròng mắt bóng tách khỏi phần bụng và khăn. |
| Ánh sáng | 2 → 2 | Độ tương phản P95–P5 đầu ván trên máy tính từ 169,3 xuống 161,9, trên điện thoại giữ ở 206,1. |
| Chuyển động | 2,5 → 2,5 | Nghiêng đầu khi vẫy chào, mở hàm khi phóng lưỡi, cử động đuôi và chớp mắt. |
| Giao diện | 2,5 → 2,5 | Nút chơi và tiêu đề đồng màu nhân vật, hướng dẫn nằm ngoài mặt trăng khi màn hình dọc. |
| Kiểm chứng | 2 → 2 | Có đối chiếu ảnh, phát lại, thống kê và vòng đời, thiếu phép đo GPU điện thoại thật. |

<a id="house-mascots"></a>
## Đối chiếu ba nhân vật với ngôi nhà · 15/12/2026

[Ảnh đối chiếu](mascots.jpg) · [Thư viện ảnh](mascots.html) · [Ngôi nhà](hunt-3d/house-match.jpg) · [Thống kê Three.js và ảnh](mascot-metrics.json)

### Phạm vi

- Lấy màu, nụ cười, tỉ lệ và dấu hiệu nhận biết từ `scripts/house-art.mjs`. `public/house/mascot-details.js` cung cấp đường cong nụ cười và màu cho Nhện và Kiến. Cả hai được dựng bằng Three.js để phù hợp với khớp chuyển động và góc nhìn riêng.
- Nhện dùng `public/spider/creatures.js`, `game-objects.js`, `game-scene.js` và `map-art.js`. Sửa lỗi dùng tham chiếu hàm thay cho chiều dài véc-tơ khiến ma trận sợi tơ chứa giá trị không hợp lệ. Mạng tơ ở chân trước có 57 đoạn vẽ trong một lượt.
- Kiến dùng `public/ants/cargo-actors.js` và `foundry-kit.js`. Thân và mắt dùng các nhóm đối tượng lặp. Bánh chỉ xuất hiện khi giới thiệu nhân vật.
- Tắc kè dùng `public/house/hunt-models.js`, `arena-actors.js`, `character-evolution.js` và `view.js`. Game nạp tệp có sẵn `public/assets/house/gecko-evolution.glb` khi vào lần đầu, khoảng 1,14 MB trước nén. Tệp này được tạo từ cùng hàm dựng Tắc kè trong ngôi nhà, có khớp tay riêng và điểm phóng lưỡi. Giữ hình dáng tự nhiên ở cấp 10. Không thay đổi mô hình ở ngôi nhà, màn chơi, tính điểm hay điều khiển.

### Kết quả kiểm thử

- `npm.cmd run build:house` thành công. `npm.cmd test` đạt 440/440. Các ca kiểm tra theo nhân vật nằm trong `test/spider-three-scene.test.mjs`, `test/ant-foundry.test.mjs` và `test/gecko-hunt-models.test.mjs`.
- `node reports/spider-3d/screens.mjs house` kiểm tra bản đồ, cắt tơ bằng chuột và chạm, thắng màn 1 ba sao, tạm dừng, chơi lại và về nhà. Thử tất cả 50 màn ở mức đối tượng 3D trong Node. [Máy tính](spider-3d/house-1440-level1.jpg) · [Điện thoại](spider-3d/house-390-level1.jpg).
- Chạy bản sao `reports/ants-3d/check.mjs house` với tiền tố riêng cho ảnh đổi kích thước. Đã thử giao hai món đầu, phím điều khiển, kỹ năng, hồi sinh, kết thúc 120 giây và năm lần vào ra. [Đàn 30 kiến và 48 món](ants-3d/house-mobile-crowd.jpg) · [Kết quả](ants-3d/house-browser-results.json).
- `node reports/hunt-3d/check.mjs` kiểm tra bắt mồi bằng chuột và chạm, tạm dừng, tiếp tục, săn tự động tăng tốc, chơi lại và bốn lần vào ra. Hàm xác thực phát lại cục bộ trả đúng cấp 10 và 8.510/8.310 điểm. [Cấp 10](hunt-3d/house-mobile-level-10.jpg) · [Kết quả](hunt-3d/house-results.json).
- Dùng Chrome headless, khách giả lập, 1440 × 900 và 390 × 844. Không có lỗi trang trong các lượt trên. Chưa thử điện thoại vật lý, tài khoản đăng nhập hay triển khai production.

### Chi phí hiển thị

| Mẫu trước → sau | Lệnh vẽ | Tam giác | Hình học lưu trong renderer | Texture |
|---|---|---|---|---|
| Nhện, màn 1 trên máy tính | 132 → 121 | 159.722 → 153.654 | 441 → 448 | 6 |
| Nhện, màn 1 trên điện thoại | 128 → 117 | 153.962 → 147.894 | 434 → 441 | 6 |
| Kiến, cao nhất trên máy tính | 25 → 27 | 282.014 → 253.006 | 424 → 426 | 6 |
| Kiến, cao nhất trên điện thoại | 25 → 27 | 195.806 → 160.078 | 414 → 416 | 6 |
| Tắc kè, cao nhất trên máy tính | 93 → 127 | 191.964 → 178.558 | 469 → 499 | 7 |
| Tắc kè, cao nhất trên điện thoại | 96 → 129 | 197.320 → 168.432 | 459 → 490 | 7 |

Các số cao nhất tính riêng từng cột trong các khung hình đã lấy mẫu. Mục tiêu có yếu tố ngẫu nhiên. Tổng hình học lưu trong renderer chung với ngôi nhà vẫn vượt ngưỡng tham khảo 300/200. Số lệnh vẽ, tam giác và texture nằm trong ngưỡng ở các mẫu trên. Chi tiết da và khớp riêng của Tắc kè làm tăng số lệnh vẽ. Không suy ra tốc độ trên điện thoại thật từ số liệu giả lập.

### Đánh giá các cảnh chơi theo thang 0–3

| Hạng mục | Trước → sau | Quan sát |
|---|---|---|
| Phong cách | 2 → 2,5 | Ba nhân vật giữ dáng và màu ở ngôi nhà, bỏ giáp, khăn và vương miện khác mẫu. |
| Nhân vật | 2 → 2,5 | Bụng sọc, thân ba đốt và ngón chân tròn giúp phân biệt ngay khi nhìn thu nhỏ. |
| Đối thủ | 2 → 2 | Kiến địch vẫn tím, ong có sọc và trùm giữ dấu hiệu riêng. |
| Tương tác | 2 → 2 | Thức ăn và điểm bắt mồi giữ nguyên. Mạng tơ nằm sau Nhện trong ván. |
| Không gian | 2,5 → 2,5 | Giữ ba môi trường đang có. |
| Vật liệu | 2 → 2,5 | Mắt bóng hơn phần vỏ, bụng Tắc kè ít phản sáng hơn da. |
| Ánh sáng | 2 → 2 | Độ tương phản P95–P5 đầu ván điện thoại lần lượt là 165,2, 192 và 205,5. |
| Chuyển động | 2 → 2,5 | Mắt và nụ cười đi theo chuyển động, sáu chân Kiến và tám chân Nhện giữ khớp riêng. |
| Giao diện | 2 → 2 | Giữ bố cục, nút bấm và vùng điều khiển. |
| Kiểm chứng | 2 → 2,5 | Có đối chiếu với mẫu gốc, số liệu trước và sau, hồi quy giao diện và kiểm tra trò chơi. |

<a id="mouse-house-driver"></a>
## Chuột trộm phô mai · 15/12/2026

[Đối chiếu mẫu ở bếp với màn chờ cũ và mới](mouse-3d/compare.html) · [Video từ nhà vào đường đua](mouse-3d/driver.webm) · [Điện thoại](mouse-3d/after-mobile-ready.jpg) · [Ngang](mouse-3d/reduced-844.jpg)

Trong `public/mouse/`, `house-driver.js` dựng hình theo màu và tỉ lệ của hàm `mouse()` trong `scripts/house-art.mjs`, dùng mắt và nụ cười từ `public/house/mascot-details.js`. Dáng ngồi, tay và đuôi được chỉnh theo xe. `premium-karts.js` gộp các bộ phận theo khớp. `racing-art.js` thêm bóng mềm. `racing-camera.js`, `game.js` và `game.css` bố trí xe và hướng dẫn trên cùng một cảnh WebGL.

### Kiểm tra đã chạy tại localhost

- `npm.cmd run build:house` thành công. `npm.cmd test` đạt 443/443, gồm 3 ca mới trong `test/mouse-house-driver.test.mjs` về màu, chia sẻ và giải phóng tài nguyên, tư thế, giảm chuyển động và khung hình.
- `node scripts/qa-mouse-ready-art.mjs` đạt 7/7 kích thước với chế độ giảm chuyển động. Tiêu đề, hướng dẫn và nút nằm trong màn hình. Nút nhận chạm, cảnh chỉ có một canvas. [Kết quả từng kích thước](mouse-3d/layout.json).
- `node reports/mouse-3d/check.mjs after` chạy Chrome ở 1440×900 và 390×844 giả lập cảm ứng. Cả hai hoàn thành 5 vòng, lần lượt đạt 850 và 420 điểm, khớp với kết quả `replayCombatRacing` của từng lượt. Có nhặt phô mai, dùng vật phẩm, Turbo, nhảy, tránh mèo, chạm rào, tạm dừng, tiếp tục, chơi lại và về nhà. Đã thử drift bằng bàn phím. Không ghi nhận lỗi trang hoặc shader. Không gửi điểm khách.
- Sau khi vào lại và thoát 3 lần, hai lần cuối giữ ổn định 405 hình học và 5 texture trên máy tính, 398 và 5 trên giả lập. [Dữ liệu lần chạy](mouse-3d/after-results.json) · [Mẫu cũ](mouse-3d/before-results.json).
- Video Chrome 1152×720 đã giải mã hết 518 khung hình trong 20,72 giây nội dung. Chưa thử trên điện thoại thật hoặc với tài khoản đăng nhập và lưu điểm trực tuyến.

### Hiệu năng

Giá trị lớn nhất trong ba ảnh chụp ở màn chờ, xuất phát và lúc đua. Số liệu gồm cả cảnh bếp và tài nguyên chung. [Số liệu hình ảnh và ngân sách](mouse-3d/metrics.json).

| Cấu hình | Lệnh vẽ | Tam giác | Hình học | Texture |
|---|---:|---:|---:|---:|
| Máy tính trước → sau | 459 → 345 | 536300 → 487092 | 555 → 578 | 9 → 10 |
| Mục tiêu máy tính | 300 | 750000 | 300 | 60 |
| Giả lập trước → sau | 437 → 323 | 525764 → 476556 | 546 → 568 | 9 → 10 |
| Mục tiêu di động | 150 | 300000 | 200 | 40 |

Lệnh vẽ giảm 114 ở cả hai cấu hình. Lưới chi tiết riêng cho các khớp làm tăng số hình học và bóng xe dùng thêm một texture chung. Hai cấu hình còn vượt mục tiêu lệnh vẽ và số hình học, giả lập còn vượt mục tiêu tam giác. Khoảng thời gian giữa hai khung hình tại phân vị 95 trong lượt đua là 15,4 ms và 15,2 ms trên máy thử. Cần đo riêng trên thiết bị thật để kết luận về hiệu năng điện thoại.

### Đánh giá hình ảnh theo thang 0–3

| Tiêu chí | Trước → sau | Quan sát |
|---|---|---|
| Phong cách | 1,5 → 2,5 | Màu lông xám tím và tai hồng theo mẫu tại bếp. |
| Nhân vật | 1,5 → 2,5 | Cùng một mô hình cầm phô mai và lái xe, có ria và đuôi cong. |
| Đối thủ | 2 → 2 | Giữ màu xe và phụ kiện của năm đối thủ. |
| Tương tác | 2 → 2 | Giữ vùng điều khiển và vị trí vật phẩm. |
| Không gian | 2 → 2,5 | Góc máy trước xe cho thấy vạch xuất phát và bếp ngay trên màn chờ. |
| Vật liệu | 2 → 2,5 | Mắt bóng hơn lông, tai có viền và lớp màu bên trong. |
| Ánh sáng | 2 → 2,5 | Bóng mềm dưới bánh. Chênh lệch độ sáng P95–P5 ở màn chờ máy tính tăng từ 162 lên 182,9. |
| Chuyển động | 2 → 2,5 | Chớp mắt, nghiêng đầu, nhúc nhích tai và hạ tay khi vào đua. |
| Giao diện | 2 → 2,5 | Khổ dọc đặt tiêu đề và hướng dẫn dưới xe, khổ ngang đặt bên trái. |
| Bằng chứng hiệu năng | 2 → 2,5 | Có ảnh, video, số liệu tài nguyên trước và sau cùng hai lượt đua hoàn chỉnh. |

<a id="mouse-night"></a>
## Chuột trộm phô mai · Đường đua đêm · 15/12/2026

[So sánh trước và sau](mouse-night/compare.html) · [Video](mouse-night/driver.webm) · [Đường đua dọc](mouse-night/final-mobile-race.jpg) · [Mèo đuổi](mouse-night/final-desktop-cat.jpg) · [Ngang nhỏ](mouse-night/controls-568.jpg)

Tất cả thay đổi hiển thị nằm trong `public/mouse/`. `night-circuit.js` và `kitchen-track.js` dựng cảnh bếp và vẽ vật liệu bằng Three.js và CanvasTexture. `house-driver.js` và `premium-karts.js` phụ trách kính, khăn, thân xe và đèn. `racing-art.js` và `combat-visuals.js` dựng phô mai, mèo và hộp vật phẩm. `game.js` và `game.css` tích hợp ánh sáng và đồng hồ. Các mô hình được tạo trực tiếp bằng mã, không cần tài nguyên ngoài. Giữ nguyên mô phỏng, đường chạy và cách tính điểm.

### Kiểm tra tại localhost

- `npm.cmd run build:house` thành công. `npm.cmd test` đạt 445/445. Hai ca mới ở `test/mouse-night.test.mjs` kiểm tra phụ kiện, vị trí phô mai và giải phóng các nhóm đối tượng.
- `node reports/mouse-night/layout.mjs` đạt 7 kích thước màn chờ và 6 kích thước khi chơi, bật giảm chuyển động. Đã kiểm tra bằng ảnh và vị trí nhận chạm của nút. [Bố cục](mouse-night/layout.json).
- `node reports/mouse-night/check.mjs final` ghi khung hình màn chờ, xuất phát, đua, mèo tới và truy đuổi trên Chrome 1440×900 và giả lập cảm ứng 390×844. [Mẫu đo](mouse-night/final-results.json) · [Phân tích ảnh](mouse-night/metrics.json).
- `node reports/mouse-night/check.mjs after` hoàn thành hai lượt đua khách 5 vòng, đối chiếu 420 điểm trên máy tính và 395 điểm trên giả lập bằng `replayCombatRacing`, kiểm tra tạm dừng, tiếp tục, chơi lại, quay về nhà và vào lại ba lần. Không ghi nhận lỗi trang, WebGL hoặc yêu cầu gửi điểm khách. [Dữ liệu từng lượt](mouse-night/after-results.json).
- Video Chrome 1152×720 giải mã đủ 644 khung hình trong 25,76 giây. Chưa đo điện thoại thật và chưa thử lưu điểm bằng tài khoản đăng nhập.

### Số liệu kết xuất

Cùng góc máy đầu ván, đối chiếu với [bản xe vàng trước đó](mouse-3d/after-results.json). Đỉnh trong lượt đua là giá trị cao nhất lấy mẫu theo từng khung hình từ đầu vòng thứ nhất đến khi về đích.

| Mẫu | Lệnh vẽ | Tam giác | Hình học | Texture |
|---|---:|---:|---:|---:|
| Máy tính trước → sau | 345 → 148 | 487092 → 270766 | 578 → 480 | 10 → 13 |
| Điện thoại giả lập trước → sau | 323 → 148 | 476556 → 269994 | 568 → 472 | 10 → 13 |
| Đỉnh máy tính | 170 | 289772 | 486 | 13 |
| Đỉnh giả lập | 163 | 291390 | 478 | 13 |
| Mục tiêu máy tính | 300 | 750000 | 300 | 60 |
| Mục tiêu di động | 150 | 300000 | 200 | 40 |

Các lưới cùng hình được vẽ theo nhóm, màu sơn xe được lưu theo đỉnh và các hạt không hoạt động được bỏ qua. Đèn, cửa sổ và bóng nền dùng vật liệu tạo sẵn ở đầu ván. Số hình học tính cả ngôi nhà vẫn vượt mục tiêu trên cả hai cấu hình. Sau khi về nhà vẫn còn 405 và 398 hình học dùng chung. Lệnh vẽ trên giả lập còn vượt ngưỡng ở một số đoạn.

### Đánh giá hình ảnh khi chơi theo thang 0–3

| Tiêu chí | Trước → sau | Quan sát |
|---|---|---|
| Phong cách | 2 → 2,5 | Vạch đua, bảng hiệu ca rô, màu cam và xanh ngọc lặp lại trên xe, đường và đồng hồ. |
| Nhân vật | 2 → 2,5 | Kính nằm trên trán. Cánh gió và dãy đèn hậu giúp nhận xe khi nhìn từ sau. |
| Đối thủ và chướng ngại | 1,5 → 2 | Mèo có tai nhọn, vằn lưng, vòng cổ, chân và đuôi theo nhịp chạy. |
| Vật phẩm | 1,5 → 2 | Vòng vàng bám mặt đường, hộp xanh giữ dấu hỏi hướng về phía tay đua. |
| Không gian | 1,5 → 2,5 | Đường qua bếp, cửa sổ có nhiều lớp nhà và cổng đích dễ nhận biết. |
| Vật liệu | 1,5 → 2,5 | Mặt đường có vệt lốp, viền phản quang, nền lát gạch và nhãn trên hộp. |
| Ánh sáng | 1,5 → 2,5 | Độ chênh sáng P95–P5 ở đầu ván máy tính tăng từ 87 lên 173,6. |
| Chuyển động | 2 → 2,5 | Mèo nhún trước khi vồ. Xe nghiêng theo tay lái. Hạt chỉ được vẽ khi hoạt động. |
| Giao diện | 2 → 2,5 | Vòng tốc độ đổi theo vận tốc, đồng hồ và nút tạm dừng tách rời ở 568×320. |
| Kiểm chứng | 2,5 → 2,5 | Có ảnh cùng góc máy trước và sau, hai lượt phát lại và thống kê giới hạn thiết bị. |

<a id="roach-3d"></a>
## Gián sinh tồn · 15/12/2026

[So sánh trước và sau](roach-3d/compare.html) · [Video Chrome 1152×720](roach-3d/runner.webm) · [Bố cục](roach-3d/layout.json) · [Thao tác và phát lại](roach-3d/browser-results.json) · [Số đo](roach-3d/metrics.json)

### Phạm vi và kiểm thử

- Trong `public/cockroach/`, `runner-hero.js` tạo khớp, tư thế và vật liệu của gián. `runner-track.js` tạo mặt đường, đèn, bóng tiếp xúc và góc máy. `runner-art.js` và `runner-world.js` vẽ 4 khu, 7 vật cản và 9 loại thức ăn. `game.js` và `game.css` nối màn chờ, cảnh chạy, thông báo, nút và dọn tài nguyên. Tất cả hình được dựng tại chỗ bằng Three.js và Canvas. Không thay đổi luật, cấu hình hoặc định dạng phát lại.
- `npm run build:house` thành công. `npm test` đạt 447/447. `node --test --test-isolation=none test/roach-armor.test.mjs test/roach-visuals.test.mjs` đạt 6/6, gồm tư thế, khớp chân, màu Dash, giải phóng vật liệu, góc máy và tái sử dụng cảnh.
- Chạy từ `sites/buggo` với Chrome, Playwright Core và máy chủ tại `http://127.0.0.1:4174/`. Dùng `node reports/roach-3d/screens.mjs after`, `node reports/roach-3d/layout.mjs` và `node reports/roach-3d/play.mjs`. Ảnh trước thay đổi được chụp bằng tham số `before` ở bản cũ.
- Kiểm tra màn chờ khi giảm chuyển động ở 1440×900, 1024×768, 768×1024, 390×844, 320×568, 568×320 và 844×390. Nút chơi nằm trong vùng nhìn ở cả 7 kích thước. Thử vùng bấm Dash, tạm dừng và về nhà ở 4 kích thước điện thoại.
- Thử bàn phím và vuốt cảm ứng giả lập, đổi làn, nhảy, trượt, Dash, tạm dừng, tiếp tục, mất mạng, kết quả, chơi lại, xác nhận thoát và chế độ đồ họa thấp. Kiểm thử chờ chuyển làn hoàn tất. Không có lỗi trang hoặc WebGL được ghi nhận. Hai lượt khách không gửi điểm online.
- Để kiểm tra các đoạn xa, chạy nhanh các bước mô phỏng thật đến giây 210, điều khiển né vật cản rồi để gián va chạm đến hết lượt. Phát lại bằng seed và chuỗi lệnh cho đúng 34.872 điểm trên máy tính và 45.628 điểm trên điện thoại giả lập. Chưa thử điện thoại thật, đăng nhập hoặc gửi điểm bằng tài khoản thật.

### Tài nguyên

Giá trị lớn nhất trong 3 ảnh trước và 6 ảnh sau trên mỗi cấu hình. Các ảnh sau gồm cả phòng khách, nhà kho và bồn rửa. Số liệu không đại diện cho mọi khung hình.

| Mẫu | Lệnh vẽ | Tam giác | Hình học | Texture |
|---|---:|---:|---:|---:|
| Máy tính trước → sau | 127 → 139 | 30.064 → 136.810 | 414 → 432 | 5 → 8 |
| Mục tiêu máy tính | 300 | 750.000 | 300 | 60 |
| Điện thoại giả lập trước → sau | 124 → 130 | 30.016 → 135.908 | 404 → 422 | 5 → 8 |
| Mục tiêu di động | 150 | 300.000 | 200 | 40 |

Số hình học của renderer dùng chung với ngôi nhà vượt mục tiêu trên cả hai cấu hình từ trước khi cập nhật. Sau mỗi lần thoát trong sáu lần vào lại, bộ đếm ổn định ở 407 hình học trên máy tính và 397 trên giả lập, cùng 5 texture và một canvas. Chỉ số khung hình trong báo cáo trình duyệt lấy mẫu ngắn trên máy chạy Chrome, không dùng để suy ra tốc độ trên điện thoại thật.

### Đánh giá hình ảnh theo thang 0–3

| Tiêu chí | Trước → sau | Quan sát |
|---|---|---|
| Phong cách | 1,5 → 2,5 | Màu đồng, xanh ngọc và sọc cảnh báo nối màn chờ với đường chạy. |
| Nhân vật | 1 → 2,5 | Mắt có phản sáng, lông mày dày, mũ nổi gờ và cặp cánh nhìn rõ từ phía sau. |
| Chướng ngại | 1,5 → 2 | Dép có quai sọc, vợt nằm ngang, bóng cảnh báo đổi màu khi đến gần. |
| Vật phẩm | 1,5 → 2 | Vòng vàng tách thức ăn khỏi mặt đường và vùng cảnh báo. |
| Không gian | 1 → 2,5 | Tủ bếp, ghế, kệ hàng và bồn rửa phân biệt bốn khu. |
| Vật liệu | 1 → 2,5 | Giáp có độ bóng riêng, mặt sàn có mối ghép, bu lông và vạch làn. |
| Ánh sáng | 1 → 2,5 | Chênh lệch độ sáng P95–P5 ở cảnh né dép tăng từ 89,7 lên 143,9 trên máy tính và từ 113,6 lên 130,8 trên giả lập. |
| Chuyển động | 1,5 → 2,5 | Hai nhóm ba chân thay phiên chịu lực, cánh mở khi nhảy, râu ngả khi Dash. |
| Giao diện | 1,5 → 2,5 | Khung hình dọc đặt nhân vật phía trên hướng dẫn. Nút Dash nằm ngoài làn chạy. |
| Kiểm chứng hiệu năng | 2 → 2,5 | Có mẫu trước và sau, video và kiểm tra vào lại. Số hình học vẫn vượt mục tiêu. |

<a id="house-pair"></a>
## Chuột và gián theo mẫu ngôi nhà · 15/12/2026

[Ảnh mẫu và so sánh](house-pair/compare.html) · [Ảnh và bộ đếm chuột](house-pair/mouse-after-results.json) · [Ảnh và bộ đếm gián](house-pair/roach-after-results.json) · [Đo hình ảnh](house-pair/metrics.json)

Mẫu lấy từ mouse() và roach() trong `scripts/house-art.mjs` và hai ảnh xuất từ GLB ngôi nhà. Phạm vi gồm `public/house/mascot-details.js`, `public/mouse/house-driver.js`, `public/cockroach/runner-hero.js` và tỉ lệ gián ở màn chờ trong `public/cockroach/game.js`. Mắt dùng tỉ lệ gốc, thêm viền hổ phách mảnh và phản sáng. Giữ tư thế ngồi của chuột, mở chân gián khi chạy để nhìn từ sau. Không sửa GLB, xe, cảnh nền, điều khiển và luật chơi.

- `npm run build:house` thành công. `npm test` đạt 447/447, gồm kiểm tra màu, mắt, tư thế và giải phóng tài nguyên trong `test/mouse-night.test.mjs`, `test/roach-armor.test.mjs` cùng các kiểm thử hiện có.
- Chrome 1440×900 và giả lập cảm ứng 390×844, chế độ khách. Mở từng game, bắt đầu và chụp lúc chơi. Không ghi nhận lỗi trang, shader hoặc WebGL. Chưa thử thiết bị thật hoặc chơi trọn ván trong lần chỉnh nhân vật này.
- So ba ảnh đầu tương ứng của mỗi game với bản trước ở mouse-night và roach-3d. Đây là giá trị lớn nhất trong mẫu đầu ván. Cảnh chung với ngôi nhà vẫn vượt mục tiêu 300 hình học trên máy tính và 200 trên điện thoại. Các mẫu đều dưới mục tiêu lệnh vẽ 300/150, tam giác 750.000/300.000 và texture 60/40.

| Cảnh | Lệnh vẽ | Tam giác | Hình học | Texture |
|---|---:|---:|---:|---:|
| Chuột máy tính | 148 → 146 | 270.766 → 262.366 | 480 → 479 | 13 |
| Chuột giả lập | 148 → 146 | 269.994 → 261.594 | 472 → 471 | 13 |
| Gián máy tính | 109 → 106 | 128.258 → 81.666 | 431 → 428 | 8 |
| Gián giả lập | 109 → 106 | 128.246 → 81.666 | 421 → 418 | 8 |

### Đánh giá hình ảnh hai game theo thang 0–3

| Tiêu chí | Trước → sau | Quan sát |
|---|---|---|
| Phong cách | 2 → 2,5 | Bỏ kính đua và giáp, đường nét giống hai nhân vật ở nhà. |
| Nhân vật | 2 → 2,5 | Tai chuột tròn, râu gián có đầu tròn và cánh nâu đối xứng. |
| Chướng ngại | 2 → 2 | Giữ nguyên vị trí các xe và dép trên đường. |
| Vật phẩm | 2 → 2 | Phô mai và thức ăn vẫn tách biệt với nhân vật. |
| Không gian | 2,5 → 2,5 | Giữ nguyên đường đua và hành lang ba làn. |
| Vật liệu | 2 → 2,5 | Mắt bóng hơn da, gân nhỏ trên cánh bắt sáng khi chạy. |
| Ánh sáng | 2,5 → 2,5 | Độ chênh sáng P95–P5 cảnh chạy máy tính của chuột 173,6 → 173,7 và gián 143,9 → 143,2. |
| Chuyển động | 2,5 → 2,5 | Tai chuột theo đầu khi lái, chân gián mở ra khi chạy. |
| Giao diện | 2,5 → 2,5 | Nút và chữ giữ vị trí, gián đứng gọn trong khung dọc. |
| Kiểm chứng | 2,5 → 2,5 | Có ảnh mẫu, trước và sau, bộ đếm và kiểm thử tự động. |

<a id="mouse-keys"></a>
## Chuột trộm phô mai · Phím tắt PC · 15/12/2026

[Đếm ngược](mouse-keys/launch.jpg) · [Đang đua](mouse-keys/desktop.jpg) · [Nhặt vật phẩm](mouse-keys/pickup.jpg) · [Cảm ứng](mouse-keys/touch.jpg) · [Kết quả kiểm tra](mouse-keys/checks.json)

- `public/mouse/race-hud.js` đặt nhãn phím và aria-keyshortcuts trên nút để giữ nhãn E qua mỗi lần thay biểu tượng. `public/mouse/game.css` chỉ hiện nhãn mới khi thiết bị trỏ chính có độ chính xác cao. Không thêm lệnh hoặc đổi luật chơi.
- `npm test` đạt 447/447. Chạy `node reports/mouse-keys/check.mjs` với Chrome, Playwright Core và máy chủ cục bộ ở cổng 4174. Kiểm tra nhãn khi đếm ngược, đua, nhặt và dùng đồ, chuyển làn, lùi, Drift, tạm dừng và tiếp tục.
- Quan sát ở 1440×900, 1280×720, 1024×768, 768×600 và 720×540. Thanh hướng dẫn tránh cụm điều khiển và thông báo. Nhãn mới ẩn ở 390×844 và 844×390 cảm ứng giả lập. Dùng chế độ khách, chưa thử điện thoại thật. Không đo lại tốc độ dựng hình vì thay đổi chỉ liên quan đến giao diện HTML và CSS.

<a id="house-theme"></a>
## Ngôi nhà · Ngày và đêm · 16/12/2026

[Ảnh ngày và đêm](house-theme/compare.jpg) · [Các kích thước](house-theme/compare.html) · [Dữ liệu từng cảnh](house-theme/results.json) · [Kiểm tra trên Chrome](house-theme/check.mjs)

- `public/house/hub.js` và `hub.css` thêm nút cạnh âm thanh, lưu `buggo.house.theme` trong trình duyệt và giới hạn nút ở hai góc nhìn của ngôi nhà. `world.js` vẽ sao và trăng. `night.js`, `daylight.js` và `view.js` điều phối màu trời, đèn và ánh sáng khi vào hoặc thoát game.
- `npm run build:house` thành công. `npm test` đạt 448/448, bao gồm `test/house-theme.test.mjs` kiểm tra đèn và vật liệu trên mô hình GLB phát hành, cùng việc khôi phục ánh sáng ban ngày.
- Chạy `node reports/house-theme/check.mjs` từ thư mục ứng dụng với Playwright Core, Chrome và máy chủ cục bộ cổng 4174. Đạt trên 1440×900, 390×844, 320×568, 390×390, 568×320, 768×1024 và 844×390. Cả cổng chào và toàn cảnh đều dùng một canvas. Trăng nằm ngoài vùng logo và các nút. Kiểm tra bằng chuột, phím cách và cảm ứng giả lập, bao gồm giảm chuyển động, đổi liên tục, tải lại và quay về cổng. Không ghi nhận lỗi JavaScript hay lỗi console.
- Từ cảnh đêm, mở Chuột trộm phô mai, bắt đầu chơi và quay lại màn chọn phòng. Nút đổi cảnh ẩn khi chơi, không có đèn đêm trong game. Khi trở về, sáu đèn phòng bật lại. Kiểm tra tài khoản khách giả lập, không gửi điểm.
- `node reports/house-theme/journeys.mjs` mở và thoát [cả sáu game](house-theme/journeys.json) trong một phiên trên Chrome 1280×720, đồ họa thấp, giảm chuyển động. Nút ẩn trong cả sáu game và lựa chọn ban đêm vẫn giữ sau mỗi lần quay lại. [Cổng chào khi kết thúc](house-theme/returned.jpg). Máy chủ cục bộ chưa cấu hình dịch vụ trực tuyến và trả 503 khi Tắc kè xin mã lượt chơi. Bài thử dùng tài khoản khách và mã lượt giả lập. Chưa kiểm tra lưu điểm trực tuyến.
- Trên Chrome 1440×900, số lệnh vẽ mỗi khung hình mẫu ở cổng là 247 ban ngày và 234 ban đêm, toàn cảnh là 309 và 283. Ở cổng 390×844 mức đồ họa thấp, số đo là 229 và 224. Luôn có 5 texture ở các ảnh mẫu. Số lượng đối tượng hình học và texture ổn định khi lặp chu kỳ đổi cảnh. Chưa kiểm tra hoặc đo FPS trên điện thoại thật.
