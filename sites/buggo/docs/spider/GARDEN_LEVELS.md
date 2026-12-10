# Garden01–10 — TASK05 level evidence

Date2026-12-10. Current rulesv2; frozenv1 unchanged. All values below derive from real simulator replay, not proof metadata alone. Each raw initial state, exact input tick/timestamp, negative and timing probe is in [garden-design.json](../../reports/spider-task-05/garden-design.json); configs are public/spider/levels/01.js through10.js. Engine/reference/API tests independently rerun and compare them.

| Level | Tên / ý tưởng | Tơ / vật cản | Input tham chiếu tick / giây | Kết quả thật | GravityY | ±100ms sợi cuối |
|---|---|---|---|---|---|---|---|
| 01 | Sợi tơ đầu tiên | distance / không vật cản | a@0 (0.000s) | 0.733s / 3★ | -10.8 | PASS |
| 02 | Bên trái trước | distance, distance / không vật cản | a@0 (0.000s); b@24 (0.400s) | 1.167s / 3★ | -4.8 | PASS |
| 03 | Chiếc võng đung đưa | distance / không vật cản | a@66 (1.100s) | 1.967s / 3★ | -4.8 | PASS |
| 04 | Ngôi sao trên cao | distance / không vật cản | a@120 (2.000s) | 2.833s / 3★ | -4.8 | PASS |
| 05 | Vòng qua chiếc lá | distance, distance / LeafPlatform | a@0 (0.000s); b@45 (0.750s) | 1.400s / 3★ | -4.8 | PASS |
| 06 | Chọn lối bên trái | distance, distance / không vật cản | b@0 (0.000s); a@48 (0.800s) | 1.467s / 3★ | -4.8 | PASS |
| 07 | Sợi tơ đàn hồi | elastic / không vật cản | a@30 (0.500s) | 1.317s / 3★ | -10.8 | PASS |
| 08 | Đừng chạm gai | distance, distance / SpikeTrap | a@0 (0.000s); b@57 (0.950s) | 1.550s / 3★ | -4.8 | PASS |
| 09 | Ba sợi tơ một lối đi | distance, distance, distance / không vật cản | a@0 (0.000s); middle@18 (0.300s); b@72 (1.200s) | 1.567s / 3★ | -4.8 | PASS |
| 10 | Người bạn của khu vườn | distance, elastic / SpikeTrap | a@0 (0.000s); b@25 (0.417s) | 0.883s / 3★ | -10.8 | PASS |

Màn01 giữ nguyên cấu hình vật lý gốc. Mỗi màn1–3sợi,1–3thao tác,0–1vật cản và20giây. Màn04 có sao cao hơn vị trí xuất phát;07có sự kiện đàn hồi;08/10thả thẳng chạm gai;09có3sợi;10kết hợp đu/đàn hồi/gai. Kích thước nhện không bị kéo giãn; targetradius tối đa.6 gần phạm vi chân, không tăng hitbox ẩn tùy viewport. Gravity4.8 ở các bài đu thường giảm nhịp chuyển động; không sửa phương trình engine. Đây là thay đổi thiết kế level được TASK05 cho phép.

## Giới hạn kết luận

- Dung sai±100ms được đo cho thao tác CUỐI, các thao tác trước giữ tham chiếu; không phải dung sai mọi cách chơi hoặc tỷ lệ người chơi thắng. ±200ms không đạt ở mọi màn. Chuột/touch thực tế đã giải cả10màn, nhưng chưa có human playtest độ khó.
-3sao không bắt buộc để thắng; không đổi quy tắc. Sao đặt trên nhiều quỹ đạo để giảm yêu cầu đúng một frame, cách nhau rõ ràng; mục tiêu/sao là tọa độ cố định trong runtime, không tự chạy theo người chơi.
- Leaf05 có va chạm thật ở đường thả sai; bỏ lá thì đường đó vẫn trượt nhện bên cạnh. Không khẳng định lá là điều kiện toán học bắt buộc cho mọi lời giải. Đổi tơ07sangrigid vẫn có thể thắng3sao; đó là biến thể cấu hình, không phải thao tác của người chơi.10rigidvariant không đạt3sao.
- Negative probes chứng minh có hậu quả cho sai thứ tự/hướng/thời điểm và hazard, không chứng minh tối thiểu thao tác toàn cục hay duy nhất một lời giải.

## Tính tương thích

ID1–50 và save key cũ giữ nguyên. UI hiện tại vẫn cho chơi lại màn đã mở. V2 ranking gộp best stars từng user/level từ verifiedv1+v2; không cộng lặp, không xóa lịch sử. Màn11–50 được so với frozenv1/Git32cffce và không đổi cấu hình. Thay đổi ngoài Garden chỉ phục vụ version/replay/query đã được PO chọn, không redesign các game khác.
