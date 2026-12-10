import {readFile,writeFile} from 'node:fs/promises';
const data=JSON.parse(await readFile(new URL('./level-results.json',import.meta.url),'utf8'));
const rows=data.map(l=>{
 const seq=l.inputs.map(a=>`${a.kind}:${a.id}@${a.seconds.toFixed(3)}s`).join('; ')||'Không thao tác';
 const trials=l.perturbations.length;
 const risk=!l.actions?'Tự hoàn thành; không cần thao tác':l.actions===1&&l.world>=3?'Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp':l.layout.moving?'Có chuyển động; cần playtest timing':'Chưa có playtest độ khó';
 return `| ${String(l.id).padStart(2,'0')} | ${l.world} / ${l.name} | ${l.layout.ropes}/${l.layout.objects}/${l.layout.bodies}/${l.layout.targets} | ${l.layout.types.join(', ')||'Tơ + trọng lực'} | ${seq} | ${l.elapsed.toFixed(3)}s / 3★ | ${trials?l.perturbationThreeStarPasses+'/'+trials:'N/A'} | ${risk} |`;
});
const text=`# LEVEL AUDIT — TASK 01

Ngày: 2026-12-09. Baseline: 32cffce. Chỉ audit, không thay đổi 50 cấu hình.

## Phương pháp và giới hạn

- Nạp đủ 5 chapter bằng loadAllChapters; validate từng cấu hình; chạy replaySolution bằng SpiderSimulation thực tế và xác thực lại trace bằng replaySpider. Không dùng verifiedStars có sẵn làm bằng chứng thay cho chạy engine.
- Cả 50 lời giải đạt thắng + 3 sao (150/150), trong 0.533–3.600 giây. Cùng lời giải đồng thời là chứng cứ lời giải thắng; chưa tìm lời giải thắng ít sao riêng cho từng level.
- Mỗi cấu hình có full initialState, SHA256, timestamp thao tác (tick/60), kết quả, reset và replay lặp trong [level-results.json](../../reports/spider-task-01/level-results.json). Hai lần replay giống hệt và restart tái tạo trạng thái ban đầu ở cả 50 màn.
- Cột R/O/B/T là số tơ/vật thể/thân vật lý/nhện đích. B có thể gồm vật nặng. Bố cục tọa độ đầy đủ nằm trong JSON; 50 fingerprint bố cục khác nhau không đồng nghĩa 50 ý tưởng giải đố khác nhau.
- Timing ±50ms: dịch từng thao tác riêng ±3 tick, clamp tại 0, chạy lại engine; số đạt 3 sao / tổng lần thử. Đây là probe hẹp quanh lời giải, KHÔNG là tỷ lệ người chơi thắng, cửa sổ timing đầy đủ hoặc chứng minh tối thiểu thao tác. Các số tick 0 dịch -3 vẫn thành 0 nên một số trial trùng baseline.
- Độ khó Easy/Normal/Hard/Expert/Master trong cấu hình chỉ là nhãn chapter. Chưa có playtest người chơi hoặc điểm 0–100 của TASK 10. Không kết luận bất khả thi nếu timing probe trượt; lời giải chuẩn đã thắng thực tế.
- 27 màn chỉ có 1 thao tác tham chiếu, Level 35 có 0 thao tác và tự thắng. Những màn có tham chiếu 1 thao tác thường là thả ruồi vào cơ chế tự vận hành; không đáp ứng mong muốn 3–9 thao tác ở chapter cao. Tính tối thiểu số thao tác chưa chứng minh.
- Browser reference và mouse/touch được báo riêng trong task-01-report; simulation PASS không thay thế kiểm thử cảm ứng/UI hoặc đánh giá nghệ thuật.

## Ma trận 50 màn

| Level | Chapter / bố cục | R/O/B/T | Logic/cơ chế hiện tại | Thao tác tham chiếu và timestamp | Kết quả thực tế | ±50ms 3★ | Đánh giá/rủi ro |
|---|---|---|---|---|---|---|---|
${rows.join('\n')}

## Kết luận thiết kế

Không có màn bất khả thi theo lời giải chuẩn của baseline. Nhiều màn giải nhanh dưới 4 giây và một thao tác nên chưa chứng minh tiến trình khó tăng dần hoặc giá trị của hạn 20 giây. So với Lever, thứ tự giới thiệu cơ chế khác (đàn hồi ở 34, bong bóng 38, đảo trọng lực 47); portal/ong tuần tra/bẫy điện/sao biến mất chưa có. Không tự đổi layout trong audit. Đề xuất PO duyệt kế hoạch versioning trước khi TASK 05–09 thay nội dung, giữ ID và dữ liệu cũ.
`;
await writeFile(new URL('../../docs/spider/LEVEL_AUDIT.md',import.meta.url),text);
console.log('Wrote 50-row LEVEL_AUDIT.md');
