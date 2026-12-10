# BugGO — Lever Agent Pack

Bộ prompt agent cho Codex, nâng cấp Nhện giăng tơ từ Level 01–50. Đây là workflow điều phối bằng Markdown, không phải chương trình tự chạy hoặc cấu hình subagent native đã được kiểm chứng.

## Khởi chạy
1. Giải nén và đặt nguyên folder `Lever` ở thư mục gốc repository BugGO.
2. Mở repository bằng Codex. Tạo nhánh riêng, ví dụ `git switch -c feature/spider-level-upgrade` (nếu nhánh chưa tồn tại). Giữ nguyên thay đổi chưa commit của bạn.
3. Gửi prompt trong `START.md` cho Codex.
4. Sau khi kiểm tra báo cáo và chơi thử, gửi `APPROVE TASK 01` (đổi số theo task hiện tại) để chuyển tiếp. Nếu chưa đạt, gửi `REVISE TASK 01: <mô tả lỗi>`.
5. Khi mở session mới, yêu cầu đọc `Lever/AGENTS.md`, `Lever/ORCHESTRATOR.md` và báo cáo trạng thái trong `docs/spider/WORKFLOW_STATE.md` để tiếp tục.

Không chạy toàn bộ task song song: các chapter phụ thuộc engine và mechanics. Có thể dùng subagent nếu phiên bản Codex hỗ trợ, nhưng agent điều phối vẫn chịu trách nhiệm tích hợp và QA. Không tự deploy production.

## Cấu trúc
- `START.md`: prompt khởi chạy.
- `AGENTS.md`: quy tắc chung.
- `ORCHESTRATOR.md`: điều phối 12 task và cổng phê duyệt.
- `agents/`: 12 task agent + QA reviewer.
- `templates/`: mẫu báo cáo và trạng thái.

Tên folder `Lever` giữ nguyên theo yêu cầu; trong game dùng thuật ngữ Level.
