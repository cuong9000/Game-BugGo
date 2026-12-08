# Bảng xếp hạng Nhện giăng tơ — 2026-12-08

## Hành vi

- Số màn hoàn thành là thông tin chính bên phải: icon cờ trước số, ví dụ cờ + 3, đậm và xanh BugGO. Không hiển thị chữ màn hoặc /50.
- Số sao ở dưới tên người chơi, icon sao sau số, ví dụ 9 + icon sao. Không hiển thị chữ sao hoặc /150.
- Không hiển thị Perfect Web; chỉ số này vẫn không tham gia xếp hạng.
- Các game khác hiển thị số điểm + icon sao, bỏ nhãn điểm trong phần chữ nhìn thấy. Nhãn cho trình đọc màn hình vẫn mô tả rõ ý nghĩa.
- Avatar, tên, vị trí, nhãn Bạn, tab game và giao diện các game khác được giữ nguyên.

## SQL và dữ liệu Supabase

server.mjs gọi spiderLeaderboardQuery() trong spider-leaderboard.mjs chỉ khi game_id và rules đều đúng của Nhện. PostgreSQL thực hiện tổng hợp và ROW_NUMBER trực tiếp trên bảng scores/rounds/users; frontend không tính hoặc sắp xếp thành tích.

1. Chỉ nhận màn 1–50, 1–3 sao và round thuộc đúng game/rules.
2. MAX(score) theo (user_id, level) là thành tích tốt nhất của một màn.
3. COUNT các màn duy nhất là số màn hoàn thành; SUM sao tốt nhất là tổng sao.
4. Thời điểm đạt thành tích hiện tại = MAX của thời điểm đầu tiên đạt số sao tốt nhất ở mỗi màn. Chơi lại bằng/thấp hơn không làm trễ mốc này.
5. Xếp theo số màn giảm dần → sao giảm dần → thời điểm trên tăng dần. ID chỉ là khóa ổn định khi cả ba tiêu chí trùng tuyệt đối.

Lịch sử lượt chơi đã được server replay xác minh vẫn giữ để kiểm toán và chống gửi trùng. Lượt chơi lại không tạo thêm một màn trong thành tích; sao thấp hơn không thay được sao tốt nhất. Không xóa dữ liệu hoặc ghi đè kết quả cũ.

Không cần migration hoặc quyền RLS mới: dùng schema hiện có, gồm cột perfect từ migration 010. Runtime Supabase tiếp tục dùng role backend; không cấp trình duyệt quyền ghi điểm. Không có thay đổi database production trong hạng mục này; truy vấn xác minh trên Supabase thật chỉ đọc.

## File thay đổi

- spider-leaderboard.mjs: truy vấn PostgreSQL riêng của Nhện.
- server.mjs: chọn truy vấn đó cho leaderboard Nhện, giữ nguyên nhánh các game khác.
- public/spider/leaderboard-row.js: markup riêng, escape tên và giữ nhãn Bạn.
- public/app.js: dùng component riêng khi chọn Nhện.
- public/style.css: typography và responsive chỉ trong .ranking-row--spider.
- test/spider-leaderboard.test.mjs: dữ liệu PostgreSQL test và API, thứ tự xếp hạng, lặp màn/nâng sao, timestamp, cách ly game và markup.
- scripts/qa-spider-leaderboard.mjs: kiểm tra trang/popup bằng dữ liệu thật.

## Kết quả kiểm thử

- npm test: **201/201 PASS**.
- npm run build:house: **PASS**.
- Truy vấn mới chạy thành công trên Supabase PostgreSQL đang cấu hình trong .env, chỉ đọc dữ liệu.
- Trang leaderboard và popup: Chrome 1440px/390px/320px PASS; sáu tab, dòng sao không bị ẩn, font đậm/xanh và không horizontal overflow.
- Ảnh và JSON: reports/spider-leaderboard/.
- Các thành tích dùng để kiểm tra thứ tự phức tạp là fixture trong PostgreSQL test riêng; không đưa vào source UI hoặc database production.

Lưu ý môi trường QA: truy vấn high_scores của các game khác trên database local cấu hình có lần timeout, trong khi endpoint production của chúng vẫn trả 200. Browser QA chuyển tiếp request các tab khác đến API production thật; request Nhện vẫn qua backend local và Supabase thật, không mock thành tích. Nhánh xếp hạng các game khác không được sửa để xử lý vấn đề môi trường này.

Phát hành Git/Vercel theo yêu cầu Product Owner để production dùng SQL/UI mới. Không có bước migration hay thay đổi quyền database khi phát hành.
