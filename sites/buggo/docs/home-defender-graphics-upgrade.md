# Home Defender — nâng cấp trình diễn 3D, 2026-12-08

Triển khai và kiểm thử trên local; phát hành Git/Vercel theo yêu cầu Product Owner. Bản phát hành gồm nâng cấp đồ họa, bỏ hai khối trên biển cổng chào và sửa model côn trùng tái sử dụng bị nghiêng.

## Kết quả

- Phòng khách cutaway thực bằng Three.js: sàn gỗ/vân procedural 256px, thảm bo góc có vân vải, cửa sổ, sofa, kệ sách, đèn, cây. Nội thất ngoài giới hạn arena, không tạo collider.
- Chibi áo xanh có đầu LatheGeometry, tóc có khối, mắt/phản sáng/chớp mắt, tay chân có khớp, vật phẩm cầm tay. Có thở, bước chạy, vung tay, quay về mục tiêu, phản ứng trúng đòn, tư thế thắng/thua.
- Bảy loài côn trùng có silhouette riêng, chân/râu/cánh chuyển động. Nhện có tám chân. Rig thường/elite/Boss dùng đúng radius hiện tại, có pool riêng theo loại/kích thước.
- Camera quan sát toàn arena, thích ứng aspect; không thêm camera follow làm mất vùng chiến đấu. Phản hồi chí mạng/Boss và tùy chọn tắt phản hồi trong Cài đặt đồ họa ở màn chờ/tạm dừng.
- Giữ hệ màu vũ khí hiện tại, tái sử dụng SVG/item art và cơ chế ghép. Model đòn đánh có pool; phun sương có hướng, điện, đạn, xung quanh người, sóng, vòng va chạm; Pet giữ bốn kỹ năng và có đuôi cong bay về.
- HP trên đầu giảm mượt; số sát thương và phản hồi người chơi; không dùng máu me. Hit stop chỉ ngưng cập nhật hình ảnh, không ngưng engine hoặc wave timer.
- Tinh thể tím đa diện, quay/lơ lửng, emissive/glow shader cục bộ, bay về người chơi, số cộng và âm thanh thu thập hiện có. Thu thập vẫn tính ngay theo engine.
- Sáu ô trang bị giữ nguyên; bổ sung lớp hồi chiêu. Game Over giữ nguyên template và hành vi.

## Kiến trúc và file

| File | Trách nhiệm |
| --- | --- |
| public/home-defender/presentation.js | Room, CharacterRenderer, EnemyRenderer, animation, crystal art, geometry/material/texture ownership |
| public/home-defender/actor-batch-renderer.js | Gộp model có khớp thành InstancedMesh, LOD, upload chỉ các ma trận đang dùng |
| public/home-defender/effect-object-pool.js | Tái sử dụng group mô hình vũ khí; quản lý material riêng của trail |
| public/home-defender/crystal-feedback.js | Pool 16 tinh thể thu thập; không chạm giá trị tài nguyên |
| public/home-defender/camera-feedback.js | Camera shake/zoom có giới hạn, tắt được, tôn trọng reduced motion |
| public/home-defender/combat-vfx.js | Particle/ring pool, phun theo hướng và range, cảnh báo Boss, adaptive quality |
| public/home-defender/floating-damage-text.js | Tái sử dụng DOM pool cho sát thương người chơi và số cộng tài nguyên |
| public/home-defender/game.js, game.css | Adapter sự kiện, HUD cooldown, settings, lighting session, cleanup |
| test/home-defender-presentation.test.mjs | Kiểm thử pooling, batching, transform, hit stop, quality, range và Boss warning |
| test/home-defender-floating-damage.test.mjs | Thêm kiểm thử số cộng/HP người chơi |
| scripts/qa-defender-presentation.mjs | Browser QA desktop/mobile, 75 côn trùng, 50 chu kỳ ra/vào |
| scripts/qa-defender-comparison.mjs | Proxy đọc source HEAD để đo trước/sau; không checkout/reset source |

Module trình diễn không import engine. Chỉ adapter trong game.js nhận dữ liệu/sự kiện từ engine. Không thêm loop hay renderer. Renderer/ánh sáng dùng render session sẵn có và được khôi phục khi về Home. Các hình học, shader, cube map và texture mới được dispose theo ownership; GLB Pet được tái sử dụng, có guard chống callback tải muộn.

## Bảo toàn gameplay

Đối chiếu với HEAD: engine.js, config.js, gameplay-balance-config.js và gecko-evolution-config.js không thay đổi. Template Game Over giống nguyên văn sau chuẩn hóa newline. Bằng chứng: reports/defender-upgrade/preservation.json.

Không sửa API, database, điểm, giá vật phẩm, hitbox, thuật toán random, AI, 10 wave × 60 giây hoặc logic Shop/Pet. Các fixture QA tạo máu cao/nhiều côn trùng chỉ trong trang kiểm thử; không ghi vào source engine hoặc dữ liệu production.

## Kiểm thử thực tế

- npm test: **196/196 PASS**.
- npm run build:house: **PASS**; git diff --check: **PASS**.
- Chrome desktop/mobile: bắt đầu, di chuyển, tạm dừng, timer đứng yên, tiếp tục, chơi lại, về Home; không lỗi trang hoặc scrollbar.
- qa-home-defender-v3.mjs: Pet cấp 4, 10 hit riêng biệt/10 mục tiêu, sáu slot, một slot Pet; desktop/mobile PASS.
- qa-home-defender-inventory.mjs: chọn ô, mua, xem thông tin, xác nhận/hủy bán, hoàn tinh thể và giữ vị trí slot; desktop/mobile PASS.
- qa-home-defender-levelup.mjs: ba lựa chọn cùng hàng; mouse/touch/Enter/Space; ba lần nâng cấp áp dụng đúng một lần; desktop/mobile PASS.
- qa-home-defender-weapon-visual.mjs: 8 vũ khí × 5 cấp, Basic vẫn fill none, stroke đen, không filter/shadow.
- 50 lần ra/vào thực qua House: một canvas, không console/WebGL error. Sau warm-up và ở lần cuối: **506 geometry, 6 texture**, không tăng. Đây là kiểm tra ổn định bộ đếm tài nguyên renderer, không phải đo byte VRAM tuyệt đối.
- qa-defender-vfx.mjs: 20 chu kỳ mount/dispose bằng view fixture, một loop tối đa, không loop còn sót.

## Hiệu năng

Chrome headless, viewport desktop 1440×900, 75 côn trùng, 6 vũ khí, cùng seed, reduced motion, adaptive quality. Mỗi bản warm-up 6,5 giây rồi lấy 120 mẫu:

| Chỉ số | HEAD cũ | Bản mới |
| --- | --- | --- |
| Draw call trung vị đo tại WebGL context | 1.278 | 154 |
| Frame time trung vị | 26,6 ms | 13,5 ms |
| P95 frame time | 53,5 ms | 26,8 ms |

Nguồn: reports/defender-upgrade/comparison.json. Số đo thay đổi theo tải máy, GPU và mức chất lượng; không chứng nhận FPS mọi thiết bị. Các lượt đo ép High ở cảnh 75 côn trùng vẫn nặng hơn Auto; báo cáo riêng trong qa.json. Mặc định Auto giảm particle, bóng, pixel ratio và LOD khi frame time tăng; người chơi có thể chọn Low/Medium/High.

## Ảnh và giới hạn

- reports/defender-upgrade/before/: ảnh baseline của giao diện cũ.
- reports/defender-upgrade/after-1440.png, after-390.png: bản mới với fixture combat.
- stress-1440.png, stress-390.png: cảnh nhiều côn trùng/Boss.
- home-restored-1440.png, home-restored-390.png: Home sau cleanup.
- qa.json, comparison.json, preservation.json: dữ liệu kiểm thử.

Góc camera cũ/mới khác nhau theo yêu cầu quan sát toàn arena; ảnh trước/sau không phải phép so sánh pixel ở cùng camera.

Toàn bộ tài nguyên mới là procedural Three.js; không dùng ảnh tĩnh giả môi trường hoặc API tạo asset. Glow dùng shader cục bộ và bóng tiếp xúc, **chưa dùng pass SSAO/bloom hậu kỳ** để tránh thêm chi phí render chung. Chưa xác nhận 60 FPS/30 FPS trên PC/điện thoại vật lý mục tiêu; đặc biệt cần PO xem kích thước nhân vật ở chế độ toàn arena trên mobile.

Chạy local: npm start trong sites/buggo, mở http://127.0.0.1:4173/, chọn Home Defender. Không có migration hay cấu hình secret mới.
