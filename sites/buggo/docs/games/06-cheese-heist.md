# PHÁT TRIỂN MINI GAME: CHUỘT TRỘM PHÔ MAI V2 – CHEESE RACING

> Current balance2026-12-11: owner-approved Hard, cheese-racing-v4. Firstlap unchanged; AI item rate1.25x fromlap2,25%of centre cheese shifted sideways fromlap2, sweeper gap/1.3 fromlap3. Cats,6racers/5laps, speed caps and score values preserved. V2/V3 replay retained. See reports/cheese-hard/README.md; older notes below historical.

> Runtime update2026-12-11: `cheese-racing-v3`, vẫn6tay đua/5vòng. Xe tự bám hướng cong, trái/phải chọn vị trí mặt đường; còn drift, lùi và vật phẩm. Gia tốc4.6, chạm rào chậm0.7s và đẩy vào trong; đứng kẹt4s hồi xe cùng progress, không thưởng checkpoint. Vòng đầu14phô mai nhỏ ở giữa, mỗi lần nhặt +1energy, đủ10 dùng Turbo3s/khiên3s;18hộp trải cả5vòng. Mèo xuất hiện ở0.4/2.4/4.4vòng, báo trước1.5s tại làn cố định. Thứ hạng theo về đích, điểm vẫn là phần hạng + phô mai mang về + drift +100nếu giao nguyên vẹn. Replay v2 giữ riêng; bảng xếp hạng gộp cùng nhóm cũ không sửa dữ liệu. Chi tiết/bằng chứng:`../../reports/cheese-accessibility/README.md`.

## 1. Vai trò và nhiệm vụ

Bạn là một đội ngũ phát triển game chuyên nghiệp, bao gồm:

- Senior Game Developer.
- Racing Game Designer.
- Physics Engineer.
- 3D Technical Artist.
- AI Programmer.
- Level Designer.
- UI/UX Designer.
- Sound Designer.
- QA Engineer.

Dựa trên toàn bộ source code và kiến trúc hiện tại của BugGO:

https://game-bug-go.vercel.app/

Hãy phát triển hoặc cập nhật mini game Chuột trộm phô mai theo định hướng mới:

**Cheese Racing – 3D Kart Racing & Cheese Heist.**

Đọc các tài liệu liên quan:

- AGENTS.md.
- docs/MASTER_PROMPT.md.
- docs/PRODUCT_REQUIREMENTS.md.
- docs/ARCHITECTURE.md.
- docs/games/06-cheese-heist.md.

Đặc tả gameplay V2 này thay thế những yêu cầu gameplay V1 có nội dung xung đột.

Yêu cầu bắt buộc:

- Tái sử dụng BugGO Shared Game Framework nếu đã được triển khai.
- Giữ nguyên Game ID hiện tại nếu đã tồn tại.
- Không làm ảnh hưởng đến các game khác.
- Đồng bộ Art Direction với BugGO.
- Tập trung vào cảm giác điều khiển xe và trải nghiệm đua xe.
- Chủ động lập trình, kiểm thử và sửa lỗi.
- Không chỉ dừng lại ở việc phân tích hoặc đề xuất giải pháp.

Tham khảo trải nghiệm đua xe arcade của Mario Kart và các game Kart Racing, nhưng không sao chép nhân vật, đường đua, model, âm thanh hoặc nhận diện thương hiệu của các game tham chiếu.

## 2. Tổng quan gameplay

- Tên game: Chuột trộm phô mai.
- Tên tiếng Anh: Cheese Racing.
- Thể loại: Arcade Kart Racing / Adventure.
- Không gian: Real-time 3D.
- Góc nhìn: Third-person Racing Camera.
- Nhân vật chính: Chuột.
- Phương tiện: Xe đua tự chế.
- Số tay đua: 6, bao gồm người chơi và 5 đối thủ AI.
- Số đường đua đề xuất: 30.
- Số chương: 10.
- Số cấp độ tiến hóa: 10.
- Số vòng đua: 1–3 vòng tùy đường đua.
- Chế độ mặc định: Single-player Racing.

Người chơi điều khiển chuột lái xe đua qua các khu vực trong BugGO House.

Nhiệm vụ:

- Cạnh tranh với các tay đua AI.
- Thu thập phô mai.
- Drift qua các khúc cua.
- Sử dụng Nitro.
- Thu thập và sử dụng vật phẩm hỗ trợ.
- Né chướng ngại vật.
- Né mèo truy đuổi.
- Bảo vệ số phô mai đang vận chuyển.
- Về đích tại hang chuột.
- Mở khóa xe, đường đua và ngoại hình mới.

Core Gameplay Loop:

Chọn đường đua → Chọn xe → Bắt đầu đua → Thu thập phô mai → Drift và tăng tốc → Né nguy hiểm → Vượt đối thủ → Về hang chuột → Nhận phần thưởng → Mở khóa nội dung mới.

Không phát triển Multiplayer Online trong MVP.

Thiết kế kiến trúc có khả năng mở rộng Multiplayer trong tương lai nhưng không xây dựng trước các hệ thống mạng chưa cần thiết.

## 3. Các chế độ chơi

### Cheese Race

Chế độ chính.

- 6 tay đua.
- Đua theo số vòng quy định.
- Thu thập phô mai trong quá trình đua.
- Sử dụng vật phẩm hỗ trợ.
- Xếp hạng dựa trên thứ tự về đích.
- Phô mai được xác nhận khi hoàn thành cuộc đua.

### Time Trial

- Chỉ có người chơi.
- Không có đối thủ AI.
- Mục tiêu hoàn thành đường đua nhanh nhất.
- Không có vật phẩm ngẫu nhiên làm sai lệch kết quả.
- Có thể bổ sung Ghost Car từ kỷ lục cá nhân.

### Cheese Delivery

- Thu thập số lượng phô mai theo yêu cầu.
- Vận chuyển về hang trong thời gian giới hạn.
- Né mèo và bẫy.
- Không bắt buộc cạnh tranh với các tay đua khác.

### Cat Chase

- Mèo truy đuổi người chơi từ phía sau.
- Người chơi phải duy trì tốc độ.
- Vượt qua chướng ngại vật.
- Thu thập phô mai.
- Chạy đến vị trí hang chuột an toàn.

### Boss Race

- Xuất hiện cuối mỗi chương.
- Đường đua có thử thách đặc biệt.
- Có đối thủ mạnh hoặc mèo phục kích.
- Yêu cầu hoàn thành mục tiêu riêng.

Ưu tiên hoàn thiện Cheese Race trước khi mở rộng các chế độ còn lại.

## 4. Cơ chế điều khiển Desktop

| Thao tác | Phím |
|---|---|
| Tăng tốc | W hoặc mũi tên lên |
| Phanh / Lùi | S hoặc mũi tên xuống |
| Rẽ trái | A hoặc mũi tên trái |
| Rẽ phải | D hoặc mũi tên phải |
| Drift | Space |
| Nitro | Shift |
| Sử dụng vật phẩm | E |
| Nhìn phía sau | Q |
| Reset xe | R |
| Pause | ESC |

Yêu cầu:

- Điều khiển dễ làm quen.
- Xe tăng tốc và giảm tốc mượt mà.
- Góc đánh lái thay đổi theo tốc độ.
- Drift có thể kiểm soát.
- Không yêu cầu người chơi phải có kỹ năng mô phỏng đua xe chuyên nghiệp.
- Hỗ trợ tùy chỉnh độ nhạy điều khiển.

Có thể cung cấp Auto Acceleration như một tùy chọn hỗ trợ người chơi mới.

## 5. Cơ chế điều khiển Mobile

Ưu tiên thiết kế Mobile Landscape.

### Bên trái màn hình

- Nút rẽ trái.
- Nút rẽ phải.

Có thể bổ sung Virtual Joystick điều khiển vô lăng như một tùy chọn.

### Bên phải màn hình

- Nút tăng tốc.
- Nút phanh.
- Nút Drift.
- Nút Nitro.
- Nút sử dụng vật phẩm.

Có thể bật Auto Acceleration để giảm số lượng nút.

Yêu cầu:

- Hỗ trợ Multi-touch.
- Cho phép vừa đánh lái vừa Drift.
- Cho phép vừa tăng tốc vừa sử dụng vật phẩm.
- Không kích hoạt nhầm hành động.
- Không che khuất xe hoặc đường đua.
- Xử lý đúng Pointer Cancel và mất focus.

## 6. Arcade Vehicle Controller

Xây dựng hệ thống điều khiển xe theo phong cách Arcade Racing.

Không cần mô phỏng vật lý xe đua thực tế quá phức tạp.

Các thông số chính:

- Max Speed.
- Acceleration.
- Braking Force.
- Reverse Speed.
- Steering Angle.
- Steering Sensitivity.
- Grip.
- Drift Grip.
- Drag.
- Rolling Resistance.
- Vehicle Weight.
- Nitro Capacity.
- Collision Recovery.

Xe phải có:

- Gia tốc.
- Quán tính.
- Khả năng giảm tốc.
- Đánh lái theo tốc độ.
- Drift.
- Va chạm.
- Khả năng đi trên dốc.
- Khả năng vượt qua các đoạn đường gồ ghề.
- Reset khi bị mắc kẹt.

Các bánh xe phải xoay theo tốc độ và hướng đánh lái.

Thân xe nghiêng nhẹ khi vào cua.

Không để xe dễ lật hoặc mất kiểm soát trong những tình huống thông thường.

Ưu tiên cảm giác điều khiển vui nhộn, dễ chơi và có chiều sâu kỹ năng.

## 7. Cơ chế Drift

Drift là một trong những kỹ năng chính.

Khi người chơi giữ nút Drift và đánh lái:

- Xe chuyển sang trạng thái Drift.
- Góc trượt tăng.
- Độ bám ngang giảm.
- Xe tiếp tục di chuyển theo quán tính.
- Xuất hiện hiệu ứng bụi hoặc tia lửa ở bánh xe.
- Tích lũy năng lượng Mini Turbo.

Các cấp độ Drift:

| Cấp độ | Hiệu ứng | Phần thưởng |
|---|---|---|
| Drift 1 | Tia lửa xanh | Mini Turbo |
| Drift 2 | Tia lửa cam | Super Turbo |
| Drift 3 | Tia lửa tím | Ultra Turbo |

Khi người chơi thả nút Drift:

- Nếu đủ điều kiện, kích hoạt Turbo tương ứng.
- Xe tăng tốc trong thời gian ngắn.
- Phát hiệu ứng âm thanh.
- Hiển thị Speed Trail.

Drift chỉ tích lũy năng lượng khi người chơi thực sự di chuyển và vào cua hợp lệ.

Không cho phép Drift tại chỗ để tích lũy Turbo vô hạn.

Không để Drift trở thành yêu cầu bắt buộc ở các màn hướng dẫn đầu tiên.

## 8. Hệ thống Nitro

Nitro giúp xe tăng tốc trong thời gian ngắn.

Có thể tích lũy Nitro thông qua:

- Drift thành công.
- Thu thập vật phẩm năng lượng.
- Vượt qua Boost Pad.
- Thực hiện Perfect Dodge.
- Hoàn thành một số mục tiêu đường đua.

Khi kích hoạt Nitro:

- Tăng tốc độ tối đa.
- Tăng gia tốc.
- Tăng nhẹ Camera FOV.
- Tạo hiệu ứng gió.
- Tạo vệt sáng phía sau xe.
- Phát âm thanh động cơ tăng tốc.

Thời lượng Nitro đề xuất: 2–4 giây tùy mức năng lượng.

Nitro không mặc định giúp xe miễn nhiễm sát thương.

Người chơi vẫn cần né chướng ngại vật.

Quản lý giới hạn tốc độ và thời gian để tránh phá vỡ collision hoặc cân bằng cuộc đua.

## 9. Camera System

Sử dụng Dynamic Third-person Racing Camera.

### Camera mặc định

- Nằm phía sau và phía trên xe.
- Nhìn rõ toàn bộ chuột và xe.
- Quan sát được đường đua phía trước.
- Nhìn thấy các đối thủ ở gần.
- Nhân vật và xe chiếm khoảng 20–30% chiều cao màn hình.

### Camera khi vào cua

- Di chuyển mượt theo hướng xe.
- Có độ trễ nhẹ để tạo cảm giác tốc độ.
- Sử dụng Look Ahead để hiển thị đường cua phía trước.
- Không xoay quá nhanh.

### Camera khi Drift

- Lệch nhẹ theo hướng trượt.
- Làm nổi bật chuyển động xe.
- Giữ đường đua trong tầm nhìn.

### Camera khi Nitro

- Tăng nhẹ FOV.
- Bổ sung Speed Lines.
- Không sử dụng Motion Blur quá mạnh.

### Camera khi mèo truy đuổi

- Có thể mở rộng góc nhìn.
- Hiển thị một phần mèo hoặc bóng đổ phía sau.
- Có chỉ báo hướng nguy hiểm.
- Không bắt buộc đổi sang góc nhìn làm mất khả năng điều khiển.

### Camera khi về đích

- Chuyển sang góc nhìn cinematic ngắn.
- Thể hiện xe chạy vào khu vực hang chuột.
- Phô mai được đưa vào kho.
- Nhân vật ăn mừng.

Yêu cầu:

- Smooth Follow.
- Camera Damping.
- Camera Collision.
- Camera Occlusion Handling.
- Look Ahead.
- FOV Transition.
- Không xuyên qua đồ vật.

Camera phải hỗ trợ cả đường đua hẹp và đường đua có nhiều độ cao.

## 10. Thiết kế không gian đường đua 3D

Tạo thế giới dưới góc nhìn của một con chuột nhỏ.

Các đồ vật trong BugGO House trở thành địa hình đường đua.

Ví dụ:

- Chân bàn là cột lớn.
- Thước kẻ là cầu vượt.
- Sách là đoạn đường dốc.
- Dây điện là chướng ngại vật.
- Ống giấy là đường hầm.
- Đĩa ăn là vòng cua.
- Hộp giấy là nhà kho.
- Khăn trải bàn là đoạn đường trượt.
- Thìa là bệ phóng.

Đường đua phải có chiều sâu và nhiều cao độ.

Các thành phần:

- Đường thẳng.
- Khúc cua rộng.
- Khúc cua gấp.
- Đường dốc.
- Cầu vượt.
- Đường hầm.
- Đường vòng.
- Lối tắt.
- Boost Pad.
- Bệ nhảy.
- Khu vực nguy hiểm.
- Khu vực về đích.

Không thiết kế theo cơ chế ba làn cố định như Gián sinh tồn V2.

Người chơi được tự do đánh lái trong phạm vi chiều rộng đường đua hợp lệ.

## 11. Track System

Mỗi đường đua cần có:

- Track ID.
- Chapter ID.
- Track Name.
- Track Version.
- Track Geometry.
- Racing Line.
- Spawn Positions.
- Checkpoints.
- Lap Count.
- AI Waypoints.
- Recovery Points.
- Cheese Spawn Points.
- Item Spawn Points.
- Hazard Zones.
- Shortcut Routes.
- Finish Line.
- Mouse Base.

Sử dụng spline hoặc waypoint graph để định nghĩa đường đua.

Yêu cầu:

- Kiểm tra checkpoint theo đúng thứ tự.
- Không tính hoàn thành vòng khi người chơi đi ngược chiều.
- Không cho phép bỏ qua checkpoint bằng cách đi tắt trái phép.
- Tính thứ hạng dựa trên số vòng, checkpoint và tiến độ dọc đường đua.
- Hỗ trợ lối tắt hợp lệ.
- Khôi phục xe tại checkpoint an toàn khi rơi ra ngoài đường.
- Không để người chơi bị mắc kẹt vĩnh viễn.

## 12. Hệ thống xe đua

Thiết kế xe tự chế từ những vật dụng trong nhà.

Không sử dụng xe đua kích thước thực của con người.

| Level | Tên xe | Thiết kế |
|---|---|---|
| 1 | Bottle Cap Kart | Xe từ nắp chai |
| 2 | Matchbox Racer | Xe hộp diêm |
| 3 | Tin Can Kart | Xe từ lon nhỏ |
| 4 | Wooden Racer | Xe gỗ tự chế |
| 5 | Cheese Cruiser | Xe hình phô mai |
| 6 | Spoon Rocket | Xe từ thìa và linh kiện |
| 7 | Turbo Mouse | Xe thể thao thu nhỏ |
| 8 | Electric Cheese | Xe điện phong cách công nghệ |
| 9 | Golden Racer | Xe đua vàng |
| 10 | Cheese King GT | Xe đua hoàng gia |

Mỗi xe có thông số:

- Speed.
- Acceleration.
- Handling.
- Drift.
- Weight.
- Cargo Capacity.
- Nitro Efficiency.

Không thiết kế xe cấp độ cao vượt trội tuyệt đối.

Các xe có ưu điểm và nhược điểm riêng.

Ví dụ:

- Xe nhẹ tăng tốc nhanh nhưng dễ mất kiểm soát khi va chạm.
- Xe nặng có khả năng giữ phô mai tốt hơn nhưng gia tốc thấp.
- Xe chuyên Drift có khả năng vào cua tốt.
- Xe vận chuyển có dung lượng phô mai lớn hơn.

Không yêu cầu thanh toán để mở khóa xe.

## 13. Nhân vật chuột 3D

Thiết kế theo phong cách Stylized 3D Cartoon.

Yêu cầu:

- Đầu tròn.
- Đôi tai lớn.
- Mắt có biểu cảm.
- Đuôi dài có chuyển động.
- Thân hình nhỏ gọn.
- Dáng ngồi lái xe tự nhiên.
- Hai tay giữ vô lăng.
- Trang phục và phụ kiện theo cấp độ.

Chuột phải luôn nhìn thấy rõ khi ngồi trong xe.

Không thiết kế thân xe quá lớn che toàn bộ nhân vật.

Sử dụng xe kiểu Kart mở hoặc xe mui trần.

Động vật là trọng tâm thị giác, phương tiện và background đóng vai trò hỗ trợ.

## 14. Animation nhân vật

### Idle

- Chuột quan sát xung quanh.
- Tai chuyển động.
- Đuôi dao động nhẹ.
- Tay giữ vô lăng.
- Chớp mắt tự nhiên.

### Driving

- Tay xoay vô lăng theo hướng đánh lái.
- Cơ thể nghiêng theo khúc cua.
- Tai và đuôi chuyển động theo tốc độ.

### Drifting

- Cơ thể nghiêng mạnh hơn.
- Biểu cảm tập trung.
- Tay điều khiển vô lăng.
- Đuôi chuyển động theo quán tính.

### Nitro

- Chuột hơi ngả về phía sau.
- Tai bị gió thổi.
- Có biểu cảm phấn khích.

### Cheese Collection

- Nhân vật vui mừng.
- Phô mai được chuyển vào khoang chứa phía sau xe.
- Có hiệu ứng cộng điểm.

### Collision

- Nhân vật giật mình.
- Thân xe rung nhẹ.
- Không sử dụng hiệu ứng bạo lực chân thực.

### Cat Detected

- Chuột thể hiện biểu cảm hoảng hốt.
- Tai dựng lên.
- Có chuyển động nhìn về phía mèo khi phù hợp.

### Jump

- Nhân vật phản ứng với trạng thái xe trên không.
- Khi tiếp đất, cơ thể nén nhẹ.
- Animation không thay đổi vật lý gameplay.

### Victory

- Chuột giơ tay ăn mừng.
- Có thể đứng lên trên xe sau khi xe đã dừng.
- Hiển thị phô mai đã thu thập.

### Defeat

- Chuột buồn hoặc tiếc nuối theo phong cách hài hước.

### Evolution

- Nhân vật phát sáng.
- Ngoại hình và trang phục chuyển đổi.
- Có animation mở khóa xe mới nếu đạt điều kiện.

## 15. Hệ thống phô mai

Phô mai xuất hiện dọc đường đua.

| Loại | Điểm đề xuất | Tải trọng |
|---|---:|---:|
| Vụn phô mai | 5 | 1 |
| Phô mai nhỏ | 10 | 2 |
| Phô mai lát | 20 | 3 |
| Phô mai tam giác | 50 | 5 |
| Phô mai lớn | 100 | 10 |
| Phô mai vàng | 200 | 5 |
| Phô mai hoàng gia | 500 | 20 |

Các dạng bố trí:

- Dọc đường thẳng.
- Theo Racing Line.
- Trên đường cua.
- Trong đường hầm.
- Trên cầu vượt.
- Tại lối tắt.
- Tại khu vực nguy hiểm.
- Trong sự kiện đặc biệt.

Yêu cầu:

- Không spawn phô mai bên trong vật cản.
- Không tạo tuyến thu thập buộc người chơi va chạm.
- Có hiệu ứng ánh sáng dễ nhận diện.
- Chỉ thu thập mỗi vật phẩm một lần trong phạm vi spawn hợp lệ.
- Có quy tắc respawn rõ ràng giữa các vòng đua nếu cần.

## 16. Cheese Cargo System

Phô mai thu thập được lưu trong khoang chứa phía sau xe.

Không cộng toàn bộ vào điểm vận chuyển chính thức ngay lập tức.

Các chỉ số:

- Current Cargo.
- Cargo Capacity.
- Cargo Weight.
- Pending Cheese Score.
- Delivered Cheese Score.

Khả năng vận chuyển ban đầu đề xuất: 30 đơn vị tải trọng.

Khi thu thập phô mai:

- Số lượng phô mai trên xe tăng lên về mặt hình ảnh.
- Trọng lượng xe tăng.
- Gia tốc và khả năng điều khiển thay đổi nhẹ.

| Tải trọng | Gia tốc tương đối | Đặc điểm |
|---|---:|---|
| 0–25% | 100% | Linh hoạt |
| 26–50% | 98% | Bình thường |
| 51–75% | 95% | Hơi nặng |
| 76–100% | 90% | Đầy khoang |

Không giảm tốc độ quá nhiều khiến người chơi không muốn thu thập phô mai.

Ưu tiên tác động nhẹ vào gia tốc, khả năng Drift và quán tính.

Khi đầy khoang:

- Hiển thị cảnh báo.
- Không thu thập thêm nếu vượt dung lượng.
- Có thể ghé điểm giao hàng nếu đường đua hỗ trợ.

Khi va chạm mạnh:

- Có thể rơi một phần phô mai.
- Hiển thị animation phô mai văng ra.
- Giới hạn thời gian tồn tại của phô mai bị rơi.
- Người chơi khác có thể thu thập nếu luật chế độ cho phép.

## 17. Hệ thống vận chuyển về hang

Hang chuột là khu vực đích hoặc trạm giao phô mai.

### Trong Cheese Race

- Người chơi vận chuyển phô mai đến đích ở vòng cuối.
- Chỉ xác nhận điểm vận chuyển sau khi hoàn thành cuộc đua.
- Không bắt buộc đầy khoang mới được về đích.

### Trong Cheese Delivery

- Có thể giao phô mai nhiều lần.
- Có các trạm giao hàng trên đường.
- Hoàn thành khi đạt đủ mục tiêu vận chuyển.

Khi giao phô mai:

- Xe đi qua khu vực giao hàng hợp lệ.
- Phô mai chuyển từ xe vào kho.
- Reset tải trọng đã giao.
- Phát hiệu ứng ánh sáng.
- Cập nhật điểm số.

Không xác nhận cùng một lượng phô mai nhiều lần.

Tách biệt trạng thái phô mai đang vận chuyển và phô mai đã giao thành công.

## 18. Perfect Delivery

Kích hoạt khi:

- Hoàn thành cuộc đua hoặc mục tiêu giao hàng.
- Đáp ứng tỷ lệ phô mai mục tiêu của đường đua.
- Không làm mất phô mai trong phạm vi điều kiện thử thách.

Hiệu ứng:

- Hiển thị PERFECT DELIVERY.
- Cộng điểm thưởng.
- Hiển thị khoang phô mai đầy.
- Nhân vật ăn mừng.
- Phát âm thanh đặc biệt.

Perfect Delivery không bắt buộc để hoàn thành đường đua.

Không để mục tiêu Perfect Delivery khiến người chơi phải bỏ qua việc về đích hoặc phá vỡ luật đua.

## 19. AI đối thủ đua xe

Mặc định có 5 tay đua chuột AI.

Mỗi đối thủ có phong cách đua khác nhau.

### Speed Racer

- Ưu tiên tốc độ.
- Tăng tốc tốt trên đường thẳng.
- Có thể giảm hiệu quả ở đường cua gấp.

### Drift Master

- Tận dụng Drift.
- Có lợi thế tại đường nhiều khúc cua.

### Cheese Collector

- Ưu tiên thu thập phô mai.
- Có thể chọn đường dài hơn để lấy vật phẩm.

### Tactical Racer

- Sử dụng vật phẩm theo tình huống.
- Chọn lối tắt hợp lệ.

### Defensive Racer

- Ưu tiên né nguy hiểm.
- Ít va chạm.
- Giữ đường đua ổn định.

Xây dựng AI Racing Controller dựa trên:

- Racing Line.
- Waypoint Navigation.
- Look Ahead.
- Speed Planning.
- Corner Detection.
- Obstacle Avoidance.
- Overtaking.
- Item Usage.
- Recovery.

AI sử dụng hệ thống điều khiển xe tương đương người chơi.

Không dịch chuyển AI bất ngờ để tạo độ khó giả.

Có thể áp dụng Rubber Banding ở mức giới hạn và được cấu hình rõ ràng.

Không để AI vượt giới hạn tốc độ hoặc sử dụng vật phẩm trái luật.

## 20. Hệ thống mèo truy đuổi

Mèo là thiên địch đặc trưng của Cheese Racing.

Mèo không phải tay đua thông thường.

Mèo xuất hiện tại các khu vực hoặc sự kiện được thiết kế trên đường đua.

Các trạng thái:

- Sleeping.
- Idle.
- Watching.
- Suspicious.
- Chase.
- Paw Attack.
- Pounce.
- Blocking.
- Recovering.

### Cat Chase

- Mèo xuất hiện phía sau xe.
- Truy đuổi trên một đoạn đường xác định.
- Người chơi cần tăng tốc, Drift hoặc sử dụng lối tắt để thoát.

### Paw Attack

- Mèo giơ chân.
- Hiển thị vùng cảnh báo.
- Chân mèo vồ xuống một phần đường đua.
- Xe có thể đánh lái để né.

### Pounce

- Mèo chuẩn bị nhảy.
- Có hướng và vùng tiếp đất được cảnh báo.
- Người chơi cần tránh khu vực đó.

### Road Blocking

- Mèo đứng chắn một phần đường.
- Người chơi phải chọn tuyến đường thay thế.
- Không chặn toàn bộ đường đua nếu không có lối thoát.

### Sleeping Cat

- Mèo ngủ gần đường đua.
- Có thể tạo chướng ngại vật tĩnh hoặc thay đổi trạng thái theo sự kiện.

Mèo không được xuất hiện ngẫu nhiên ngay trước xe mà không có thời gian phản ứng.

Không sử dụng AI mèo biết chính xác vị trí người chơi xuyên qua mọi vật cản.

## 21. Hệ thống chướng ngại vật

### Bẫy chuột lò xo

- Có phô mai đặt gần bẫy.
- Bẫy có animation và cảnh báo trước khi kích hoạt.
- Nếu xe va chạm, có thể bị giảm tốc hoặc mất một phần phô mai.

### Vũng nước

- Giảm độ bám đường.
- Làm xe dễ trượt.
- Có hiệu ứng nước khi bánh xe đi qua.

### Dầu ăn

- Tạo vùng đường trơn.
- Ảnh hưởng đến khả năng đánh lái.
- Có dấu hiệu trực quan rõ ràng.

### Chai lọ lăn

- Di chuyển qua đường đua.
- Có quỹ đạo xác định.
- Người chơi cần căn thời điểm vượt qua.

### Chổi quét

- Quét ngang đường đua.
- Có animation báo trước.
- Tạo thử thách tại các đoạn đường hẹp.

### Hộp giấy

- Chặn một phần đường.
- Có thể được sử dụng để tạo khúc cua hoặc lối tắt.

### Dây điện

- Tạo gờ nhỏ trên đường.
- Có thể khiến xe nảy nhẹ hoặc giảm tốc.

### Đồ vật rơi

- Có bóng cảnh báo trước khi rơi.
- Không xuất hiện bất ngờ ngay tại vị trí xe.

### Cửa đóng mở

- Xuất hiện trong đường hầm hoặc kho thực phẩm.
- Có chu kỳ chuyển động rõ ràng.

### Lỗ hổng đường đua

- Yêu cầu sử dụng bệ nhảy hoặc tuyến đường phù hợp.
- Nếu rơi, xe được đưa về checkpoint an toàn.

Không tạo chướng ngại vật làm toàn bộ cuộc đua không thể hoàn thành.

## 22. Lối tắt và đường đua bí mật

Tạo Shortcut Routes để tăng chiều sâu chiến thuật.

Ví dụ:

- Đường hầm bằng ống giấy.
- Khe hẹp giữa các đồ vật.
- Cầu bằng thước kẻ.
- Đường dốc trên sách.
- Lối xuyên qua hộp giấy.
- Đường dưới gầm tủ.

Một số lối tắt:

- Yêu cầu đạt đủ tốc độ.
- Yêu cầu Drift chính xác.
- Yêu cầu sử dụng Boost Pad.
- Có bẫy hoặc nguy cơ bị mèo phát hiện.

Lối tắt phải được đánh dấu hợp lệ trong Track Config.

Không xử lý lối tắt hợp lệ như hành vi gian lận checkpoint.

AI có thể sử dụng một số lối tắt tùy theo độ khó và phong cách đua.

## 23. Hệ thống vật phẩm hỗ trợ

Tạo các Item Box xuất hiện dọc đường đua.

Khi người chơi đi qua Item Box:

- Nhận một vật phẩm hợp lệ.
- Hiển thị icon trên HUD.
- Sử dụng bằng phím E hoặc nút tương ứng trên Mobile.

| Vật phẩm | Tác dụng |
|---|---|
| Nitro Bottle | Bổ sung năng lượng Nitro |
| Cheese Shield | Chống một lần va chạm gây mất phô mai |
| Freeze | Đóng băng đối thủ hoặc mối nguy hiểm trong 2 giây |
| Cheese Magnet | Hút phô mai gần xe trong 5 giây |
| Oil Drop | Tạo vùng đường trơn phía sau |
| Bubble Shield | Bảo vệ xe tạm thời |
| Spring Jump | Cho phép xe vượt qua một số vật cản |
| Cat Decoy | Đánh lạc hướng mèo |
| Super Cheese | Tăng tốc và khả năng vận chuyển tạm thời |
| Golden Turbo | Tăng tốc mạnh trong thời gian ngắn |

Yêu cầu:

- Vật phẩm có giới hạn sử dụng.
- Không tạo hiệu ứng cộng dồn vô hạn.
- Có cơ chế cooldown.
- Không khiến đối thủ bị mất quyền điều khiển quá lâu.
- Có hiệu ứng âm thanh và hình ảnh rõ ràng.

Có thể điều chỉnh xác suất vật phẩm dựa trên thứ hạng.

Tay đua ở phía sau có cơ hội nhận vật phẩm hỗ trợ phục hồi vị trí tốt hơn.

Không bảo đảm chắc chắn người chơi ở cuối sẽ thắng.

## 24. Hệ thống Perfect Driving

Bổ sung các kỹ năng được ghi nhận trong cuộc đua.

### Perfect Drift

- Drift qua khúc cua hợp lệ.
- Không va chạm.
- Duy trì trạng thái trong phạm vi yêu cầu.

### Perfect Dodge

- Né thành công chướng ngại vật hoặc đòn tấn công của mèo ở khoảng cách gần.

### Perfect Jump

- Vượt qua bệ nhảy.
- Tiếp đất tại khu vực hợp lệ.
- Không va chạm.

### Clean Lap

- Hoàn thành một vòng mà không có va chạm nghiêm trọng.

### Perfect Delivery

- Giao phô mai đạt điều kiện của đường đua.

Các kỹ năng có hiệu ứng và phần thưởng riêng.

Không cộng điểm khi người chơi lặp lại một thao tác tại chỗ mà không tạo tiến độ đua thực sự.

## 25. Hệ thống 30 đường đua

Chia 30 đường đua thành 10 chương.

Mỗi chương gồm:

- Một đường đua giới thiệu cơ chế mới.
- Một đường đua nâng cao.
- Một thử thách cuối chương.

### Chương 1 – Kitchen Rookie

Đường đua 01–03.

- Kitchen Floor.
- Under the Table.
- First Cheese Cup.

Giới thiệu điều khiển xe, thu thập phô mai và đối thủ AI.

### Chương 2 – Dining Table

Đường đua 04–06.

- Plate Circuit.
- Spoon Bridge.
- Dining Cup.

Giới thiệu đường cong, cầu vượt và Drift.

### Chương 3 – Food Storage

Đường đua 07–09.

- Cereal Box Road.
- Cookie Tunnel.
- Storage Cup.

Giới thiệu đường hầm, lối tắt và tải trọng.

### Chương 4 – Wet Kitchen

Đường đua 10–12.

- Water Splash.
- Slippery Floor.
- Splash Cup.

Giới thiệu nước, dầu ăn và mặt đường có độ bám thấp.

### Chương 5 – Cat Territory

Đường đua 13–15.

- Sleeping Cat.
- Paw Attack Road.
- Cat Escape Cup.

Giới thiệu mèo truy đuổi và phục kích.

### Chương 6 – Living Room

Đường đua 16–18.

- Sofa Speedway.
- Toy City.
- Living Room Cup.

Giới thiệu bệ nhảy, đồ chơi và các đoạn đường nhiều cao độ.

### Chương 7 – Bedroom Race

Đường đua 19–21.

- Pillow Hills.
- Book Mountain.
- Midnight Cup.

Giới thiệu đường đua ban đêm và các đường dốc.

### Chương 8 – Hidden Tunnels

Đường đua 22–24.

- Wall Gap.
- Pipe Racing.
- Secret Tunnel Cup.

Giới thiệu đường hẹp và cửa đóng mở.

### Chương 9 – Golden Cheese Factory

Đường đua 25–27.

- Golden Conveyor.
- Cheese Warehouse.
- Golden Cup.

Giới thiệu phô mai giá trị cao, băng chuyền và thử thách vận chuyển.

### Chương 10 – Cheese Kingdom

Đường đua 28–30.

- Royal Speedway.
- Ultimate Cat Chase.
- Cheese Grand Prix.

Kết hợp toàn bộ cơ chế đã giới thiệu.

Mỗi đường đua phải có bố cục riêng.

Không tạo 30 đường đua bằng cách chỉ thay đổi màu sắc hoặc tên của cùng một đường đua.

## 26. Hệ thống mở khóa đường đua

Mặc định đường đua đầu tiên được mở khóa.

Đề xuất:

- Hoàn thành đường đua để mở khóa đường tiếp theo.
- Đạt Top 3 trong đường đua cuối chương để mở khóa chương tiếp theo.
- Có thể điều chỉnh yêu cầu theo độ khó sau playtest.
- Cho phép chơi lại đường đua đã mở khóa.
- Không làm mất thành tích cũ khi chơi lại.

Các trạng thái:

- Locked.
- Available.
- Completed.
- Perfect.

Không yêu cầu người chơi mua vật phẩm hoặc thanh toán để mở khóa đường đua.

## 27. Hệ thống đánh giá 3 sao

Mỗi đường đua có tối đa 3 sao.

Đề xuất các mục tiêu:

- Sao thứ nhất: Hoàn thành cuộc đua.
- Sao thứ hai: Về đích trong Top 3.
- Sao thứ ba: Đạt mục tiêu giao phô mai.

Trong các chế độ Time Trial, Cheese Delivery hoặc Cat Chase, sử dụng mục tiêu riêng phù hợp.

Mỗi sao chỉ được tính một lần vào tổng thành tích.

Lưu kết quả tốt nhất.

Tổng số sao tối đa đề xuất: 90.

Không cộng dồn sao bằng cách chơi lại cùng một đường đua.

## 28. Hệ thống tiến hóa 10 cấp độ

| Level | Tên cấp độ | Ngoại hình |
|---|---|---|
| 1 | Chuột tập lái | Kính bảo hộ đơn giản |
| 2 | Chuột tay đua | Mũ bảo hiểm nhỏ |
| 3 | Chuột Drift | Khăn choàng thể thao |
| 4 | Chuột tốc độ | Trang phục đua xanh |
| 5 | Chuột siêu trộm | Mặt nạ và túi phô mai |
| 6 | Chuột tinh nhuệ | Trang phục đua cao cấp |
| 7 | Chuột Turbo | Trang phục công nghệ |
| 8 | Chuột siêu tốc | Hiệu ứng năng lượng |
| 9 | Chuột huyền thoại | Trang phục vàng kim |
| 10 | Vua đường đua | Vương miện và trang phục hoàng gia |

Đề xuất mở khóa cấp độ theo tiến trình hoàn thành chương.

Khi lên cấp:

- Mở khóa ngoại hình mới.
- Có animation tiến hóa.
- Mở khóa xe hoặc skin tương ứng.
- Mở khóa thử thách mới.

Không sử dụng thanh Progress Bar truyền thống làm thành phần chính thể hiện cấp độ.

Ưu tiên hiển thị hình ảnh tiến hóa nhân vật.

Không tự động tăng toàn bộ chỉ số xe chỉ vì thay đổi skin.

## 29. Sự kiện đặc biệt

### Cheese Rain

- Kéo dài 5 giây.
- Nhiều phô mai xuất hiện dọc đường đua.
- Có phô mai vàng.
- Phát nhạc tiết tấu nhanh.
- Không tạo phô mai tại vị trí không thể tiếp cận.

### Turbo Zone

- Xuất hiện các Boost Pad liên tiếp.
- Người chơi có thể tăng tốc qua một đoạn đường đặc biệt.
- Có giới hạn tốc độ an toàn.

### Cat Frenzy

- Mèo xuất hiện và truy đuổi các tay đua.
- Tần suất phục kích tăng trong một đoạn đường.
- Có vùng cảnh báo.
- Người chơi cần né tránh và duy trì tốc độ.

### Golden Cheese Rush

- Phô mai vàng xuất hiện ở các vị trí đặc biệt.
- Tạo lựa chọn giữa giữ Racing Line và đi đường khác để lấy phô mai.

### Slipper Attack

- Dép xuất hiện từ phía trên đường đua.
- Có bóng và vùng cảnh báo.
- Xe cần đánh lái để tránh.

### Cleaning Storm

- Chổi, nước và đồ vật chuyển động xuất hiện theo chuỗi.
- Người chơi cần kết hợp Drift, phanh và tăng tốc.

### Final Sprint

- Xuất hiện gần cuối cuộc đua.
- Có thể cung cấp thêm năng lượng Nitro thông qua vật phẩm hợp lệ.
- Tạo cảm giác cạnh tranh ở đoạn về đích.

Không kích hoạt sự kiện xung đột cùng lúc.

Trong chế độ Time Trial, sử dụng lịch sự kiện cố định hoặc tắt sự kiện ngẫu nhiên để đảm bảo công bằng.

## 30. Boss Challenge

Đường đua cuối mỗi chương có thử thách đặc biệt.

### Boss 1 – Rival Mouse

- Đối thủ AI có kỹ năng tốt hơn.
- Tập trung vào điều khiển xe cơ bản.

### Boss 2 – Drift Champion

- Đường đua nhiều khúc cua.
- Yêu cầu Drift hiệu quả.

### Boss 3 – Cheese Collector

- Cạnh tranh thu thập và vận chuyển phô mai.

### Boss 4 – Slippery Master

- Đường đua có nhiều mặt đường trơn.

### Boss 5 – Cat Hunter

- Mèo truy đuổi trong nhiều đoạn đường.

### Boss 6 – Jump Master

- Đường đua có nhiều bệ nhảy và cầu vượt.

### Boss 7 – Night Racer

- Đường đua ban đêm có vùng quan sát hạn chế nhưng đủ an toàn.

### Boss 8 – Tunnel King

- Đường đua hẹp và nhiều lối tắt.

### Boss 9 – Golden Cheese Challenge

- Vận chuyển phô mai quý hiếm trong điều kiện nguy hiểm.

### Boss 10 – The Great Cat Escape

- Mèo khổng lồ truy đuổi.
- Nhiều chướng ngại vật.
- Có các đoạn đường hầm bí mật.
- Kết hợp Nitro, Drift, thu thập và giao phô mai.
- Phát nhạc dồn dập.
- Kết thúc tại Cheese Kingdom.

Boss cuối phải có đường thoát hợp lệ.

Không tạo đối thủ bất tử hoặc cơ chế làm người chơi không thể hoàn thành.

## 31. Hệ thống tính điểm

Quản lý riêng:

- Race Position.
- Race Time.
- Delivered Cheese Score.
- Driving Skill Score.
- Event Bonus.
- Challenge Bonus.

Công thức tham chiếu:

Final Score = Position Bonus + Delivered Cheese Score + Driving Skill Score + Event Bonus + Challenge Bonus.

Điểm vị trí đề xuất:

| Thứ hạng | Điểm thưởng |
|---|---:|
| Hạng 1 | 1.000 |
| Hạng 2 | 750 |
| Hạng 3 | 500 |
| Hạng 4 | 300 |
| Hạng 5 | 150 |
| Hạng 6 | 100 |

Thứ hạng cuộc đua vẫn được xác định bằng tiến độ và thời điểm về đích.

Không sử dụng tổng điểm phô mai để thay đổi thứ hạng về đích.

Có thể đánh giá riêng người chơi theo:

- Race Champion.
- Cheese Master.
- Drift Master.
- Perfect Delivery.

Không cộng điểm khi đứng yên, đi vòng tại chỗ hoặc lái ngược chiều để khai thác vật phẩm.

## 32. Va chạm và khôi phục xe

Cheese Racing không sử dụng hệ thống 3 sinh mệnh trong chế độ đua mặc định.

Khi va chạm:

- Xe giảm tốc.
- Có phản ứng vật lý cách điệu.
- Có thể mất một phần phô mai nếu va chạm nghiêm trọng.
- Hiển thị hiệu ứng.
- Cho phép người chơi tiếp tục đua.

Khi xe bị lật hoặc rơi khỏi đường:

- Kích hoạt Recovery.
- Đưa xe về checkpoint hợp lệ.
- Giảm tốc độ ban đầu sau khi phục hồi.
- Áp dụng thời gian phạt nếu chế độ yêu cầu.
- Không cộng tiến độ đường đua khi reset.

Khi xe bị mắc kẹt:

- Cho phép người chơi chủ động Reset.
- Có thể tự động phát hiện trạng thái mắc kẹt.
- Không tạo Reset Loop.

Chế độ Cat Chase có thể sử dụng sinh mệnh hoặc giới hạn số lần bị bắt riêng.

Không áp đặt luật đó lên Cheese Race.

## 33. Điều kiện kết thúc

### Cheese Race

- Hoàn thành đủ số vòng.
- Đi qua đầy đủ checkpoint hợp lệ.
- Đi qua vạch đích.

### Time Trial

- Hoàn thành đủ số vòng.
- Lưu thời gian hợp lệ.

### Cheese Delivery

- Giao đủ số phô mai yêu cầu.
- Hoàn thành trong thời gian giới hạn nếu có.

### Cat Chase

- Đến khu vực an toàn.
- Hoặc thất bại khi bị bắt theo điều kiện chế độ.

Sau khi người chơi hoàn thành cuộc đua:

- Ghi nhận thứ hạng.
- Chốt điểm.
- Chốt phô mai đã giao.
- Hiển thị kết quả.
- Không tiếp tục xử lý điều khiển gameplay gây thay đổi kết quả.

## 34. HUD Gameplay

Toàn bộ gameplay phải hiển thị full màn hình.

### Góc trên bên trái

- Avatar người chơi.
- Thứ hạng hiện tại, ví dụ 2/6.

### Chính giữa phía trên

- Vòng đua hiện tại, ví dụ LAP 2/3.
- Thời gian đua nếu cần.

### Góc trên bên phải

- Mini Map.
- Vị trí người chơi.
- Vị trí đối thủ.
- Pause.

### Góc dưới bên trái

- Điều khiển hướng trên Mobile.
- Thông tin phô mai đang vận chuyển.

### Góc dưới bên phải

- Tốc độ.
- Nitro.
- Drift.
- Vật phẩm đang giữ.
- Các nút điều khiển trên Mobile.

### Hiển thị theo ngữ cảnh

- PERFECT DRIFT.
- PERFECT DODGE.
- CHEESE RAIN.
- CAT CHASE.
- FINAL LAP.
- NEW RECORD.
- PERFECT DELIVERY.

Không hiển thị Health Bar trong chế độ đua thông thường.

Không đặt nội dung mô tả bên ngoài màn hình gameplay.

Không để HUD che khuất xe và đường đua phía trước.

## 35. Mini Map System

Mini Map hiển thị hình dạng đơn giản của đường đua.

Bao gồm:

- Vị trí người chơi.
- Vị trí đối thủ.
- Điểm xuất phát.
- Vạch đích.
- Hang chuột.
- Một số vị trí nguy hiểm hoặc giao hàng theo chế độ.

Không hiển thị toàn bộ phô mai hoặc vật thể nhỏ gây rối.

Mini Map được tạo từ Track Spline hoặc dữ liệu đường đua.

Đồng bộ vị trí hiển thị với Race Progress.

Có thể tự động thu nhỏ hoặc ẩn trên thiết bị có màn hình quá nhỏ.

## 36. Countdown và xuất phát

Khi bắt đầu cuộc đua:

- Camera giới thiệu đường đua ngắn.
- Hiển thị các tay đua tại vị trí xuất phát.
- Nhân vật có animation chuẩn bị.
- Hiển thị 3 – 2 – 1 – GO.

Không cho xe di chuyển trước khi trạng thái cuộc đua bắt đầu.

Có thể bổ sung Perfect Start.

Nếu người chơi nhấn tăng tốc đúng thời điểm:

- Nhận Boost nhỏ khi xuất phát.

Không gây phạt quá lớn cho người chơi mới nếu nhấn sai.

## 37. Race Result Popup

Tái sử dụng popup shell và design system của BugGO.

Hiển thị:

- Thứ hạng về đích.
- Thời gian hoàn thành.
- Tổng phô mai đã giao.
- Điểm kỹ năng lái xe.
- Tổng điểm.
- Số sao đạt được.
- Kỷ lục cá nhân.
- Perfect Delivery nếu có.
- Cấp độ hoặc xe mới mở khóa.
- Vị trí leaderboard.

Các nút:

- Đua lại.
- Đường đua tiếp theo.
- Chọn đường đua.
- Bảng xếp hạng.
- Quay về BugGO House.

Có animation podium cho Top 3 nếu phù hợp.

Không thay đổi Game Over Popup của các game khác.

## 38. Garage System

Tạo khu vực Garage để người chơi lựa chọn xe.

Garage có thể được thể hiện như một xưởng xe thu nhỏ trong BugGO House.

Hiển thị:

- Nhân vật chuột.
- Xe hiện tại.
- Model xe có thể xoay.
- Tên xe.
- Thông số xe.
- Trạng thái mở khóa.
- Màu sắc và skin.

Các thông số so sánh:

- Tốc độ.
- Gia tốc.
- Điều khiển.
- Drift.
- Tải trọng.
- Nitro.

Cho phép chọn các xe đã mở khóa.

Lưu lựa chọn hiện tại.

Garage là module riêng của Cheese Racing, không bắt buộc xuất hiện trong các game khác.

## 39. Art Direction

Phong cách:

- Stylized 3D Cartoon.
- Casual Kart Racing.
- Miniature World.
- Colorful.
- Playful.
- Character-first Design.

### Nhân vật

- Chuột có ngoại hình đáng yêu.
- Biểu cảm tinh nghịch.
- Có trang phục đua.
- Dễ nhận diện ở góc nhìn phía sau.

### Xe

- Xe tự chế từ đồ vật trong nhà.
- Thiết kế vui nhộn.
- Kích thước nhỏ gọn.
- Bánh xe lớn cách điệu.
- Khoang phô mai nhìn thấy được.

### Mèo

- Kích thước lớn hơn chuột nhiều lần.
- Biểu cảm rõ ràng.
- Animation rình mồi và vồ bắt.
- Không sử dụng hình ảnh bạo lực chân thực.

### Đường đua

- Có chiều sâu.
- Nhiều độ cao.
- Màu sắc hài hòa.
- Đồ vật trong nhà được phóng đại.
- Biển chỉ hướng bằng icon.
- Chướng ngại vật có silhouette rõ ràng.

Không làm background quá chi tiết khiến người chơi không nhìn rõ đường đua.

## 40. Hiệu ứng hình ảnh

Bổ sung:

- Tire Smoke.
- Drift Sparks.
- Nitro Trail.
- Speed Lines.
- Dust Effect.
- Water Splash.
- Cheese Collection.
- Cheese Drop.
- Collision Effect.
- Landing Dust.
- Shield Effect.
- Freeze Effect.
- Cat Warning Shadow.
- Finish Line Confetti.
- Victory Celebration.
- Evolution Effect.

Các hiệu ứng cần đồng bộ với vật lý và trạng thái gameplay.

Có thể giảm số lượng particle theo cấu hình chất lượng đồ họa.

Không sử dụng hiệu ứng làm mất khả năng quan sát đường đua.

## 41. Âm thanh

Bổ sung Sound Effect:

- Khởi động xe.
- Động cơ.
- Tăng tốc.
- Giảm tốc.
- Phanh.
- Drift.
- Nitro.
- Bánh xe trượt.
- Va chạm.
- Thu thập phô mai.
- Phô mai rơi.
- Sử dụng vật phẩm.
- Mèo kêu.
- Mèo truy đuổi.
- Chân mèo vồ.
- Countdown.
- Hoàn thành vòng.
- Final Lap.
- Về đích.
- Chiến thắng.
- Mở khóa xe.

Âm thanh động cơ thay đổi theo tốc độ xe.

Không phát nhạc nền thông thường trong gameplay theo định hướng âm thanh chung của BugGO.

Chỉ phát nhạc tiết tấu nhanh trong các sự kiện đặc biệt:

- Cheese Rain.
- Cat Frenzy.
- Boss Race.
- Final Sprint.

Tái sử dụng Shared Audio Manager.

Cho phép người chơi điều chỉnh hoặc tắt âm thanh động cơ và hiệu ứng.

## 42. Hệ thống độ khó

Hỗ trợ độ khó thông qua Game Config và tiến trình đường đua.

Không bắt buộc hiển thị màn hình chọn độ khó trước khi đua.

Độ khó tăng dần thông qua:

- Tốc độ và khả năng điều khiển của đối thủ AI.
- Độ phức tạp của đường đua.
- Số lượng khúc cua.
- Tần suất chướng ngại vật.
- Độ rộng đường đua.
- Yêu cầu Drift.
- Các tuyến đường tắt.
- Mèo truy đuổi.
- Mục tiêu phô mai.
- Số vòng đua.

Không tăng độ khó bằng cách làm AI gian lận hoặc tạo chướng ngại vật không thể tránh.

## 43. Authentication và lưu tiến trình

Sử dụng hệ thống Google Login của BugGO.

Yêu cầu:

- Giữ đăng nhập tại popup tài khoản hiện tại.
- Sử dụng chung User ID.
- Sử dụng tên và avatar tài khoản.
- Không yêu cầu đăng nhập lại khi chuyển game.
- Hỗ trợ lưu cục bộ cho người chơi chưa đăng nhập nếu phù hợp.

Dữ liệu cần lưu:

- User ID.
- Game ID.
- Game Version.
- Unlocked Tracks.
- Completed Tracks.
- Best Stars.
- Best Race Position.
- Best Race Time.
- Best Cheese Score.
- Best Final Score.
- Unlocked Vehicles.
- Selected Vehicle.
- Evolution Level.
- Achievement.

Khi đồng bộ dữ liệu:

- Không ghi đè thành tích tốt hơn bằng kết quả thấp hơn.
- Không cộng trùng sao.
- Không mở khóa sai đường đua.
- Không xóa dữ liệu game khác.

## 44. Leaderboard System

Tạo leaderboard riêng cho Cheese Racing.

Hỗ trợ:

### Race Leaderboard

- Xếp hạng điểm số theo đường đua.
- Phân biệt phiên bản đường đua.

### Time Trial Leaderboard

- Xếp hạng theo thời gian hoàn thành hợp lệ.
- Sử dụng cùng điều kiện đường đua.
- Phân biệt cấu hình có ảnh hưởng đến thời gian nếu cần.

### Cheese Master Leaderboard

- Xếp hạng theo lượng phô mai giao thành công hoặc thành tích chuẩn hóa.
- Không cộng vô hạn điểm bằng cách chơi lại nếu không được định nghĩa là bảng tích lũy.

Không so sánh trực tiếp điểm thô giữa Cheese Racing và các game khác.

Kiểm tra:

- Session ID.
- Game ID.
- Track ID.
- Track Version.
- Config Version.
- Vehicle ID.
- Lap Count.
- Checkpoint Sequence.
- Race Duration.
- Score Limits.

Không tin tưởng hoàn toàn dữ liệu client.

Không tuyên bố chống gian lận tuyệt đối nếu gameplay vẫn chủ yếu được xử lý trên trình duyệt.

## 45. Kiến trúc kỹ thuật

Giữ nguyên công nghệ hiện tại của BugGO.

Nếu dự án sử dụng Three.js, tiếp tục sử dụng Three.js.

Đánh giá các physics library đã có trước khi bổ sung dependency.

Có thể sử dụng custom Arcade Vehicle Controller hoặc physics engine phù hợp như Rapier nếu thực sự cần thiết.

Không bắt buộc mô phỏng xe theo hướng Realistic Simulation.

Các module đặc thù:

- Arcade Vehicle Controller.
- Racing Input Controller.
- Racing Camera Controller.
- Track Loader.
- Track Spline System.
- Checkpoint System.
- Lap System.
- Race Position Manager.
- Drift System.
- Nitro System.
- Cheese Cargo System.
- Cheese Delivery System.
- AI Racing Controller.
- Cat Chase System.
- Hazard System.
- Item System.
- Recovery System.
- Mini Map System.
- Garage System.
- Vehicle Registry.
- Track Progression System.
- Race Result System.

Tách biệt gameplay logic, physics logic, rendering logic và UI logic.

## 46. Tích hợp BugGO Shared Game Framework

Tái sử dụng:

- Game Registry.
- Game Manifest.
- Game SDK.
- Game Lifecycle.
- Game Loop.
- Rendering.
- Input Manager.
- Camera Utilities.
- Asset Manager.
- Audio Manager.
- Effect Manager.
- Collision Utilities.
- Score System.
- Level System.
- Event Scheduler.
- Popup System.
- Authentication.
- Leaderboard.
- Settings.

Bổ sung capability:

- Racing.
- Vehicle Selection.
- Track Selection.
- Lap-based Progress.
- Race Ranking.
- Cargo Delivery.

Không ép Cheese Racing sử dụng:

- Endless Runner 3 làn.
- Flight Controller.
- Spider Puzzle Physics Controller.
- Health System mặc định.
- Đồng hồ đếm ngược mặc định của các game hành động.

Chỉ đưa các module đua xe vào Shared Framework nếu có nhu cầu sử dụng chung thực tế.

## 47. Race State Machine

Các trạng thái chính:

LOADING → READY → COUNTDOWN → RACING → FINISHING → RESULT → DISPOSED.

Các trạng thái bổ sung:

- PAUSED.
- RECOVERING.
- FAILED nếu chế độ hỗ trợ.

Vehicle State:

- IDLE.
- ACCELERATING.
- BRAKING.
- REVERSING.
- STEERING.
- DRIFTING.
- BOOSTING.
- AIRBORNE.
- COLLISION.
- RECOVERING.
- FINISHED.

Quản lý trạng thái điều khiển và hiệu ứng tương thích, thay vì bắt buộc tất cả trạng thái phương tiện loại trừ lẫn nhau.

Ví dụ: Xe có thể vừa Drift vừa tăng tốc.

Không tính điểm khi Pause.

Không tiếp tục AI sau khi cuộc đua kết thúc.

Restart phải reset toàn bộ đối thủ, vòng đua, checkpoint, phô mai và vật phẩm.

## 48. Game Config

Quản lý tập trung:

- Race Mode.
- Racer Count.
- Lap Count.
- Vehicle Stats.
- Max Speed.
- Acceleration.
- Steering Sensitivity.
- Drift Grip.
- Drift Charge Thresholds.
- Nitro Duration.
- Nitro Force.
- Cargo Capacity.
- Cargo Weight Penalty.
- Cheese Spawn Rules.
- Item Spawn Rules.
- Collision Penalties.
- Recovery Penalty.
- AI Difficulty.
- Cat Chase Speed.
- Cat Attack Warning Duration.
- Event Duration.
- Position Score.
- Star Objectives.
- Camera Config.
- Track Config.

Validate toàn bộ cấu hình trước khi bắt đầu.

Không hard-code thông số gameplay rải rác trong source code.

## 49. Track Editor

Đề xuất xây dựng công cụ nội bộ để thiết kế đường đua.

Các chức năng:

- Chỉnh sửa Track Spline.
- Thêm và chỉnh sửa checkpoint.
- Thêm AI Waypoint.
- Điều chỉnh Racing Line.
- Thêm Spawn Point.
- Thêm phô mai.
- Thêm Item Box.
- Thêm Boost Pad.
- Thêm chướng ngại vật.
- Thêm Cat Encounter.
- Thiết lập lối tắt.
- Thiết lập Recovery Point.
- Playtest.
- Import / Export Track Config.

Track Editor chỉ hoạt động trong môi trường Development.

Nếu nguồn lực hạn chế, ưu tiên Track Config và công cụ trực quan đơn giản trước.

Không xây dựng editor hoàn chỉnh trước khi bản đua xe MVP hoạt động ổn định.

## 50. Yêu cầu hiệu năng

Mục tiêu:

- 60 FPS trên Desktop phù hợp.
- Tối thiểu 30 FPS trên Mobile phù hợp.
- Physics Simulation ổn định.
- Điều khiển không phụ thuộc FPS.
- Không có memory leak.

Áp dụng khi phù hợp:

- Fixed Timestep.
- Object Pooling.
- InstancedMesh.
- Geometry Reuse.
- Material Reuse.
- LOD.
- Frustum Culling.
- Lazy Loading.
- Adaptive Quality.
- Texture Compression.
- AI Update Throttling.

Không load toàn bộ model của 30 đường đua cùng lúc.

Chỉ load tài nguyên của đường đua hiện tại và các tài nguyên dùng chung cần thiết.

Tạm dừng simulation khi tab không hoạt động.

Giải phóng tài nguyên khi thoát game.

## 51. Quy trình triển khai

### Phase 1 – Racing Prototype

- Một xe đua.
- Một nhân vật chuột.
- Một đường đua thử nghiệm.
- Vehicle Controller.
- Tăng tốc.
- Phanh.
- Đánh lái.
- Camera.
- Collision.
- Recovery.

Mục tiêu: Cảm giác lái xe phải vui và dễ kiểm soát.

### Phase 2 – Racing Core

- Checkpoint.
- Lap System.
- Countdown.
- AI đối thủ.
- Race Ranking.
- Finish Line.
- Race Result.
- Mini Map.

### Phase 3 – Cheese Racing

- Phô mai.
- Cargo System.
- Cargo Weight.
- Cheese Delivery.
- Perfect Delivery.
- Score.
- Star Objectives.

### Phase 4 – Driving Skills

- Drift.
- Mini Turbo.
- Nitro.
- Boost Pad.
- Item Box.
- Perfect Dodge.
- Jump.
- Shortcut.

### Phase 5 – Cat & Hazards

- Mèo AI.
- Cat Chase.
- Paw Attack.
- Pounce.
- Bẫy chuột.
- Chổi.
- Vũng nước.
- Vật cản chuyển động.
- Sự kiện đặc biệt.

### Phase 6 – Track Production

- Hoàn thiện 10 chương.
- Tạo 30 đường đua.
- Bố trí checkpoint.
- Thiết kế Racing Line.
- Kiểm thử AI.
- Kiểm thử lối tắt.
- Cân bằng độ khó.
- Thiết kế Boss Challenge.

### Phase 7 – Progression & Garage

- 10 cấp độ tiến hóa.
- 10 mẫu xe.
- Garage.
- Vehicle Selection.
- Track Selection.
- Hệ thống 3 sao.
- Lưu tiến trình.

### Phase 8 – Visual & Audio

- Hoàn thiện model chuột.
- Hoàn thiện xe.
- Animation.
- Camera Polish.
- Environment.
- Particle Effect.
- Sound Effect.
- HUD.

### Phase 9 – Integration & QA

- Tích hợp BugGO House.
- Shared Framework.
- Authentication.
- Leaderboard.
- Desktop.
- Mobile.
- Performance.
- Security.
- Regression Test.

Sau mỗi Phase, chạy test, sửa lỗi và cập nhật tài liệu trước khi tiếp tục.

## 52. Tiêu chí nghiệm thu

Game chỉ được xem là hoàn thành khi:

- Xe có thể tăng tốc, phanh và đánh lái chính xác.
- Điều khiển xe dễ làm quen.
- Có Drift và Nitro.
- Camera theo dõi ổn định.
- Có đường đua 3D hoàn chỉnh.
- Có 5 đối thủ AI trong chế độ Cheese Race mặc định.
- AI có thể hoàn thành đường đua hợp lệ.
- Có hệ thống vòng đua.
- Có checkpoint.
- Thứ hạng được tính chính xác.
- Có phô mai xuất hiện trên đường đua.
- Phô mai được thể hiện trên xe.
- Cargo System hoạt động chính xác.
- Giao phô mai không bị tính điểm trùng.
- Có mèo truy đuổi và phục kích.
- Mèo có cảnh báo trước khi tấn công.
- Có vật phẩm hỗ trợ.
- Có hệ thống lối tắt.
- Có sự kiện đặc biệt.
- Có 30 đường đua.
- Có 10 chương.
- Có 10 cấp độ tiến hóa.
- Có hệ thống mở khóa xe.
- Có Garage.
- Có Race Result.
- Có hệ thống 3 sao.
- Có lưu tiến trình.
- Leaderboard hoạt động độc lập.
- Hỗ trợ Desktop và Mobile.
- Không phát sinh memory leak.
- Không làm hỏng các game hiện có.

Không tuyên bố hoàn thành 30 đường đua nếu chưa kiểm thử từng đường.

## 53. Kiểm thử đặc thù game đua xe

Kiểm thử:

- Đánh lái ở tốc độ thấp và cao.
- Drift tại khúc cua.
- Nitro kết hợp Drift.
- Xe rơi ra ngoài đường.
- Xe bị lật.
- Xe bị mắc kẹt.
- Đi ngược chiều.
- Bỏ qua checkpoint.
- Đi qua lối tắt hợp lệ.
- Hoàn thành vòng.
- Hai xe về đích gần đồng thời.
- Thu thập phô mai khi đầy khoang.
- Va chạm làm rơi phô mai.
- Giao phô mai nhiều lần.
- AI vượt nhau.
- AI Recovery.
- Mèo tấn công.
- Pause trong quá trình đua.
- Restart liên tục.
- Chuyển đường đua.
- Lưu leaderboard.
- Mobile Multi-touch.

Mỗi đường đua cần được kiểm chứng có thể hoàn thành bởi người chơi và AI.

Kiểm tra các lối tắt không phá vỡ checkpoint hoặc Race Progress.

Không báo cáo test PASS nếu chưa thực sự chạy test.

## 54. Yêu cầu bắt đầu triển khai

Kiểm tra source code thực tế để xác định Cheese Heist V1 đã được phát triển đến đâu.

Nếu chưa triển khai V1:

- Phát triển trực tiếp Cheese Racing V2.

Nếu đã triển khai V1:

- Đánh giá các module có thể tái sử dụng.
- Tái sử dụng model chuột, mèo, phô mai và môi trường phù hợp.
- Tái sử dụng các hệ thống điểm và dữ liệu nếu tương thích.
- Không xóa source code hoặc dữ liệu tùy tiện.
- Đề xuất migration cho leaderboard nếu cần.

Trước tiên, triển khai MVP gồm:

- Một nhân vật chuột.
- Một mẫu xe đua.
- Một đường đua 3D.
- Camera phía sau xe.
- Điều khiển xe.
- Drift cơ bản.
- Nitro.
- Ba đối thủ AI trong bản prototype nếu cần đơn giản hóa.
- Hệ thống checkpoint.
- Hệ thống vòng đua.
- Thứ hạng.
- Thu thập phô mai.
- Khoang vận chuyển.
- Về đích tại hang chuột.
- Race Result Popup.

Sau khi xác minh cảm giác lái xe và core gameplay, mở rộng thành 6 tay đua, bổ sung mèo, vật phẩm, Garage và toàn bộ 30 đường đua.

Ưu tiên chất lượng gameplay hơn số lượng nội dung trong giai đoạn đầu.

Hãy trực tiếp triển khai source code, chạy kiểm thử thực tế, sửa lỗi và cập nhật tài liệu liên quan.

Không chỉ dừng lại ở việc phân tích hoặc đề xuất giải pháp.

## 55. Trạng thái triển khai local — 2026-12-03

Đã có MVP một đường đua Cheese Racing trong `public/mouse/`: xe chuột, 3 AI, camera bám sau, điều khiển desktop/mobile, Drift, Nitro, checkpoint, 2 vòng, nhặt phô mai, khoang chứa pending, giao tại đích, thứ hạng và Race Result. Luồng House dùng room ID `mouse-smash` và game ID `cheese-heist`; không phát triển thêm game Đập chuột V1.

Cheese Racing now has server-side replay validation, account-bound score submission and a dedicated online leaderboard rule group. Apply the additive database registration in `migrations/010-spider-web-master.sql` manually after database-owner approval; production runtime never auto-applies migrations and production remains unchanged until then.

Kiểm thử hiện có: `npm test` 58/58 và build House PASS; Chrome desktop đua hai vòng mặc định, mobile QA rút xuống một vòng và countdown 1 giây chỉ trong browser. Cả hai có bằng chứng Ready → Drive/Drift/Nitro → Pause/Resume → Finish → Restart → House trong `reports/mouse/`, không lỗi JS hoặc tràn viewport. House marker và các game Tắc kè/Kiến/Gián/Muỗi cũng PASS ở desktop/mobile. Sáu tay đua, mèo, vật phẩm, Garage, 30 đường đua, các chế độ bổ sung và đo hiệu năng thiết bị thật còn mở.
