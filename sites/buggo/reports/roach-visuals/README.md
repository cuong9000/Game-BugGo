# Gián sinh tồn — nâng cấp Cozy Low-poly3D và sửa chuyển đoạn

Ngày:2026-12-11. Triển khai local, không deploy, không migration hoặc ghi dữ liệu người chơi lên production.

## Cơ chế được bảo toàn

Đã đọc engine, cấu hình, input, collision, score, replay, vòng đời và hướng dẫn dự án trước khi sửa. Giữ nguyên runner-v3: ba làn, thời gian chuyển làn, nhảy/trượt/Dash, tốc độ, hitbox,3mạng/miễn thương, hướng dẫn, thưởng/phạt, combo, sinh vật cản, tiến hóa, pause/retry/exit và lưu điểm.

Bài kiểm thử SHA256 đối chiếu `runner-engine.js`, `runner-config.js`, `runner-engine-v2.js`, `server.mjs`, `early-exit-replay.mjs` với manifest của bản gameplay vừa hoàn thiện. Các file này không đổi trong lần nâng cấp hình ảnh. Các thay đổi backend hiện có trên working tree là của task trước, không thuộc task này.

## Nguyên nhân và cách sửa

1. **Đường chạy nhảy vị trí trong vùng nhìn:** code cũ dùng cùng `distance %12` cho tất cả8đoạn. Khi số dư về0, cả8slot bị kéo lùi12đơn vị; đạo cụ và màu theo chỉ số slot không còn bám đoạn đường logic. Benchmark tái hiện220lần nhảy đạo cụ đang nhìn thấy trong44lần nối đoạn. Đây là lỗi liên tục hình ảnh có bằng chứng, ngay cả khi FPS vẫn cao.
2. **Tài nguyên hiển thị chưa được chuẩn bị hết:** material nền chỉ tạo khi lần đầu vào khu vực; instance attributes/mẫu vật phẩm hiếm có thể phải upload lần đầu khi xuất hiện. Không có bằng chứng bản cũ tạo/dispose geometry hàng loạt mỗi seam; không gán nhầm nguyên nhân này cho source cũ.
3. **Trong quá trình dựng cảnh mới:** số draw call tăng quá mức ở lượt thử đầu. Đã gộp mesh theo geometry + màu từng instance, dùng chung instance matrix/color buffer giữa các slot giống nhau, đóng băng transform tĩnh và chuẩn bị buffer/material trước lượt chơi. Số đo thử đầu giữ tại `iteration-1-desktop.json`, không dùng làm baseline để phóng đại mức cải thiện.

Hiện tại có12đoạn logic. Một đoạn chỉ được tái sử dụng khi đã ra sau camera24đơn vị; đoạn mới được bố trí hơn100đơn vị phía trước, ngoài vùng chơi nhìn thấy. Các đoạn còn lại tiến liên tục đúng bằng khoảng cách gameplay. Không thêm/xóa đối tượng, tạo geometry/material hay dispose GPU trong vòng lặp chuyển đoạn. Geometry/material/instance buffers chỉ giải phóng khi thoát game, theo ownership.

Tái sử dụng render session đang có; Gián dùng contact-shadow mesh và tắt riêng shadow-map pass thừa. Tùy chọn mới `shadows:false` không đổi mặc định các game khác. Khi thoát, session khôi phục fog/ánh sáng/DPR/camera-shadow và giữ nguyên shadow target đang thuộc House, không dispose tài nguyên dùng chung đó.

## Hình ảnh và hiệu ứng

- Bếp pastel, phòng khách có sofa/đèn/gối, nhà kho có kệ/hộp, khu bồn rửa. Vẫn theo nhịp250m hiện có; không đổi cấu hình sinh vật cản. Màu nền hòa trong24m, màu ánh sáng nội suy theo delta time; camera bám làn mượt, thích ứng portrait/landscape.
- Gián có vỏ LatheGeometry, hai cánh lưng, râu TubeGeometry, mắt và chân có khớp. Animation chạy, nghiêng/chuyển làn, nhảy, trượt, phản ứng trúng đòn, cúi đầu khi kết thúc. Không kéo lệch tọa độ gameplay của nhân vật.
- Bảy collision-kind cũ giữ nguyên: dép, vợt ngang cho `beam`, bình xịt thấp cho `broom`, bẫy dính cho `gap`, nước, hộp rơi và bàn tay cầm dép. Vợt vẫn cần trượt; bình xịt vẫn dùng luật nhảy/Dash của vật cản thấp. Tên hướng dẫn/kết quả chỉ đổi để khớp skin mới. Không thêm projectile, slow, sát thương hay luật va chạm mới.
- Chiều cao vật cản thấp kiểm tra với ngưỡng nhảy hiện có. Vị trí làn và điểm chạm3D lấy trực tiếp từ `lane`, `distance`, `x`, `y`; dấu chân/bóng/cảnh báo nằm tại đúng mặt đường. Hộp rơi hạ xuống trước điểm va chạm.
- Pool20vật cản,32vật phẩm và tối đa32particle; chế độ thấp16particle. Bụi chạy, vệt Dash, tia va chạm, hạt nhặt đồ và phản ứng kết thúc đều dùng Three.js. Không thêm renderer, RAF, texture tải ngoài hoặc thư viện VFX.
- Giữ HUD/nút/popup BugGO. Chế độ thấp tự bật cho cảm ứng/thiết bị ít tài nguyên; có thể tự hạ tiếp khi nhiều frame chậm. DPR cap0.85(thấp),1.15(thường), trong ngân sách1.8triệu pixel. Có hỗ trợ prefers-reduced-motion. Chỉ giải phóng instance attributes/geometry/material riêng của lượt mount khi thoát.

## Đo trước/sau thực tế

Chrome headless trên cùng máy, desktop1440×900/mobile giả lập390×844, seed1234. Engine được chạy đúng tới300giây mô phỏng để đạt tốc độ17.6; sau đó đo30giây chạy/render thực tế. Bộ lái thử chọn làn an toàn qua API command, không sửa physics hoặc score. Mỗi lượt qua44seam. Các phép đo chạy tuần tự, không chạy test nặng song song.

| Chỉ số | Desktop trước → sau | Mobile giả lập trước → sau |
|---|---:|---:|
| FPS trung bình |74.99 →74.98 |74.99 →75.01 |
| Frame time p95 |13.5 →13.5ms |13.5 →13.5ms |
| Frame time p95 sát seam |13.5 →13.4ms |13.5 →13.5ms |
| CPU callback game p95 sát seam |1.2 →1.0ms |1.3 →1.0ms |
| Draw calls p95 |183 →149 |178 →140 |
| Đạo cụ nhảy vị trí trong vùng nhìn |220 →0 |220 →0 |
| Frame>25ms |0 →0 |0 →0 |
| Frame dài nhất toàn lượt |14.8 →14.2ms |14.2 →13.9ms |

Không tái hiện CPU/GPU stall lớn ở bản cũ trên máy này, vì vậy không tuyên bố FPS tăng mạnh. Cải thiện chính là loại bỏ bước nhảy hình, giảm draw call và giữ frame budget dù cảnh nhiều chi tiết hơn. CPU ở bảng chỉ đo callback gameplay/render preparation, không phải GPU timer. `renderer.info` là số tài nguyên, không phải dung lượng VRAM. Không coi mobile emulation là benchmark điện thoại thật.

Raw per-frame data, cấu hình và ảnh: `before-desktop.json`, `after-desktop.json`, `before-mobile.json`, `after-mobile.json` và PNG cùng tên. Bản trước được snapshot trong `before-source/` để tái chạy mà không rollback workspace. Một số lượt thử trung gian từng có frame chậm; bảng dùng các lượt cuối trên bản prewarm hoàn chỉnh.

## Kiểm thử và giới hạn

- `npm test`:374/374 PASS,0fail/skip; `tests.txt`. Bao gồm bất biến engine/backend, tính liên tục hàng chục nghìn bước, buffer sharing/ownership, kích thước hazard so với jump, auto quality, renderer restore và hồi quy các game khác.
- Build bằng esbuild entry `public/cockroach/game.js` PASS; không regenerate asset House không liên quan. Manifest/hash/bundle size tại `build.json`.
- `node scripts/qa-roach-visuals.mjs`: desktop/mobile bàn phím và CDP touch-swipe; nhặt vật phẩm; collision fixture qua engine thật và Hit Flash; Game Over/retry; pause/resume/cancel exit/save exit; resize desktop/tablet/mobile/landscape; low-quality DPR;7vòng vào/thoát mỗi viewport. Bằng chứng cuối tại `browser-results.json`.
- Sau warm caching, số canvas luôn1; geometry/texture sau thoát ổn định qua các vòng. Không JS/WebGL error hoặc document overflow, không gửi điểm khách. Lượt tutorial bàn phím đầu27giây giữ3mạng. Các cảnh muộn dùng engine tick/safe-lane driver để kiểm tra, không phải đánh giá khả năng của người chơi mới.
- Ảnh `after-desktop.png`, `after-mobile.png`; `desktop/mobile-table` là phòng khách, `-shelves` là nhà kho, `-sink` là bồn rửa; `-hit`, `-result`, `low-*` ghi các trạng thái tương ứng.

Chưa đo trên điện thoại vật lý, chưa stress nhiều giờ hoặc xác thực ghi điểm bằng tài khoản Google thật trong task đồ họa này. Các lượt API regression dùng database fixture; không ghi vào Supabase production. Không tuyên bố bảo đảm FPS trên mọi thiết bị.

## File thuộc lần thay đổi này

- `public/cockroach/game.js`: tích hợp ring pool, camera/actor/VFX/quality/warmup; giữ input và save lifecycle.
- `public/cockroach/runner-art.js`: model, scenery, instancing/buffer cache và ownership.
- `public/cockroach/runner-world.js`: cấu hình hiển thị, logical track pool và adaptive quality.
- `public/house/map-render-session.js`: tùy chọn shadow opt-out, mặc định tương thích ngược và bảo toàn House-owned map.
- `test/roach-visuals.test.mjs`, `test/map-render-session.test.mjs`.
- `scripts/bench-roach-visuals.mjs`, `scripts/qa-roach-visuals.mjs`.
- `docs/TASKS.md`, `docs/CHANGELOG.md`, `docs/games/03-cockroach-survival.md`, báo cáo/bằng chứng trong thư mục này.

Chạy local: `npm start`, mở http://127.0.0.1:4173/ và chọn Gián sinh tồn. Không cần đổi biến môi trường hoặc database.
