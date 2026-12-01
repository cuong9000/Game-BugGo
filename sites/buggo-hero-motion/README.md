# Chuyển động hero BugGO

Mở `index.html` trực tiếp trong Chrome, Edge hoặc trình duyệt hiện đại. **Phát lại chuyển động** đưa bạn về đầu trang và chạy lại đoạn hero. Bản preview có thể mở màn Tắc kè săn mồi cục bộ. Bản BugGO đang chạy tại [trang chủ](http://127.0.0.1:4173/) dùng cùng phần chuyển động.

## Bố cục và ba phương án

Tiêu đề và nút **Chơi Tắc kè** dẫn mắt từ trái sang nhóm sáu nhân vật trên desktop. Trên điện thoại, nội dung đứng trước hình minh họa. Nền kem–mint tạo khoảng sáng quanh chữ. Chú ruồi nằm phía trên nhóm và có khoảng trống để lượn.

| Phương án | Cách chuyển động |
| --- | --- |
| **Cả nhóm xuất hiện, chú ruồi lượn** | Nhóm tiến nhẹ vào khung hình. Chú ruồi lượn một cung ngắn rồi hòa lại vào đội hình. Đây là phương án đã triển khai. |
| Chiều sâu theo con trỏ | Nền và đội hình lệch nhau nhẹ với chuột. Trên màn hình cảm ứng, cảnh dùng vị trí tĩnh. |
| Từng nhân vật ra mắt | Sáu nhân vật xuất hiện lệch nhịp. Cách này cần bộ ảnh tách riêng từng con để vùng chồng nhau hiển thị đúng. |

## Motion timeline

Mốc 0 ms bắt đầu khi ảnh đã giải mã và vùng minh họa đi vào viewport. Tiêu đề, mô tả, nền và các nút ở trạng thái cuối ngay từ đầu.

| Mốc | Lớp | Chuyển động |
| --- | --- | --- |
| 0–620 ms | Đội hình | Desktop dịch từ `(18px, 10px)` về `(0, 0)`, scale `0.985 → 1`, opacity `0.72 → 1`. Điện thoại dịch từ dưới `7px`, scale `0.99 → 1`. |
| 140–444 ms | Chú ruồi | Bắt đầu ở vị trí gốc và lượn nhẹ lên trái. Biên độ tối đa desktop là `13px × 14px`, điện thoại là `6px × 7px`. |
| 444–724 ms | Chú ruồi | Qua bên phải một nhịp, vẫn ở phía trên vị trí gốc. |
| 724–940 ms | Chú ruồi | Trở về vị trí trong minh họa. Lớp tạm được gỡ sau khi hoàn tất. |

Đội hình dùng easing `cubic-bezier(.22, 1, .36, 1)`, chú ruồi dùng `ease-in-out` giữa các điểm. Chuyển động chỉ chạy một lần mỗi lần mở trang chủ. Cuộn khỏi hero hoặc chuyển trang sẽ dừng và trả ảnh về trạng thái cuối. Chế độ giảm chuyển động hiển thị ngay ảnh tĩnh.

## Thành phần bàn giao

- `index.html` chứa hero và danh sách phòng của bản preview.
- `style.css` chứa bố cục, font cục bộ và mặt nạ tách chú ruồi.
- `script.js` dùng Vanilla JavaScript và Web Animations API. Phần chuyển động chỉ thay đổi `transform` và `opacity`.
- `assets/` chứa ảnh, font và bản chơi cục bộ dùng mã game gốc.

## Tích hợp vào website

1. Trên BugGO, phần tái sử dụng nằm ở `public/hero-motion.css` và `public/hero-motion.js`. Nạp CSS sau stylesheet hero và nạp JS bằng `defer`.
2. Giữ `data-hero-motion` ở phần hero. Đặt `picture` chứa ảnh vào khối `.hero-motion-stage`. Khai báo `width` và `height` cho ảnh để trình duyệt giữ chỗ.
3. Sau khi render hero, gọi `const dispose = window.BugGOHeroMotion.mount(heroElement)`. Với SPA, gọi `dispose()` trước khi gỡ hero khỏi DOM. Phần cuối của `script.js` trong gói demo chỉ dùng cho nút phát lại và các hành động của preview.
4. `--fly-outline` trong CSS đã khớp với ảnh sáu nhân vật hiện tại. Khi thay ảnh, cập nhật mặt nạ theo hình mới. Trình duyệt thiếu mặt nạ vẫn có thể chạy chuyển động nhẹ của cả nhóm.
