# PHÁT TRIỂN MINI GAME: NHỆN GIĂNG TƠ V2 – SPIDER PUZZLE MASTER

## 1. Vai trò và nhiệm vụ

Bạn là Senior Game Developer, Physics Game Designer, 3D Technical Artist, Level Designer và UI/UX Designer chuyên phát triển game giải đố trên trình duyệt.

Dựa trên toàn bộ source code và kiến trúc hiện tại của BugGO:

https://game-bug-go.vercel.app/

Hãy phát triển hoặc cập nhật mini game Nhện giăng tơ theo định hướng mới:

**Spider Puzzle Master – Cut the Web.**

Đọc các tài liệu liên quan:

- AGENTS.md
- docs/MASTER_PROMPT.md
- docs/PRODUCT_REQUIREMENTS.md
- docs/ARCHITECTURE.md
- docs/games/05-spider-web-master.md

Đặc tả V2 này thay thế các yêu cầu gameplay V1 có nội dung xung đột.

Yêu cầu bắt buộc:

- Tái sử dụng BugGO Shared Game Framework.
- Giữ nguyên Game ID hiện tại nếu đã tồn tại.
- Không ảnh hưởng đến các game khác.
- Không thay đổi hệ thống tài khoản ngoài phạm vi cần thiết.
- Đồng bộ phong cách thiết kế với BugGO.
- Phát triển đầy đủ 50 màn chơi giải đố.
- Mỗi màn phải có lời giải hợp lệ.
- Chủ động lập trình, kiểm thử và sửa lỗi.

Tham khảo cơ chế giải đố vật lý của Cut the Rope nhưng không sao chép nhân vật, hình ảnh, âm thanh, bố cục màn chơi hoặc nhận diện thương hiệu của game tham chiếu.

## 2. Tổng quan gameplay

- Tên game: Nhện giăng tơ.
- Tên tiếng Anh: Spider Puzzle Master.
- Tên cơ chế gameplay: Cut the Web.
- Thể loại: Physics Puzzle / Logic Puzzle / Casual.
- Không gian: Stylized 3D.
- Mô phỏng gameplay: 2D Physics trên mặt phẳng, hiển thị bằng đồ họa 3D.
- Camera: Fixed Orthographic hoặc Fixed Perspective.
- Số màn chơi: 50.
- Số chương: 10.
- Số màn mỗi chương: 5.
- Số sao tối đa mỗi màn: 3.
- Tổng số sao tối đa: 150.
- Số cấp độ tiến hóa nhân vật: 10.
- Thời gian: Không giới hạn mặc định.
- Sinh mệnh: Không giới hạn lượt thử.

Người chơi phải cắt các sợi tơ đang giữ con mồi, tận dụng trọng lực, lực căng, quán tính và các vật thể tương tác để đưa con mồi về vị trí của nhện.

Core Gameplay Loop:

Quan sát câu đố → Lập kế hoạch → Cắt tơ → Quan sát chuyển động vật lý → Thu thập sao → Đưa con mồi đến nhện → Hoàn thành màn chơi → Mở khóa màn tiếp theo.

Game phải tập trung vào tư duy và giải quyết vấn đề thay vì yêu cầu người chơi điều khiển nhân vật liên tục.

## 3. Cơ chế cắt tơ

Đây là cơ chế gameplay chính.

Con mồi có thể được giữ bởi một hoặc nhiều sợi tơ nối với các điểm neo.

Người chơi cắt tơ bằng cách kéo chuột hoặc vuốt ngón tay qua sợi tơ.

Khi sợi tơ bị cắt:

- Liên kết vật lý tương ứng được giải phóng.
- Con mồi chịu tác động của trọng lực.
- Nếu vẫn còn sợi tơ khác, con mồi tiếp tục đu theo quán tính.
- Nếu không còn sợi tơ giữ, con mồi rơi tự do.
- Các sợi tơ còn lại tiếp tục tác động đến chuyển động.
- Có animation đứt tơ.
- Hai đầu tơ co lại tự nhiên.
- Phát âm thanh cắt tơ.

Người chơi phải tính toán:

- Nên cắt sợi tơ nào trước.
- Thời điểm cắt.
- Hướng chuyển động của con mồi.
- Vị trí các ngôi sao.
- Khoảng cách đến nhện.
- Các vật cản và vùng nguy hiểm.

Không tự động đưa con mồi đến nhện nếu người chơi cắt tơ sai.

Kết quả phải phụ thuộc vào hệ thống vật lý và các tương tác hợp lệ.

## 4. Cơ chế điều khiển

### Desktop

- Nhấn giữ chuột trái và kéo qua sợi tơ để cắt.
- Click vào vật thể tương tác để kích hoạt.
- Space: Kích hoạt vật thể hoặc kỹ năng theo ngữ cảnh nếu được hỗ trợ.
- R: Chơi lại màn hiện tại.
- ESC: Pause hoặc mở menu.

### Mobile

- Vuốt ngón tay qua sợi tơ để cắt.
- Chạm vào vật thể tương tác.
- Có nút Restart.
- Có nút Hint.
- Có nút Pause hoặc Settings.

Yêu cầu:

- Điều khiển đơn giản, ưu tiên sử dụng một ngón tay.
- Không sử dụng Virtual Joystick.
- Không yêu cầu điều khiển camera.
- Có thể cắt nhiều sợi tơ trong một lần vuốt nếu màn chơi cho phép.
- Mỗi sợi tơ chỉ bị cắt một lần.
- Không cắt tơ khi người chơi đang thao tác trên HUD.
- Xử lý Pointer Down, Pointer Move, Pointer Up và Pointer Cancel chính xác.
- Không gây cuộn trang ngoài ý muốn.

## 5. Hệ thống phát hiện đường cắt

Không chỉ kiểm tra tọa độ chuột tại thời điểm cuối của thao tác vuốt.

Xây dựng Rope Cutting System dựa trên giao điểm giữa:

- Đoạn đường di chuyển của con trỏ.
- Hình dạng hiện tại của sợi tơ.

Yêu cầu:

- Cắt chính xác khi con trỏ giao với sợi tơ.
- Hỗ trợ thao tác vuốt nhanh.
- Hỗ trợ sợi tơ đang chuyển động.
- Hỗ trợ sợi tơ cong hoặc có nhiều đoạn.
- Có vùng dung sai tương tác phù hợp trên Mobile.
- Không cắt nhầm vật thể không phải tơ.
- Có thể giới hạn loại tơ được cắt theo luật từng màn.

Khi người chơi vuốt:

- Hiển thị đường cắt sáng nhẹ.
- Đường cắt biến mất nhanh sau thao tác.
- Phát hiệu ứng tại vị trí tơ bị đứt.

Không sử dụng hiệu ứng quá lớn che khuất câu đố.

## 6. Hệ thống vật lý

Xây dựng Physics Puzzle System ổn định và có thể tái hiện kết quả.

Các thành phần vật lý:

- Gravity.
- Mass.
- Velocity.
- Acceleration.
- Momentum.
- Rope Constraint.
- Damping.
- Collision.
- Friction.
- Restitution.
- Trigger Zone.

Ưu tiên sử dụng vật lý 2D trên mặt phẳng gameplay để đảm bảo thao tác giải đố chính xác.

Hiển thị nhân vật, sợi tơ, môi trường và vật thể bằng đồ họa 3D.

Nếu BugGO đang sử dụng Three.js, tiếp tục sử dụng Three.js cho rendering.

Kiểm tra các thư viện vật lý đã tồn tại trước khi bổ sung dependency mới.

Có thể sử dụng Matter.js hoặc một giải pháp constraint physics tương đương nếu phù hợp.

Không bắt buộc sử dụng vật lý 3D hoàn chỉnh.

Yêu cầu:

- Vật lý sử dụng fixed timestep phù hợp.
- Chuyển động không phụ thuộc FPS.
- Sợi tơ giữ chiều dài ổn định.
- Con mồi không xuyên qua vật cản.
- Không xuất hiện lực bất thường khi cắt tơ.
- Không tạo vận tốc vô hạn.
- Kết quả phải nhất quán khi lặp lại cùng chuỗi thao tác và thời điểm.
- Khi Restart, khôi phục toàn bộ trạng thái vật lý ban đầu.

Tách biệt physics logic và rendering logic.

## 7. Hệ thống sợi tơ

Tạo các loại tơ có tính chất vật lý khác nhau.

### Tơ thường – Basic Silk

- Có chiều dài cố định.
- Có thể cắt bằng thao tác vuốt.
- Giữ con mồi hoặc vật thể.
- Là loại tơ mặc định.

### Tơ đàn hồi – Elastic Silk

- Có thể kéo giãn.
- Tích lũy và giải phóng lực đàn hồi.
- Tạo chuyển động bật hoặc đu.
- Dùng cho các câu đố nâng cao.

### Tơ tự co – Retracting Silk

- Có khả năng rút ngắn chiều dài.
- Kéo con mồi về điểm neo.
- Có thể được kích hoạt bằng nút tương tác.

### Tơ di động – Moving Silk

- Điểm neo di chuyển theo quỹ đạo.
- Thay đổi vị trí và quán tính của con mồi.
- Yêu cầu người chơi căn đúng thời điểm cắt.

### Tơ gia cố – Reinforced Silk

- Không thể cắt bằng thao tác thông thường.
- Có thể giải phóng bằng cơ chế được quy định trong màn chơi.
- Được nhận diện bằng màu sắc và độ dày riêng.

### Tơ tự động – Auto Silk

- Tự động kết nối với con mồi khi đi vào phạm vi tương tác.
- Có bán kính kích hoạt.
- Tạo thêm cơ hội thay đổi quỹ đạo.

### Tơ vàng – Golden Silk

- Là loại tơ đặc biệt.
- Có hiệu ứng ánh sáng.
- Có thể hỗ trợ mục tiêu thưởng hoặc cơ chế chuyển động đặc biệt.

Mỗi sợi tơ cần có:

- Rope ID.
- Anchor ID.
- Target ID.
- Length.
- Elasticity.
- Damping.
- Breakable.
- Cuttable.
- Active State.
- Rope Type.
- Visual Configuration.

Các thông số phải được quản lý trong Level Config.

## 8. Hệ thống điểm neo

Điểm neo là vị trí kết nối các sợi tơ.

Các loại điểm neo:

### Fixed Anchor

- Vị trí cố định.
- Giữ đầu sợi tơ.

### Moving Anchor

- Di chuyển theo đường thẳng, đường cong hoặc quỹ đạo vòng.
- Có tốc độ xác định.

### Rotating Anchor

- Xoay quanh một tâm.
- Tạo chuyển động phức tạp cho con mồi.

### Interactive Anchor

- Người chơi có thể click hoặc chạm để thay đổi trạng thái.

### Auto Anchor

- Tự động kết nối tơ khi con mồi đi vào phạm vi.

### Linked Anchor

- Kết nối với cơ chế công tắc hoặc vật thể khác.
- Có thể được kích hoạt theo thứ tự.

Các điểm neo phải dễ nhận biết trong không gian gameplay.

Không cho phép người chơi tự do kéo điểm neo nếu màn chơi không định nghĩa cơ chế này.

## 9. Hệ thống con mồi

Con mồi là vật thể cần được đưa đến nhện.

Trong quá trình giải đố, chuyển động của con mồi phải tuân theo luật vật lý đã cấu hình.

| Con mồi | Đặc điểm gameplay |
|---|---|
| Ruồi nhỏ | Con mồi cơ bản, trọng lượng nhẹ |
| Ruồi thường | Trọng lượng tiêu chuẩn |
| Muỗi | Nhẹ, dễ bị tác động bởi gió |
| Bướm | Có lực nâng hoặc quỹ đạo đặc biệt |
| Bướm đêm | Trọng lượng lớn hơn |
| Chuồn chuồn | Có thể xuất hiện trong câu đố nâng cao |
| Ruồi vàng | Mục tiêu thưởng |
| Ong | Đối tượng nguy hiểm trong một số màn |
| Côn trùng khổng lồ | Sử dụng trong thử thách cuối |

Các đặc tính vật lý là thông số giả lập của game.

Con mồi có thể được bọc trong kén tơ cách điệu để phù hợp với cơ chế treo và đu dây.

Không sử dụng hình ảnh côn trùng bị thương hoặc vùng vẫy quá chân thực.

Tái sử dụng model côn trùng từ các game khác trong BugGO khi phù hợp.

Không sử dụng AI bay tự do của các game khác làm ảnh hưởng đến tính ổn định của câu đố.

## 10. Nhân vật nhện

Nhện là điểm đích chính trong từng màn.

Thông thường, nhện đứng tại một vị trí cố định.

Nhện không yêu cầu người chơi điều khiển trực tiếp.

Khi con mồi đến gần:

- Nhện quan sát con mồi.
- Đôi mắt hướng theo con mồi.
- Nhện thể hiện biểu cảm mong chờ.
- Khi con mồi đi vào vùng tiếp nhận hợp lệ, kích hoạt animation thu thập.
- Hoàn thành mục tiêu màn chơi.

Ở các màn nâng cao:

- Nhện có thể di chuyển theo quỹ đạo xác định.
- Có thể xuất hiện hai vị trí đích.
- Nhện có thể được chuyển vị trí bằng công tắc.
- Nhện có thể chờ ở một bề mặt hoặc góc màn hình khác.

Không tự động kéo con mồi từ khoảng cách quá xa đến nhện.

Vùng tiếp nhận phải rõ ràng và nhất quán.

## 11. Hệ thống sao

Mỗi màn chơi có tối đa 3 ngôi sao.

Các ngôi sao được bố trí tại những vị trí khác nhau trên quỹ đạo có thể tiếp cận.

Khi con mồi chạm vào ngôi sao:

- Thu thập ngôi sao.
- Phát hiệu ứng ánh sáng.
- Phát âm thanh.
- Cập nhật số sao tạm thời.
- Ngôi sao biến mất.

Người chơi phải cân nhắc thứ tự cắt tơ để con mồi vừa thu thập sao vừa đến được nhện.

### Điều kiện đánh giá

- 0 sao: Có thể hoàn thành màn nếu đã đưa đủ con mồi đến nhện nhưng không thu thập sao.
- 1 sao: Thu thập một ngôi sao và hoàn thành màn.
- 2 sao: Thu thập hai ngôi sao và hoàn thành màn.
- 3 sao: Thu thập đủ ba ngôi sao và hoàn thành màn.

Chỉ lưu sao sau khi màn chơi hoàn thành thành công.

Nếu con mồi rơi vào vùng nguy hiểm trước khi đến nhện, không xác nhận số sao của lượt thử đó.

Không cộng dồn số sao từ nhiều lượt thử của cùng một màn.

Chỉ lưu thành tích tốt nhất của màn đó.

Tổng số sao tối đa toàn game là 150.

## 12. Hệ thống PERFECT WEB

Kích hoạt Perfect Web khi người chơi:

- Hoàn thành màn.
- Thu thập đủ 3 sao.
- Đáp ứng giới hạn thao tác tối ưu nếu màn chơi có quy định.

Hiệu ứng:

- Nhện phát sáng.
- Các ngôi sao xuất hiện xung quanh nhân vật.
- Hiển thị PERFECT WEB.
- Phát animation ăn mừng.
- Phát âm thanh đặc biệt.

Perfect Web không bắt buộc để mở khóa màn tiếp theo.

Có thể lưu Perfect Web như một achievement.

Không sử dụng Perfect Web để buộc người chơi thực hiện một lời giải duy nhất nếu có nhiều lời giải hợp lệ.

## 13. Hệ thống vật thể tương tác

### Bong bóng – Bubble

- Khi con mồi chạm vào bong bóng, có thể được nâng lên.
- Bong bóng tạo lực nổi.
- Người chơi click hoặc chạm để làm vỡ bong bóng.
- Sau khi bong bóng vỡ, con mồi tiếp tục chuyển động theo vật lý.

### Quạt gió – Fan

- Tạo lực đẩy theo một hướng.
- Có thể bật hoặc tắt bằng thao tác tương tác.
- Có vùng tác động rõ ràng.
- Có hiệu ứng luồng gió.

### Đệm nảy – Bounce Pad

- Tạo lực bật khi con mồi va chạm.
- Có thể thay đổi hướng di chuyển.
- Giới hạn lực nảy để tránh chuyển động bất thường.

### Nền di chuyển – Moving Platform

- Di chuyển theo đường đã định.
- Có thể đỡ hoặc thay đổi quỹ đạo con mồi.
- Có thể kích hoạt bằng công tắc.

### Cổng dịch chuyển – Portal

- Có cổng vào và cổng ra tương ứng.
- Chuyển con mồi đến vị trí khác.
- Có quy tắc bảo toàn hoặc điều chỉnh vận tốc rõ ràng.
- Có cooldown để tránh dịch chuyển liên tục.

### Công tắc – Switch

- Kích hoạt hoặc vô hiệu hóa vật thể.
- Có thể mở cửa.
- Có thể thay đổi vị trí điểm neo.
- Có thể bật quạt hoặc nền di chuyển.

### Đường ống – Transport Tube

- Khi con mồi đi vào, di chuyển qua đường ống.
- Xuất hiện tại đầu ra hợp lệ.
- Có animation di chuyển trong ống.

### Vật nặng – Counterweight

- Có thể được nối với con mồi bằng hệ thống tơ và ròng rọc.
- Tạo chuyển động dựa trên sự cân bằng lực.
- Dùng cho các câu đố nâng cao.

Mỗi vật thể phải có hình ảnh, animation và phản hồi tương tác riêng.

Không giới thiệu quá nhiều cơ chế mới trong cùng một màn hướng dẫn.

## 14. Hệ thống chướng ngại vật

### Gai nhọn cách điệu

- Nếu con mồi chạm vào, màn chơi thất bại.
- Có màu sắc và silhouette dễ nhận biết.
- Không sử dụng hiệu ứng máu me.

### Vùng vực sâu

- Con mồi rơi ra ngoài vùng gameplay.
- Kích hoạt điều kiện thất bại.

### Mạng nhện đối thủ

- Giữ con mồi tại vị trí khác.
- Có thể giải phóng bằng cơ chế đặc biệt nếu màn chơi cho phép.

### Tắc kè

- Xuất hiện trên một bề mặt.
- Có vùng tấn công được hiển thị.
- Phóng lưỡi bắt con mồi khi đủ điều kiện.
- Người chơi cần điều chỉnh quỹ đạo hoặc thời điểm cắt tơ.

### Ong

- Có thể làm gián đoạn chuyển động của con mồi.
- Di chuyển theo quỹ đạo xác định.
- Có tín hiệu nguy hiểm.

### Giọt nước

- Di chuyển hoặc rơi theo chu kỳ.
- Có thể đẩy con mồi khỏi quỹ đạo.
- Tùy màn chơi, có thể là vật cản hoặc cơ chế hỗ trợ.

### Cửa đóng mở

- Thay đổi trạng thái theo thời gian hoặc công tắc.
- Buộc người chơi căn đúng thời điểm.

Tất cả chướng ngại vật cần có quy luật rõ ràng.

Không sử dụng AI ngẫu nhiên làm mất khả năng lập kế hoạch của người chơi.

## 15. Hệ thống 50 màn chơi

Chia 50 màn thành 10 chương.

Mỗi chương có 5 màn.

Mỗi chương giới thiệu hoặc mở rộng một nhóm cơ chế giải đố.

Màn đầu tiên của chương dùng để hướng dẫn cơ chế mới.

Các màn tiếp theo tăng dần độ phức tạp.

Màn thứ 5 của chương là thử thách tổng hợp.

Mỗi màn phải được thiết kế riêng, không sử dụng 50 bản sao chỉ thay đổi vị trí vật thể một cách ngẫu nhiên.

## 16. Chương 1 – First Web

Màn 01–05.

Chủ đề: Làm quen với việc cắt tơ.

### Màn 01 – First Cut

- Một con ruồi.
- Một sợi tơ.
- Nhện nằm bên dưới.
- Hướng dẫn thao tác vuốt.
- Thu thập sao khi con mồi rơi xuống.

### Màn 02 – Swing Together

- Hai sợi tơ giữ con mồi.
- Cắt một sợi để tạo chuyển động đu.
- Cắt sợi còn lại đúng thời điểm.

### Màn 03 – Wrong Direction

- Nhện nằm lệch sang một bên.
- Người chơi phải lựa chọn đúng sợi tơ cần cắt trước.

### Màn 04 – Three Threads

- Ba sợi tơ.
- Thứ tự cắt ảnh hưởng đến quỹ đạo.
- Các ngôi sao nằm trên nhiều hướng chuyển động.

### Màn 05 – First Perfect Web

- Kết hợp nhiều sợi tơ.
- Có một vật cản đơn giản.
- Yêu cầu đưa con mồi đến nhện bằng quỹ đạo phù hợp.

## 17. Chương 2 – Gravity Garden

Màn 06–10.

Chủ đề: Trọng lực và quán tính.

### Màn 06 – Long Swing

- Sử dụng sợi tơ dài.
- Tận dụng biên độ đu lớn.

### Màn 07 – Short Swing

- Kết hợp sợi tơ ngắn và dài.
- Yêu cầu thời điểm thả chính xác hơn.

### Màn 08 – Falling Stars

- Các ngôi sao nằm trên quỹ đạo rơi.
- Cần căn thời điểm cắt sợi cuối cùng.

### Màn 09 – Obstacle Swing

- Có vật cản giữa con mồi và nhện.
- Phải đưa con mồi vòng qua vật cản.

### Màn 10 – Gravity Master

- Kết hợp trọng lực, quán tính và nhiều sợi tơ.
- Có nhiều lời giải hợp lệ nếu đạt cùng mục tiêu.

## 18. Chương 3 – Bubble World

Màn 11–15.

Chủ đề: Bong bóng và lực nổi.

### Màn 11 – Floating Fly

- Giới thiệu bong bóng.
- Đưa con mồi vào bong bóng để bay lên.

### Màn 12 – Bubble Pop

- Làm vỡ bong bóng đúng vị trí.
- Con mồi rơi vào vùng tiếp nhận của nhện.

### Màn 13 – Double Bubble

- Sử dụng hai bong bóng liên tiếp.

### Màn 14 – Bubble Obstacle

- Điều chỉnh quỹ đạo bay lên để tránh vật cản.

### Màn 15 – Bubble Master

- Kết hợp cắt tơ, bong bóng và thu thập 3 sao.

## 19. Chương 4 – Wind Room

Màn 16–20.

Chủ đề: Quạt và lực gió.

### Màn 16 – First Breeze

- Giới thiệu quạt gió.

### Màn 17 – Crosswind

- Luồng gió đẩy ngang con mồi.

### Màn 18 – Updraft

- Sử dụng luồng gió hướng lên.

### Màn 19 – Wind Switch

- Bật hoặc tắt quạt theo thời điểm.

### Màn 20 – Wind Master

- Kết hợp nhiều quạt, sợi tơ và vật cản.

## 20. Chương 5 – Bounce House

Màn 21–25.

Chủ đề: Đệm nảy và phản lực.

### Màn 21 – First Bounce

- Giới thiệu đệm nảy.

### Màn 22 – Double Bounce

- Sử dụng hai đệm nảy liên tiếp.

### Màn 23 – Side Bounce

- Thay đổi hướng di chuyển bằng đệm nghiêng.

### Màn 24 – Elastic Web

- Giới thiệu tơ đàn hồi.

### Màn 25 – Bounce Master

- Kết hợp lực đàn hồi, đệm nảy và quán tính.

## 21. Chương 6 – Moving Web

Màn 26–30.

Chủ đề: Các điểm neo và vật thể di chuyển.

### Màn 26 – Moving Anchor

- Điểm neo di chuyển theo đường thẳng.

### Màn 27 – Rotating Anchor

- Điểm neo xoay quanh một tâm.

### Màn 28 – Moving Platform

- Sử dụng nền di chuyển để hỗ trợ con mồi.

### Màn 29 – Moving Spider

- Nhện di chuyển theo quỹ đạo xác định.

### Màn 30 – Motion Master

- Kết hợp nhiều vật thể chuyển động.
- Yêu cầu lựa chọn thời điểm cắt hợp lý.

## 22. Chương 7 – Portal Dimension

Màn 31–35.

Chủ đề: Dịch chuyển và thay đổi quỹ đạo.

### Màn 31 – First Portal

- Giới thiệu cổng dịch chuyển.

### Màn 32 – Portal Swing

- Đưa con mồi qua cổng bằng chuyển động đu.

### Màn 33 – Double Portal

- Sử dụng hai cặp cổng.

### Màn 34 – Transport Tube

- Giới thiệu đường ống vận chuyển.

### Màn 35 – Portal Master

- Kết hợp cổng dịch chuyển, tơ và các vật thể hỗ trợ.

## 23. Chương 8 – Dangerous Web

Màn 36–40.

Chủ đề: Chướng ngại vật và thiên địch.

### Màn 36 – Dangerous Spikes

- Tránh vùng gai cách điệu.

### Màn 37 – Gecko Attack

- Né vùng tấn công của tắc kè.

### Màn 38 – Enemy Web

- Tránh hoặc giải phóng con mồi khỏi mạng nhện đối thủ.

### Màn 39 – Angry Bee

- Căn thời điểm tránh ong di chuyển.

### Màn 40 – Danger Master

- Kết hợp nhiều loại mối nguy hiểm có quy luật xác định.

## 24. Chương 9 – Advanced Silk

Màn 41–45.

Chủ đề: Tơ đặc biệt và công tắc.

### Màn 41 – Retracting Silk

- Sử dụng tơ tự co.

### Màn 42 – Auto Silk

- Tạo liên kết tơ tự động khi con mồi đi vào phạm vi.

### Màn 43 – Reinforced Silk

- Sử dụng cơ chế giải phóng tơ gia cố.

### Màn 44 – Counterweight

- Giới thiệu vật nặng và cơ chế cân bằng lực.

### Màn 45 – Silk Master

- Kết hợp các loại tơ và công tắc.

## 25. Chương 10 – Spider Kingdom

Màn 46–50.

Chủ đề: Tổng hợp toàn bộ kiến thức giải đố.

### Màn 46 – Gravity Challenge

- Kết hợp trọng lực, bong bóng và tơ đàn hồi.

### Màn 47 – Wind Challenge

- Kết hợp quạt, điểm neo chuyển động và các cổng dịch chuyển.

### Màn 48 – Multiple Prey

- Có nhiều con mồi.
- Phải đưa đủ số con mồi bắt buộc đến nhện.

### Màn 49 – Golden Web

- Có con mồi vàng.
- Kết hợp nhiều cơ chế nâng cao.
- Đòi hỏi lập kế hoạch nhiều bước.

### Màn 50 – The Grand Web

- Thử thách cuối cùng.
- Có côn trùng khổng lồ.
- Kết hợp tơ đặc biệt, bong bóng, quạt, đệm nảy, cổng dịch chuyển và vật thể tương tác.
- Có ít nhất một lời giải hoàn chỉnh để đạt 3 sao.
- Có animation chiến thắng đặc biệt.
- Mở khóa ngoại hình Vua nhện.

Không tạo độ khó bằng cách yêu cầu thao tác chính xác đến mức bất hợp lý.

Màn cuối phải kiểm tra khả năng áp dụng kiến thức đã học trong các chương trước.

## 26. Hệ thống mở khóa màn chơi

Mặc định:

- Màn 1 được mở khóa.
- Hoàn thành màn hiện tại sẽ mở khóa màn tiếp theo.
- Không bắt buộc đạt 3 sao.
- Không yêu cầu chơi lại những màn đã hoàn thành để tiếp tục.

Trạng thái màn chơi:

- Locked.
- Available.
- Completed.
- Perfect.

Cho phép người chơi quay lại bất kỳ màn nào đã mở khóa.

Khi chơi lại:

- Thành tích cũ vẫn được giữ.
- Chỉ cập nhật nếu đạt kết quả tốt hơn.
- Không làm mất sao đã đạt.

Mỗi chương được mở khóa khi hoàn thành chương trước.

Không sử dụng giới hạn sao bắt buộc gây cản trở tiến trình trong phiên bản mặc định.

## 27. Hệ thống chọn màn chơi

Thiết kế Level Selection Map gồm 10 chương.

Mỗi chương có 5 màn.

Hiển thị:

- Tên chương.
- Hình ảnh nhện tương ứng.
- Tiến độ hoàn thành.
- Tổng số sao trong chương.
- Trạng thái từng màn.
- Nút tiếp tục màn gần nhất.

Mỗi chương có tối đa 15 sao.

Tổng toàn game có tối đa 150 sao.

Có thể thiết kế màn chọn chương dưới dạng mạng nhện 3D.

Mỗi nút trên mạng tương ứng với một màn chơi.

Người chơi click vào nút để mở màn.

Không cho phép chọn màn chưa mở khóa.

Có animation sợi tơ kết nối giữa các màn đã hoàn thành.

## 28. Hệ thống tiến hóa 10 cấp độ

Mỗi chương tương ứng với một giai đoạn phát triển của nhện.

| Chương hoàn thành | Cấp độ | Ngoại hình |
|---|---|---|
| 1 | Level 1 | Nhện sơ sinh |
| 2 | Level 2 | Nhện tập sự |
| 3 | Level 3 | Nhện thợ săn |
| 4 | Level 4 | Nhện nhanh nhẹn |
| 5 | Level 5 | Nhện chiến binh |
| 6 | Level 6 | Nhện tinh nhuệ |
| 7 | Level 7 | Nhện siêu tốc |
| 8 | Level 8 | Nhện đột biến |
| 9 | Level 9 | Nhện huyền thoại |
| 10 | Level 10 | Vua nhện |

Khi hoàn thành chương:

- Mở khóa ngoại hình tương ứng.
- Hiển thị animation tiến hóa.
- Thay đổi màu sắc.
- Thay đổi họa tiết trên bụng.
- Có thể bổ sung hiệu ứng ánh sáng ở cấp độ cao.

Sự tiến hóa mặc định chỉ thay đổi ngoại hình.

Không thay đổi vùng tiếp nhận con mồi hoặc thông số vật lý theo skin nhân vật.

Điều này đảm bảo các câu đố cũ luôn có thể giải được bằng những lời giải đã kiểm chứng.

Không sử dụng Progress Bar truyền thống làm thành phần chính thể hiện cấp độ.

Sử dụng hình ảnh nhện phát triển theo từng chương.

## 29. Hệ thống Hint

Xây dựng hệ thống gợi ý theo từng màn.

Gợi ý có thể chia thành 3 mức.

### Hint 1 – Direction

- Làm nổi bật một sợi tơ.
- Chỉ ra vật thể cần quan sát.
- Gợi ý hướng chuyển động.

### Hint 2 – Action

- Gợi ý sợi tơ cần cắt.
- Chỉ ra vật thể cần kích hoạt.
- Gợi ý thứ tự thao tác.

### Hint 3 – Solution Preview

- Hiển thị một phần lời giải.
- Có thể minh họa bằng đường chuyển động hoặc animation hướng dẫn.

Không tự động hoàn thành màn chơi khi sử dụng Hint.

Người chơi vẫn phải thực hiện thao tác.

Không trừ sinh mệnh hoặc tiền thật khi dùng Hint.

Không bắt buộc hệ thống quảng cáo.

Nếu trạng thái hiện tại không còn phù hợp với gợi ý đã định nghĩa, đề xuất Restart trước khi hiển thị lời giải.

## 30. Restart và Undo

### Restart

- Khôi phục trạng thái ban đầu của màn.
- Reset sợi tơ.
- Reset vị trí và vận tốc vật thể.
- Reset sao thu thập tạm thời.
- Reset công tắc.
- Reset chuyển động của điểm neo.
- Reset đồng hồ nội bộ.
- Không làm mất thành tích đã lưu.

Restart phải nhanh, không tải lại toàn bộ website.

### Undo

Có thể hỗ trợ Undo bằng cách lưu snapshot tại các thời điểm tương tác.

Snapshot cần lưu:

- Vị trí vật thể.
- Vận tốc.
- Trạng thái sợi tơ.
- Constraint.
- Sao đã thu thập.
- Công tắc.
- Trạng thái điểm neo.
- Trạng thái các cơ chế đang hoạt động.

Nếu chưa thể khôi phục trạng thái vật lý chính xác, không triển khai Undo giả.

Ưu tiên Restart ổn định trước.

## 31. Điều kiện chiến thắng

Màn chơi được xem là hoàn thành khi:

- Tất cả con mồi bắt buộc đã đến vùng tiếp nhận của nhện.
- Không vi phạm điều kiện thất bại.
- Các mục tiêu đặc biệt của màn được đáp ứng nếu có.

Khi chiến thắng:

- Dừng xử lý các tương tác không còn cần thiết.
- Phát animation nhện thu thập con mồi.
- Hiển thị hiệu ứng chiến thắng.
- Hiển thị số sao đạt được.
- Lưu thành tích.
- Mở khóa màn tiếp theo.

Không hiển thị popup trước khi người chơi nhìn thấy animation kết quả.

Không để con mồi tiếp tục va chạm gây thất bại sau khi đã xác nhận chiến thắng.

## 32. Điều kiện thất bại

Màn chơi thất bại khi:

- Con mồi bắt buộc rơi ra ngoài khu vực gameplay.
- Con mồi chạm vùng nguy hiểm gây thất bại.
- Con mồi bị thiên địch bắt mất.
- Một điều kiện đặc biệt của màn không còn khả năng hoàn thành.

Nếu con mồi đứng yên nhưng vẫn có thể giải cứu bằng cơ chế khác, không tự động kết thúc màn.

Khi thất bại:

- Nhện thể hiện biểu cảm thất vọng hài hước.
- Hiển thị thông báo ngắn gọn.
- Cho phép Restart.
- Cho phép sử dụng Hint.
- Cho phép quay lại màn chọn level.

Không giới hạn số lần thử.

Không áp dụng hệ thống mất sinh mệnh.

Không sử dụng đồng hồ đếm ngược bắt buộc trong chế độ giải đố mặc định.

## 33. Hệ thống tính điểm

Game sử dụng số sao làm chỉ số tiến trình chính.

Không sử dụng hệ thống combo theo thời gian của gameplay V1.

Quản lý các chỉ số:

- Completed Levels.
- Total Stars.
- Perfect Web Count.
- Completed Chapters.
- Evolution Level.
- Best Cut Count.
- Best Completion Time nếu cần.

Mỗi màn chỉ đóng góp tối đa 3 sao vào tổng thành tích.

Nếu chơi lại và đạt kết quả tốt hơn, cập nhật phần chênh lệch.

Không cộng lại toàn bộ sao đã đạt trong những lần chơi trước.

Không sử dụng tốc độ hoàn thành làm điều kiện bắt buộc để đạt 3 sao.

Thời gian hoàn thành có thể được lưu như một chỉ số phụ, không làm mất tính thư giãn của puzzle game.

## 34. Camera System

Sử dụng Fixed Orthographic Camera hoặc Fixed Perspective Camera với độ biến dạng thấp.

Camera phải hiển thị toàn bộ câu đố trong một khung hình.

Yêu cầu:

- Nhìn rõ tất cả sợi tơ.
- Nhìn rõ các điểm neo.
- Nhìn rõ con mồi.
- Nhìn rõ nhện.
- Nhìn rõ 3 ngôi sao.
- Nhìn rõ chướng ngại vật.
- Không xoay camera khi đang giải đố.
- Không sử dụng Third-person Follow Camera.
- Không rung camera quá mạnh.
- Không tự động zoom làm thay đổi vị trí thao tác cắt.

Có thể sử dụng góc nhìn hơi nghiêng để thể hiện chiều sâu 3D.

Tuy nhiên, logic gameplay vẫn hoạt động trên một mặt phẳng vật lý rõ ràng.

Khi bắt đầu màn:

- Camera có thể thực hiện transition ngắn.
- Sau transition, camera trở về vị trí cố định.

Khi chiến thắng:

- Có thể zoom nhẹ vào nhện.
- Không ảnh hưởng đến quá trình tính điểm.

## 35. Thiết kế giao diện gameplay

Toàn bộ game hiển thị trong viewport.

Không đặt section mô tả dài bên ngoài gameplay.

HUD đề xuất:

### Góc trên bên trái

- Nút quay lại.
- Tên chương.
- Số màn hiện tại.

### Chính giữa phía trên

- Ba ngôi sao của màn.
- Trạng thái sao đã thu thập.

### Góc trên bên phải

- Pause.
- Settings.

### Góc dưới

- Restart.
- Hint.
- Undo nếu được hỗ trợ chính xác.

### Khu vực chính

- Con mồi.
- Nhện.
- Các sợi tơ.
- Điểm neo.
- Vật thể tương tác.
- Chướng ngại vật.

Không hiển thị Health Bar.

Không hiển thị Virtual Joystick.

Không hiển thị thời gian đếm ngược mặc định.

Không hiển thị quá nhiều text.

Ưu tiên icon và hướng dẫn trực quan.

## 36. Art Direction

Phong cách:

- Stylized 3D Cartoon.
- Casual Puzzle.
- Soft Lighting.
- Miniature World.
- Character-first Design.
- Playful.
- Colorful.

### Nhân vật nhện

- Thân tròn.
- Tám chân cách điệu.
- Đôi mắt lớn.
- Biểu cảm thân thiện.
- Có màu sắc nổi bật.
- Giữ đặc điểm nhận diện trong tất cả chương.

### Con mồi

- Côn trùng có hình dạng dễ nhận biết.
- Có thể được giữ trong kén tơ nhỏ.
- Có animation nhẹ.
- Không làm thay đổi quỹ đạo vật lý ngoài luật màn chơi.

### Sợi tơ

- Màu trắng, tím nhạt hoặc xanh nhạt.
- Độ dày đủ để thao tác trên Mobile.
- Có hiệu ứng phản chiếu ánh sáng nhẹ.
- Dễ phân biệt các loại tơ.

### Điểm neo

- Hình dạng rõ ràng.
- Có hiệu ứng khi đang giữ tơ.
- Có màu sắc riêng theo loại cơ chế.

### Bối cảnh

- Không gian 3D nhưng đơn giản.
- Có chiều sâu.
- Không quá nhiều chi tiết.
- Có thể sử dụng miniature diorama.
- Không sử dụng background có đường nét dễ nhầm với sợi tơ.

Nhện, con mồi và mạng tơ phải là trọng tâm thị giác.

## 37. Bối cảnh theo 10 chương

| Chương | Bối cảnh | Màu sắc đề xuất |
|---|---|---|
| 1 | Góc phòng ngủ | Kem, nâu sáng |
| 2 | Khung cửa sổ | Xanh lá, vàng |
| 3 | Phòng tắm bong bóng | Xanh cyan |
| 4 | Khu vực quạt gió | Xanh dương |
| 5 | Góc đồ chơi | Cam, vàng |
| 6 | Giá sách chuyển động | Nâu, tím |
| 7 | Không gian cổng dịch chuyển cách điệu | Tím, xanh điện |
| 8 | Góc tường nguy hiểm | Đỏ cam, xám |
| 9 | Xưởng tơ của nhện | Tím đậm, vàng |
| 10 | Vương quốc mạng nhện | Vàng kim, xanh ngọc |

Tất cả bối cảnh cần đồng bộ với thế giới BugGO House.

Có thể sử dụng hiệu ứng chuyển đổi môi trường theo chương.

Không cần render toàn bộ căn phòng nếu chỉ một phần nhỏ phục vụ câu đố.

## 38. Animation nhân vật

Xây dựng các trạng thái:

### Idle

- Nhện thở nhẹ.
- Tám chân chuyển động tự nhiên.
- Đôi mắt chớp.

### Watching Prey

- Mắt hướng theo con mồi.
- Đầu thay đổi góc nhìn nhẹ.

### Excited

- Nhện vui mừng khi con mồi đến gần.
- Hai chân trước có chuyển động mong chờ.

### Collecting

- Nhện vươn chân đón con mồi.
- Thực hiện animation thu thập cách điệu.
- Không hiển thị hành động ăn mồi chân thực.

### Disappointed

- Nhện buồn nhẹ khi con mồi rơi mất.
- Có biểu cảm hài hước.

### Celebration

- Nhảy nhẹ.
- Xoay người.
- Giơ chân ăn mừng.

### Perfect Web

- Có hiệu ứng ánh sáng.
- Nhảy hoặc thực hiện animation đặc biệt.

### Evolution

- Nhân vật phát sáng.
- Ngoại hình chuyển đổi.
- Hiển thị cấp độ mới.

Animation không được ảnh hưởng đến tính chính xác của hệ thống vật lý.

## 39. Hiệu ứng hình ảnh

Bổ sung:

- Rope Cutting Trail.
- Rope Snap.
- Silk Stretch.
- Anchor Activation.
- Bubble Pop.
- Wind Particles.
- Bounce Effect.
- Portal Glow.
- Star Collection.
- Warning Zone.
- Perfect Web.
- Chapter Completed.
- Evolution Effect.
- Victory Confetti.

Hiệu ứng phải ngắn gọn và hỗ trợ khả năng quan sát câu đố.

Không sử dụng particle che khuất sợi tơ hoặc các điểm tương tác.

Hỗ trợ giảm hiệu ứng trên thiết bị có hiệu năng thấp.

## 40. Âm thanh

Bổ sung Sound Effect:

- Cắt tơ.
- Tơ đứt.
- Tơ kéo giãn.
- Con mồi chuyển động.
- Bong bóng xuất hiện.
- Bong bóng vỡ.
- Quạt gió.
- Đệm nảy.
- Cổng dịch chuyển.
- Công tắc.
- Thu thập sao.
- Nhện đón con mồi.
- Màn chơi hoàn thành.
- Perfect Web.
- Thất bại.
- Mở khóa chương.
- Tiến hóa nhân vật.

Sử dụng âm thanh vui nhộn, ngắn và dễ chịu.

Không phát nhạc nền thông thường trong gameplay nếu quy tắc chung của BugGO không cho phép.

Có thể phát nhạc ngắn tại màn chọn chương, khi hoàn thành chương hoặc animation chiến thắng.

Tái sử dụng Shared Audio Manager.

## 41. Popup hoàn thành màn chơi

Thiết kế Level Complete Popup.

Hiển thị:

- Level Complete.
- Số màn vừa hoàn thành.
- Ba ngôi sao.
- Số lượt cắt.
- Kỷ lục tốt nhất nếu có.
- Perfect Web nếu đạt điều kiện.
- Nhân vật nhện ăn mừng.

Các nút:

- Màn tiếp theo.
- Chơi lại.
- Chọn màn.

Tái sử dụng design system và popup shell của BugGO.

Không bắt buộc dùng nguyên nội dung Game Over Popup của các game hành động.

## 42. Popup thất bại

Thiết kế Level Failed Popup.

Hiển thị:

- Thông báo ngắn.
- Nhân vật nhện có biểu cảm thất vọng.
- Restart.
- Hint.
- Chọn màn.

Không hiển thị quảng cáo bắt buộc.

Không có chức năng mua thêm lượt chơi.

Không gây áp lực bằng cơ chế hết sinh mệnh.

## 43. Hệ thống lưu tiến trình

Sử dụng chung hệ thống Google Login và User Profile của BugGO.

Giữ chức năng đăng nhập tại popup tài khoản hiện có.

Không thêm nút đăng nhập Google trong gameplay.

Dữ liệu cần lưu:

- User ID.
- Game ID.
- Level ID.
- Level Version.
- Completed.
- Best Stars.
- Best Cut Count.
- Best Completion Time.
- Perfect Web.
- First Completed At.
- Updated At.
- Unlocked Chapters.
- Evolution Level.

Người chơi chưa đăng nhập có thể sử dụng Local Storage hoặc cơ chế lưu cục bộ hiện có.

Khi đăng nhập, chỉ đồng bộ tiến trình theo quy tắc hợp nhất đã xác định.

Không ghi đè kết quả tốt hơn của tài khoản bằng kết quả thấp hơn từ thiết bị.

Không xóa dữ liệu cũ.

## 44. Bảng xếp hạng

Sử dụng Leaderboard Service dùng chung của BugGO.

Tạo bảng xếp hạng riêng cho Spider Puzzle Master.

Ưu tiên xếp hạng theo:

1. Tổng số sao.
2. Số màn hoàn thành.
3. Số Perfect Web.
4. Thời điểm đạt thành tích hoặc quy tắc đồng điểm đã được thống nhất.

Không cộng dồn điểm từ việc chơi lại cùng một màn.

Không so sánh trực tiếp số sao với điểm thô của các game hành động khác.

Kiểm tra dữ liệu trước khi lưu.

Giới hạn:

- 50 màn.
- Tối đa 3 sao mỗi màn.
- Tối đa 150 sao toàn game.
- Chỉ sử dụng Level ID hợp lệ.

Không tuyên bố chống gian lận tuyệt đối nếu quá trình giải đố được xử lý chủ yếu ở client.

## 45. Level Configuration System

Xây dựng hệ thống cấu hình màn chơi theo dữ liệu.

Không hard-code 50 màn trong một file gameplay.

Mỗi màn cần định nghĩa:

- Level ID.
- Chapter ID.
- Level Version.
- Name.
- Difficulty.
- Background.
- Camera Config.
- Physics Config.
- Spider Position.
- Spider Movement.
- Prey List.
- Anchor List.
- Rope List.
- Star List.
- Obstacle List.
- Interactive Object List.
- Win Condition.
- Lose Condition.
- Hint Data.
- Optimal Cut Count.
- Solution Reference.

Ví dụ cấu trúc JSON:

```json
{
  "id": 1,
  "chapterId": 1,
  "version": 1,
  "name": "First Cut",
  "difficulty": "easy",
  "gravity": 9.81,
  "spider": {
    "x": 0,
    "y": -3
  },
  "prey": [
    {
      "id": "fly-01",
      "type": "fly",
      "x": 0,
      "y": 2,
      "mass": 1
    }
  ],
  "anchors": [
    {
      "id": "anchor-01",
      "x": 0,
      "y": 4
    }
  ],
  "ropes": [
    {
      "id": "rope-01",
      "anchorId": "anchor-01",
      "targetId": "fly-01",
      "length": 2,
      "type": "basic",
      "cuttable": true
    }
  ],
  "stars": [
    {"x": 0, "y": 1},
    {"x": 0, "y": 0},
    {"x": 0, "y": -1}
  ],
  "winCondition": {
    "requiredPrey": 1
  }
}
```

Đây là cấu trúc tham chiếu, chưa phải cấu hình màn chơi đã kiểm chứng.

Điều chỉnh theo hệ tọa độ, đơn vị vật lý và kiến trúc thực tế của BugGO.

## 46. Level Editor

Xây dựng công cụ Level Editor nội bộ ở môi trường Development.

Mục đích:

- Tạo màn chơi mới.
- Chỉnh sửa 50 màn hiện tại.
- Kiểm thử lời giải.
- Điều chỉnh độ khó.
- Kiểm tra vị trí sao.
- Giảm thời gian chỉnh sửa source code thủ công.

Các tính năng:

- Thêm, di chuyển và xóa điểm neo.
- Thêm và chỉnh sửa sợi tơ.
- Thêm con mồi.
- Thêm nhện.
- Thêm sao.
- Thêm chướng ngại vật.
- Thêm vật thể tương tác.
- Điều chỉnh gravity.
- Điều chỉnh mass.
- Điều chỉnh rope length.
- Điều chỉnh elasticity.
- Điều chỉnh quỹ đạo di chuyển.
- Play Test.
- Restart Simulation.
- Import JSON.
- Export JSON.
- Validate Level.

Level Editor chỉ phục vụ phát triển.

Không cho phép kết quả từ Level Editor ghi vào leaderboard production.

Nếu nguồn lực hạn chế, ưu tiên Level Config và công cụ chỉnh sửa đơn giản trước khi xây dựng editor trực quan hoàn chỉnh.

## 47. Kiểm chứng lời giải từng màn

Mỗi màn chơi phải có ít nhất:

- Một lời giải hoàn thành hợp lệ.
- Một lời giải đạt đủ 3 sao.
- Một chuỗi thao tác tham chiếu.
- Các thông số thời điểm thao tác cần thiết nếu là câu đố động.

Lưu Solution Reference ở tài liệu hoặc dữ liệu kiểm thử development.

Có thể xây dựng Replay Test để thực hiện chuỗi thao tác theo simulation timestep.

Kiểm tra:

- Con mồi đến đúng nhện.
- Không vi phạm điều kiện thất bại.
- Thu thập đủ sao.
- Không có lỗi constraint.
- Không xuyên qua vật cản.
- Kết quả nhất quán qua nhiều lần chạy.

Không chỉ kiểm tra cấu trúc JSON rồi tuyên bố màn chơi có lời giải.

Phải thực sự chạy simulation hoặc playtest phù hợp.

Không đưa lời giải thử nghiệm nội bộ vào giao diện người chơi nếu không phải hệ thống Hint.

## 48. Tích hợp BugGO Shared Game Framework

Tái sử dụng các module:

- Game Registry.
- Game Manifest.
- Game SDK.
- Game Lifecycle.
- Game Loop.
- Rendering.
- Input Manager.
- Asset Manager.
- Audio Manager.
- Effect Manager.
- Authentication.
- User Profile.
- Leaderboard.
- Settings.
- Popup System.

Bổ sung module đặc thù:

- Puzzle Level Manager.
- Puzzle Physics Controller.
- Rope Constraint System.
- Rope Cutting System.
- Anchor System.
- Prey Physics System.
- Interactive Object System.
- Star Collection System.
- Puzzle Objective System.
- Level Progression System.
- Puzzle Result System.
- Hint System.
- Solution Replay System.
- Level Config Validator.

Không ép game sử dụng các module không phù hợp:

- Health System.
- Endless Runner Controller.
- Survival Timer.
- Character Movement Controller.
- Random Enemy Spawn.
- Action Combo.
- Random Bonus Event Scheduler.

Shared Framework cần hỗ trợ game có capability giải đố theo từng màn.

Không thay đổi luật của các game khác để phù hợp với Nhện giải đố.

## 49. Yêu cầu hiệu năng

- Mục tiêu 60 FPS trên Desktop phù hợp.
- Mục tiêu tối thiểu 30 FPS trên Mobile phù hợp.
- Physics Simulation ổn định.
- Tách physics timestep khỏi render timestep.
- Sử dụng geometry và material tái sử dụng.
- Lazy Load tài nguyên theo chương.
- Không load tất cả môi trường của 50 màn cùng lúc.
- Chỉ giữ các vật thể cần thiết của màn hiện tại.
- Giải phóng constraint khi Restart hoặc chuyển màn.
- Không tồn tại event listener từ màn trước.
- Không tạo nhiều Game Loop.
- Không phát sinh memory leak.

Khi người dùng chuyển tab:

- Tạm dừng simulation.
- Không tiếp tục vật lý ở background.
- Không bù toàn bộ thời gian đã mất khi quay lại.

Restart và chuyển màn phải nhanh, không tải lại toàn bộ ứng dụng.

## 50. Quy trình triển khai

### Phase 1 – Physics Prototype

- Tạo scene cơ bản.
- Tạo con mồi.
- Tạo nhân vật nhện.
- Tạo điểm neo.
- Rope Constraint.
- Gravity.
- Cơ chế cắt tơ.
- Collision.
- Điều kiện chiến thắng.
- Restart.

Tạo 5 màn đầu tiên để kiểm chứng core gameplay.

### Phase 2 – Puzzle Foundation

- Level Config.
- Level Loader.
- Level Progression.
- Star Collection.
- Win Condition.
- Lose Condition.
- Level Complete Popup.
- Level Failed Popup.
- Level Selection.

### Phase 3 – Interactive Mechanics

- Bubble.
- Fan.
- Bounce Pad.
- Elastic Silk.
- Moving Anchor.
- Moving Platform.
- Portal.
- Switch.
- Transport Tube.
- Counterweight.
- Advanced Silk.
- Hazard System.

Chỉ triển khai những cơ chế cần cho chương đang phát triển.

### Phase 4 – Level Production

- Hoàn thành 10 chương.
- Tạo đủ 50 màn.
- Xây dựng Hint Data.
- Xác định lời giải.
- Kiểm thử lời giải đạt 3 sao.
- Cân bằng độ khó.
- Tối ưu luồng hướng dẫn.

### Phase 5 – Visual & Audio

- Model nhện.
- Model côn trùng.
- Các loại tơ.
- Bối cảnh theo chương.
- Character Animation.
- Particle Effect.
- Sound Effect.
- Level Transition.
- Evolution Animation.

### Phase 6 – Progression & Integration

- Tiến hóa 10 cấp độ.
- Lưu tiến trình.
- Đồng bộ tài khoản.
- Leaderboard.
- Personal Best.
- BugGO House.
- Shared Framework.

### Phase 7 – QA & Release

- Kiểm thử đủ 50 màn.
- Kiểm thử lời giải đạt 3 sao.
- Kiểm thử thao tác cắt nhanh.
- Kiểm thử Mobile.
- Kiểm thử Restart.
- Kiểm thử Pause.
- Kiểm thử chuyển màn.
- Kiểm thử lưu tiến trình.
- Kiểm thử hiệu năng.
- Regression Test toàn bộ game khác.

Sau mỗi Phase, chủ động kiểm thử và sửa lỗi trước khi tiếp tục.

## 51. Tiêu chí nghiệm thu

Game chỉ được xem là hoàn thành khi:

- Có đủ 50 màn chơi.
- Có 10 chương.
- Mỗi chương có 5 màn.
- Có đủ 150 sao có thể thu thập.
- Mỗi màn có lời giải đạt 3 sao.
- Cơ chế cắt tơ hoạt động chính xác.
- Có thể cắt sợi tơ đang chuyển động.
- Con mồi chuyển động theo vật lý ổn định.
- Có trọng lực và quán tính.
- Sợi tơ giữ đúng constraint.
- Có nhiều loại tơ.
- Có các vật thể tương tác.
- Có chướng ngại vật.
- Độ khó tăng dần hợp lý.
- Có hướng dẫn khi mở khóa cơ chế mới.
- Có hệ thống Hint.
- Có Restart.
- Có Level Selection.
- Có hệ thống 3 sao.
- Có Perfect Web.
- Có 10 cấp độ tiến hóa.
- Có animation nhân vật.
- Có animation chiến thắng và thất bại.
- Lưu tiến trình chính xác.
- Không cộng sao trùng lặp.
- Bảng xếp hạng hoạt động độc lập.
- Hỗ trợ Desktop và Mobile.
- Không giới hạn lượt thử.
- Không giới hạn thời gian mặc định.
- Không có lỗi nghiêm trọng.
- Không có memory leak.
- Không làm hỏng bất kỳ game nào khác của BugGO.

Không báo cáo hoàn thành nếu chưa kiểm thử đủ các màn chơi.

## 52. Yêu cầu bắt đầu triển khai

**Trạng thái triển khai 2026-12-08:** Đã có 50 level vật lý, kiểm thử lời giải 3 sao cho toàn bộ level và bản đồ 10 chương. Online score replay validates actions server-side and ranks each player's best stars per level, then completed levels and Perfect Web count. Production leaderboard awaits manual approval/application of `migrations/010-spider-web-master.sql`; no production database change has been made.

Kiểm tra source code để xác định Nhện giăng tơ V1 đã được triển khai đến đâu.

Nếu chưa triển khai V1:

- Phát triển trực tiếp phiên bản V2.

Nếu đã triển khai V1:

- Xác định module có thể tái sử dụng.
- Tái sử dụng model nhện, côn trùng, sợi tơ và animation phù hợp.
- Không giữ lại các cơ chế quản lý tài nguyên không còn cần thiết.
- Không xóa source code hoặc dữ liệu tùy tiện.
- Xây dựng phương án migration nếu có leaderboard cũ.

Trước tiên, triển khai MVP 5 màn của chương First Web.

MVP phải có:

- Nhân vật nhện 3D.
- Con mồi 3D.
- Điểm neo.
- Sợi tơ.
- Physics Simulation.
- Cắt tơ.
- Trọng lực.
- Quán tính.
- Thu thập sao.
- Điều kiện chiến thắng.
- Điều kiện thất bại.
- Restart.
- Chuyển màn.

Sau khi kiểm thử và xác nhận cơ chế vật lý đủ ổn định, tiếp tục phát triển 45 màn còn lại.

Không tạo đủ 50 màn bằng dữ liệu giả hoặc placeholder.

Hãy trực tiếp triển khai source code, chạy kiểm thử thực tế và cập nhật tài liệu.

Không chỉ dừng lại ở việc phân tích hoặc đề xuất giải pháp.
