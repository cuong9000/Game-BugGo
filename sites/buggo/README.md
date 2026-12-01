# BugGO · Tắc kè săn mồi

BugGO là game arcade chạy trên trình duyệt. Mỗi lượt bắt đầu với 45 giây và bốn con ruồi. Ruồi thường được 10 điểm, ruồi hiếm được 30 điểm và đồng hồ cộng 5 giây. Ruồi bay nhanh hơn và xuất hiện thường xuyên hơn khi người chơi đạt 100 điểm.

## Chơi trên máy

Cần Node.js 24 trở lên. Mở terminal tại thư mục chứa `package.json`, chạy `npm start`, rồi mở [BugGO](http://127.0.0.1:4173/). Dự án dùng các module tích hợp trong Node.js nên có thể chạy mà không cần cài gói npm. Máy chủ tạo cơ sở dữ liệu `data/buggo.sqlite` khi khởi động lần đầu.

- Bấm hoặc chạm vào ruồi để săn.
- Dùng nút tạm dừng hoặc phím Esc. Trò chơi cũng tạm dừng khi chuyển tab.
- Khách có thể chơi và lưu kỷ lục trên trình duyệt. Tạo tài khoản BugGO để lưu lượt chơi và tham gia bảng xếp hạng chung của máy chủ.
- Bảng xếp hạng theo tuần, theo tháng và toàn thời gian lấy điểm hợp lệ cao nhất của mỗi tài khoản theo luật gốc. Điểm từ bản thử nghiệm 60 giây vẫn xuất hiện trong lịch sử. Các kỳ tính theo giờ Việt Nam, tuần bắt đầu từ thứ Hai.

## Mã nguồn và dữ liệu

- `public/app.js` và `public/style.css` chứa điều hướng, giao diện, danh sách sáu phòng và các màn hình tài khoản.
- `public/game-original.js` là tệp `game.js` trong ZIP gốc, giữ nguyên từng byte. `public/classic.html`, `public/game.js` và `public/classic-bridge.js` tích hợp giao diện, âm thanh và lưu kết quả xung quanh tệp này.
- `server.mjs`, `classic-replay.mjs` và `migrations/` phục vụ game, xác thực và lưu dữ liệu SQLite. Máy chủ chạy lại tệp game gốc bằng dữ liệu khung hình, thao tác và giá trị ngẫu nhiên đã ghi để tự tính điểm. Mỗi phiên chỉ ghi vào lịch sử một lần. Phiên khách có thể được lưu bằng tài khoản trên cùng trình duyệt trong hai giờ.
- `public/assets` có sprite từ ZIP gốc và Nunito từ Google Fonts theo giấy phép SIL OFL. Các tệp WOFF2 có bộ ký tự tiếng Việt và được phục vụ từ chính máy chủ game.
- Bộ ảnh tạo bằng ImageGen theo mẫu `Splash_01.png` gồm logo BugGO nền trong suốt, ngôi nhà cây với chú bọ cam, tắc kè săn ruồi bên bồn rửa và nền phòng tắm 3D dựng theo bố cục gốc.
- Trang chủ dùng Inter từ Google Fonts. Nền hero `public/assets/buggo-hero-depth.webp` tạo chiều sâu bằng các lớp cong màu kem và xanh mint. Minh họa sáu nhân vật 3D có bản PNG nền trong suốt ở `public/assets/buggo-hero-characters.png`. Thumbnail nằm ở `public/assets/rooms/`.
- Hoạt ảnh hero dùng `public/hero-motion.js` và `public/hero-motion.css`. Báo cáo tương tác nằm ở `reports/frontend-interaction-qa.md`. Gói preview riêng có hướng dẫn tích hợp và mở trực tiếp bằng `index.html`.

## Kiểm thử và cấu hình

Chạy `npm test` để kiểm tra gameplay và API. Kiểm thử dùng cơ sở dữ liệu SQLite trong bộ nhớ, độc lập với dữ liệu chơi trên máy.

Máy chủ mặc định lắng nghe trên localhost. Có thể đặt `PORT`, `HOST` và `BUGGO_DB` để thay đổi cổng, địa chỉ và tệp dữ liệu. Nếu chạy sau HTTPS, dùng `BUGGO_SECURE_COOKIE=1` và chuyển tiếp header Host gốc. Sao lưu cơ sở dữ liệu bằng công cụ sao lưu SQLite hoặc khi máy chủ đã dừng. Bản MVP dùng tài khoản BugGO bằng tên đăng nhập và mật khẩu. Dữ liệu phát lại đến từ trình duyệt để giữ nguồn ngẫu nhiên của game gốc. Việc phát lại xác thực kết quả theo các luật game, với giới hạn là dữ liệu đầu vào có thể được tạo tự động.
