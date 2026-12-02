# BugGO House

BugGO House là ngôi nhà 3D có sáu phòng. Mở cổng gỗ ở đầu đường mòn để camera đi vào ngôi nhà. Chọn trực tiếp phòng khách hoặc biểu tượng chơi trong cảnh 3D để vào Tắc kè săn mồi. Tiêu diệt kiến nằm ở phòng tắm. Năm phòng còn lại có thể tham quan và hiển thị trạng thái đang phát triển.

Tắc kè săn mồi là game arcade chạy trên trình duyệt. Mỗi lượt bắt đầu với 45 giây và bốn con ruồi. Ruồi thường được 10 điểm, ruồi vàng được 30 điểm và đồng hồ cộng 5 giây. Điểm mở 10 cấp độ ngay trong lượt săn, các lượt cộng giờ được giới hạn ở 60 giây còn lại. Bắt nhầm ong trong phần săn thường trừ 5 giây và ngắt combo. Khi hoàn thành cấp 5 hoặc 9, đồng hồ tạm dừng qua 2 giây đóng băng, hiệu ứng nổ và 5 giây Mưa côn trùng. Từ cấp 3, ruồi thường và ruồi vàng có thể mang khiên, cần lần lượt hai và ba lần đánh trúng để bắt. Điểm thưởng cộng vào tổng điểm, mốc lên cấp tính theo điểm săn thường. Ong trong đợt mưa trừ tối đa 20 điểm thưởng của đợt. Vua ruồi xuất hiện ở cấp 10 và thưởng 150 điểm sau ba lần bắt trúng.

## Chơi trên máy

Cần Node.js 24 trở lên. Chạy `npm ci`, `npm start` và mở [BugGO](http://127.0.0.1:4173/). Chơi khách dùng kỷ lục cục bộ. Để đăng nhập Google và xếp hạng trực tuyến, làm theo [hướng dẫn cấu hình Supabase](supabase-setup.md).

- Bấm hoặc chạm cổng chào để mở cửa. Có thể dùng Tab để chọn cổng rồi nhấn Enter. [Cổng vườn xanh](http://127.0.0.1:4173/) là phương án mặc định. Mở [cổng gỗ](http://127.0.0.1:4173/?gate=wood) để xem phương án còn lại.
- Kéo để xoay góc nhìn, cuộn hoặc chụm ngón tay để thu phóng. Dùng phím mũi tên để chọn phòng và Enter để vào.
- Bấm hoặc chạm vào ruồi để săn. Màn chơi dùng toàn bộ cảnh 3D và tự điều chỉnh vùng săn khi xoay thiết bị.
- Dùng nút tạm dừng hoặc phím Esc. Trò chơi cũng tạm dừng khi chuyển tab.
- Khách có thể chơi và lưu kỷ lục trên trình duyệt. Đăng nhập bằng Google để lưu lượt chơi và tham gia bảng xếp hạng chung.
- Bảng xếp hạng theo tuần, theo tháng và toàn thời gian lấy điểm hợp lệ cao nhất của mỗi tài khoản theo luật tăng cấp. Lượt Classic và lượt thử nghiệm 60 giây vẫn xuất hiện trong lịch sử. Các kỳ tính theo giờ Việt Nam, tuần bắt đầu từ thứ Hai.

## Mã nguồn và dữ liệu

- `public/app.js` và `public/style.css` chứa điều hướng và các màn hình tài khoản.
- `public/game-original.js` là tệp `game.js` trong ZIP gốc, giữ nguyên từng byte. `public/classic.html`, `public/game.js` và `public/classic-bridge.js` tích hợp âm thanh, ghi thao tác và lưu kết quả xung quanh tệp này. Màn chơi 3D vẽ nhân vật và vùng săn trong cùng cảnh ngôi nhà. Các module trong `public/gameplay/` dùng chung luật tăng cấp giữa trình duyệt và máy chủ.
- `server.mjs`, `supabase-auth.mjs`, các module replay và `migrations/` xử lý Supabase Auth và PostgreSQL. Máy chủ phát lại thao tác để tính điểm và cấp độ. Lượt chơi đã xác thực được lưu một lần và cập nhật kỷ lục theo game.
- `public/assets` có sprite từ ZIP gốc và Nunito từ Google Fonts theo giấy phép SIL OFL. Các tệp WOFF2 có bộ ký tự tiếng Việt và được phục vụ từ chính máy chủ game.
- Bộ ảnh tạo bằng ImageGen theo mẫu `Splash_01.png` gồm logo BugGO nền trong suốt, ngôi nhà cây với chú bọ cam, tắc kè săn ruồi bên bồn rửa và nền phòng tắm 3D dựng theo bố cục gốc.
- Trang chủ dùng Three.js, OrbitControls, raycasting và GSAP để xem và chọn phòng. Cấu hình phòng và góc camera nằm trong `public/house/`. Canvas phủ kín viewport. HUD nổi chứa âm thanh, bảng xếp hạng, tài khoản, cài đặt và nút về toàn cảnh. Chuyển động môi trường có thể tắt trong cài đặt và tự tắt theo chế độ giảm chuyển động của thiết bị.

## Âm thanh
Nhạc nền và nhạc Bonus được sáng tác riêng cho BugGO. Chạy `node scripts/build-audio.mjs` để dựng lại các bản WAV từ phần phối khí trong mã nguồn. Game dùng chung nút âm thanh ở trang chủ và lưu lựa chọn vào trình duyệt.

## Dựng lại mô hình 3D

Chạy `npm ci` rồi `npm run build:house` để xuất mô hình GLB, bản nén gzip và thư viện hiển thị. Mô hình được tạo bằng `scripts/build-house-model.mjs` và `scripts/house-art.mjs`. Cổng, đường mòn và các nhân vật ở lối vào nằm trong `scripts/welcome-art.mjs`. Tài nguyên đã dựng được phục vụ bởi `npm start`. Máy chủ gửi bản nén GLB cho trình duyệt hỗ trợ gzip.

## Đăng nhập và triển khai

[Hướng dẫn Google Cloud Console, Supabase, Vercel và kiểm thử thủ công](supabase-setup.md). [Migration lưu hồ sơ và RLS](migrations/004-supabase.sql). [Mẫu biến môi trường](.env.example).

Chạy npm test để kiểm tra gameplay, API, PKCE, phiên đăng nhập, xếp hạng, lưu điểm và RLS. Kiểm thử dùng dữ liệu thử nghiệm riêng và không kết nối môi trường production.
