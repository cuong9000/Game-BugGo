# Cheese Combat Racing — vòng đầu dễ tiếp cận

Ngày2026-12-11. Thực hiện trực tiếp game Chuột trộm phô mai, không tạo demo/game riêng. Giữ6tay đua và5vòng. Local only, không deploy hoặc ghi dữ liệu production.

## Audit và nguyên nhân

- `engine.js`: khung race/checkpoint/điểm/thu gom/kết quả. `combat-racing.js`: lái thực tế, AI, vật phẩm, drift/Turbo/trick, combat và replay. `track-layout.js`: cùng một đường lấy mẫu cho mesh/collider/xe/camera/minimap. `game.js`: input, camera/render lifecycle, UI và lưu điểm. Camera/HUD/art/track/VFX được tách thành module riêng, đã tái sử dụng.
- Lái cũ giữ world heading; cua thay đổi nhưng xe không đổi heading nếu không có steer. Người mới không đánh lái liên tục sẽ chạm rào; rào chỉ clamp lane và giảm tốc nhưng không giải phóng hướng kẹt. Camera còn nhìn theo heading đó và dịch ngang đột ngột khi chạm envelope đạo cụ.
- Thông báo gameplay bị CSS ẩn. Nút Drift/Nitro bị ẩn dù còn phím; Trick sáng cả khi cửa sổ hợp lệ đã qua. Phô mai và18box của các vòng khác được vẽ chồng tại cùng tọa độ track; box cũ chỉ trải tới vòng3. Phô mai phân tán, có giới hạn cargo nên người mới khó nạp10energy ngay vòng1. Chưa có mèo thực tế hoặc tóm tắt điểm rõ ràng.

## Gameplay hiện tại

| Nội dung | Thay đổi |
|---|---|
| Tự lái cơ bản |Tangent của racing line dẫn hướng cong. Trái/phải điều khiển lateral velocity thật, không khóa vào một làn cố định |
| Gia tốc |4.6 thay7.2; tốc độ tối đa11.5 giữ nguyên, AI/player dùng cùng công thức tốc độ cơ bản |
| Lái ngang |2.7units/s, khi drift2.1; nội suy grip7; góc nghiêng/yaw giới hạn±0.3rad |
| Chạm rào |Chậm tối đa2.8 trong0.7s, đẩy vào trong0.45unit; cooldown0.8s. Biên đường vẫn giữ cap60% tốc độ tối đa |
| Kẹt |Không tiến thêm0.1unit trong4s khi đang cố chạy tới thì về tâm tại **cùng progress**, hướng phía trước. Không tặng vòng/checkpoint |
| Reverse |S/↓/Lùi vẫn giảm tốc rồi lùi; thả tự chạy tới. Không ép hồi xe khi người chơi cố lùi |
| Vòng đầu |14miếng nhỏ ở giữa, mỗi miếng5điểm chờ giao/+1energy. Đủ10 dùng Q/nút Turbo: tăng tốc3s và khiên3s |
| Hộp vật phẩm |18box được phân bổ cả5vòng, ít nhất3box/vòng; box đầu ở12% vòng1. E và chạm cùng command |
| Drift/Nitro |Giữ Space/nút Drift + lái, thả để nhận boost/nạp Nitro. Shift/nút Nitro dùng cùng logic cũ |
| Trick |F/nút Trick chỉ sáng khi jump>0.2, đúng cửa sổ command. Ramp lấy mẫu từ đường đua; lần trick đầu tại73% vòng1 |
| Mèo |Cảnh báo1.5s tại lane cố định; đổi bên có đường thoát. Ba lần ở40% vòng1/3/5, mỗi lần ngắn4.5s gồm báo trước. Không thêm địch dày đặc |
| AI |Trong vòng1, xe cách trên7units giảm nhịp tạm thời70% max; không teleport và không nâng max. Các vòng sau bỏ trợ giúp, sweeper được kích hoạt từ vòng2; giữ vật phẩm AI |

Cuộc đua hiện chỉ khoảng40–55giây mô phỏng ở các lượt kiểm tra cơ bản, nên giữ đủ5vòng, không thêm lựa chọn3vòng hoặc cắt track không cần thiết. Luật tính hạng vẫn là **thứ tự về đích**, không xếp lại bằng phô mai. Điểm kết quả vẫn theo công thức cũ: thưởng hạng + giá trị phô mai còn mang về + điểm drift +100giao nguyên vẹn nếu đủ điều kiện. Tooltip/giới thiệu2–3câu, nhắc trong trận và kết quả giải thích rõ các khoản này.

## Camera, hình ảnh và hiệu năng

- Giữ spring camera, nhìn trước theo track thay vì hướng xoay lệch khi drift. Không đẩy camera đột ngột quanh đồ bếp; đạo cụ che xe/đường trước được làm mờ rồi khôi phục.
- `race-occlusion.js` chuẩn bị AABB/attribute/material một lần cho mesh và từng instance. Kiểm tra hai tia đến xe/đường trước, nội suy fade; screen-door dither giữ depth ordering và tránh overdraw/sorting cả batch. Không ẩn toàn bộ nhà bếp hoặc mặt đường. Geometry/material gốc được phục hồi trước khi dispose lớp fade riêng.
- Model mèo và vòng cảnh báo tạo sẵn. Phô mai/box chỉ hiển thị trong cửa sổ progress phía trước xe, không chồng các vòng. Thêm hang bên cạnh đích/biển về hang; HUD vẫn dùng theme kem/nâu/vàng BugGO.
- Giữ minimap6xe và highlight người chơi, thêm khoảng cách tới xe phía trước. Nút dùng được/không dùng được phân biệt rõ; Drift/Nitro được mở lại trên touch để tương đương bàn phím. Giữ Home/Pause và popup chung.
- Tái sử dụng renderer/scene, pool VFX sẵn có. Dùng contact shadows thay pass shadow-map động tốn chi phí; khi về House vẫn phục hồi renderer. Cảm ứng dùng low particle/DPR từ đầu; nếu trên12/120frame kéo dài>22ms thì hạ chất lượng, không tăng giảm liên tục. Không thêm library/renderer/RAF gameplay.

## Bảo toàn thành tích

- Đóng băng source cũ thành `combat-racing-v2.js`; manifest xác nhận khớp commit5ab3345 sau chuẩn hóa newline. Base engine/speed/track sampling lịch sử không bị sửa.
- Lượt mới dùng `cheese-racing-v3`, full/early-exit replay đúng engine. V2 vẫn nhận và kiểm tra được. Cùng nhóm leaderboard v2 để giữ thành tích/account cũ, một entry tốt nhất mỗi tài khoản, không rewrite điểm đã lưu, không migration SQL. `public/app.js` không đổi.
- API fixture xác minh cả hai engine, kết quả chung, điểm giả bị bỏ qua, lỗi trace bị từ chối. Các bài kiểm thử điều khiển cũ vẫn chạy trên engine đóng băng; bộ test assist riêng kiểm tra luật mới.
- Các thay đổi Ant/Roach chưa commit được giữ nguyên. Trong task này chỉ thêm binding Mouse vào server/early-exit và cập nhật import rules phù hợp của test/script. Không sửa gameplay game khác.

## Kiểm chứng

- `npm test`: **391/391 PASS**,0fail/skip; `tests.txt`.
- Scoped esbuild entry `public/mouse/game.js`:PASS; bundle size/hash/legacy comparison tại `build.json`. Không regenerate asset House hoặc thay dependency.
-64seed không cần đánh lái liên tục vẫn hoàn thành5vòng; vòng1 đủ10energy. Test thêm trái/phải/nhả lái, rào và tốc độ thực, stuck recovery không tăng checkpoint, đi lùi không đếm vòng trùng, cấp drift/Nitro/Turbo/trick, cảnh báo mèo/né đúng hạn, pause/retry và cơ hội vượt thật nhờ Turbo.
- Test shader/occlusion cả Mesh và InstancedMesh: fade đúng instance, khôi phục opacity và trả tài nguyên gốc; camera hữu hạn/đúng footprint và track đóng kín, lane width/height và grid không chồng.
- `node scripts/qa-cheese-assist.mjs`: **trận đầy đủ chạy theo thời gian thật**, desktop1440×900/mobile giả lập390×844. Không tua progress hoặc sửa speed/HP. Dùng keyboard và CDP touch đa điểm để E/item, Q/Turbo, F/Trick, Drift+láiphải, Nitro; cố ý đập rào, gặp/né mèo, pause/resume, về đích đủ5vòng, đối chiếu trace thật bằng replay Node, đua lại và4vòng vào/thoát mỗi viewport.
- `desktop-round.json`/`mobile-round.json` lưu trace, seed, kết quả và mẫu frame. `browser-results.json` lưu kết quả cuối, error/resource counts. Ảnh `desktop/mobile-start`, `-cat`, `-barrier`, `-result`.
- Qua warm caching, canvas luôn1, tài nguyên sau thoát giữ ổn định. Không pageerror/WebGL shader error hoặc POST điểm khách. Guest simulation không được ghi bảng xếp hạng production.

### Số đo và giới hạn

Thông số FPS/p95/max chính xác nằm trong `browser-results.json`. Đây là rAF của toàn trận tự động, có thao tác chụp ảnh/điều khiển; không phải GPU timestamp hay benchmark điện thoại vật lý. Không nói “không có frame chậm” khi max cho thấy có frame dài. Các lượt thử trung gian giữ tại `browser-before-dither.json`; không lấy số trung gian làm kết quả bản cuối.

Máy thử có thể đạt hơn60FPS trung bình, nhưng vẫn có frame chậm rải rác khi chụp ảnh/cảnh phức tạp. Chất lượng tự hạ để ưu tiên đọc đường. Chưa benchmark30phút trên điện thoại yếu, chưa có novice usability study hoặc ghi điểm bằng tài khoản Google thật. Rank thấp trong kịch bản QA là do cố ý drift/đập rào để thử, không được dùng làm đánh giá cân bằng AI.

## File thay đổi

- `public/mouse/combat-racing.js`, thêm `combat-racing-v2.js`, `race-accessibility.js`.
- `public/mouse/game.js`, `game.css`, `racing-camera.js`, thêm `race-occlusion.js`.
- `public/mouse/race-hud.js`, `combat-visuals.js`, `kitchen-track.js`.
- `server.mjs`, `early-exit-replay.mjs`, `scripts/check-online-games.mjs` (binding/rules Mouse).
- `test/cheese-assist.test.mjs`, `test/race-occlusion.test.mjs`, `test/combat-racing.test.mjs`, `test/racing-visual-overhaul.test.mjs`, `test/api.test.mjs`, `test/early-exit.test.mjs`.
- `scripts/qa-cheese-assist.mjs`, `docs/TASKS.md`, `docs/CHANGELOG.md`, `docs/games/06-cheese-heist.md` và evidence trong thư mục này.

Chạy `npm start` tại `sites/buggo`, mở http://127.0.0.1:4173/ và chọn Chuột trộm phô mai. Cần khởi động lại Node sau khi đổi rules/replay để server và client cùng phiên bản. Không cần chỉnh `.env` hoặc Supabase. Không deploy production trong task này.
