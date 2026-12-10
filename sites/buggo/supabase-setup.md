# BugGO · Cấu hình đăng nhập Google và bảng xếp hạng

Tích hợp dùng Google qua Supabase Auth với PKCE. Node đổi mã OAuth tại Supabase, kiểm tra danh tính Google và lưu hồ sơ vào PostgreSQL. Cookie phiên BugGO có hiệu lực 14 ngày. Trình duyệt nhận tên, ảnh đại diện và dữ liệu công khai của bảng xếp hạng.

## 1. Google Cloud Console

1. Chọn Google Cloud Project và mở **Google Auth Platform**. Điền Branding, Audience và thông tin liên hệ. Chọn **External** nếu phục vụ người chơi bên ngoài tổ chức. Trong thời gian Testing, thêm email tài khoản dùng để thử.
2. Tạo OAuth client loại **Web application**. Ở **Authorized redirect URIs**, nhập URL callback được hiển thị tại **Supabase Dashboard → Authentication → Sign In / Providers → Google**. URL mặc định có dạng `https://<project-ref>.supabase.co/auth/v1/callback`.
3. Nhập Google Client ID và Client Secret vào provider Google trong Supabase, rồi bật provider. Dùng scope `openid`, `profile` và `email`. BugGO chỉ lấy mã định danh, tên và avatar cho hồ sơ. Client Secret thuộc cấu hình provider của Supabase.

[Tài liệu chính thức Supabase về Google Login](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)

## 2. Supabase Auth và PostgreSQL

1. Trong **Authentication → URL Configuration**, đặt **Site URL** là origin production. Thêm đúng các URL callback của BugGO vào **Redirect URLs**. Ví dụ `http://127.0.0.1:4173/api/auth/google/callback` và `https://game-bug-go.vercel.app/api/auth/google/callback`. Nếu dùng `localhost` thay vì `127.0.0.1`, thêm mục tương ứng và đặt cùng host trong `BUGGO_ORIGIN`.
2. Với database mới, chạy lần lượt [003-postgres.sql](migrations/003-postgres.sql) và [004-supabase.sql](migrations/004-supabase.sql) trong **SQL Editor** bằng tài khoản quản trị database. Nếu chuyển từ PostgreSQL đang dùng, import dữ liệu bảng BugGO và giữ nguyên ID/sequence trước khi chạy 004. Migration 004 liên kết các tài khoản cũ qua Google subject, bảo toàn lịch sử và dựng lại bảng kỷ lục. Cấp độ và thời lượng của lượt cũ có thể trống vì dữ liệu trước đây không lưu hai giá trị đó.
3. Tạo tài khoản database chuyên dùng cho máy chủ, đặt mật khẩu riêng và cho nó thừa hưởng nhóm do migration tạo.

```sql
CREATE ROLE buggo_runtime LOGIN INHERIT PASSWORD '<mật khẩu đặt riêng>';
GRANT buggo_backend TO buggo_runtime;
```

4. Trong **Connect**, lấy URL **Transaction pooler** của Supavisor và thay người dùng bằng `buggo_runtime.<project-ref>`, mật khẩu bằng mật khẩu của role (mã hóa các ký tự đặc biệt khi đặt trong URL). Runtime đã tắt prepared statement. Nếu pooler dùng CA riêng, đặt `SUPABASE_DB_CA` là nội dung PEM từ nhà cung cấp. Máy chủ xác minh chứng thư TLS.
5. Trong **Project Settings → API Keys**, lấy key **Publishable** bắt đầu bằng `sb_publishable_`. Các bảng ứng dụng đều bật RLS. Quyền ghi điểm thuộc role backend. Bảng xếp hạng được đọc qua API BugGO và chỉ trả thông tin công khai cần hiển thị.

[Tài liệu redirect URL](https://supabase.com/docs/guides/auth/redirect-urls) · [Kết nối PostgreSQL/Supavisor](https://supabase.com/docs/guides/database/connecting-to-postgres) · [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)

## 3. Localhost

Trong `sites/buggo`, sao chép [.env.example](.env.example) thành `.env` và đặt các giá trị sau.

| Tên | Giá trị |
| --- | --- |
| `BUGGO_ORIGIN` | Origin truy cập local, ví dụ `http://127.0.0.1:4173`. |
| `SUPABASE_URL` | URL dự án Supabase. |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key của cùng dự án. |
| `SUPABASE_DB_URL` | URL PostgreSQL pooler của `buggo_runtime`. |
| `SUPABASE_DB_CA` | PEM nếu cần CA riêng. |

```powershell
npm ci
npm test
npm start
```

Mở [BugGO local](http://127.0.0.1:4173/), qua cổng rồi bấm **Tài khoản → Đăng nhập với Google**. Hệ thống đọc `.env` khi khởi động. Nếu thiếu cấu hình online, lượt khách vẫn chạy và giữ kỷ lục tại trình duyệt. Bảng xếp hạng thông báo chưa cấu hình trong trạng thái này.

## 4. Vercel

1. Đặt **Root Directory** thành `sites/buggo`. Chọn Node.js 24.x. `vercel.json` chứa cấu hình build và API rewrite.
2. Vào **Settings → Environment Variables**. Đặt cùng các biến server như local, với `BUGGO_ORIGIN` là origin HTTPS thật của deployment. Tách giá trị Preview và Production khi các môi trường dùng domain khác nhau, và thêm từng callback đúng địa chỉ trong Supabase.
3. Build hoặc redeploy sau khi lưu biến. Chạy migration trước khi bật lưu điểm. Đăng nhập bằng một tài khoản kiểm thử, chơi hết một lượt và mở bảng xếp hạng từ trình duyệt thứ hai. Kiểm tra lại việc đăng xuất và lượt khách.

[Tài liệu thiết lập biến môi trường Vercel](https://vercel.com/docs/environment-variables) · [Tài liệu cấu hình build Vercel](https://vercel.com/docs/builds/configure-a-build)

## 5. Điểm số và dữ liệu công khai

Riêng Nhện giăng tơ: SQL trên Supabase đếm màn hoàn thành duy nhất, cộng sao tốt nhất mỗi màn và xếp theo màn → sao → thời điểm đạt thành tích. Chơi lại không cộng trùng hoặc giảm sao. Perfect Web chỉ để hiển thị. Không cần migration mới ngoài schema Nhện hiện có (010); chi tiết tại [spider-leaderboard.md](docs/spider-leaderboard.md).

- Lượt xếp hạng gắn với tài khoản đăng nhập khi bắt đầu và khi gửi kết quả. Khách vẫn chơi được và chỉ lưu kỷ lục cục bộ.
- Server tự tính điểm, cấp độ và thời lượng từ lượt phát lại. Kết quả hợp lệ được ghi một lần theo mã lượt cùng thời điểm server xác nhận, rồi cập nhật kỷ lục trong cùng câu lệnh PostgreSQL. Bảng tuần, tháng và mọi thời gian đều lấy điểm cao nhất mỗi người chơi, theo kỳ giờ Việt Nam.
- Tên và avatar xuất hiện công khai khi tài khoản có lượt đã lưu. Thông báo này nằm ngay cạnh nút Google. Email, mã OAuth và token nhà cung cấp không xuất hiện trong API công khai.
- Phát lại bảo vệ việc sửa trực tiếp trường điểm và ghi trực tiếp qua Data API. Trình duyệt vẫn là nguồn của thao tác chơi, nên phát lại không phân biệt được thao tác của bot với thao tác của người.

## 6. Kiểm thử bàn giao

### Lưu lượt đang dở (migration012)

Áp dụng `migrations/012-early-exit.sql` bằng tài khoản quản trị, không dùng tài khoản runtime. Migration gồm cột `scores.completed`, quyền UPDATE giới hạn theo cột cho `buggo_backend`, và RLS chỉ cho sửa lượt chưa hoàn thành. Không cấp UPDATE cho `anon`/`authenticated`, không cấp quyền đổi user_id/round_id. Chỉ thêm cột mà thiếu phần cấp quyền sẽ làm câu upsert lỗi permission denied.

Ngày2026-12-10 đã áp dụng trên dự án BugGO thực tế;26 bản ghi cũ được giữ nguyên. Sau migration cần restart/redeploy ứng dụng để làm mới cache schema. Xác minh quyền thực tế bằng `reports/exit-confirm/verify-runtime-upsert.mjs` (EXPLAIN không ANALYZE, không ghi điểm). Chi tiết và giới hạn kiểm thử: `reports/exit-confirm/GIT_AND_HOSTED_STATUS.md`.

Đăng nhập CLI bằng `npx supabase login`; hoàn tất xác thực trực tiếp trong trình duyệt/terminal, không gửi mã hoặc token vào chat/Git. [Tài liệu Supabase CLI login](https://supabase.com/docs/reference/cli/supabase-login).

- 25 bài test tự động cho replay, tác vụ API, phiên đăng nhập, migration và quyền RLS. Kiểm thử migration với dữ liệu tài khoản cũ và điểm đã lưu, rồi đăng nhập trên hai phiên trình duyệt.
- Chrome desktop và mobile mô phỏng đã kiểm tra vị trí nút Google, giữ phiên sau reload, ghi điểm khi Game Over, loại lượt khách, hiển thị avatar từ bảng xếp hạng và đăng xuất.
- OAuth và database trong kiểm thử là fixture riêng, chỉ dùng khi chạy test. Kiểm thử với tài khoản Google thật và Supabase/Vercel thật cần các cấu hình ở trên.
