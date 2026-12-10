# UPGRADE PLAN — chờ Product Owner phê duyệt

Workflow update 2026-12-10: Product Owner approved TASK01–07; TASK08 Cave31–40 is in progress. Only the next dependency-gated task is authorized; future design/data decisions and release remain subject to their gates.

Continuity decision (PO async reply2026-12-09; implemented in TASK05, continued2026-12-10): current rulesv2, keep unlocked levels/best stars, merge v1+v2 leaderboard by one best result per user/level; retain frozenv1 and explicit historical query. No data reset/migration. This resolves the version/continuity prerequisite for Garden redesign; remaining audit decisions and release gates are unchanged.

2026-12-09. Kế hoạch dựa trên audit baseline 32cffce và dependency trong Lever/ORCHESTRATOR.md. Đây không phải phê duyệt thực hiện. Mỗi task: IN_PROGRESS → REVIEW → WAITING_APPROVAL; chỉ chuyển APPROVED khi PO gửi APPROVE TASK NN và QA PASS. FAIL trở lại IN_PROGRESS/BLOCKED. Không commit/deploy tự động.

| Task | Dependency | Phạm vi đề xuất, ưu tiên reuse | Bằng chứng QA bắt buộc trước gate |
|---|---|---|---|
| 01 Audit | Không | Kiểm kê source, replay 50 level, đánh giá rủi ro và kế hoạch; không sửa gameplay | Đủ 50 dòng, trace/initial state thật, báo cáo/gameplan, QA reviewer độc lập |
| 02 Level Engine | 01 APPROVED | Mở rộng catalog/validator/schema hiện có; schemaVersion; action/ref/range validation, load/reset/restart/next. Đề xuất version mới kèm frozen v1 trước redesign | 50 config hợp lệ; golden replay baseline; v1/pending replay và ID/progress không đổi; round-trip config |
| 03 Physics | 02 APPROVED | Harden fixed-step, rope constraints/momentum, collision và mouse/touch; không đổi thư viện khi chưa có lý do | Golden50, timestamp repeat, FPS-independent stepping, cut/swipe nhanh, elastic/multi-rope/reset; debug chỉ local |
| 04 Mechanics | 03 APPROVED | Tái dùng bounce/wind/bubble/gear/platform/door/gravity/multi-fly; bổ sung portal, electric telegraph, patrol bee, spikes, timed stars theo nhóm nhỏ | Sandbox fixtures có collider/reset/lifecycle/determinism, combination tests, không redesign campaign ở task này |
| 05 Garden | 04 APPROVED | Chỉ level 01–10, layout riêng theo brief, giữ IDs; hướng tutorial 1–3 thao tác | Win + 3 sao/level <20s, timestamp input, PC/touch, reset, chapter khác giữ nguyên |
| 06 Mushroom | 05 APPROVED | Chỉ 11–20; nấm/gió/bubble/quỹ đạo đa dạng; hướng 2–4 thao tác | Như trên, chứng minh cơ chế cần thiết bằng negative probes, theme không cản input |
| 07 Warehouse | 06 APPROVED | Chỉ 21–30; causal chains/counterweight/door/electric, hướng 3–5 thao tác | Replay20s, telegraph, causal dependencies, input và persistence regression |
| 08 Cave | 07 APPROVED | Chỉ 31–40; moving spider/anchor/portal/gravity/timed rope, hướng 4–6 thao tác | Không portal loop, không random thắng, hazard có thể dự đoán; golden replay |
| 09 Kingdom | 08 APPROVED | Chỉ 41–50; multi-fly/bee/capture order/tổ hợp, hướng 5–9 thao tác | Mỗi màn thắng/3 sao, Final50 không deadlock, toàn bộ chapter cũ pass |
| 10 Balancing | 09 APPROVED | Độ khó heuristic minh bạch + human playtest, hint tùy chọn sau 3 thua, timer first-action theo brief nếu PO duyệt; chốt zero-star/progress/ranking semantics | 50 level matrix, không tự bịa winrate, best stars monotonic, test PostgreSQL isolated và cloud staging khi có |
| 11 Three/VFX | 10 APPROVED | Reuse renderer/actor/environment pool; polish/VFX không đổi collider/timing, cap particles/reduced motion; kiểm license trước tham khảo repo ngoài | Replay không đổi, mouse/touch không cản, frame time/GPU/20 enter-exit đo thực tế |
| 12 Final QA | 11 APPROVED | Regression tất cả game, account/progress staging, 50 win/3star replays, PC/mobile, stress/performance/release readiness | FINAL_QA_REPORT, LEVEL_TEST_MATRIX, PERFORMANCE_REPORT, CHANGELOG, nêu mọi NOT VERIFIED; không deploy |

## Quyết định PO trước khi làm thay đổi lớn

1. Duyệt dùng incremental extension của engine hiện tại thay vì tạo bộ engine mới. Baseline đã có data-driven50 + fixed-step + mechanics/factory/editor.
2. Trước đổi nội dung chapter, duyệt versioned rules/catalog (giữ game ID và level IDs), lưu v1 replay bất biến; lựa chọn leaderboard tách theo campaign hay giữ kết quả legacy phải rõ ràng. Không tự xóa/reset thành tích.
3. Duyệt đếm thắng 0 sao là màn hoàn thành, sửa final completion flag, merge guest/account và server unlock authority. Những phần này có thể cần bổ sung dependency/prerequisite trước chapter nếu PO muốn bắt buộc ngay, không tự dời task ngoài orchestrator.
4. Xác nhận thời điểm timer chuyển sang first-action ở TASK 10 theo brief. Trong TASK 01–09 baseline không tự bị thay luật này.

## Quản lý rủi ro và rollback

Giữ branch riêng, dữ liệu fixture riêng; không chạy author-spider-levels ở audit (script ghi đè level). Chỉ commit khi được yêu cầu. Mỗi task diff tối thiểu, QA theo phạm vi, giữ ID/rules cũ để rollback bằng phiên bản code thay vì sửa dữ liệu người chơi. Thiếu staging/account thật không chặn audit nhưng chặn tuyên bố cloud acceptance PASS; ghi NOT VERIFIED và trình PO.
