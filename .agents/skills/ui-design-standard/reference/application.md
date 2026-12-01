# Application

## A. Application
- **Vòng lặp**: Hiểu → Điều hướng → Hành động → Phản hồi → Phục hồi. Người dùng học được mà không cần đào tạo nhiều.
- **Brief bắt buộc**: người dùng, bối cảnh, task, tần suất, độ phức tạp, mục tiêu kinh doanh, tiêu chí thành công. Không thiết kế UI trước khi hiểu task.
- **Kiến trúc thông tin**: tính năng dùng thường xuyên phải dễ tới, tính năng quan trọng có phân cấp cao, tính năng nguy hiểm đặt xa hành động thường.
- **Điều hướng**: trả lời được "Tôi đang ở đâu / đi được đâu / vừa từ đâu tới" (sidebar, top nav, breadcrumb, tabs, back).
- **Layout**: sidebar + header + breadcrumb/tiêu đề trang + nội dung chính. Giữ ổn định giữa các module. Hành động chính đặt ở vị trí đoán trước được. Cùng grid và spacing trên toàn app (nền 4/8px).
- **Nút**: Save = primary, Cancel = secondary, Delete = danger. Không để Save/Cancel/Delete/Export cùng visual weight.
- **Bảng**: thêm chọn dòng + bulk action, quản lý cột, export.
- **Tìm kiếm**: cho biết phạm vi tìm, tìm được theo trường nào, và xử lý khi không có kết quả. Bản nâng cao = search + filter + sort + filter đã lưu.
- **Filter**: hiện trạng thái đang áp dụng, có Clear all/Reset, chọn nhiều, tìm trong danh sách option khi dữ liệu lớn.
- **Trạng thái hệ thống**: luôn hiển thị đang tải / đang xử lý / thành công / lỗi / trống / không khả dụng. Không để người dùng tự hỏi "hệ thống đã nhận chưa?".
- **Thao tác nguy hiểm**: hộp xác nhận nêu rõ hậu quả ("Thao tác này không thể hoàn tác"), kèm [Hủy] [Xóa].
- **Empty state**: giải thích vì sao trống + hành động tiếp theo ("Chưa có dự án. [Tạo dự án]").
- **Responsive**: chọn rõ desktop-first / mobile-first / responsive / adaptive. Desktop ưu tiên mật độ và năng suất. Mobile ưu tiên hoàn thành task với thông tin thiết yếu.
- **Cá nhân hóa** (nếu cần): chọn cột, lưu filter, sắp xếp lại module, chọn kiểu xem, lưu workspace.
- **Onboarding**: guided setup, dữ liệu mẫu, trợ giúp theo ngữ cảnh. Không bắt đọc tutorial dài trước khi dùng.
- **Hiệu năng**: skeleton, lazy load, pagination/virtualization, cache khi phù hợp.
- **Tiêu chí review**: Usability, Efficiency, Clarity, Consistency, Error prevention, Feedback, Scalability.
