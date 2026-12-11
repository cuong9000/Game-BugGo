# BUGGO – SPIDER WEB ADVENTURE: 50 LEVELS WITH THREE.JS

> Current difficulty2026-12-11: owner-approved Hard, spider-web-master-v3. Garden1-10 preserved;20s unchanged. Separate lazy hard-chapters11-50 keep3star solutions, add timing/kinematic challenge and Kingdom support ropes. V1/V2 replay and best-per-level stars/unlocks retained; V3 ranking merges all versions. Details: reports/spider-hard/README.md. Older descriptions below are historical.

## 1. Vai trò

Bạn là Senior Game Developer, Three.js Developer, Physics Programmer, Game Designer và 3D Game Artist.

Hãy nâng cấp toàn bộ game Nhện giăng tơ hiện tại của BugGO thành một game giải đố vật lý 3D gồm 50 màn chơi, có chiều sâu logic, môi trường đa dạng và chất lượng đồ họa chuyên nghiệp.

## 2. Gameplay Core

Giữ nguyên bản chất gameplay hiện tại:

- Ruồi được treo trên một hoặc nhiều sợi tơ.
- Người chơi vuốt qua sợi tơ để cắt.
- Sử dụng trọng lực, quán tính, lực đàn hồi và chuyển động con lắc để đưa ruồi đến nhện.
- Thu thập tối đa 3 sao trong quá trình di chuyển.
- Hoàn thành mỗi Level trong 20 giây.
- Người chơi thua khi hết giờ, ruồi rơi khỏi màn chơi hoặc gặp vật thể nguy hiểm.
- Hỗ trợ thao tác chuột trên PC và cảm ứng trên Mobile.

Không chuyển đổi thành game tự xây dựng mạng nhện hoặc điều khiển nhện săn mồi.

## 3. Art Direction

Phong cách thiết kế:

- Premium Cozy Low-poly 3D.
- Stylized Cartoon Game.
- Cute, playful, colorful.
- Hình khối bo cạnh nhẹ.
- Màu sắc hài hòa.
- Soft Shadow.
- Ambient Occlusion nhẹ.
- Ánh sáng có chiều sâu.
- Hiệu ứng vật lý sinh động.
- Ưu tiên nhân vật và vật thể gameplay.
- Background đóng vai trò hỗ trợ, không làm rối màn chơi.

Toàn bộ môi trường và đối tượng gameplay phải được xây dựng bằng Three.js.

Không sử dụng hình ảnh 2D phẳng hoặc emoji để thay thế cho các vật thể gameplay 3D chính.

## 4. Cấu trúc Chapter

Thiết kế 4 Chapter chính và 1 Final Chapter, mỗi Chapter có 10 Level.

### Chapter 1 – Green Garden / Khu vườn xanh

Level 01–10.

Môi trường:

- Thảm cỏ.
- Cành cây.
- Lá cây.
- Hoa dại.
- Hàng rào gỗ.
- Đá cuội.
- Ánh sáng ban ngày.

Logic từng Level:

1. Cắt một sợi tơ và rơi thẳng.
2. Thu thập ba sao trên đường rơi.
3. Cắt đồng thời hai sợi tơ.
4. Tận dụng cú đu sang phải.
5. Tận dụng cú đu sang trái.
6. Vượt qua chiếc lá chắn đường.
7. Trượt trên cành cây nghiêng.
8. Cắt ba sợi tơ theo trình tự.
9. Vượt qua khe hẹp của hàng rào.
10. Kết hợp nhiều sợi tơ, vật cản và cú đu ngược.

### Chapter 2 – Mushroom Forest / Rừng nấm

Level 11–20.

Môi trường:

- Nấm khổng lồ nhiều hình dáng.
- Rêu xanh.
- Dây leo.
- Bào tử phát sáng.
- Thực vật nhiều tầng.
- Ánh sáng xuyên qua tán cây.

Logic từng Level:

11. Bật nảy trên mũ nấm.
12. Nảy theo góc nghiêng.
13. Nảy qua hai cây nấm.
14. Tạo độ cao để tiếp cận nhện.
15. Đu vòng qua nấm khổng lồ.
16. Điểm neo trên dây leo chuyển động.
17. Đón đúng thời điểm nấm di chuyển.
18. Tận dụng luồng khí bào tử.
19. Kết hợp cú đu, nấm và khe hẹp.
20. Tạo chuỗi nhiều lần bật nảy liên tiếp.

### Chapter 3 – Abandoned Warehouse / Nhà kho bỏ hoang

Level 21–30.

Môi trường:

- Thùng gỗ và hộp carton.
- Kệ hàng cũ.
- Quạt máy.
- Bánh răng.
- Ròng rọc.
- Lò xo.
- Công tắc.
- Băng chuyền.
- Ánh sáng vàng xuyên qua cửa sổ.

Logic từng Level:

21. Vượt thùng gỗ.
22. Sử dụng lò xo.
23. Tận dụng luồng gió ngang.
24. Vượt qua gió ngược.
25. Vượt qua bánh răng xoay.
26. Sử dụng bệ nâng.
27. Cắt đối trọng kích hoạt ròng rọc.
28. Kích hoạt công tắc mở cửa.
29. Tạo phản ứng dây chuyền.
30. Kết hợp toàn bộ cơ chế nhà kho.

### Chapter 4 – Spider Silk Cave / Hang động tơ nhện

Level 31–40.

Môi trường:

- Hang đá.
- Mạng nhện lớn.
- Thạch nhũ.
- Pha lê phát sáng.
- Vực sâu.
- Bong bóng.
- Ánh sáng xanh tím huyền bí.

Logic từng Level:

31. Cắt bốn sợi tơ theo trình tự.
32. Kích hoạt điểm neo tự động.
33. Di chuyển qua nhiều điểm neo.
34. Tận dụng tơ đàn hồi.
35. Xử lý sợi tơ tự đứt.
36. Cắt tơ giữ đá để mở đường.
37. Vượt chướng ngại vật pha lê.
38. Sử dụng bong bóng để vượt vực.
39. Kết hợp nhiều loại điểm neo và sợi tơ.
40. Giải bài toán tổng hợp trong hang động.

### Final Chapter – Insect Kingdom / Vương quốc côn trùng

Level 41–50.

Môi trường:

- Lâu đài côn trùng.
- Công trình bằng cành cây và lá.
- Cổng hoàng gia.
- Các nền tảng bằng hạt dẻ và gỗ.
- Đèn phát sáng.
- Nhân vật côn trùng đặc trưng của BugGO.

Logic từng Level:

41. Đưa hai con ruồi đến một con nhện.
42. Đưa hai con ruồi đến hai con nhện tương ứng.
43. Đưa ruồi vàng đến trước ruồi thường.
44. Tận dụng kiến vận chuyển nền tảng.
45. Vượt qua bọ cánh cứng di chuyển.
46. Tận dụng luồng gió từ chuồn chuồn.
47. Kích hoạt cơ chế thay đổi trọng lực.
48. Đưa ruồi đến nhện đang di chuyển.
49. Giải mê cung kết hợp nhiều cơ chế.
50. Giải bài toán tổng hợp nhiều giai đoạn.

## 5. Three.js Gameplay Object System

Tạo hệ thống đối tượng gameplay 3D có khả năng tái sử dụng.

Danh sách các đối tượng:

- Spider.
- Fly.
- GoldenFly.
- Rope.
- Anchor.
- AutomaticAnchor.
- ElasticRope.
- CollectibleStar.
- WoodenBlock.
- LeafPlatform.
- BranchPlatform.
- MushroomBouncePad.
- MovingMushroom.
- Spring.
- WindFan.
- RotatingGear.
- MovingPlatform.
- ConveyorBelt.
- Pulley.
- Counterweight.
- PressureSwitch.
- MovingDoor.
- FallingRock.
- CrystalObstacle.
- FloatingBubble.
- GravitySwitch.
- AntCarrier.
- BeetleObstacle.
- DragonflyWindZone.

Mỗi đối tượng phải có:

- Three.js Mesh hoặc Group riêng.
- Collider phù hợp với hình dáng gameplay.
- Material đồng nhất Art Direction.
- Animation riêng nếu cần.
- Trạng thái tương tác.
- Cơ chế Reset.
- Cơ chế Dispose.
- Cấu hình thông qua Level Data.

Ưu tiên tạo mô hình bằng Three.js Geometry, procedural modeling và custom BufferGeometry. Tái sử dụng geometry và material để giảm draw call.

## 6. Hệ thống nhân vật

### Spider

Tạo nhện 3D có:

- Thân hình tròn, dễ thương.
- 8 chân có khớp chuyển động.
- Đôi mắt lớn.
- Mắt nhìn theo vị trí ruồi.
- Animation há miệng khi ruồi đến gần.
- Animation nhai khi bắt được ruồi.
- Animation vui mừng khi chiến thắng.
- Animation thất vọng khi thất bại.
- Idle Animation nhẹ nhàng.

### Fly

Tạo ruồi 3D có:

- Thân và đầu phân biệt rõ ràng.
- Hai cánh chuyển động liên tục.
- Đôi mắt lớn.
- Animation hoảng hốt khi rơi.
- Xoay nhẹ theo vận tốc và hướng chuyển động.
- Phản ứng khi chạm hoặc va vào vật thể.

Chuyển động của ruồi phải được điều khiển bởi hệ thống vật lý, không sử dụng animation định sẵn để giả lập quỹ đạo.

## 7. Rope Physics System

Nâng cấp hệ thống tơ hiện tại:

- Rope Constraint.
- Distance Constraint.
- Pendulum Motion.
- Momentum Conservation.
- Elastic Rope.
- Rope Tension.
- Automatic Attachment.
- Rope Cutting Detection.

Sử dụng Three.js để hiển thị sợi tơ bằng Line, TubeGeometry hoặc geometry động phù hợp.

Khi cắt tơ:

- Phát hiện giao điểm giữa đường vuốt và sợi tơ.
- Hủy constraint tương ứng.
- Giữ vận tốc hiện tại của ruồi.
- Tạo hiệu ứng sợi tơ co lại hoặc rơi nhẹ.
- Phát âm thanh cắt tơ.
- Không tạo lực đẩy bất hợp lý khi cắt.

Giữ mô phỏng gameplay trên mặt phẳng XY, nhưng render toàn bộ vật thể bằng Three.js 3D để đảm bảo tính chính xác của gameplay giải đố.

Three.js chỉ đảm nhiệm phần render. Tái sử dụng Physics Engine hiện tại hoặc bổ sung thư viện vật lý phù hợp sau khi phân tích source code.

## 8. Interactive Object Physics

Mỗi vật thể tương tác phải thực sự ảnh hưởng đến chuyển động của ruồi.

MushroomBouncePad:
- Biến dạng khi ruồi chạm.
- Tạo lực bật theo góc và hệ số đàn hồi.

WindFan:
- Cánh quạt xoay.
- Tạo vùng lực gió có hướng.
- Hiển thị hạt gió hoặc đường gió để người chơi dễ nhận biết.

MovingPlatform:
- Di chuyển theo quỹ đạo xác định.
- Có va chạm với ruồi.

Pulley và Counterweight:
- Liên kết chuyển động giữa vật nặng và vật thể cần nâng.

PressureSwitch:
- Kích hoạt khi ruồi hoặc vật nặng chạm vào.

AutomaticAnchor:
- Tự tạo thêm constraint khi ruồi đi vào phạm vi kích hoạt.

FloatingBubble:
- Tạo lực nổi.
- Có thể bị làm vỡ bằng thao tác chạm.

GravitySwitch:
- Thay đổi hướng trọng lực khi được kích hoạt.

## 9. Level Design System

Sử dụng Data-driven Level Design.

Mỗi Level có file cấu hình độc lập chứa:

- Level ID.
- Chapter ID.
- Environment Theme.
- Spider Position.
- Fly Position.
- Anchor Positions.
- Rope Definitions.
- Rope Length.
- Rope Types.
- Obstacle Definitions.
- Interactive Objects.
- Star Positions.
- Gravity.
- Time Limit.
- Win Conditions.
- Lose Conditions.
- Hint.
- Reference Solution.

Không hardcode 50 Level trong một component.

Không tạo ngẫu nhiên các màn chơi mà chưa kiểm chứng lời giải.

Mỗi Level phải có ít nhất một lời giải hoàn chỉnh trong 20 giây và ít nhất một lời giải thu thập đủ 3 sao.

## 10. Camera và bố cục

- Sử dụng góc nhìn chính diện hoặc phối cảnh nhẹ.
- Giữ toàn bộ gameplay trong khung hình.
- Không xoay camera trong quá trình giải đố.
- Vật thể 3D có chiều sâu nhưng không gây sai lệch vị trí tương tác.
- Tự động điều chỉnh bố cục theo kích thước màn hình.
- Không để UI che khuất điểm neo, ruồi hoặc vật thể tương tác.
- Phân biệt rõ Background, Gameplay Objects và Foreground Decoration.

## 11. Chapter Transition

Khi hoàn thành Level 10, 20, 30 và 40:

- Hiển thị hiệu ứng hoàn thành Chapter.
- Mở khóa khu vực tiếp theo trên bản đồ.
- Camera di chuyển tới khu vực mới.
- Thay đổi Environment Theme.
- Thay đổi nhạc nền và Ambient Sound phù hợp.

Khi hoàn thành Level 50:

- Hiển thị hiệu ứng chiến thắng đặc biệt.
- Tổng kết số sao đã thu thập.
- Lưu tiến trình hoàn thành game.
- Cho phép chơi lại các Level để đạt đủ 150 sao.

## 12. Level Editor nội bộ

Tạo công cụ Level Editor để thiết kế và cân bằng các màn chơi.

Cho phép kéo thả các đối tượng Three.js, tạo điểm neo, nối tơ, chỉnh thông số vật lý, đặt sao, chạy thử và ghi lại lời giải.

Hỗ trợ Import và Export Level JSON.

Level Editor chỉ xuất hiện trong môi trường phát triển hoặc chế độ Developer.

## 13. Performance Optimization

- Sử dụng InstancedMesh cho vật thể trang trí lặp lại.
- Shared Geometry và Shared Material.
- Object Pooling.
- Frustum Culling.
- Lazy Loading theo Chapter.
- Fixed Physics Timestep.
- Continuous Collision Detection cho vật thể tốc độ cao nếu cần.
- Giới hạn hiệu ứng Particle.
- Adaptive Device Pixel Ratio.
- Tối ưu Shadow Map.
- Không sử dụng quá nhiều nguồn sáng động.
- Quản lý và giải phóng tài nguyên đúng cách khi chuyển Level hoặc thoát gameplay.
- Hủy event listener và animation loop không còn sử dụng.
- Tránh memory leak và lỗi WebGL xuất hiện mảng đen.

Mục tiêu 60 FPS trên PC phù hợp và tối thiểu 30 FPS ổn định trên Mobile phổ thông.

## 14. Acceptance Criteria

- Có đầy đủ 50 Level thuộc 5 khu vực.
- Mỗi Level có bài toán vật lý riêng.
- Toàn bộ đối tượng gameplay chính được render bằng Three.js.
- 5 môi trường có Art Direction khác nhau rõ rệt.
- Nhện và ruồi có animation sinh động.
- Các vật thể tương tác đúng logic vật lý.
- Sợi tơ có thể cắt chính xác bằng chuột và cảm ứng.
- Pause, Resume và Retry hoạt động chính xác.
- Toàn bộ 50 Level có lời giải được kiểm chứng.
- Có thể thu thập đủ 150 sao.
- Không ảnh hưởng đến các game khác trong BugGO.
- Giữ nguyên hệ thống lưu tiến trình và bản đồ chọn Level hiện tại.

## 15. Yêu cầu triển khai

Phân tích source code hiện tại trước khi thực hiện.

Tái sử dụng hệ thống game đang có, chỉ refactor hoặc bổ sung các module cần thiết.

Triển khai theo từng Chapter, kiểm thử vật lý và khả năng giải đố trước khi phát triển Chapter tiếp theo.

Không chỉ tạo mockup, hình minh họa hoặc bản mô tả. Hãy trực tiếp triển khai thành gameplay hoàn chỉnh trong source code của BugGO.