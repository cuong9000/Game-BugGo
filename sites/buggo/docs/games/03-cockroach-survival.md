# PHÁT TRIỂN MINI GAME: GIÁN SINH TỒN V2 – COCKROACH SURVIVAL

> Current balance2026-12-11: owner-approved Hard, cockroach-runner-v4. Tutorial0-30s retained; post-tutorial acceleration compressed35%, max17.6 reached205.5s; pattern cadence20% shorter, combination odds .5?.8. Three lives, all score values, control timings and warning/reaction guarantees unchanged. v3 and v2 replay kept independently. See reports/roach-hard/README.md. Older descriptions below remain historical.

> Visual update2026-12-11: thêm bếp/phòng khách/nhà kho/bồn rửa, ring pool12 đoạn liên tục và skin vật cản mới. Đây chỉ là lớp hiển thị: `runner-engine.js`, `runner-config.js`, replay và backend giữ nguyên từng byte so với bản gameplay-v3 đã kiểm thử. `beam` được vẽ thành vợt ngang (vẫn trượt), `broom` thành bình xịt thấp (vẫn nhảy/Dash), `gap` thành bẫy dính (vẫn nhảy). Không thêm loại va chạm, trạng thái, sát thương hay điểm mới. Bằng chứng:`../../reports/roach-visuals/README.md`.

> Cập nhật triển khai2026-12-11 theo yêu cầu Kitchen Escape mới: runtime dùng `cockroach-runner-v3`. Nội dung bên dưới giữ làm đặc tả lịch sử; các thay đổi hiện hành và bằng chứng nằm tại `../../reports/cockroach-upgrade/README.md`.
>
> Tốc độ5.4→7→11→15→17.6 tại0/30/90/180/300 giây, độc lập XP. Làm quen đổi làn/nhảy/trượt tại8/17/26 giây, có bảo vệ mạng cuối khi va chạm vật cản hướng dẫn trước30 giây; tổ hợp từ35 giây; đuổi bắt ba cú đập từ95 giây. Dash0.6s xuyên thùng/chổi, hồi4s; không xuyên dép/nước/khe. Nhảy né dép/nước, trượt qua khe, đổi làn luôn có đường thoát. Miễn thương1.8s. Khu vực đổi mỗi250m; mốc200/500/1000m rồi mỗi500m. Giữ giá trị điểm thức ăn/quãng đường/combo cũ và bảng xếp hạng cá nhân; replay v2 được đóng băng riêng. Pause thêm Thoát game qua xác nhận Lưu & Thoát chung.

## 1. Vai trò và nhiệm vụ

Bạn là Senior Game Developer, Game Designer, 3D Technical Artist và UI/UX Designer chuyên phát triển game trình duyệt 3D.

Dựa trên toàn bộ source code và kiến trúc hiện tại của BugGO:

https://game-bug-go.vercel.app/

Hãy phát triển hoặc cập nhật mini game Gián sinh tồn – Cockroach Survival theo định hướng Endless Runner 3D.

Đọc các tài liệu liên quan trong repository:

- AGENTS.md
- docs/MASTER_PROMPT.md
- docs/PRODUCT_REQUIREMENTS.md
- docs/ARCHITECTURE.md
- docs/games/03-cockroach-survival.md

Đặc tả gameplay V2 này thay thế các yêu cầu gameplay Gián sinh tồn V1 có nội dung xung đột.

Yêu cầu bắt buộc:

- Tái sử dụng BugGO Shared Game Framework nếu đã được triển khai.
- Không xây dựng một hệ thống độc lập nếu đã có module dùng chung phù hợp.
- Không thay đổi gameplay của các game khác.
- Không thay đổi hệ thống tài khoản và leaderboard ngoài phạm vi cần thiết.
- Đồng bộ Art Direction với BugGO.
- Chủ động lập trình, kiểm thử và sửa lỗi.
- Cập nhật tài liệu gameplay sau khi triển khai.

## 2. Tổng quan gameplay

- Tên game: Gián sinh tồn.
- Tên tiếng Anh: Cockroach Survival.
- Thể loại: Endless Runner / Action / Survival Arcade.
- Không gian: Real-time 3D.
- Góc nhìn: Third-person Follow Camera.
- Bối cảnh chính: Nhà bếp.
- Nhân vật chính: Gián.
- Cơ chế chạy: Auto-run.
- Số làn đường mặc định: 3.
- Số cấp độ: 10.
- Sinh mệnh ban đầu: 3.
- Thời gian chơi: Không giới hạn.
- Điều kiện kết thúc: Mất toàn bộ sinh mệnh.

Người chơi điều khiển một con gián nhỏ đang chạy trốn khỏi con người.

Gián tự động chạy về phía trước. Người chơi chỉ cần điều khiển đổi làn, nhảy, trượt, sử dụng kỹ năng và thu thập thức ăn.

Tốc độ chạy và độ khó tăng dần theo cấp độ.

Sau khi đạt cấp độ 10, người chơi vẫn tiếp tục chơi để lập kỷ lục mới.

Core Gameplay Loop:

Tự động chạy → Quan sát chướng ngại vật → Né tránh → Thu thập thức ăn → Tăng điểm → Tiến hóa → Tăng tốc độ → Tiếp tục sinh tồn.

Mục tiêu là chạy được quãng đường xa nhất, đạt điểm số cao nhất và hoàn thành nhiều chuỗi né tránh nhất.

## 3. Cơ chế đường chạy Endless Runner

Thiết kế đường chạy theo hệ thống 3 làn:

- Left Lane.
- Center Lane.
- Right Lane.

Gián tự động chạy theo hướng tiến về phía trước.

Người chơi không cần giữ phím để chạy.

Khi đổi làn:

- Nhân vật di chuyển mượt mà sang làn kế bên.
- Không dịch chuyển tức thời.
- Có animation nghiêng thân theo hướng đổi làn.
- Thời gian chuyển làn đề xuất từ 0,12 đến 0,2 giây.
- Có thể kết hợp đổi làn với nhảy hoặc trượt nếu phù hợp.

Đường chạy không được chỉ là một hành lang thẳng đơn điệu.

Bổ sung các biến thể:

- Đường thẳng.
- Đường cong nhẹ.
- Đường hẹp.
- Đường dưới gầm tủ.
- Đường dưới bàn ghế.
- Đường qua khe tường.
- Đoạn đường dốc.
- Đoạn vượt qua vật thể.
- Đoạn chuyển đổi môi trường.

Sử dụng cơ chế Procedural Track Generation hoặc Track Segment Pooling để tạo đường chạy liên tục.

Các đoạn đường phía trước được tạo trước khi người chơi tiếp cận.

Các đoạn đường đã đi qua được tái sử dụng hoặc giải phóng.

Luôn đảm bảo tồn tại ít nhất một chuỗi hành động hợp lệ để vượt qua các chướng ngại vật.

## 4. Cơ chế điều khiển

### Desktop

- A hoặc mũi tên trái: Đổi sang làn trái.
- D hoặc mũi tên phải: Đổi sang làn phải.
- W, Space hoặc mũi tên lên: Nhảy.
- S hoặc mũi tên xuống: Trượt hoặc hạ thấp thân.
- Shift: Kích hoạt Dash khi khả dụng.
- ESC: Pause.

Mỗi lần nhấn phím chỉ chuyển sang một làn kế bên.

Hạn chế tình trạng giữ phím khiến nhân vật đổi làn liên tục ngoài ý muốn.

### Mobile

Sử dụng Swipe Gesture:

- Swipe Left: Đổi làn trái.
- Swipe Right: Đổi làn phải.
- Swipe Up: Nhảy.
- Swipe Down: Trượt.
- Nút kỹ năng nhỏ: Dash.

Không sử dụng Virtual Joystick làm phương thức điều khiển chính.

Không hiển thị quá nhiều nút trên màn hình.

Hỗ trợ thao tác bằng một tay.

Xử lý Pointer Cancel, mất focus và thao tác chạm nhầm.

## 5. Camera System

Sử dụng Third-person Follow Camera tương tự các game Endless Runner.

Camera nằm phía sau và phía trên nhân vật.

Yêu cầu:

- Nhìn rõ toàn bộ cơ thể gián.
- Nhìn rõ ba làn đường phía trước.
- Nhìn thấy thức ăn và chướng ngại vật từ khoảng cách đủ để phản ứng.
- Nhân vật chiếm khoảng 18–25% chiều cao màn hình ở cấu hình camera mặc định.
- Camera không quá xa khiến nhân vật trở nên nhỏ.
- Camera không xoay đột ngột khi đổi làn.
- Camera di chuyển mượt theo đường chạy.
- Không xuyên qua các vật thể.
- Không để background che khuất nhân vật.

Sử dụng Smooth Follow, Camera Damping và Look Ahead.

### Camera khi đổi làn

- Camera dịch chuyển nhẹ theo nhân vật.
- Giữ tầm nhìn bao quát cả ba làn.
- Không xoay mạnh sang trái hoặc phải.

### Camera khi tăng tốc

- Tăng nhẹ FOV.
- Bổ sung Speed Lines.
- Tạo cảm giác tốc độ.
- Không sử dụng Motion Blur quá mạnh.

### Camera khi nhảy

- Camera điều chỉnh độ cao nhẹ.
- Không di chuyển theo toàn bộ biên độ nhảy.
- Giữ đường chạy phía trước trong tầm nhìn.

### Camera khi trượt

- Camera hạ thấp nhẹ.
- Tăng cảm giác chui qua khe hẹp.
- Không làm mất khả năng quan sát chướng ngại vật tiếp theo.

### Camera khi bị truy đuổi

- Có thể tăng nhẹ góc nhìn để nhìn thấy đối tượng truy đuổi.
- Hiển thị bóng hoặc một phần chiếc dép phía sau nhân vật.
- Không thay đổi góc nhìn đột ngột làm gián đoạn thao tác.

### Camera khi lên cấp

- Giảm tốc độ animation hoặc tạo hiệu ứng cinematic rất ngắn.
- Làm nổi bật quá trình tiến hóa của gián.
- Không làm thay đổi trạng thái va chạm bất ngờ.
- Tạm thời ngăn chướng ngại vật mới gây sát thương trong animation tiến hóa nếu cần.

Các thông số camera phải được quản lý trong Game Config.

## 6. Thiết kế không gian 3D

Xây dựng thế giới dưới góc nhìn của một con gián nhỏ.

Tất cả đồ vật trong môi trường có kích thước lớn tương đối so với nhân vật.

Không gian gameplay phải có chiều sâu rõ ràng.

### Environment 01 – Sàn nhà bếp

- Gạch lát sàn.
- Vụn bánh.
- Hạt cơm.
- Chân bàn.
- Chân ghế.
- Vũng nước.
- Các đồ vật nhỏ rơi trên sàn.

### Environment 02 – Gầm tủ bếp

- Không gian hẹp hơn.
- Đường ống nước.
- Hộp giấy.
- Các khe nhỏ.
- Ánh sáng dịu.
- Chướng ngại vật thấp.

### Environment 03 – Khu vực bàn ăn

- Đĩa thức ăn.
- Cốc.
- Thìa.
- Miếng phô mai.
- Chai lọ.
- Thức ăn rơi xuống.

### Environment 04 – Kho thực phẩm

- Túi bánh.
- Hộp ngũ cốc.
- Hạt đường.
- Thùng giấy.
- Các đống thức ăn.
- Nhiều ngã rẽ được thể hiện bằng đường chạy.

### Environment 05 – Khe tường và đường ống

- Các đường chạy hẹp.
- Đường ống lớn.
- Khe tường.
- Giọt nước.
- Mạng nhện.
- Ánh sáng từ phía cuối đường.

Các môi trường được chuyển đổi trong quá trình chơi để tránh cảm giác lặp lại.

Không bắt buộc sử dụng hệ thống open world.

Ưu tiên môi trường dạng modular track segment để tối ưu hiệu năng.

Background không được chiếm trọng tâm thị giác.

Nhân vật gián, thức ăn, vật phẩm, chướng ngại vật và thiên địch phải dễ nhận biết.

## 7. Nhân vật gián 3D

Thiết kế nhân vật theo phong cách Stylized 3D Cartoon.

Yêu cầu ngoại hình:

- Thân hình tròn và nhỏ gọn.
- Đôi mắt lớn, biểu cảm sinh động.
- Sáu chân rõ ràng.
- Hai râu dài có chuyển động.
- Lớp vỏ bóng nhẹ.
- Cánh được cách điệu.
- Màu sắc tươi sáng.
- Tạo cảm giác đáng yêu, tinh nghịch và nhanh nhẹn.

Không mô phỏng gián theo hướng quá chân thực hoặc gây cảm giác ghê sợ.

Silhouette của nhân vật phải dễ nhận diện khi nhìn từ phía sau.

Có thể đặt một số họa tiết hoặc màu sắc đặc trưng trên lưng để người chơi nhận biết cấp độ.

Giữ nguyên đặc điểm nhận diện của loài gián trong tất cả cấp độ.

## 8. Animation nhân vật

Xây dựng animation cho toàn bộ trạng thái quan trọng.

### Idle

- Râu chuyển động nhẹ.
- Thân nhấp nhô.
- Đầu quan sát xung quanh.
- Đôi mắt chớp tự nhiên.

### Running

- Sáu chân chuyển động theo chu kỳ chạy.
- Thân nhấp nhô nhẹ theo nhịp chân.
- Râu chuyển động về phía sau.
- Tốc độ animation tăng theo tốc độ chạy.

### Lane Switching

- Thân nghiêng sang hướng di chuyển.
- Chân chuyển hướng đồng bộ.
- Râu và cánh có độ trễ nhẹ.
- Không sử dụng animation trượt ngang cứng nhắc.

### Jumping

- Gián hạ thấp thân trước khi bật nhảy nếu thời gian cho phép.
- Sáu chân co lại trên không.
- Có thể mở nhẹ cánh để tăng cảm giác sinh động.
- Khi tiếp đất, thân nén nhẹ.
- Có hiệu ứng bụi nhỏ.

### Sliding

- Gián hạ thấp toàn bộ cơ thể.
- Chân và râu thu gọn.
- Lướt qua bên dưới chướng ngại vật.
- Hitbox thay đổi theo trạng thái Slide.
- Sau khi kết thúc, cơ thể trở về trạng thái chạy.

### Dash

- Thân hạ thấp.
- Râu hướng về phía sau.
- Chân chuyển động nhanh.
- Có Speed Trail.
- Có hiệu ứng gió và tăng FOV nhẹ.

### Eating

- Gián hướng đầu về thức ăn khi tiếp xúc.
- Có chuyển động miệng nhanh.
- Phát hiệu ứng cộng điểm.
- Không làm gián dừng chạy.

### Near Miss

- Gián giật mình nhẹ khi né sát chướng ngại vật.
- Có biểu cảm hoảng hốt.
- Kích hoạt hiệu ứng Perfect Dodge nếu đủ điều kiện.

### Hit Reaction

- Thân gián mất thăng bằng.
- Có animation choáng hoặc lăn nhẹ.
- Không sử dụng hiệu ứng bạo lực chân thực.
- Sau đó tự động trở lại trạng thái chạy nếu còn sinh mệnh.

### Level Up

- Nhân vật phát sáng.
- Ngoại hình thay đổi dần.
- Kích thước và màu sắc được cập nhật.
- Có animation ăn mừng ngắn.
- Không ngắt gameplay quá lâu.

### Game Over

- Gián dừng chạy.
- Có animation mệt mỏi hoặc chóng mặt.
- Có thể xuất hiện các ngôi sao quay quanh đầu.
- Camera tập trung vào nhân vật.
- Hiển thị popup kết quả.

Ưu tiên Skeletal Animation hoặc Procedural Animation phù hợp với công nghệ hiện tại.

Các animation cần có transition mượt mà và không xung đột với gameplay logic.

## 9. Hệ thống thức ăn

Thức ăn xuất hiện trên ba làn đường hoặc theo các đường dẫn có thể thu thập khi nhảy.

| Thức ăn | Điểm đề xuất |
|---|---:|
| Hạt đường | 5 |
| Vụn bánh mì | 10 |
| Hạt cơm | 15 |
| Bánh quy | 20 |
| Trái cây | 30 |
| Viên kẹo | 50 |
| Phô mai | 80 |
| Thức ăn vàng | 150 |
| Bánh vàng đặc biệt | 300 |

Các mẫu xuất hiện:

- Một hàng thức ăn trên cùng một làn.
- Thức ăn theo đường zigzag.
- Thức ăn tạo thành đường cong khi nhảy.
- Hai hàng thức ăn song song.
- Thức ăn dẫn tới đường an toàn.
- Thức ăn giá trị cao gần chướng ngại vật.

Yêu cầu:

- Có model 3D dễ nhận diện.
- Có hiệu ứng khi thu thập.
- Không xuất hiện bên trong chướng ngại vật.
- Không tạo đường dẫn thức ăn buộc người chơi va chạm.
- Thức ăn vàng có hiệu ứng phát sáng.
- Thức ăn biến mất chính xác sau khi được thu thập.
- Chỉ cộng điểm một lần cho mỗi vật phẩm.

## 10. Hệ thống chướng ngại vật

Chướng ngại vật phải yêu cầu các thao tác khác nhau.

Không chỉ tạo vật thể ngẫu nhiên buộc người chơi đổi làn.

### Dép đập từ trên cao

Đây là chướng ngại vật đặc trưng của game.

- Chiếc dép xuất hiện từ phía trên.
- Bóng dép hiển thị trước trên một hoặc hai làn.
- Vùng nguy hiểm được đánh dấu rõ ràng.
- Dép đập xuống sau thời gian cảnh báo.
- Người chơi phải đổi sang làn an toàn.
- Dép tạo hiệu ứng bụi và rung màn hình nhẹ.

Ở cấp độ cao, nhiều chiếc dép có thể đập xuống theo chuỗi.

Không để cả ba làn bị chặn đồng thời mà không có phương án vượt hợp lệ.

### Chổi quét ngang

- Chổi xuất hiện từ một cạnh đường chạy.
- Quét qua các làn theo hướng xác định.
- Người chơi có thể nhảy qua hoặc né khỏi vùng quét tùy loại chổi.
- Có animation báo trước hướng quét.

### Hộp giấy

- Chiếm một hoặc hai làn.
- Người chơi có thể đổi làn.
- Một số hộp thấp có thể nhảy qua.
- Một số hộp có khe để trượt qua.

### Thanh chắn thấp

- Có thể là gầm hộp, thanh gỗ hoặc vật thể treo.
- Người chơi phải Slide.
- Có biểu tượng hoặc hình dáng dễ nhận biết.
- Không cho phép nhảy xuyên qua.

### Vũng nước

- Làm giảm tốc độ nếu chạy qua.
- Có thể né hoặc nhảy qua.
- Tạo hiệu ứng nước khi tiếp xúc.

### Khe nứt trên sàn

- Người chơi phải nhảy qua.
- Có chiều rộng phù hợp với khả năng nhảy.
- Không tạo khe vượt quá giới hạn chuyển động.

### Chai lọ lăn ngang

- Di chuyển từ trái sang phải hoặc ngược lại.
- Có tín hiệu cảnh báo.
- Người chơi cần căn thời điểm để đổi làn hoặc nhảy.

### Thuốc xịt côn trùng

- Xuất hiện thành vùng khí trên một số làn.
- Giảm tốc độ hoặc gây sát thương nếu tiếp xúc đủ lâu.
- Có hiệu ứng khí cách điệu.
- Luôn có tuyến đường tránh hợp lệ.

### Giọt nước

- Rơi xuống từ phía trên.
- Có bóng cảnh báo trước khi chạm sàn.
- Có thể xuất hiện theo chuỗi ở cấp độ cao.

### Mạng nhện

- Làm chậm nhân vật khi tiếp xúc.
- Có thể yêu cầu đổi làn hoặc Slide.
- Nếu gián mắc bẫy, sử dụng animation thoát ra phù hợp.

## 11. Hệ thống thiên địch

Thiên địch phải tạo ra các tình huống gameplay khác nhau.

Không sử dụng tất cả thiên địch ngay từ đầu.

### Con người truy đuổi

Con người là đối tượng truy đuổi chính.

Có thể chỉ thể hiện bàn chân, chiếc dép và bóng đổ thay vì render toàn bộ cơ thể.

Các trạng thái truy đuổi:

- Safe Distance.
- Approaching.
- Dangerous Distance.
- Attack.
- Recovering.

Khi gián va chạm hoặc giảm tốc:

- Khoảng cách với người truy đuổi giảm.
- Bóng dép xuất hiện gần hơn.
- Âm thanh bước chân tăng lên.
- Tần suất tấn công có thể tăng trong giới hạn hợp lý.

Khi gián né tránh liên tục hoặc sử dụng Dash:

- Khoảng cách với người truy đuổi tăng lên.

Nếu người truy đuổi bắt kịp, gián mất một sinh mệnh và khoảng cách truy đuổi được reset về mức an toàn nếu vẫn còn mạng.

Không cộng sát thương hai lần cho cùng một sự cố va chạm.

### Tắc kè phục kích

- Tắc kè xuất hiện ở một bên đường chạy.
- Có animation mở miệng chuẩn bị phóng lưỡi.
- Lưỡi phóng từ trong miệng.
- Hướng tấn công được cảnh báo.
- Gián phải đổi làn hoặc nhảy qua vùng tấn công.
- Tái sử dụng model và Tongue Animation từ game Tắc kè săn mồi nếu phù hợp.

### Nhện săn gián

- Nhện xuất hiện từ phía trên hoặc cạnh đường chạy.
- Có thể giăng mạng chắn một làn.
- Có thể đu xuống theo sợi tơ.
- Người chơi phải tránh vị trí phục kích.
- Có animation rõ ràng trước khi tấn công.

### Mèo phục kích

- Mèo xuất hiện tại khu vực bàn ăn hoặc gầm ghế.
- Sử dụng chân trước để vồ xuống đường chạy.
- Có vùng cảnh báo trước khi tấn công.
- Có thể quét qua một hoặc hai làn.
- Giữ phong cách hoạt hình thân thiện.

### Đàn kiến

- Xuất hiện thành hàng di chuyển ngang đường chạy.
- Có thể làm chậm gián nếu va chạm.
- Có thể nhảy qua hoặc đổi làn.
- Tái sử dụng model kiến từ game Kiến vận chuyển nếu đã có.

Tất cả thiên địch đều phải có animation chuẩn bị, tấn công và hồi phục.

Không tạo đòn tấn công không thể né.

## 12. Hệ thống tiến hóa 10 cấp độ

| Level | Tên | Ngoại hình | Thử thách mới |
|---|---|---|---|
| 1 | Gián sơ sinh | Nâu nhạt, nhỏ | Vật cản đơn giản |
| 2 | Gián tập sự | Nâu vàng | Dép |
| 3 | Gián trưởng thành | Nâu đỏ | Chổi, vũng nước |
| 4 | Gián nhanh nhẹn | Xanh lá cách điệu | Vật cản di chuyển |
| 5 | Gián chiến binh | Đỏ cam | Tắc kè |
| 6 | Gián tinh nhuệ | Xanh dương | Thuốc xịt |
| 7 | Gián siêu tốc | Xanh cyan | Nhện phục kích |
| 8 | Gián đột biến | Tím | Mèo và bẫy liên hoàn |
| 9 | Gián huyền thoại | Vàng kim | Chuỗi thử thách tốc độ cao |
| 10 | Vua gián | Đen vàng, phát sáng | Endless Expert Mode |

Khi lên cấp:

- Thay đổi ngoại hình.
- Tăng kích thước ở mức vừa phải.
- Tăng tốc độ chạy.
- Thay đổi animation.
- Mở khóa chướng ngại vật mới.
- Mở khóa thiên địch.
- Tăng giá trị hoặc độ đa dạng của thức ăn.
- Mở khóa kỹ năng.

Không sử dụng Progress Bar làm thành phần thể hiện cấp độ chính.

Sử dụng hình ảnh tiến hóa của con gián tương tự định hướng các game BugGO khác.

Không tăng hitbox theo toàn bộ tỷ lệ model nếu điều đó làm mất cân bằng gameplay.

Sau Level 10:

- Giữ ngoại hình Vua gián.
- Tiếp tục tính điểm và quãng đường.
- Tăng độ khó từ từ đến giới hạn an toàn.
- Không tự động kết thúc lượt chơi.

## 13. Hệ thống tăng tốc

Tốc độ chạy tăng dần theo cấp độ và quãng đường.

| Level | Tốc độ tương đối đề xuất |
|---|---:|
| 1 | 1.00x |
| 2 | 1.08x |
| 3 | 1.16x |
| 4 | 1.24x |
| 5 | 1.32x |
| 6 | 1.42x |
| 7 | 1.52x |
| 8 | 1.62x |
| 9 | 1.75x |
| 10 | 1.90x |

Sau Level 10, có thể tăng dần tới giới hạn đề xuất 2.20x nếu playtest cho thấy vẫn có thể điều khiển chính xác.

Không tăng tốc độ vô hạn.

Khoảng cách cảnh báo phải được điều chỉnh theo tốc độ chạy.

Đảm bảo thời gian phản ứng của người chơi không giảm xuống mức bất hợp lý.

Tốc độ animation, camera, spawn và collision phải được đồng bộ.

## 14. Hệ thống Perfect Dodge

Kích hoạt khi gián né chướng ngại vật trong khoảng cách gần hoặc thực hiện đúng thao tác ở thời điểm sát va chạm.

Ví dụ:

- Đổi làn ngay trước khi dép đập xuống.
- Nhảy sát thời điểm vượt qua chai lọ.
- Trượt đúng lúc qua thanh chắn thấp.
- Né lưỡi tắc kè.
- Thoát khỏi chân mèo.

Phần thưởng đề xuất:

| Hành động | Điểm |
|---|---:|
| Perfect Lane Switch | 30 |
| Perfect Jump | 40 |
| Perfect Slide | 40 |
| Né dép sát thời điểm tấn công | 50 |
| Né thiên địch | 100 |
| Chuỗi 5 Perfect Dodge | 300 |

Hiệu ứng:

- Hiển thị PERFECT DODGE.
- Viền sáng xung quanh nhân vật.
- Sound Effect đặc biệt.
- Tăng combo.
- Hiệu ứng Slow Motion rất ngắn nếu không ảnh hưởng điều khiển.

Chỉ thưởng khi người chơi thực sự thực hiện thao tác né hợp lệ.

Không cộng điểm nếu người chơi đã đứng ở làn an toàn từ trước và không cần phản ứng.

Mỗi chướng ngại vật chỉ được ghi nhận một lần.

## 15. Hệ thống kỹ năng và vật phẩm

| Vật phẩm | Tác dụng |
|---|---|
| Shield | Chống một lần sát thương |
| Freeze | Đóng băng các mối nguy hiểm trong 2 giây |
| Speed Boost | Tăng tốc độ trong 5 giây |
| Food Magnet | Thu hút thức ăn trong 5 giây |
| Double Score | Nhân đôi điểm hợp lệ trong 5 giây |
| Extra Life | Hồi phục một sinh mệnh |
| Invisible | Tạm thời không bị thiên địch phát hiện |
| Super Dash | Lao nhanh và miễn nhiễm sát thương trong 3 giây |
| Golden Wings | Bay phía trên đường chạy trong 5 giây |

### Dash

- Là kỹ năng chủ động có cooldown.
- Tăng tốc trong thời gian ngắn.
- Giúp tạo khoảng cách với người truy đuổi.
- Không mặc định miễn nhiễm sát thương.
- Người chơi vẫn phải né chướng ngại vật.

### Golden Wings

- Gián mở cánh.
- Bay lên phía trên đường chạy.
- Thu thập thức ăn trên không.
- Tạm thời tránh được vật cản mặt đất.
- Có animation cất cánh và tiếp đất.
- Đảm bảo vị trí tiếp đất an toàn.

### Freeze

Trong thời gian Freeze:

- Các đòn tấn công của thiên địch và vật cản chuyển động tạm dừng.
- Gián vẫn có thể chạy và thu thập thức ăn.
- Đường chạy vẫn được cập nhật.
- Không khiến vật cản bất ngờ xuất hiện ngay tại vị trí người chơi khi Freeze kết thúc.

Mỗi kỹ năng cần có icon, duration, cooldown, animation và sound effect.

Không áp dụng hiệu ứng cộng dồn vô hạn.

## 16. Sự kiện đặc biệt

### Food Rain – Mưa thức ăn

- Kéo dài 5 giây.
- Nhiều thức ăn xuất hiện liên tục trên đường chạy.
- Tăng tỷ lệ thức ăn vàng.
- Tạm giảm chướng ngại vật nguy hiểm.
- Phát nhạc vui nhộn, tiết tấu nhanh.
- Hiển thị thời gian sự kiện.

### Slipper Storm – Bão dép

- Nhiều chiếc dép tấn công liên tiếp.
- Tấn công luân phiên giữa ba làn.
- Có nhịp cảnh báo rõ ràng.
- Luôn tồn tại đường thoát hợp lệ.
- Nhận điểm thưởng khi vượt qua toàn bộ chuỗi.

### Cleaning Time – Tổng vệ sinh

- Chổi, thuốc xịt và vũng nước xuất hiện liên tiếp.
- Người chơi cần kết hợp đổi làn, nhảy và trượt.
- Nhạc dồn dập.
- Thử thách kéo dài trong thời gian giới hạn.

### Predator Alley – Hành lang thiên địch

- Tắc kè, nhện hoặc mèo xuất hiện luân phiên.
- Các đòn tấn công được thiết kế thành chuỗi.
- Không tạo đòn tấn công chồng chéo không thể né.
- Nhận điểm thưởng khi vượt qua.

### Golden Tunnel – Đường hầm vàng

- Đường chạy đặc biệt xuất hiện.
- Nhiều thức ăn vàng.
- Ít chướng ngại vật.
- Ánh sáng và hiệu ứng màu vàng.
- Người chơi có cơ hội tăng điểm nhanh.

Không kích hoạt các sự kiện xung đột đồng thời.

Mỗi sự kiện phải có khoảng thời gian nghỉ phù hợp trước sự kiện tiếp theo.

## 17. Thử thách Level 10 – Final Escape

Khi đạt Level 10 lần đầu, kích hoạt thử thách Final Escape.

- Tốc độ chạy tăng.
- Nhiều chiếc dép xuất hiện.
- Chổi quét ngang.
- Thiên địch phục kích.
- Người chơi phải vượt qua một chuỗi thử thách được kiểm chứng có đường thoát.
- Thời lượng đề xuất: 15 giây.
- Phát nhạc dồn dập.
- Có hiệu ứng hình ảnh đặc biệt.

Nếu hoàn thành:

- Hiển thị FINAL ESCAPE COMPLETE.
- Nhận điểm thưởng lớn.
- Mở khóa Endless Expert Mode.
- Tiếp tục lượt chơi.

Không kết thúc game sau khi hoàn thành thử thách.

Final Escape chỉ kích hoạt một lần trong mỗi lượt chơi.

## 18. Hệ thống tính điểm

Điểm số được tính từ:

- Quãng đường đã chạy.
- Thức ăn thu thập.
- Perfect Dodge.
- Combo.
- Sự kiện đặc biệt.
- Né thiên địch.
- Hoàn thành Final Escape.

Công thức tham chiếu:

Total Score = Distance Score + Food Score + Dodge Score + Event Bonus + Challenge Bonus.

Distance Score được tính dựa trên quãng đường thực tế trong game.

Không tính điểm quãng đường khi game đang Pause hoặc Game Over.

Điểm combo chỉ áp dụng cho các hành động được quy định trong Game Config.

Không nhân toàn bộ tổng điểm đã tích lũy nhiều lần.

Không sử dụng vật phẩm hoặc animation để cộng điểm trùng lặp.

## 19. Hệ thống Combo

Xây dựng combo từ chuỗi thu thập thức ăn và Perfect Dodge liên tiếp.

Các mốc đề xuất:

- Combo x2.
- Combo x3.
- Combo x5.
- Combo x10.

Combo bị gián đoạn khi:

- Người chơi nhận sát thương.
- Va chạm với vật cản thuộc nhóm làm mất combo.
- Vượt quá thời gian duy trì combo.

Combo cao có hiệu ứng âm thanh và hình ảnh nổi bật hơn.

Quản lý giới hạn hệ số nhân để tránh lạm phát điểm số.

## 20. Sinh mệnh và va chạm

Người chơi bắt đầu với 3 sinh mệnh.

Phân loại va chạm:

### Minor Collision

- Va vào vật cản nhỏ.
- Giảm tốc độ tạm thời.
- Người truy đuổi tiến gần hơn.
- Có thể làm mất combo.

### Major Collision

- Bị dép đập.
- Bị thiên địch tấn công.
- Va chạm mạnh với vật cản lớn.
- Mất một sinh mệnh.

Sau khi mất sinh mệnh:

- Có animation Hit Reaction.
- Nhân vật nhấp nháy.
- Miễn nhiễm sát thương trong khoảng 1,5 giây.
- Khôi phục nhân vật về vị trí chạy hợp lệ.
- Reset khoảng cách truy đuổi ở mức an toàn.
- Không để người chơi va chạm liên tiếp ngay khi hồi phục.

Khi mất toàn bộ sinh mệnh:

- Dừng Game Loop gameplay.
- Dừng AI.
- Dừng spawn vật phẩm.
- Chốt điểm.
- Kích hoạt Game Over.

Không áp dụng giới hạn thời gian 120 giây của gameplay V1 cho chế độ Endless Runner mặc định.

## 21. Thiết kế HUD

Toàn bộ gameplay hiển thị full màn hình trong không gian 3D.

HUD bao gồm:

Góc trên bên trái:

- Avatar.
- Tổng điểm.
- Sinh mệnh.

Chính giữa phía trên:

- Quãng đường đã chạy.
- Combo hiện tại khi cần.

Góc trên bên phải:

- Level.
- Hình ảnh tiến hóa của gián.
- Pause.

Góc dưới bên phải:

- Nút kỹ năng chủ động.
- Cooldown.

Các thành phần hiển thị theo ngữ cảnh:

- Perfect Dodge.
- Level Up.
- Cảnh báo thiên địch.
- Sự kiện đặc biệt.
- Food Rain Countdown.
- Shield Status.
- Khoảng cách nguy hiểm với người truy đuổi.

Không hiển thị đồng hồ đếm ngược lượt chơi mặc định.

Không sử dụng joystick cố định trên Mobile.

Không đặt nội dung mô tả bên ngoài màn hình gameplay.

HUD phải đồng bộ với các game khác trong BugGO.

## 22. Art Direction

Phong cách:

- Stylized 3D Cartoon.
- Casual Arcade.
- Low-poly hoặc Stylized Mid-poly.
- Miniature World.
- Character-first Design.

### Nhân vật

- Gián là trọng tâm.
- Có silhouette rõ ràng.
- Màu sắc nổi bật.
- Chuyển động nhanh, linh hoạt.
- Biểu cảm hài hước.
- Thể hiện rõ quá trình tiến hóa.

### Thiên địch

- Tắc kè, nhện và mèo có cùng phong cách với hệ sinh thái BugGO.
- Có chuyển động dễ quan sát.
- Không sử dụng model quá chân thực.
- Không sử dụng hiệu ứng máu me.

### Bối cảnh

- Các vật thể lớn tạo cảm giác thế giới thu nhỏ.
- Ánh sáng ấm tại nhà bếp.
- Ánh sáng dịu tại gầm tủ.
- Màu sắc đa dạng giữa các môi trường.
- Có chiều sâu nhưng không quá nhiều chi tiết.
- Không làm nhiễu đường chạy.

Các làn đường có thể được thể hiện thông qua đường ron gạch, ánh sáng hoặc cách bố trí đồ vật.

Không nhất thiết phải vẽ ba đường kẻ cứng như đường giao thông.

## 23. Hiệu ứng hình ảnh

Bổ sung:

- Speed Lines.
- Dust Trail.
- Jump Landing Dust.
- Food Collection Burst.
- Golden Glow.
- Shield Effect.
- Freeze Effect.
- Splash Effect.
- Slipper Impact.
- Warning Shadow.
- Perfect Dodge Effect.
- Combo Effect.
- Evolution Effect.
- Golden Wings Effect.
- Camera Shake nhẹ.

Các hiệu ứng phải hỗ trợ gameplay.

Không sử dụng hiệu ứng quá mạnh khiến người chơi không nhìn thấy chướng ngại vật.

Hỗ trợ giảm hiệu ứng chuyển động trong Settings.

## 24. Âm thanh

Bổ sung Sound Effect:

- Tiếng chân gián chạy.
- Đổi làn.
- Nhảy.
- Tiếp đất.
- Trượt.
- Dash.
- Thu thập thức ăn.
- Dép đập.
- Chổi quét.
- Thuốc xịt.
- Giọt nước.
- Tắc kè phóng lưỡi.
- Nhện xuất hiện.
- Mèo vồ.
- Perfect Dodge.
- Combo.
- Level Up.
- Game Over.

Âm thanh bước chân truy đuổi tăng dần khi đối tượng truy đuổi tiến gần.

Không phát nhạc nền thông thường trong gameplay.

Chỉ phát nhạc tiết tấu nhanh trong các sự kiện:

- Food Rain.
- Slipper Storm.
- Cleaning Time.
- Predator Alley.
- Final Escape.

Sử dụng Shared Audio Manager.

Dừng toàn bộ âm thanh gameplay khi thoát game hoặc Game Over theo đúng lifecycle.

## 25. Game Over và kết quả

Tái sử dụng Game Over Popup của BugGO.

Hiển thị:

- Tổng điểm.
- Quãng đường đã chạy.
- Kỷ lục cá nhân.
- Level cao nhất.
- Thời gian sinh tồn.
- Tổng thức ăn thu thập.
- Tổng số Perfect Dodge.
- Combo cao nhất.
- Số thiên địch né thành công.
- Vị trí trên leaderboard.

Các nút:

- Chơi lại.
- Bảng xếp hạng.
- Quay về BugGO House.

Có animation đếm điểm và hiệu ứng phá kỷ lục nếu phù hợp.

## 26. Tích hợp tài khoản và Leaderboard

- Sử dụng chung hệ thống Google Login hiện tại.
- Sử dụng chung User ID, tên và avatar.
- Giữ chức năng đăng nhập tại popup tài khoản hiện có.
- Không thêm nút đăng nhập Google ở gameplay.
- Sử dụng Leaderboard Service dùng chung.
- Bảng xếp hạng riêng cho Cockroach Survival.

Lưu các chỉ số:

- Game Session ID.
- Game ID.
- Game Version.
- Config Version.
- Final Score.
- Distance.
- Highest Level.
- Survival Duration.
- Perfect Dodge Count.
- Highest Combo.

Nếu đã có dữ liệu leaderboard của gameplay V1, không trộn trực tiếp với điểm của gameplay V2.

Sử dụng version hoặc season riêng khi cần thiết để đảm bảo tính công bằng.

Không xóa dữ liệu leaderboard cũ.

## 27. Yêu cầu kỹ thuật

Giữ nguyên kiến trúc công nghệ hiện tại.

Nếu BugGO sử dụng Three.js, tiếp tục sử dụng Three.js.

Các module đặc thù cần xây dựng:

- Endless Runner Controller.
- Lane Movement System.
- Track Segment Generator.
- Track Segment Pool.
- Obstacle Pattern Generator.
- Obstacle Reachability Validator.
- Distance Tracker.
- Pursuit System.
- Predator Encounter System.
- Runner Camera Controller.

Tái sử dụng các module dùng chung:

- Game Registry.
- Game SDK.
- Game Lifecycle.
- Game Loop.
- Input Manager.
- Rendering.
- Score System.
- Level System.
- Health System.
- Combo System.
- Power-up System.
- Event Scheduler.
- Asset Manager.
- Audio Manager.
- Effect Manager.
- HUD.
- Game Over.
- Leaderboard.

Tách riêng gameplay đặc thù khỏi Shared Framework.

Sử dụng:

- Object Pooling.
- Geometry và Material Reuse.
- InstancedMesh khi phù hợp.
- Frustum Culling.
- Lazy Loading.
- Adaptive Quality.
- Collision Layer.
- Fixed Timestep hoặc delta time phù hợp.

Có thể sử dụng kỹ thuật giữ nhân vật gần gốc tọa độ và di chuyển các đoạn đường về phía sau để tránh sai số tọa độ khi chơi lâu.

Distance Tracker phải phản ánh quãng đường thực tế dù sử dụng kỹ thuật di chuyển thế giới.

Không tăng số lượng entity vô hạn theo thời gian.

Giải phóng tài nguyên khi thoát game.

## 28. Hệ thống sinh chướng ngại vật an toàn

Không tạo chướng ngại vật hoàn toàn ngẫu nhiên mà không kiểm tra khả năng vượt qua.

Xây dựng Obstacle Pattern Generator với các pattern:

- Left Blocked.
- Center Blocked.
- Right Blocked.
- Two Lanes Blocked.
- Jump Required.
- Slide Required.
- Lane Switch Sequence.
- Jump and Switch.
- Moving Hazard.
- Predator Encounter.
- Bonus Food Pattern.

Mỗi pattern cần xác định:

- Vị trí bắt đầu.
- Làn bị ảnh hưởng.
- Loại hành động cần thiết.
- Khoảng cách tối thiểu.
- Thời gian cảnh báo.
- Cấp độ mở khóa.
- Tốc độ tối đa phù hợp.
- Pattern có thể xuất hiện tiếp theo.

Trước khi tạo pattern mới, kiểm tra khả năng tồn tại đường thoát dựa trên:

- Làn hiện tại có thể tiếp cận.
- Thời gian đổi làn.
- Thời gian nhảy.
- Thời gian trượt.
- Tốc độ chạy.
- Khoảng cách tới vật cản tiếp theo.
- Các hiệu ứng đang tác động đến nhân vật.

Không chỉ kiểm tra một làn đang trống tại một thời điểm.

Cần kiểm tra chuỗi hành động liên tiếp để đảm bảo người chơi có thể vượt qua toàn bộ pattern.

Nếu pattern không hợp lệ, thay thế bằng pattern an toàn.

## 29. Game Config

Quản lý tập trung các thông số:

- Base Run Speed.
- Max Run Speed.
- Lane Count.
- Lane Width.
- Lane Switch Duration.
- Jump Height.
- Jump Duration.
- Slide Duration.
- Starting Lives.
- Invulnerability Duration.
- Distance Score Rate.
- Food Spawn Rate.
- Obstacle Spawn Rate.
- Predator Spawn Rate.
- Warning Duration.
- Track Segment Length.
- Level Thresholds.
- Speed By Level.
- Power-up Duration.
- Event Duration.
- Pursuit Distance.
- Camera Position.
- Camera FOV.

Không hard-code các thông số gameplay rải rác trong source code.

Các thông số đề xuất phải được playtest và cân bằng trước khi đánh dấu production-ready.

## 30. Quy trình triển khai

### Phase 1 – Endless Runner Core

- Auto-run.
- 3 làn đường.
- Đổi làn.
- Jump.
- Slide.
- Third-person Camera.
- Track Segment Pooling.
- Distance Tracker.
- Spawn thức ăn.
- Điểm số.

### Phase 2 – Obstacle System

- Dép.
- Chổi.
- Hộp giấy.
- Thanh chắn thấp.
- Vũng nước.
- Khe nứt.
- Chai lọ lăn.
- Collision.
- Health.
- Pattern Reachability Validation.

### Phase 3 – Character & Environment

- Model gián 3D.
- Running Animation.
- Jump Animation.
- Slide Animation.
- Lane Switch Animation.
- Camera Polish.
- Các môi trường modular.
- Hệ thống 10 cấp độ tiến hóa.

### Phase 4 – Predator & Pursuit

- Con người truy đuổi.
- Khoảng cách truy đuổi.
- Tắc kè.
- Nhện.
- Mèo.
- Perfect Dodge.
- Cảnh báo thiên địch.

### Phase 5 – Progression & Events

- Tăng tốc theo cấp độ.
- Combo.
- Power-up.
- Food Rain.
- Slipper Storm.
- Cleaning Time.
- Golden Tunnel.
- Final Escape.
- Endless Expert Mode.

### Phase 6 – Integration & QA

- Tích hợp BugGO House.
- Shared Framework.
- Authentication.
- Leaderboard.
- Desktop Input.
- Mobile Swipe.
- Performance Test.
- Memory Leak Test.
- Long-session Test.
- Regression Test.

Sau mỗi Phase, chạy test và sửa lỗi trước khi tiếp tục.

## 31. Tiêu chí nghiệm thu

Game chỉ được xem là hoàn thành khi:

- Gián tự động chạy liên tục.
- Có thể đổi chính xác giữa ba làn.
- Có thể nhảy và trượt mượt mà.
- Camera Third-person hoạt động ổn định.
- Đường chạy được sinh liên tục.
- Không xuất hiện khoảng trống do lỗi sinh đường.
- Không tạo pattern không thể vượt qua.
- Có nhiều loại chướng ngại vật.
- Thiên địch có cảnh báo trước khi tấn công.
- Animation gián tự nhiên.
- Sáu chân, hai râu và thân chuyển động đồng bộ.
- Có 10 cấp độ tiến hóa.
- Tốc độ và độ khó tăng hợp lý.
- Có Perfect Dodge.
- Có hệ thống truy đuổi.
- Có hệ thống thức ăn.
- Có kỹ năng và sự kiện đặc biệt.
- Có thể tiếp tục chơi sau Level 10.
- Điểm và quãng đường được tính chính xác.
- Game Over hoạt động đúng.
- Leaderboard phân biệt được phiên bản gameplay nếu cần.
- Desktop và Mobile hoạt động đúng.
- Không phát sinh memory leak trong lượt chơi dài.
- Mục tiêu 60 FPS trên Desktop phù hợp.
- Mục tiêu tối thiểu 30 FPS trên Mobile phù hợp.
- Không làm hỏng các game hiện có.

## 32. Yêu cầu bắt đầu triển khai

Trước tiên, kiểm tra source code thực tế và xác định Gián sinh tồn V1 đã được triển khai tới đâu.

Nếu chưa triển khai:

- Xây dựng trực tiếp gameplay V2.

Nếu đã triển khai V1:

- Đánh giá các module có thể tái sử dụng.
- Không xóa toàn bộ source code V1 một cách tùy tiện.
- Xác định các thay đổi liên quan đến leaderboard và dữ liệu.
- Đề xuất phương án migration an toàn.

Ưu tiên hoàn thiện một bản MVP có thể chơi được với:

- Một nhân vật gián 3D.
- Camera phía sau nhân vật.
- Ba làn đường.
- Auto-run.
- Jump.
- Slide.
- Thức ăn.
- Dép tấn công.
- Chướng ngại vật cơ bản.
- Đường chạy vô hạn.
- Điểm số.
- Sinh mệnh.
- Game Over.

Chỉ mở rộng thiên địch, môi trường, animation nâng cao và sự kiện đặc biệt khi cơ chế chạy cốt lõi đã được kiểm thử ổn định.

Hãy trực tiếp triển khai trong source code, không chỉ dừng lại ở phân tích hoặc đề xuất.

Không báo cáo hoàn thành những chức năng chưa được triển khai hoặc chưa được kiểm thử.

## 33. Trạng thái triển khai MVP — 2026-12-03

- Gameplay mặc định dùng `public/cockroach/runner-engine.js` và `game.js`: auto-run, ba làn, đổi làn từng thao tác, Jump, Slide, Dash, thức ăn, chướng ngại vật cơ bản, 3 mạng, Game Over theo mạng, track segment tái sử dụng và camera bám sau.
- Luật online `cockroach-runner-v2` được server replay; điểm V1 `cockroach-survival-v1` vẫn giữ trong nhóm bảng xếp hạng riêng. Engine/UI V1 được giữ trong `engine.js`, `game-v1.js`, `game-v1.css`.
- Unit/API: `npm test` 48/48 PASS. Browser: `node scripts/qa-cockroach.mjs` desktop/mobile PASS, không lỗi JS hoặc tràn viewport; bài QA ép một mạng và pattern dễ kiểm tra, không thay luật game thật.
- Chưa triển khai đầy đủ các môi trường modular, thiên địch và truy đuổi, power-up, sự kiện, Final Escape, toàn bộ art/animation tiến hóa, profiling dài hạn và QA thiết bị thật. Không coi MVP là bản hoàn chỉnh.
- Quãng đường/Perfect Dodge/combo hiển thị trong popup local, chưa có cột riêng trong database. Bản vá migration đã bị auto-review từ chối do rủi ro thay đổi schema production; chỉ lưu score/level/duration bằng schema hiện có. Cần migration được duyệt riêng để lưu thêm các chỉ số.
