import {readFile,writeFile} from 'node:fs/promises';
const levels=JSON.parse(await readFile(new URL('./garden-design.json',import.meta.url),'utf8'));
const rows=levels.map(l=>`| ${String(l.id).padStart(2,'0')} | ${l.name} | ${l.initialState.ropes.map(r=>r.type).join(', ')} / ${l.initialState.objects.map(o=>o.type).join(', ')||'không vật cản'} | ${l.inputs.map(a=>a.id+'@'+a.tick+' ('+a.seconds.toFixed(3)+'s)').join('; ')} | ${l.elapsed.toFixed(3)}s / 3★ | ${l.initialState.gravity[1]} | ${l.timing.filter(t=>Math.abs(t.delta)===6).every(t=>t.outcome==='won'&&t.stars===3)?'PASS':'FAIL'} |`);
await writeFile(new URL('../../docs/spider/GARDEN_LEVELS.md',import.meta.url),`# Garden01–10 — TASK05 level evidence

Date2026-12-10. Current rulesv2; frozenv1 unchanged. All values below derive from real simulator replay, not proof metadata alone. Each raw initial state, exact input tick/timestamp, negative and timing probe is in [garden-design.json](../../reports/spider-task-05/garden-design.json); configs are public/spider/levels/01.js through10.js. Engine/reference/API tests independently rerun and compare them.

| Level | Tên / ý tưởng | Tơ / vật cản | Input tham chiếu tick / giây | Kết quả thật | GravityY | ±100ms sợi cuối |
|---|---|---|---|---|---|---|---|
${rows.join('\n')}

Màn01 giữ nguyên cấu hình vật lý gốc. Mỗi màn1–3sợi,1–3thao tác,0–1vật cản và20giây. Màn04 có sao cao hơn vị trí xuất phát;07có sự kiện đàn hồi;08/10thả thẳng chạm gai;09có3sợi;10kết hợp đu/đàn hồi/gai. Kích thước nhện không bị kéo giãn; targetradius tối đa.6 gần phạm vi chân, không tăng hitbox ẩn tùy viewport. Gravity4.8 ở các bài đu thường giảm nhịp chuyển động; không sửa phương trình engine. Đây là thay đổi thiết kế level được TASK05 cho phép.

## Giới hạn kết luận

- Dung sai±100ms được đo cho thao tác CUỐI, các thao tác trước giữ tham chiếu; không phải dung sai mọi cách chơi hoặc tỷ lệ người chơi thắng. ±200ms không đạt ở mọi màn. Chuột/touch thực tế đã giải cả10màn, nhưng chưa có human playtest độ khó.
-3sao không bắt buộc để thắng; không đổi quy tắc. Sao đặt trên nhiều quỹ đạo để giảm yêu cầu đúng một frame, cách nhau rõ ràng; mục tiêu/sao là tọa độ cố định trong runtime, không tự chạy theo người chơi.
- Leaf05 có va chạm thật ở đường thả sai; bỏ lá thì đường đó vẫn trượt nhện bên cạnh. Không khẳng định lá là điều kiện toán học bắt buộc cho mọi lời giải. Đổi tơ07sangrigid vẫn có thể thắng3sao; đó là biến thể cấu hình, không phải thao tác của người chơi.10rigidvariant không đạt3sao.
- Negative probes chứng minh có hậu quả cho sai thứ tự/hướng/thời điểm và hazard, không chứng minh tối thiểu thao tác toàn cục hay duy nhất một lời giải.

## Tính tương thích

ID1–50 và save key cũ giữ nguyên. UI hiện tại vẫn cho chơi lại màn đã mở. V2 ranking gộp best stars từng user/level từ verifiedv1+v2; không cộng lặp, không xóa lịch sử. Màn11–50 được so với frozenv1/Git32cffce và không đổi cấu hình. Thay đổi ngoài Garden chỉ phục vụ version/replay/query đã được PO chọn, không redesign các game khác.
`);
console.log('Wrote 10-row Garden evidence report');
