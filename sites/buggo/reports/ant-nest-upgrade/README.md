# Kiến vận chuyển — Xây tổ kiến trong120giây

Ngày2026-12-11. Sửa trực tiếp mini game hiện có, giữ gameId `ant-colony` và đường vào game. Không tạo game mới, không deploy hoặc ghi dữ liệu production.

## Audit trước khi sửa

Game tách thành `engine.js` (mô phỏng30tick/s và replay), `game.js` (input/UI/Three.js/lifecycle), `scene-art.js` (asset thủ tục), `game.css`; dùng renderer House, HUD/popup/audio và save-before-exit chung.

Nguyên nhân tìm được:

- `hazard()` cũ chọn ngay tọa độ kiến đầu đàn với xác suất65%, kể cả trong tổ; cứ7giây sinh nguy hiểm, không có giai đoạn học hoặc vùng trú an toàn. Mô phỏng seed123 đứng yên tại tổ mất3mạng ở22.5667s,0điểm. Đây là kết quả Node engine cũ, không phải một phiên chơi người thật.
- Không hồi sinh về tổ khi trúng đòn, chỉ giữ nguyên vị trí với miễn thương2.5s; không có bảo vệ giao hàng.
- Path chỉ tránh vật cản tĩnh. Enemy kind1/3 còn di chuyển tâm sau khi cảnh báo; vòng đỏ co giãn90–100% bán kính thật nên có lúc người chơi ở ngoài hình vẫn thuộc vùng sát thương.
- Handler chạm sàn gọi biến `floor` không được khai báo. Đây là lỗi trực tiếp làm click/touch không di chuyển và phát sinh ReferenceError. Đã nối raycaster tới đúng floor mesh của scene-art.
- Sàn hiển thị rộng25đơn vị trong khi lệnh replay giới hạn tọa độ±12 và vùng đi bộ hẹp hơn. Tọa độ click sàn nay được chặn trong±11.3; click vật cản/đích không hợp lệ dừng mục tiêu cũ và báo bị chặn thay vì im lặng hoặc đưa tọa độ vượt giới hạn vào trace.
- Chưa có thức ăn/hướng dẫn đầu trận cố định. Nhãn thức ăn bị ẩn; không có trạng thái cargo/progress tổ. Food model bị bỏ/tạo lại khi pool index đổi loại trong render loop. Trạng thái animation dùng `Carry/Lift` không khớp FSM `Transport/Collect/Assist`.

## Gameplay đã triển khai

| Thành phần | Quy tắc |
|---|---|
| Tổng lượt |120giây mô phỏng; có thể kết thúc sớm khi hết3mạng |
| Làm quen |12giây đầu không gây mất mạng; mẩu gạo15điểm gần tổ, bánh mì10 và bánh quy25/cần2kiến đặt ở vị trí dễ tới |
| Hướng dẫn |Đường chấm trên sân và halo thức ăn; nhận/giao thành công mới chuyển hướng dẫn. Lưu cờ hoàn thành trên thiết bị sau chuyến đầu; không bắt xem lại |
| Tổ an toàn |Bán kính2.2; các chamber tổ nằm bên trong ranh giới này |
| Nguy hiểm |Tâm đứng yên, bán kính1.4 hiển thị đúng;1.35giây báo trước,0.65giây gây sát thương, sau đó hết vùng đỏ |
| Hồi sinh |Rơi thức ăn tại chỗ, về tổ, xóa input/goal và bảo vệ3giây; chỉ mất một mạng cho một lần trúng |
| Giao hàng |Bảo vệ tối thiểu0.8giây; vẫn chỉ commit điểm/XP sau khi về tổ |
| Click/touch |Raycast sàn thật; BFS tránh vùng đang cảnh báo, làm mới đường mỗi0.3s; từ chối đích đang nguy hiểm. Có thể thoát ra nếu đã đứng trong cảnh báo. WASD vẫn do người chơi chủ động quyết định |
| Phase1 |0–40s: học/thu thập; nguy hiểm đầu tiên ở15s, nhịp12s |
| Phase2 |40–85s: chọn tuyến vận chuyển; nhịp nguy hiểm7s |
| Phase3 |85–120s: mưa cao trào, đưa hàng/đàn về tổ; nhịp4.5s |

Giữ nguyên điểm9loại thức ăn, hệ số tải nặng, combo8s với các mốc x2/x3/x5/x10, mốc XP/cap đồng đội và bảy kỹ năng cấp2–8. Không phát XP khi mới nhặt. Sau gạo+bánh mì, XP cơ bản25 vượt mốc20 mở cấp2/tăng tốc. Test128seed đều nhặt đúng hai món được chỉ dẫn, giao trước12s, giữ3mạng và dùng được skill. Khi cấp1, thức ăn ngẫu nhiên sinh ngoài bán kính4.8 quanh tổ để không chặn/cướp lượt nhặt món hướng dẫn; bánh mì được đặt ngoài vùng nước chậm. Đồ lớn có giá trị cao hơn, cần team và làm chậm di chuyển; đã kiểm tra chuyến bánh quy với đồng đội được mở khóa thật.

HUD gọn gồm điểm/mạng/cấp/thời gian, vật đang mang, thanh **dinh dưỡng** tới cấp tổ tiếp theo và skill khả dụng. Dinh dưỡng là tổng giá trị cơ bản đã giao, không phải số món; tổng món là `delivered`. Tổ có thêm chamber theo số chuyến giao. Skill có mô tả/cooldown/trạng thái kích hoạt, khiên có vòng bảo vệ, Freeze chuyển vùng cảnh báo sang xanh. Cargo dùng model thật trên lưng; giao hàng có burst/âm thanh/thông báo combo. Phần thưởng sống sót cũ được giữ và ghi riêng ở kết quả để tổng điểm dễ đối chiếu.

## Hiệu năng và lifecycle

- Chuẩn bị trước9skin ×48food slots,30kiến,12danger slots,32hạt mưa và50particle; giữ geometry/material dùng chung. Không dựng lại model đồ ăn hay chamber khi chuyển phase. Hiệu ứng và số âm thanh đồng thời bị giới hạn; không thêm renderer/game loop/timer.
- Pause, respawn và retry xóa phím đang giữ/capture joystick; pause đóng băng tick/skill/hazard/weather. Pause thêm Thoát game qua xác nhận/lưu chung, không tạo luồng lưu riêng.
- Abort dừng callback mini game, listener/audio và dispose tài nguyên chỉ thuộc game, bao gồm texture sàn. House được khôi phục khi quay về.

## Bảo toàn dữ liệu và backend

- `engine-v1.js` là source cũ nguyên vẹn, đối chiếu với commit5ab3345 sau chuẩn hóa newline. `ant-colony-v1` vẫn xác thực được full round và early exit.
- Lượt mới dùng rules `ant-colony-v2`. Server replay đúng phiên bản và dùng cùng nhóm xếp hạng v1 hiện có: giữ điểm/thành tích cũ, mỗi tài khoản một kết quả tốt nhất. Không đổi ID tài khoản/game, schema hoặc sửa bản ghi đã lưu. `public/app.js` không cần đổi.
- API fixture kiểm tra cả hai phiên bản, kết quả leaderboard chung, bỏ qua điểm giả do client gửi và idempotency. Giữ bộ kiểm thử các game khác. Test hash của đợt Roach trước được thu hẹp về engine/config Roach vì owner đã cho phép thêm bindings Ant vào backend; không sửa baseline/report lịch sử để che thay đổi.
- Không kiểm thử bằng cách ghi vào Supabase production. Các API tests dùng database/auth fixture riêng; Chrome chơi khách, số POST score bằng0.
- Sau khi nạp lại server local bản cuối, đọc GET bảng xếp hạng v1/v2 thực tế đều trả200 và cùng tập entry; kiểm tra này chỉ đọc, không ghi điểm. Hash các module runtime Roach so với manifest task trước vẫn trùng khớp.

## Kết quả kiểm thử

- `npm test`: **382/382 PASS**,0fail/skip. Xem `tests.txt`.
- Scoped esbuild entry `public/ants/game.js` PASS; source hashes/bundle size và kiểm tra legacy trong `build.json`.
- Node:128seed chuyến đầu/mở skill, nest đứng yên đủ120s, phase40/85/finish120 chính xác, miễn thương/hồi sinh/giao hàng, path tránh cảnh báo/đích bị chặn, đồ nhỏ/lớn và team, đủ7skill, pause/retry, replay v1/v2 và API lưu/xếp hạng.
- Chrome desktop1440×900 và mobile giả lập390×844: click/CDP touch nhặt → carry → giao hai món → mở/dùng skill, đầy đủ WASD/4phím mũi tên, pause/resume, cảnh báo trước hit, respawn, kết thúc120s, replay và không lặp hướng dẫn. Resize1024×768,320×640 và844×390 không tràn document. Mỗi viewport5vòng vào/thoát, một canvas, geometry491/texture2 sau warm caching giữ ổn định, không JS/WebGL error.
- Va chạm được kiểm tra bằng fixture danger đi qua engine/frame thật, không gọi giảm mạng trực tiếp. Các phase muộn và điểm kết thúc dùng bước engine để tiết kiệm thời gian; không gọi đó là một lượt120giây chơi người thật.

### Đo chuyển phase

Cửa sổ native rAF3giây bắt đầu khoảng39.5/84.5s. Phần tua trước cửa sổ xử lý/loại sự kiện mỹ thuật lịch sử để không dồn hàng chục giây SFX vào một frame; sự kiện phase trong cửa sổ vẫn chạy bình thường. Bộ đo không chạy song song test nặng. Kết quả cuối và số actor/food/calls thực tế nằm trong `browser-results.json`.

Các lượt cuối quanh cả hai mốc đạt khoảng75FPS, p95 khoảng13.5–13.6ms trên máy Chrome headless này. Đây không phải benchmark điện thoại vật lý hoặc mức30kiến; hiện cửa sổ đo có2kiến và34–48food. Không suy diễn FPS cho mọi thiết bị. `browser-intermediate.json` giữ phép đo trung gian, không dùng để khẳng định chất lượng bản cuối.

Ảnh: `desktop/mobile-intro`, `-carry`, `-phase-40`, `-phase-85`, `-warning`, `-respawn`, `-result`.

## File thay đổi trong task này

- `public/ants/engine.js`, thêm `engine-v1.js`, `nest-config.js`.
- `public/ants/game.js`, `game.css`, `scene-art.js`.
- `server.mjs`, `early-exit-replay.mjs`: thêm xác thực/alias version Ant, không đổi engine game khác.
- `test/ant-nest.test.mjs`, `test/api.test.mjs`, cập nhật phạm vi hash tại `test/roach-visuals.test.mjs`.
- `scripts/qa-ant-nest.mjs`, `docs/TASKS.md`, `docs/CHANGELOG.md`, `docs/games/02-ant-colony.md`, báo cáo/bằng chứng này.

## Giới hạn còn lại

Chưa có user study với người chơi mới; chưa benchmark điện thoại vật lý, tải cao30kiến hoặc chơi nhiều giờ. Chưa thử ghi điểm bằng tài khoản Google thật trong task này. Không có blocker ở các luồng đã kiểm tra; không tự deploy production.

Chạy từ `sites/buggo`: `npm start`, mở http://127.0.0.1:4173/ và chọn Kiến vận chuyển. Khi đổi version engine phải khởi động lại Node server; không cần sửa `.env`/SQL.
