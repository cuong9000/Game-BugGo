---
name: frontend-interaction-qa
description: Kiểm tra và sửa tương tác frontend theo từng section gồm slider JavaScript Next/Prev/dots, hover card/button/icon/image và scroll reveal; dùng khi cần QA, hoàn thiện hiệu ứng hoặc nghiệm thu website HTML/CSS/JS.
---

# Frontend Interaction QA — Codex Skill

Thực hiện QA và sửa trực tiếp trong repository, **theo từng section**, dựa trên quy trình chi tiết tại [references/qa-protocol.md](references/qa-protocol.md). Đọc file tham chiếu này trước khi thực hiện thay đổi.

## Quy trình bắt buộc
1. Đọc quy định dự án, kiểm tra HTML/CSS/JS và thống kê section theo thứ tự trang.
2. Trong **mỗi section**, thực hiện Slider QA → Hover QA → Scroll Animation QA → Regression QA.
3. Slider có Next/Prev/dots phải có JavaScript xử lý thực tế: click làm slide di chuyển đúng và cập nhật active state; không chấp nhận nút trang trí.
4. Khi **FAIL**, quay lại bước triển khai bị lỗi, sửa minimal diff và kiểm thử lại. Không đánh dấu APPROVED nếu còn FAIL hoặc UNVERIFIED.
5. Chỉ chuyển section tiếp theo khi section hiện tại APPROVED. Nếu môi trường chặn test, ghi rõ BLOCKED/UNVERIFIED thay vì giả nhận PASS.
6. Kiểm thử toàn trang ở Desktop/Tablet/Mobile, kiểm tra console, overflow, keyboard và reduced motion.
7. Lưu báo cáo ở `reports/frontend-interaction-qa.md` (nếu có quyền ghi), nêu bằng chứng test và danh sách file thay đổi.

## Giới hạn bảo toàn
- Giữ nguyên layout Desktop, font, màu, nội dung và ảnh không liên quan; ưu tiên CSS/JS hiện tại, tránh listener trùng.
- Không thêm scroll reveal riêng cho slide, card/ảnh bên trong slider, Next/Prev hay dots.
- Không bắt buộc thêm controls mà thiết kế không có; mọi controls **đang hiện diện** đều phải hoạt động.
- Không báo thành công nếu chỉ đọc code mà chưa chạy kiểm thử tương tác thực tế.
