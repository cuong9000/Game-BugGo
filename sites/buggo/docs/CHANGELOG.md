# Changelog

## 2026-12-04 — Home Defender Balance & Gecko Evolution V3

- Đặt 10 Wave đều 60 giây qua `GameplayBalanceConfig`; cân nhịp spawn theo tổng số kẻ địch của thời lượng cũ, giảm EXP nền 40% mà giữ giá tinh thể và điểm. Côn trùng mạnh có trọng số EXP cao hơn, Boss thưởng EXP riêng. Mở rộng giới hạn replay để đủ thời lượng mới.
- Tích hợp Pet Tắc kè vào sáu ô trang bị. Pet có bốn cấp và kỹ năng riêng: Bite, Tongue Strike, Sonic Roar, Tail Cyclone. Tấn công tự động dùng state machine trong loop hiện có; đuôi đánh tối đa 10 mục tiêu khác nhau và quay về. Hình Shop, tooltip, inventory, loadout và model 3D đổi theo cấp; có hiệu ứng tiến hóa, âm thanh sóng âm và bão đuôi.
- Pet cấp 1 giữ thân xanh lá với viền đen. Trong lúc Bão đuôi đang bay, Pet vẫn theo người chơi; kiểm thử bổ sung xác nhận hành vi này.
- Đòn chí mạng có vũ khí phóng lớn tạm thời 142%, vệt sáng, sóng xung kích, particle, hit flash, rung camera 0,1 giây và số sát thương vàng cam. Dùng pool cho số, hạt va chạm, vòng sóng và đuôi năng lượng.
- Đổi rules Home Defender thành `home-defender-v3`; giữ replay V2 bằng bản `engine-v2.js`/`config-v2.js` và server vẫn nhận V1/V2. Không thay đổi dữ liệu production hoặc game khác.
- Kiểm thử: `npm test` 100/100 PASS; Chrome desktop/mobile kiểm tra Pet/critical/Shop và bar qua 35%/15% → 0 → Wave 2 reset; desktop Wave 60 giây thực → Shop → Pet → Wave 2 PASS. Mô phỏng năm seed với nhân vật bất tử đều có sáu trang bị trước Boss và thắng Boss. Ảnh tại `reports/home-defender/*-v3.png`. Chưa đo FPS trên thiết bị vật lý hoặc playtest độ khó không dùng bất tử.

## 2026-12-04 — Home Defender Floating Damage Numbers

- Thêm hiệu ứng số HP thực mất trên côn trùng cho vũ khí và Pet. Số âm có màu theo đòn thường, chí mạng, Pet, DOT và kết liễu; chí mạng lớn hơn ít nhất 40%. Số tiếp tục hiện sau khi côn trùng chết, rồi tự ẩn sau 0,7–0,8 giây.
- Tạo `FloatingDamageText` với pool 28 DOM node dùng lại, chiếu tọa độ từ scene 3D sang màn hình mỗi frame; thêm hit flash và giọt va chạm hoạt hình có giới hạn số lượng. Event damage gửi lượng HP thực bị trừ sau giáp, không thay đổi kết quả tính sát thương hoặc gameplay.
- Kiểm thử: `npm test` 95/95 PASS; Chrome desktop/mobile xác nhận 5 loại số, giá trị thực sau giáp, thời gian biến mất và pool cố định; Ready/Play/Pause/Restart/Home và Wave → Shop → mua Pet → Wave tiếp theo PASS, không lỗi JS. Ảnh `reports/home-defender/{desktop,mobile}-floating-damage.png`.

## 2026-12-04 — Home Defender HUD hai hàng

- Đưa hai `ResourceCounter` Tinh thể và Điểm lên hàng trên, căn trong khoảng trống giữa logo BugGO và nút Home. Đưa `WaveTimerBar` xuống hàng riêng ngay bên dưới và căn giữa; giữ icon, màu, animation và dữ liệu hiện có.
- Responsive theo kích thước logo/Home của Game Hub; kiểm tra cả 320px với 970 tinh thể và 120000 điểm. Không sửa engine, timer, score, currency, HP/Pause hay các game khác.
- Kiểm thử: `npm test` 91/91 PASS; Chrome desktop/mobile xác nhận hai hàng không chồng logo/Home, Wave bar căn giữa, 320px không tràn. Chrome Wave 1 đếm ngược → 0 → Wave 2 reset và Ready/Play/Pause/Restart/Home PASS, không lỗi JavaScript. Ảnh `reports/home-defender/{desktop,mobile}-resource-counters*.png`.

## 2026-12-04 — Home Defender Resource Counters

- Thay hai ô Tinh thể/Điểm dọc trên HUD bằng `ResourceCounter` dùng chung: capsule kem ngang, icon pha lê tím và sao vàng SVG tô màu, icon nhô khỏi thanh, số đậm và tự nới chiều rộng. Bỏ nhãn chữ hiển thị, không thêm nút `+`; giữ cụm WaveTimerBar, không đưa lại HP/Pause.
- Icon pha lê bounce khi nhận tinh thể; sao sáng nhẹ khi tăng điểm. Số đếm lên hoặc xuống trong vòng render sẵn có, không tạo game loop mới; `prefers-reduced-motion` cập nhật tức thì. Reset lượt chơi xóa animation còn chạy. Bỏ thao tác ghi thẳng vào ô tinh thể trong Shop để số tiêu thụ có thể đếm xuống; dữ liệu Shop và engine vẫn cập nhật đúng giá trị thực.
- Kiểm thử: `npm test` 91/91 PASS. Chrome desktop/mobile xác nhận icon, kích thước thanh bằng nhau, tăng tinh thể, tăng điểm, tiêu tinh thể, reduced motion và 320px với số 6 chữ số không chồng/tràn. Browser gameplay thực Wave 1 → Shop → Wave 2, đổi hàng, mua/bán trang bị và Ready/Play/Pause/Restart/Home PASS; không lỗi JavaScript. Ảnh tại `reports/home-defender/*-resource-counters*.png`. Visual QA dùng điểm/tinh thể kiểm thử trong browser; gameplay regression chạy riêng.

## 2026-12-04 — Home Defender Wave Timer HUD

- Thay ô Wave và Thời gian bằng cụm `WaveTimerBar`: badge Wave hiện tại/tổng Wave, thanh thời gian chạy ngược và số giây nhỏ. Thanh dùng `waveRemaining / WAVE_SECONDS[wave-1]`, chuyển cam ở 35%, đỏ ở 15%, về 0 cuối Wave và đầy lại khi sang Wave mới. Chỉ cập nhật fill theo frame; chữ và ARIA cập nhật khi số giây đổi.
- Bỏ ô HP và nút Pause trong HUD; ẩn cả nút Pause do Game Hub hiển thị riêng cho Home Defender. Giữ nguyên HP nội bộ, thanh máu trên nhân vật, logic Pause/Resume qua Escape, điểm, tinh thể và Wave. Chỉnh đích animation mua vật phẩm hồi máu về khu vực gameplay thay vì ô HP đã bỏ.
- Kiểm thử: `npm test` 89/89 PASS. Chrome desktop/mobile: bắt đầu Wave 1 gần 100%, giảm theo thời gian, cảnh báo 35%/15%, về 0 cuối Wave, Wave 2 đầy lại, viewport 320px không chồng ô hoặc tràn, không lỗi JavaScript. Chrome gameplay thực qua Wave 1 → Shop → Wave 2, Pause/Resume/Restart/Home, Level Up và House marker PASS. Ảnh tại `reports/home-defender/*-hud-{start,critical,wave2,compact}.png`. Kiểm thử timer chuyên biệt tắt sinh kẻ địch chỉ trong trình duyệt QA để quan sát trọn 20 giây; regression gameplay thực chạy riêng.

## 2026-12-04 — Home Defender Level Up card grid

- Thay danh sách nâng cấp bằng ba card chọn trực tiếp; giữ tiêu đề, mô tả, 17 thuộc tính, ba lựa chọn ngẫu nhiên và toàn bộ chỉ số của engine. Thêm `UpgradeCard` dùng chung cùng `UpgradeIconConfig` cho 17 SVG tô màu, có gradient và bóng nhẹ.
- Popup kem ở giữa màn hình, ba card trên một hàng ở desktop/mobile, icon là trọng tâm. Thêm blur nền, scale-in, stagger, hover/focus vàng, hiệu ứng chọn có hạt sáng và tôn trọng `prefers-reduced-motion`. Card dùng button thật cho chuột, chạm, Enter và Space; khóa ngay khi chọn để tránh áp dụng lặp.
- Kiểm thử: `npm test` 87/87 PASS; Chrome desktop/mobile kiểm tra popup, bố cục, tràn viewport, hover, reduced motion, chọn bằng chuột/chạm/Enter/Space và click lặp PASS. Chrome desktop/mobile Wave 1 → Level Up → Shop → mua/khóa/đổi hàng → Wave 2 PASS, không lỗi JavaScript. Ảnh: `reports/home-defender/{desktop,mobile}-levelup.png`.

## 2026-12-04 — Home Defender Weapon Visual Evolution

- Bổ sung cấu hình hình ảnh vũ khí cấp 1–5 và áp đồng nhất cho tám hình SVG tại Shop, ô trang bị, tooltip, HUD, model 3D khi tấn công, đạn và hiệu ứng trúng đòn. Cấp 1 nét đen không tô; cấp 2 xanh lá; cấp 3 xanh dương sáng nhẹ; cấp 4 tím có năng lượng; cấp 5 vàng kim có hạt nhẹ.
- Thêm hiệu ứng ghép 650ms chuyển màu, scale và hạt; người dùng chọn giảm chuyển động thấy cập nhật tức thời. Sự kiện tấn công/đạn chỉ thêm `visualLevel` cho renderer; không đổi sát thương, tốc độ, giá, điểm, trace hoặc luật ghép.
- Kiểm thử: `npm test` 85/85 PASS; Chrome desktop/mobile Shop, mua/bán, ghép cấp 2, tấn công cấp 1–2, reduced motion, không lỗi JavaScript/tràn viewport. Bảng đối chiếu 40 hình tại `reports/home-defender/weapon-evolution-sheet.png`; ảnh gameplay và ghép tại `reports/home-defender/`. Chưa đo FPS thực tế.
- Giới hạn: luật hiện tại dừng ở cấp 4, nên cấu hình hình ảnh cấp 5 đã sẵn sàng nhưng chưa xuất hiện qua gameplay. Mở khóa cấp 5 cần quyết định thay đổi gameplay riêng.

## 2026-12-04 — Redesign Wave Shop Home Defender

- Đổi Shop sang bốn card vật phẩm đứng, desktop 4 cột/mobile 2×2. Tái sử dụng SVG vật phẩm hiện có, icon loại/khóa, nút giá tinh thể; không hiện tên độ hiếm hoặc nút chữ Mua/Giữ lại. Viền, nền và glow phân biệt độ hiếm; chuẩn bị màu Epic cho UI mà không đổi bảng rarity của engine.
- Đặt đổi hàng ngay dưới card, footer chỉ còn Ghép vũ khí và Wave tiếp. Bổ sung tooltip, trạng thái chạm mobile, phản hồi khóa, animation đổi hàng và vật phẩm bay tới ô trang bị; tôn trọng `prefers-reduced-motion`. Giá, Wave, Pet, ghép, bán, trang bị và điểm không đổi.
- Kiểm thử: `npm test` 82/82 PASS; Chrome desktop/mobile Wave 1 → Shop → khóa/đổi hàng → mua Pet → Wave 2, mua vũ khí vào ô chọn, bán/hủy bán, tooltip, animation và reduced motion PASS; ghép cấp 2 PASS. Ảnh tại `reports/home-defender/desktop-shop.png`, `mobile-shop.png`, `*-shop-after-buy.png`, `*-inventory-*.png`.

## 2026-12-04 — Home Defender Shop icon và giá

- Thay mô tả cấp độ/phân loại và dòng giá riêng bằng icon kiếm, khiên hoặc bình thuốc kèm `× số tinh thể` ngay dưới tên vật phẩm. Viền card dùng màu của cấp vật phẩm; không đổi giá hoặc chức năng Shop.
- Kiểm thử: `npm test` 82/82 PASS; Chrome desktop/mobile Wave 1 → Shop → mua Pet → Wave 2 PASS, kiểm tra định dạng offer và không có lỗi JavaScript. Ảnh tại `reports/home-defender/desktop-shop.png` và `reports/home-defender/mobile-shop.png`.

## 2026-12-04 — Home Defender thanh HP và Inventory Slot

- Đưa thanh HP nhân vật vào cảnh 3D phía trên đầu, đồng bộ với côn trùng; giữ chỉ số HP trên HUD.
- Đổi danh sách vũ khí trong Shop thành sáu ô vuông cố định. Có biểu tượng vật phẩm, màu theo cấp, tooltip desktop, thông tin khi chạm mobile, chọn ô trống để định vị món mua và xác nhận hoàn tinh thể khi bán. Vị trí các ô không dịch khi bán hoặc ghép.
- Giữ mảng vũ khí và replay `home-defender-v2` của engine; thêm ánh xạ ô ở UI và hàm báo giá bán dùng cùng công thức cũ. Không bán được vũ khí cuối cùng theo luật hiện tại.
- `npm test` 82/82 PASS; Chrome desktop/mobile luồng mua/xem/bán/hủy, ghép cấp 2 trên desktop, Ready/Play/Pause/Restart/Home, Wave 1 → Shop → mua Pet → Wave 2 và House marker regression PASS. Không lỗi JavaScript hoặc tràn màn hình; ảnh tại `reports/home-defender/`.

## 2026-12-04 — Home Defender vật phẩm và góc nhìn

- Thay hình tinh thể bằng ngọc 3D thường/Elite có hình và màu riêng; thêm icon SVG cho vật phẩm Shop, kho vũ khí và ô trang bị. Giữ giá, độ hiếm và công dụng hiện tại.
- Thêm thanh HP gắn trên từng côn trùng và Boss, đổi màu theo HP; sửa hướng mặt/đôi mắt côn trùng để nhìn rõ ở góc camera mới. Pet Tắc kè hiện lớn hơn, quay đúng phía mục tiêu khi phóng lưỡi và trở về góc nhìn ba phần tư sau đòn.
- `npm test` 80/80 PASS. Chrome desktop/mobile qua Wave 1 → Shop → mua Pet → Wave 2, Ready/Play/Pause/Restart/Home và House markers PASS; không lỗi JavaScript hay tràn viewport. Ảnh tại `reports/home-defender/`. FPS Wave cuối trên thiết bị thật chưa đo.

## 2026-12-03 — Home Defender vợt đập muỗi

- Làm lại hình vợt điện và vỉ đập bằng mặt vợt 3D, cán và hoa văn khác nhau; thêm cung quét, chuyển động giật lùi và tia va chạm ngắn ngay vị trí côn trùng. Bỏ hiệu ứng tia thẳng của hai loại vợt để phân biệt với vũ khí tầm xa.
- Giữ nguyên engine và cấu hình gameplay. `npm test` 80/80 PASS; Chrome desktop/mobile và lượt Wave 1 → Shop → mua Pet → Wave 2 PASS. Thêm QA Chrome chụp khoảnh khắc vợt đánh trên desktop/mobile tại `reports/home-defender/`, không có lỗi JavaScript.

## 2026-12-03 — Home Defender Pet và vũ khí theo tầm đánh

- Pet Tắc kè chỉ xuất hiện sau khi mua từ Shop; trước đó không nhận EXP Pet hoặc tự tấn công. Shop bảo đảm có lựa chọn nhận nuôi khi chưa sở hữu.
- Vũ khí chỉ hiện và sử dụng khi mục tiêu vào tầm. Vợt đánh gần; đèn bắt côn trùng tạo xung vòng tròn; súng mới bắn đạn xa, va chạm mới gây sát thương. Model vũ khí và điểm va chạm 3D phân biệt theo loại.
- Bảo toàn `engine-v1.js`/`config-v1.js` và replay `home-defender-v1`; gameplay mới dùng `home-defender-v2` để không thay đổi luật xác thực điểm cũ. Không thay đổi production DB.
- `npm test` 80/80, `npm run build:house`, Chrome desktop/mobile và Wave 1 → mua Pet → Wave 2 PASS. House marker, Kiến và Nhện regression PASS. Sửa bước QA Kiến để đợi ảnh giải mã rồi mới kiểm tra. Ảnh trước/sau mua tại `reports/home-defender/`.

## 2026-12-03 — Home Defender local playable MVP

- Đặc tả phòng ngủ chuyển sang BugGO Home Defender. Thêm arena Three.js, nhân vật người, kẻ địch, Pet Tắc kè dùng rig tiến hóa hiện có, điều khiển 360 độ desktop/mobile, tự tấn công, 10 Wave, Level Up, shop, năm Boss, Game Over/Victory và local best. Giữ Mosquito V1/V2 trong source; không đổi game khác hoặc dữ liệu production.
- Sửa va chạm khi kẻ địch trùng tọa độ người chơi, thêm bán vũ khí và giữ đúng vị trí món hàng đã khóa khi đổi shop. Thêm Mini Boss Wave 5, Elite Wave 8, Horde Wave 9; lưỡi Pet bắt đầu từ miệng model. Thêm 17 lựa chọn chỉ số, bốn độ hiếm trong Shop và các hình khối nhận diện cho từng loài kẻ địch.
- Thêm replay điểm số `home-defender-v1` ở server, API phiên chơi có seed, lưu điểm server tính lại, bảng xếp hạng theo game/rules và migration đăng ký game `009-home-defender.sql` chỉ chuẩn bị để duyệt; production DB chưa thay đổi.
- `npm test` 77/77, build House và Chrome desktop/mobile Ready/Play/Pause/Resume/Restart/Home PASS; Chrome trọn Wave 1 → Level Up → Shop → Wave 2 PASS. House, Kiến, Nhện regression PASS. API local PGlite + Google Auth giả lập kiểm tra lưu/xếp hạng/điểm giả PASS. Ảnh tại `reports/home-defender/`.
- Online production chưa bật vì migration chưa áp dụng; asset riêng, playtest/balance và benchmark thiết bị thật còn mở. Trạng thái: Partial theo đặc tả mới.

## 2026-12-03 — Nhện giăng tơ V2 First Web local MVP

- Mở game Nhện tại phòng tắm với năm màn giải đố cắt tơ riêng biệt. Thêm physics fixed timestep, vuốt cắt theo giao đoạn, đu và rơi, ba sao, vật cản, điều kiện thắng/thua.
- Thêm nhân vật nhện, ruồi, tơ, điểm neo và sân chơi Three.js trong cùng renderer House; HUD, Ready/Pause/Result, Restart, gợi ý, mở màn và local best stars.
- `npm test` 67/67, build House và Chrome desktop/mobile luồng thắng 3 sao, mở màn, restart, về House PASS; ảnh kiểm thử trong `reports/spider/`. Chưa triển khai 45 màn còn lại và leaderboard online; không thay đổi production DB.

## 2026-12-03 — Chuột trộm phô mai V2 Cheese Racing local MVP
- Bật mini game Chuột trong phòng bếp với một đường đua Three.js, xe chuột và ba đối thủ AI. Có điều khiển arcade, Drift/Nitro, checkpoint/vòng đua, phô mai pending trong khoang và giao điểm ở đích.
- Thêm HUD, Race Result, điều khiển desktop/mobile, Pause/Resume/Restart/Home và local best; giữ Gecko là lựa chọn mặc định của House.
- Engine có replay xác định để chuẩn bị xác thực điểm; bảng xếp hạng online chưa bật. Migration `008-cheese-racing.sql` chỉ là file đề xuất, không được auto-apply vì auto-review từ chối thay đổi dữ liệu production lúc server khởi động.
- `npm test` 58/58, build House, Chrome desktop đua hai vòng mặc định và mobile bản QA một vòng PASS; marker House và các game Tắc kè/Kiến/Gián/Muỗi cũng PASS. Các hệ thống sáu tay đua, mèo, Garage, 30 track và QA thiết bị thật còn mở.

## 2026-12-03 — Muỗi hút máu V2 Mosquito Heist MVP
- Thay gameplay mặc định Muỗi V1 top-down bằng bay 3D tự do trong phòng ngủ: camera bám sau, ba mục tiêu hút, đậu/hút/thoát, Local/Global Alert, dung lượng bụng, bàn tay, điểm chờ và Perfect Escape. Giữ bản V1 trong file riêng để đối chiếu.
- Thêm điều khiển desktop/mobile, HUD điểm/thời gian/mạng/cấp độ/cảnh giác, Pause/Replay/Game Over; giữ Game ID và đường vào từ BugGO House.
- Server tính lại điểm V2 qua replay `mosquito-heist-v2`, bảng xếp hạng tách V1/V2 bằng rule group hiện có. Không đổi schema hoặc dữ liệu production.
- `npm test` 54/54, `npm run build:house` và Chrome desktop/mobile luồng chơi đầy đủ PASS; marker House, Kiến và Gián cũng PASS. Bản QA Muỗi rút timer xuống 6 giây trong browser. Thiên địch, sự kiện, hình thái 10 level và profiling thiết bị thật còn mở.

## 2026-12-03 — Gián sinh tồn V2 Endless Runner MVP
- Đặc tả `03-cockroach-survival.md` chuyển gameplay Gián từ top-down 120 giây sang Endless Runner không giới hạn giờ. Giữ engine/UI V1 trong file riêng; V2 là màn chơi mặc định.
- Thêm Runner engine ba làn, tự chạy, nhảy, trượt, Dash, quãng đường, thức ăn, chướng ngại vật, pattern có làn thoát, 3 mạng và Game Over; cảnh Three.js dùng camera bám sau và track segment tái sử dụng.
- Thêm thao tác vuốt mobile, HUD quãng đường, popup kết quả; chỉnh camera theo ảnh chụp Chrome để gián không bị cắt khỏi viewport.
- Server nhận luật `cockroach-runner-v2`, kiểm tra điểm bằng replay và tách bảng xếp hạng V1/V2 qua `rule_group` hiện có. Không đổi schema hay dữ liệu production.
- Unit/API 48/48 PASS; Chrome desktop/mobile kiểm tra Ready, điều khiển, Pause, Game Over, Restart và Home, không lỗi JS/tràn màn hình. Bài QA ép một mạng và pattern để rút ngắn thời gian, không đổi cấu hình thật.
- Phần thiên địch, môi trường nâng cao, vật phẩm, sự kiện và Final Escape còn mở. Migration lưu thêm distance/Perfect Dodge/combo bị auto-review từ chối vì có thể thay đổi schema production khi server khởi động; chưa thực hiện.

## 2026-12-03 — Shared Game Framework P0 và Gián sinh tồn bản chơi thử local
- Audit source, Git, dependency, 30/30 test baseline; ghi module map, risk register và regression baseline thực tế.
- Thêm registry sáu phòng với game ID tách biệt, lazy adapters cho Tắc kè/Kiến/Gián, session owner xử lý abort/pause/cleanup và marker 3D theo manifest. Giữ nguyên logic gameplay Tắc kè và Kiến.
- Thêm shared Countdown/ScoreBook/level lookup; Gián sinh tồn có engine 120 giây, 3 mạng, thức ăn, Dash, dép cảnh báo/né/trúng, ẩn nấp, 10 level, scene Three.js, HUD, Ready/Pause/Result, replay server và bảng xếp hạng riêng.
- Thêm migration `006-cockroach-survival.sql` nhưng chưa áp dụng production. API integration trên PGlite kiểm tra replay, nộp sớm, idempotency, tách leaderboard; 38/38 test PASS.
- `npm run build:house` PASS; Chrome headless desktop/mobile sau build: luồng Gián và Kiến, marker Tắc kè/Kiến PASS, không lỗi JavaScript hoặc tràn viewport. QA dùng timer rút ngắn trong browser để kiểm tra Game Over; thiết bị thật và hiệu năng chưa xác minh.
- Gián chưa đạt đặc tả đầy đủ: chổi/xịt/nước/thiên địch, kỹ năng/vật phẩm, combo/sự kiện/boss, tiến hóa nhân vật, cân bằng và profiling còn mở. Mâu thuẫn phòng bếp trong spec với phòng ăn trong source cần PO quyết định trước khi remap. Không deploy.

## 2026-12-03 — Documentation package v0.1 (proposal)
- Tổng hợp Master Prompt, AGENTS, yêu cầu sản phẩm, architecture proposal và backlog.
- Đặc tả gameplay 6 game; mẫu audit, module map, baseline, risk register và checklist.
- Chưa audit repository, chưa chạy build/test, chưa triển khai framework.
