# Muỗi đột kích

> Current room game: Muoi dot kich (home-defender-v7), owner-approved Hard2026-12-11.45s x10waves; Wave3-5/6-8/9-10 density+20/+30/+40%; enemy HP/speed ramp Wave4-10 to+20/+10%, boss included. Damage, weapon/Pet stats, Shop/per-enemy rewards unchanged; V6 replay retained. Detailed evidence: reports/defender-hard/README.md. Older Mosquito Mission design below remains historical.
## Gameplay Redesign – Brotato-inspired Arena Survival

### 1. Mục tiêu

Hãy phân tích toàn bộ source code BugGO hiện tại và thay đổi hoàn toàn gameplay của game Muỗi hút máu thành Muỗi đột kích.

Game lấy cảm hứng từ Brotato:

https://store.steampowered.com/app/1942280/Brotato/

Thể loại: 3D Arena Survival + Roguelite + Auto Combat + Pet Evolution.

Thay đổi nhân vật chính từ con muỗi thành con người. Người chơi sử dụng các vật dụng gia đình làm vũ khí để chiến đấu với côn trùng và động vật xuất hiện trong BugGO House.

Sử dụng tắc kè hiện tại của BugGO làm Pet đồng hành và 5 nhân vật còn lại làm hệ thống Final Boss.

Không sao chép tài nguyên, giao diện hoặc âm thanh của Brotato.

### 2. Phạm vi thay đổi

- Thay thế toàn bộ gameplay cũ của game Muỗi hút máu.
- Tạo nhân vật con người phong cách Stylized 3D Cartoon.
- Giữ nguyên model các động vật hiện tại của BugGO.
- Tận dụng BugGO Shared Game Framework.
- Không thay đổi gameplay của các mini game khác.
- Giữ nguyên trang chủ BugGO House.
- Giữ nguyên hệ thống Google Login, tài khoản và database.
- Tạo bảng xếp hạng riêng dành cho Muỗi đột kích.
- Tận dụng UI component và Design System hiện tại.

### 3. Core Gameplay

Người chơi điều khiển nhân vật con người trong một đấu trường 3D.

Nhân vật tự động sử dụng các vũ khí đã trang bị để tiêu diệt côn trùng và động vật.

Gameplay Loop:

Start → Move → Auto Attack → Kill Enemies → Collect Resources → Level Up → Complete Wave → Shop → Upgrade Weapons & Pet → Next Wave → Final Boss → Result.

Người chơi tập trung vào di chuyển, né tránh, thu thập tài nguyên và lựa chọn chiến thuật nâng cấp.

### 4. Camera và không gian

- Sử dụng Top-down Isometric Camera.
- Góc camera khoảng 55–70 độ so với phương ngang.
- Di chuyển tự do 360 độ trên mặt phẳng đấu trường.
- Camera tự động theo dõi nhân vật nếu đấu trường lớn hơn viewport.
- Full-screen 3D gameplay.
- Ưu tiên khả năng quan sát toàn bộ khu vực chiến đấu.
- Nhân vật, kẻ thù, vật phẩm và hiệu ứng là trọng tâm.
- Background đơn giản, không gây nhiễu thị giác.
- Bối cảnh lấy từ các căn phòng trong BugGO House.
- Giai đoạn MVP ưu tiên một đấu trường hoàn chỉnh.

### 5. Player Controller

Desktop:

- WASD và phím mũi tên để di chuyển.
- ESC để Pause.

Mobile:

- Virtual Joystick.
- Hỗ trợ cảm ứng.
- Responsive theo kích thước màn hình.

Combat:

- Tấn công hoàn toàn tự động.
- Mỗi vũ khí có cơ chế tìm kiếm mục tiêu riêng.
- Nhân vật xoay theo hướng di chuyển.
- Animation di chuyển, tấn công, nhận sát thương và chiến thắng.
- Không yêu cầu người chơi nhấn nút tấn công liên tục.

### 6. Weapon System

Cho phép trang bị tối đa 6 vũ khí cùng lúc.

Các vũ khí được thể hiện bằng model 3D và hiệu ứng tương ứng.

Danh sách vũ khí:

**Electric Swatter – Vợt muỗi điện**

- Tấn công cận chiến hình vòng cung.
- Gây sát thương điện.
- Có thể nâng cấp Chain Lightning.

**Bug Spray – Bình xịt côn trùng**

- Tấn công theo vùng hình nón.
- Gây Damage Over Time.
- Nâng cấp phạm vi và thời gian tồn tại hiệu ứng.

**Fly Swatter – Vỉ đập ruồi**

- Sát thương cận chiến.
- Knockback.
- Critical Damage.

**Vacuum Cannon – Máy hút bụi**

- Hút kẻ thù nhỏ.
- Làm chậm và gây sát thương.
- Hỗ trợ thu thập tài nguyên.

**Bug Zapper – Đèn bắt côn trùng**

- Tự động đặt thiết bị.
- Tấn công điện trong phạm vi.
- Ưu tiên côn trùng biết bay.

**Wind Blaster – Quạt mini**

- Tạo luồng gió.
- Đẩy lùi kẻ thù.
- Crowd Control.

**Sticky Trap – Bẫy dính**

- Tự động đặt bẫy.
- Làm chậm hoặc giữ chân kẻ thù.

Mỗi vũ khí có:

- Damage.
- Attack Speed.
- Cooldown.
- Attack Range.
- Critical Chance.
- Knockback.
- Area of Effect.
- Special Effect.

Hỗ trợ 4 cấp độ vũ khí.

Hai vũ khí giống nhau và cùng cấp có thể Merge thành vũ khí cấp cao hơn.

### 7. Weapon Visualization

Không sử dụng giao diện vũ khí lơ lửng giống hệt Brotato.

Nhân vật cầm hoặc sử dụng vợt muỗi, bình xịt và các thiết bị tương ứng trong lúc tấn công.

Các thiết bị tự động như đèn bắt côn trùng và bẫy dính được triển khai trong đấu trường.

Khi có nhiều vũ khí:

- Chuyển đổi animation sử dụng vũ khí phù hợp.
- Cho phép hiệu ứng tấn công diễn ra đồng thời.
- Không để model vũ khí che khuất nhân vật.
- Không để nhân vật xuất hiện nhiều cánh tay bất hợp lý.

### 8. Pet System – Gecko Companion

Sử dụng model tắc kè hiện tại của BugGO làm Pet mặc định.

Pet không chiếm slot vũ khí.

Pet tự động:

- Đi theo nhân vật chính.
- Tìm kiếm kẻ thù.
- Phóng lưỡi bắt côn trùng.
- Bảo vệ người chơi.
- Thu thập tài nguyên nếu đã mở khóa kỹ năng tương ứng.

Khi phóng lưỡi:

- Tắc kè mở miệng.
- Lưỡi xuất phát từ bên trong miệng.
- Lưỡi hướng chính xác đến mục tiêu.
- Côn trùng bị kéo về miệng khi bị bắt thành công.
- Có animation nuốt và thu lưỡi.

Bổ sung Pet AI:

- Follow.
- Idle.
- Hunt.
- Attack.
- Return.
- Recover.

Pet không thể chết vĩnh viễn trong lượt chơi. Khi hết HP, Pet tạm thời rút lui để hồi phục.

### 9. Pet Evolution System

Tắc kè có 10 cấp độ tiến hóa.

Từ tắc kè sơ sinh phát triển thành tắc kè trưởng thành và hình thái tối thượng.

Mỗi cấp độ thay đổi:

- Kích thước.
- Màu sắc.
- Hoa văn.
- Hình thái.
- Sát thương.
- Tốc độ.
- Phạm vi phóng lưỡi.
- Cooldown.
- Số mục tiêu có thể bắt.

Pet có hệ thống EXP riêng.

Các kỹ năng nâng cấp:

- Tongue Range.
- Multi Catch.
- Fast Tongue.
- Resource Collector.
- Guard Mode.
- Mega Tongue.

Không sử dụng thanh progress dài để thể hiện tiến hóa nếu giao diện hiện tại đã có phương án hình ảnh tắc kè phát triển qua 10 cấp độ. Ưu tiên tái sử dụng phương án hình thái trực quan.

### 10. Enemy System

Sử dụng các nhân vật hiện tại của BugGO làm nguồn tài nguyên chính.

Kẻ thù gồm:

- Muỗi: Bay nhanh và tiếp cận từ nhiều hướng.
- Ruồi: Di chuyển khó đoán.
- Kiến: Xuất hiện theo đàn.
- Gián: HP cao và có giáp.
- Nhện: Giăng tơ, làm chậm.
- Chuột: Lao nhanh và gây sát thương va chạm.
- Ong: Tấn công tầm xa.

Mỗi loại có AI Behavior, tốc độ, HP, sát thương, hitbox và animation riêng.

Kẻ thù xuất hiện ngẫu nhiên từ nhiều hướng với Spawn Warning.

Không spawn trực tiếp lên người chơi.

### 11. Wave System

Phát triển 10 Wave.

Wave 1: 20 giây.

Wave 2: 25 giây.

Wave 3: 30 giây.

Wave 4: 35 giây.

Wave 5: 40 giây, Mini Boss.

Wave 6: 45 giây.

Wave 7: 50 giây.

Wave 8: 55 giây, Elite Enemy.

Wave 9: 60 giây, Horde Battle.

Wave 10: 90 giây, Final Boss.

Sau mỗi Wave:

- Tạm dừng chiến đấu.
- Tổng kết tài nguyên.
- Hiển thị các nâng cấp đủ điều kiện.
- Mở Shop.
- Cho phép người chơi chuẩn bị cho Wave tiếp theo.

### 12. Final Boss System

Tạo 5 Final Boss sử dụng model 3D hiện tại của BugGO.

**Boss Mosquito**

- Triệu hồi đàn muỗi.
- Tấn công tốc độ cao.
- Swarm Tornado.
- Lao vào người chơi.

**Boss Spider**

- Web Trap.
- Area Slow.
- Jump Attack.
- Summon Spiderlings.

**Boss Rat**

- Charge Attack.
- Tail Sweep.
- Throw Object.
- Summon Rats.

**Boss Ant Queen**

- Summon Ant Army.
- Soldier Shield.
- Formation Attack.

**Boss Cockroach**

- Heavy Armor.
- Fast Charge.
- Rage Mode.
- Area Attack.

Mỗi Boss có:

- Thanh HP riêng.
- Animation xuất hiện.
- Tối thiểu 3 kiểu tấn công đặc trưng.
- Attack Telegraph.
- 3 giai đoạn chiến đấu.
- Rage Mode khi HP thấp.
- Animation bị đánh bại.

Wave 10 lựa chọn ngẫu nhiên một trong 5 Boss.

Thiết kế Boss Manager theo hướng data-driven để có thể mở rộng thêm Boss Rush Mode sau này.

### 13. Resource System

Kẻ thù bị đánh bại sẽ rơi ra Energy Crystal.

Energy Crystal được sử dụng để:

- Nhận EXP.
- Mua vũ khí.
- Nâng cấp chỉ số.
- Nâng cấp Pet.
- Mua thiết bị hỗ trợ.

Tách riêng EXP, tiền cửa hàng và Pet EXP thành các giá trị logic độc lập.

Thu thập tài nguyên có animation hút về người chơi.

### 14. Level Up System

Khi đủ EXP, tạm dừng gameplay và hiển thị 3 lựa chọn nâng cấp ngẫu nhiên.

Người chơi chọn 1 trong 3.

Chỉ số nâng cấp:

- Max HP.
- Damage.
- Attack Speed.
- Movement Speed.
- Armor.
- Dodge.
- Critical Chance.
- Critical Damage.
- Attack Range.
- HP Regeneration.
- Life Steal.
- Magnet Range.
- Knockback.
- Pet Damage.
- Pet Attack Speed.
- Pet Experience.
- Luck.

Hỗ trợ các Build:

- Electric Build.
- Poison Build.
- Crowd Control Build.
- Pet Master Build.
- Tank Build.
- Speed Build.
- Critical Build.

Các nâng cấp phải có khả năng kết hợp với nhau để tạo Build đa dạng.

### 15. Shop System

Sau mỗi Wave hiển thị 4 vật phẩm ngẫu nhiên.

Cho phép:

- Buy Weapon.
- Buy Item.
- Upgrade Pet.
- Merge Weapon.
- Sell Weapon.
- Lock Item.
- Reroll.
- Next Wave.

Phân loại độ hiếm:

- Common: Xám.
- Uncommon: Xanh dương.
- Rare: Tím.
- Legendary: Đỏ.

Thiết kế theo UI hiện tại của BugGO.

### 16. Gameplay HUD

Khu vực phía trên:

- Wave hiện tại.
- Countdown Timer.
- HP.
- Energy Crystal.
- Score.
- Pause.

Khu vực phía dưới:

- 6 slot vũ khí.
- EXP.
- Pet Level.
- Hình ảnh tiến hóa tắc kè.
- Virtual Joystick trên mobile.

Khi Boss xuất hiện, hiển thị Boss HP Bar.

Ưu tiên icon và hình ảnh trực quan, hạn chế text.

### 17. Animation và VFX

Bổ sung:

- Electric Arc.
- Chain Lightning.
- Spray Cloud.
- Poison Effect.
- Wind Effect.
- Vacuum Effect.
- Enemy Hit Flash.
- Knockback.
- Damage Number.
- Critical Hit.
- Enemy Death.
- Item Drop.
- Resource Collection.
- Pet Tongue Attack.
- Pet Evolution.
- Boss Entrance.
- Boss Rage.
- Victory Effect.

Sử dụng hiệu ứng hoạt hình, không máu me hoặc bạo lực chân thực.

Không để hiệu ứng che khuất nhân vật hoặc vùng nguy hiểm.

### 18. Audio

Bổ sung Sound Effect cho từng loại vũ khí và hành động.

- Vợt muỗi điện.
- Bình xịt.
- Máy hút bụi.
- Quạt.
- Pet phóng lưỡi.
- Enemy Hit.
- Level Up.
- Shop.
- Boss Entrance.
- Victory.
- Game Over.

Giữ nguyên thiết lập âm thanh chung của BugGO.

Có thể sử dụng nhạc cao trào riêng khi Final Boss xuất hiện.

### 19. Game Over và Victory

Game Over khi HP người chơi bằng 0 hoặc không đánh bại được Final Boss trong thời gian quy định.

Victory khi đánh bại Final Boss.

Giữ nguyên giao diện Game Over và Result hiện tại của BugGO, chỉ cập nhật dữ liệu phù hợp.

Dữ liệu kết quả:

- Total Score.
- Wave Completed.
- Enemies Defeated.
- Boss Defeated.
- Player Level.
- Pet Level.
- Total Damage.
- Pet Damage.
- Survival Time.
- Personal Best.

Lưu điểm vào bảng xếp hạng riêng của Muỗi đột kích.

### 20. Technical Architecture

Phân tích kiến trúc codebase hiện tại trước khi lựa chọn phương án triển khai.

Ưu tiên tái sử dụng hệ thống hiện có.

Tách các module:

- Game Controller.
- Player Controller.
- Camera Controller.
- Weapon System.
- Enemy Manager.
- Wave Manager.
- Pet Controller.
- Pet Evolution System.
- Boss Manager.
- Collision System.
- Resource System.
- Shop System.
- Progression System.
- Score Manager.
- Audio Manager.
- UI Manager.

Nếu sử dụng Three.js, tối ưu bằng:

- InstancedMesh.
- Object Pooling.
- Spatial Hashing.
- Efficient Collision Detection.
- Particle Pooling.
- Animation Optimization.
- Delta Time hoặc Fixed Timestep.
- Adaptive Quality.
- GLTF/GLB Optimization.

Mục tiêu hướng tới 60 FPS trên desktop và trải nghiệm ổn định trên mobile.

### 21. Implementation Plan

Phase 1: Player, Camera, Arena, Movement, Enemy AI và Auto Combat.

Phase 2: Weapon System, Wave System, Resource, Level Up và Shop.

Phase 3: Gecko Pet, Pet AI, Tongue Attack và 10 cấp độ tiến hóa.

Phase 4: Mini Boss và 5 Final Boss.

Phase 5: Animation, VFX, Audio, Responsive UI và Performance.

Phase 6: Leaderboard Integration, Playtest, Balance và Regression Testing.

Kiểm thử sau mỗi Phase trước khi chuyển sang Phase tiếp theo.

### 22. Acceptance Criteria

- Nhân vật con người có thể di chuyển tự do 360 độ.
- Vũ khí tự động tấn công đúng mục tiêu.
- Có thể trang bị tối đa 6 vũ khí.
- Pet tắc kè tự động theo dõi và hỗ trợ người chơi.
- Pet phóng lưỡi đúng animation.
- Pet có 10 cấp độ tiến hóa.
- Có đầy đủ 10 Wave.
- Có hệ thống Shop, Merge, Reroll và nâng cấp.
- Có 5 Final Boss với cơ chế chiến đấu khác nhau.
- Có Game Over và Victory.
- Có bảng xếp hạng riêng.
- Hỗ trợ desktop và mobile.
- Không gây lỗi cho các mini game khác.
- Không phát sinh lỗi console nghiêm trọng.
- Không xảy ra memory leak sau nhiều lượt chơi.

### 23. Yêu cầu thực thi

Không chỉ xây dựng mockup hoặc giao diện minh họa.

Hãy triển khai một game hoàn chỉnh có thể chơi thực tế trên trình duyệt.

Trước khi chỉnh sửa, phân tích toàn bộ source code hiện tại và xác định phạm vi ảnh hưởng.

Chủ động triển khai, chạy thử, kiểm tra gameplay, sửa lỗi và cân bằng độ khó.

Không tự ý thay đổi những thành phần nằm ngoài phạm vi game Muỗi đột kích.

Tận dụng tối đa model động vật và tài nguyên sẵn có trong BugGO.

Mục tiêu cuối cùng là xây dựng một game có chiều sâu chiến thuật tương tự Brotato, nhưng mang bản sắc riêng của BugGO thông qua hệ thống vũ khí gia đình, Pet tắc kè tiến hóa và 5 Final Boss đặc trưng.