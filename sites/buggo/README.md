# BugGO — Bộ tài liệu triển khai

Bộ đặc tả Markdown được tổng hợp từ các prompt gameplay và Master Prompt trong cuộc trao đổi. Đây là tài liệu thiết kế, không phải source code hay kết quả audit repository.

Website tham chiếu: https://game-bug-go.vercel.app/

## Cách sử dụng
Giải nén vào thư mục riêng, review rồi merge các tài liệu vào repository (không ghi đè AGENTS.md hoặc tài liệu đang có nếu chưa đối chiếu). Mở Codex tại root và gửi: “Đọc AGENTS.md và docs/MASTER_PROMPT.md. Bắt đầu Phase 0, chỉ audit và lập kế hoạch; dừng để PO phê duyệt.”

- AGENTS.md: chỉ dẫn làm việc của AI.
- docs/MASTER_PROMPT.md: nhiệm vụ xây dựng framework.
- docs/PRODUCT_REQUIREMENTS.md: yêu cầu sản phẩm.
- docs/ARCHITECTURE.md: kiến trúc đề xuất, chưa phê duyệt.
- docs/TASKS.md: backlog và phase gate.
- docs/CHANGELOG.md: lịch sử tài liệu.
- docs/games/: đặc tả 6 game.
- docs/framework/: mẫu audit, rủi ro, baseline và nghiệm thu.

Các thông số gameplay là giá trị khởi tạo đề xuất; cần playtest. Tắc kè săn mồi được người dùng báo đã hoàn thành; không có source code để xác minh các tính năng thực tế. Các file là bản tổng hợp có cấu trúc, không phải bản sao nguyên văn mọi prompt dài trong chat.
