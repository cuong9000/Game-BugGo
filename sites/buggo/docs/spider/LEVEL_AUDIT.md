# LEVEL AUDIT — TASK 01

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
| 01 | 1 / First Cut | 1/0/1/1 | Tơ + trọng lực | cut:a@0.000s | 0.733s / 3★ | 2/2 | Chưa có playtest độ khó |
| 02 | 1 / Three Garden Stars | 1/0/1/1 | Tơ + trọng lực | cut:a@0.000s | 0.817s / 3★ | 2/2 | Chưa có playtest độ khó |
| 03 | 1 / Cut Together | 2/0/1/1 | Tơ + trọng lực | cut:a@0.000s; cut:b@0.000s | 0.733s / 3★ | 4/4 | Chưa có playtest độ khó |
| 04 | 1 / Swing Right | 2/0/1/1 | Tơ + trọng lực | cut:a@0.000s; cut:b@0.417s | 0.950s / 3★ | 4/4 | Chưa có playtest độ khó |
| 05 | 1 / Swing Left | 2/0/1/1 | Tơ + trọng lực | cut:b@0.000s; cut:a@0.417s | 0.950s / 3★ | 4/4 | Chưa có playtest độ khó |
| 06 | 1 / Leaf Detour | 1/1/1/1 | LeafPlatform | cut:a@0.000s | 0.867s / 3★ | 2/2 | Chưa có playtest độ khó |
| 07 | 1 / Slippery Branch | 1/1/1/1 | BranchPlatform | cut:a@0.000s | 1.533s / 3★ | 2/2 | Chưa có playtest độ khó |
| 08 | 1 / Three Threads | 3/0/1/1 | Tơ + trọng lực | cut:a@0.000s; cut:middle@0.133s; cut:b@0.583s | 1.117s / 3★ | 6/6 | Chưa có playtest độ khó |
| 09 | 1 / Fence Window | 1/2/1/1 | WoodenBlock | cut:a@0.000s | 0.733s / 3★ | 2/2 | Chưa có playtest độ khó |
| 10 | 1 / Garden Reversal | 3/1/1/1 | WoodenBlock | cut:a@0.000s; cut:middle@0.000s; cut:b@2.833s | 3.300s / 3★ | 6/6 | Chưa có playtest độ khó |
| 11 | 2 / First Mushroom Bounce | 1/1/1/1 | MushroomBouncePad | cut:a@0.000s | 0.833s / 3★ | 2/2 | Chưa có playtest độ khó |
| 12 | 2 / Tilted Cap | 1/1/1/1 | MushroomBouncePad | cut:a@0.000s | 0.667s / 3★ | 2/2 | Chưa có playtest độ khó |
| 13 | 2 / Double Bounce | 1/2/1/1 | MushroomBouncePad | cut:a@0.000s | 1.833s / 3★ | 2/2 | Chưa có playtest độ khó |
| 14 | 2 / Reach the Canopy | 1/1/1/1 | MushroomBouncePad | cut:a@0.000s | 1.033s / 3★ | 2/2 | Chưa có playtest độ khó |
| 15 | 2 / Around the Giant Cap | 2/1/1/1 | MushroomBouncePad | cut:a@0.000s; cut:b@0.417s | 0.950s / 3★ | 2/4 | Chưa có playtest độ khó |
| 16 | 2 / Living Vine | 2/0/1/1 | Tơ + trọng lực | cut:a@0.000s; cut:b@0.500s | 0.633s / 3★ | 4/4 | Có chuyển động; cần playtest timing |
| 17 | 2 / Moving Mushroom | 1/1/1/1 | MovingMushroom | cut:a@0.000s | 0.817s / 3★ | 2/2 | Có chuyển động; cần playtest timing |
| 18 | 2 / Spore Updraft | 1/1/1/1 | SporeDraft | cut:a@0.000s | 0.533s / 3★ | 2/2 | Chưa có playtest độ khó |
| 19 | 2 / Swing Bounce Window | 2/2/1/1 | MushroomBouncePad, WoodenBlock | cut:a@0.000s; cut:b@0.417s | 1.117s / 3★ | 4/4 | Chưa có playtest độ khó |
| 20 | 2 / Forest Bounce Chain | 1/3/1/1 | MushroomBouncePad | cut:a@0.000s | 3.050s / 3★ | 2/2 | Chưa có playtest độ khó |
| 21 | 3 / Crate Bypass | 2/1/1/1 | WoodenBlock | cut:a@0.000s; cut:b@0.467s | 1.000s / 3★ | 4/4 | Chưa có playtest độ khó |
| 22 | 3 / Workshop Spring | 1/1/1/1 | Spring | cut:a@0.000s | 0.900s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 23 | 3 / Crosswind | 1/1/1/1 | WindFan | cut:a@0.000s | 0.733s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 24 | 3 / Against the Wind | 1/1/1/1 | WindFan | cut:a@0.000s | 0.733s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 25 | 3 / Turning Teeth | 1/1/1/1 | RotatingGear | cut:a@0.333s | 1.067s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 26 | 3 / Cargo Lift | 1/1/1/1 | MovingPlatform | cut:a@0.000s | 0.583s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 27 | 3 / Counterweight Lift | 2/2/2/1 | MovingPlatform, Pulley | cut:a@0.000s; cut:weight@1.083s | 1.517s / 3★ | 4/4 | Chưa có playtest độ khó |
| 28 | 3 / Switch and Door | 1/2/1/1 | PressureSwitch, MovingDoor | cut:a@0.000s | 0.733s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 29 | 3 / Domino Workshop | 1/4/1/1 | PressureSwitch, MovingDoor, WindFan, Spring | cut:a@0.000s | 0.983s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 30 | 3 / Warehouse Assembly | 2/7/2/1 | ConveyorBelt, Pulley, PressureSwitch, MovingDoor, WindFan, Spring, RotatingGear | cut:a@0.000s; cut:weight@0.500s | 2.783s / 3★ | 4/4 | Chưa có playtest độ khó |
| 31 | 4 / Four Silk Threads | 4/0/1/1 | Tơ + trọng lực | cut:a@0.000s; cut:b@0.133s; cut:c@0.267s; cut:d@0.667s | 0.817s / 3★ | 8/8 | Chưa có playtest độ khó |
| 32 | 4 / Automatic Hook | 1/1/1/1 | AutomaticAnchor | cut:a@0.000s; cut:auto-hook@1.000s | 1.733s / 3★ | 4/4 | Chưa có playtest độ khó |
| 33 | 4 / Anchor Relay | 1/2/1/1 | AutomaticAnchor | cut:a@0.000s; cut:auto-h1@0.750s; cut:auto-h2@1.583s | 1.800s / 3★ | 4/6 | Chưa có playtest độ khó |
| 34 | 4 / Elastic Silk | 1/0/1/1 | Tơ + trọng lực | cut:a@0.500s | 1.367s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 35 | 4 / Fragile Thread | 1/0/1/1 | Tơ + trọng lực | Không thao tác | 1.333s / 3★ | N/A | Tự hoàn thành; không cần thao tác |
| 36 | 4 / Release the Rock | 3/0/2/1 | Tơ + trọng lực | cut:rock-thread@0.000s; cut:a@0.250s; cut:b@0.667s | 1.200s / 3★ | 6/6 | Chưa có playtest độ khó |
| 37 | 4 / Crystal Passage | 2/1/1/1 | CrystalObstacle | cut:a@0.000s; cut:b@0.467s | 1.000s / 3★ | 4/4 | Chưa có playtest độ khó |
| 38 | 4 / Floating Bubble | 1/1/1/1 | FloatingBubble | cut:a@0.000s; pop:bubble@1.833s | 1.950s / 3★ | 4/4 | Chưa có playtest độ khó |
| 39 | 4 / Silk Combination | 1/1/1/1 | AutomaticAnchor | cut:auto-hook@1.667s | 2.267s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 40 | 4 / Cave Master | 4/3/2/1 | AutomaticAnchor, FloatingBubble, CrystalObstacle | cut:rock-thread@0.000s; cut:a@0.000s; cut:b@0.667s; pop:bubble@1.833s | 1.933s / 3★ | 8/8 | Chưa có playtest độ khó |
| 41 | 5 / Two Flies One Spider | 2/0/2/1 | Tơ + trọng lực | cut:a@0.000s; cut:b@0.000s | 0.750s / 3★ | 4/4 | Chưa có playtest độ khó |
| 42 | 5 / Matching Spiders | 2/0/2/2 | Tơ + trọng lực | cut:a@0.000s; cut:b@0.250s | 1.017s / 3★ | 4/4 | Chưa có playtest độ khó |
| 43 | 5 / Golden Guest First | 2/0/2/2 | Tơ + trọng lực | cut:a@0.000s; cut:b@0.750s | 1.383s / 3★ | 4/4 | Chưa có playtest độ khó |
| 44 | 5 / Ant Carriers | 1/1/1/1 | AntCarrier | cut:a@0.000s | 1.400s / 3★ | 1/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 45 | 5 / Beetle Crossing | 1/1/1/1 | BeetleObstacle | cut:a@0.000s | 0.733s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 46 | 5 / Dragonfly Breeze | 1/1/1/1 | DragonflyWindZone | cut:a@0.000s | 0.817s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 47 | 5 / Turn Gravity | 1/1/1/1 | GravitySwitch | cut:a@0.000s | 1.367s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 48 | 5 / Moving Royal Spider | 1/0/1/1 | Tơ + trọng lực | cut:a@0.500s | 1.233s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 49 | 5 / Kingdom Labyrinth | 1/5/1/1 | LeafPlatform, Spring, WindFan, WoodenBlock, RotatingGear | cut:a@0.000s | 1.683s / 3★ | 2/2 | Chỉ 1 thao tác; chưa đạt mục tiêu tổ hợp |
| 50 | 5 / Royal Web Finale | 2/5/2/2 | FloatingBubble, PressureSwitch, MovingDoor, WindFan, Spring | cut:a@0.000s; pop:bubble@1.833s; cut:b@2.667s | 3.600s / 3★ | 6/6 | Chưa có playtest độ khó |

## Kết luận thiết kế

Không có màn bất khả thi theo lời giải chuẩn của baseline. Nhiều màn giải nhanh dưới 4 giây và một thao tác nên chưa chứng minh tiến trình khó tăng dần hoặc giá trị của hạn 20 giây. So với Lever, thứ tự giới thiệu cơ chế khác (đàn hồi ở 34, bong bóng 38, đảo trọng lực 47); portal/ong tuần tra/bẫy điện/sao biến mất chưa có. Không tự đổi layout trong audit. Đề xuất PO duyệt kế hoạch versioning trước khi TASK 05–09 thay nội dung, giữ ID và dữ liệu cũ.
