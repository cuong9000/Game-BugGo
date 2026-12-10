# Orchestrator — BugGO Spider Puzzle

Đọc AGENTS.md. Điều phối tuần tự theo danh sách dưới đây. Đọc agent tương ứng trước mỗi task. Nếu hỗ trợ subagent native, có thể giao audit hoặc review độc lập; nếu không, thực hiện tuần tự theo vai trò trong cùng session. Không cho nhiều agent chỉnh cùng file đồng thời.

| Task | Agent | Phụ thuộc |
|---|---|---|
|01|01-audit.md|Không|
|02|02-level-engine.md|01|
|03|03-physics.md|02|
|04|04-mechanics.md|03|
|05|05-green-garden.md|04|
|06|06-mushroom-forest.md|05|
|07|07-warehouse.md|06|
|08|08-spider-cave.md|07|
|09|09-insect-kingdom.md|08|
|10|10-balancing.md|09|
|11|11-three-vfx.md|10|
|12|12-final-qa.md|11|

## State machine
PENDING → IN_PROGRESS → REVIEW → WAITING_APPROVAL → APPROVED. Nếu QA FAIL: BLOCKED hoặc IN_PROGRESS để sửa. Không tự phê duyệt.

- Lưu trạng thái tại `docs/spider/WORKFLOW_STATE.md`, tạo từ template nếu chưa tồn tại.
- Với mỗi task: đọc báo cáo trước, kiểm tra dependency, thực hiện, chạy `agents/QA-REVIEWER.md`, ghi `docs/spider/task-NN-report.md`, cập nhật trạng thái.
- APPROVE TASK NN chỉ hợp lệ nếu đúng task đang chờ và QA PASS. Nếu có blocker, báo cáo và yêu cầu xử lý trước.
- REVISE TASK NN: sửa đúng phạm vi, chạy lại QA.
- Nếu audit cho thấy thiết kế đề xuất không phù hợp, trình phương án thay thế để PO phê duyệt; không tự mở rộng phạm vi.
- Sau TASK 12, kết thúc bằng báo cáo release readiness, không deploy.
