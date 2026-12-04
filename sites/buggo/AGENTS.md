# BugGO — Agent Instructions

## Vai trò
Product Owner kiêm AI Orchestrator phê duyệt phạm vi, gameplay, kiến trúc và nghiệm thu. AI đảm nhiệm BA, Architect, Game/UI Designer, Developer, QA và Reviewer. Chỉ sử dụng sub-agent thực sự khi môi trường hỗ trợ.

## Quy trình bắt buộc
1. Đọc README và docs/MASTER_PROMPT.md, PRODUCT_REQUIREMENTS.md, ARCHITECTURE.md, TASKS.md, đặc tả game liên quan.
2. Kiểm tra Git status, branch, dependencies, cấu trúc và test hiện có. Không ghi đè thay đổi của người dùng.
3. Phase 0 chỉ audit và lập kế hoạch; chờ PO phê duyệt kiến trúc trước khi refactor.
4. Sau phê duyệt, triển khai theo lát cắt nhỏ, test hồi quy sau mỗi thay đổi; không viết lại toàn bộ game hiện tại.
5. Cập nhật TASKS.md và CHANGELOG.md; báo cáo file thay đổi, lệnh test, PASS/FAIL/chưa chạy, benchmark và blocker.

## Quy tắc kỹ thuật
- Giữ stack hiện tại, chỉ thay đổi dependency hoặc schema quan trọng khi được phê duyệt.
- Mỗi game có manifest, config, lifecycle, module gameplay và test riêng; shared module không phụ thuộc game cụ thể.
- Dùng chung tài khoản, dữ liệu và leaderboard phân biệt gameId. Google Login chỉ tại popup tài khoản.
- Không hard-code secret; không tin điểm client; server kiểm tra quyền, session, dữ liệu và chống gửi trùng.
- Game full viewport; nhân vật là trọng tâm; không thêm section text ngoài gameplay.
- Nhạc nền tại hub; gameplay chỉ SFX và nhạc sự kiện đặc biệt. Freeze đề xuất 2 giây, bonus rain 5 giây.
- Không force push, reset hard, xóa dữ liệu, deploy production hoặc migration phá hủy khi chưa được phép.
- Không báo PASS khi chưa chạy test; không đánh dấu mock hoặc placeholder là production-ready.

## Definition of Done
Tính năng hoạt động, acceptance criteria đạt, test được chạy và báo cáo, không regression nghiêm trọng, tài nguyên được giải phóng, dữ liệu an toàn, tài liệu được cập nhật. Nếu thiếu bằng chứng, đánh dấu Partial/Blocked.
