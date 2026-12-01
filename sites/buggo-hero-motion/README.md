# Chuyển động hero BugGO

Mở `index.html` trực tiếp trong Chrome, Edge hoặc trình duyệt hiện đại. **Phát lại chuyển động** đưa bạn về đầu trang và chạy lại đoạn hero. Bản preview có thể mở màn Tắc kè săn mồi cục bộ. Bản BugGO đang chạy tại [trang chủ](http://127.0.0.1:4173/) dùng cùng phần chuyển động.

## Bố cục và ba phương án

Tiêu đề và nút **Chơi Tắc kè** dẫn mắt từ trái sang nhóm sáu nhân vật trên desktop. Trên điện thoại, nội dung đứng trước hình minh họa. Nền kem–mint tạo khoảng sáng quanh chữ. Chú ruồi nằm phía trên nhóm và là một phần của ảnh minh họa.

| Phương án | Cách chuyển động |
| --- | --- |
| **Cả nhóm xuất hiện** | Đội hình tiến nhẹ vào khung hình và tăng dần độ rõ. Đây là phương án đã triển khai. |
| Chiều sâu theo con trỏ | Nền và đội hình lệch nhau nhẹ với chuột. Trên màn hình cảm ứng, cảnh dùng vị trí tĩnh. |
| Từng nhân vật ra mắt | Sáu nhân vật xuất hiện lệch nhịp. Cách này cần bộ ảnh tách riêng từng con để vùng chồng nhau hiển thị đúng. |

## Motion timeline

Mốc 0 ms bắt đầu khi ảnh đã giải mã và vùng minh họa đi vào viewport. Tiêu đề, mô tả, nền và các nút ở trạng thái cuối ngay từ đầu.

| Mốc | Lớp | Chuyển động |
| --- | --- | --- |
| 0–620 ms | Đội hình | Desktop dịch từ `(18px, 10px)` về `(0, 0)`, scale `0.985 → 1`, opacity `0.72 → 1`. Điện thoại dịch từ dưới `7px`, scale `0.99 → 1`. |

Đội hình dùng easing `cubic-bezier(.22, 1, .36, 1)`. Chuyển động chỉ chạy một lần mỗi lần mở trang chủ. Cuộn khỏi hero hoặc chuyển trang sẽ dừng và trả ảnh về trạng thái cuối. Chế độ giảm chuyển động hiển thị ngay ảnh tĩnh.

## Thành phần bàn giao

- `index.html` chứa hero và danh sách phòng của bản preview.
- `style.css` chứa bố cục và font cục bộ.
- `script.js` dùng Vanilla JavaScript và Web Animations API. Phần chuyển động chỉ thay đổi `transform` và `opacity`.
- `assets/` chứa ảnh, font và bản chơi cục bộ dùng mã game gốc.

## Tích hợp vào website

1. Trên BugGO, phần tái sử dụng nằm ở `public/hero-motion.css` và `public/hero-motion.js`. Nạp CSS sau stylesheet hero và nạp JS bằng `defer`.
2. Giữ `data-hero-motion` ở phần hero. Đặt `picture` chứa ảnh vào khối `.hero-motion-stage`. Khai báo `width` và `height` cho ảnh để trình duyệt giữ chỗ.
3. Sau khi render hero, gọi `const dispose = window.BugGOHeroMotion.mount(heroElement)`. Với SPA, gọi `dispose()` trước khi gỡ hero khỏi DOM. Phần cuối của `script.js` trong gói demo chỉ dùng cho nút phát lại và các hành động của preview.
