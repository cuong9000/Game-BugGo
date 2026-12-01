# Quy tắc chung (mọi loại sản phẩm)

## 0. Thứ tự ưu tiên (khi xung đột)
Người dùng > trang trí · Nội dung > hình ảnh · Phân cấp > chi tiết · Nhất quán > sáng tạo · Rõ ràng > phức tạp · Hệ thống/component > màn hình đơn lẻ · Khả năng tiếp cận làm từ đầu · Mọi thiết kế phục vụ mục tiêu kinh doanh.

## 1. Quy tắc chung (cần phán đoán)
- **Kiến trúc thông tin**: Global nav → Page → Section → Content → Action. Mức ưu tiên: Chính → Phụ → Bổ trợ → Metadata. Không để nhiều phần tử cùng một mức.
- **Điều hướng**: tên menu dùng từ của người dùng, không dùng cấu trúc DB. Giống nhau giữa các trang. Luôn cho thấy "đang ở đâu" (active state, breadcrumb). Mobile có nav riêng (nút menu, panel, nút đóng, active state), không thu nhỏ header desktop. Sticky header chỉ khi cần và phải thấp.
- **Bố cục**: container → grid → cột → spacing → alignment. Các section cùng hệ thống dùng chung trục căn. Module quan trọng đặt trên-trái và có diện tích/visual weight lớn hơn. Không chia đều diện tích cho mọi module.
- **Responsive = sắp xếp lại, không phải thu nhỏ**: Ưu tiên → Đổi thứ tự → Đổi kích thước → Gộp/Xếp chồng → Đơn giản hóa. Không được ẩn dữ liệu quan trọng. Mobile ưu tiên 1 cột, crop lại ảnh, CTA dễ chạm.
- **Typography**: H1 → H2 → H3 → Body → Caption → Metadata. CTA không nổi hơn H1. Headline cụ thể, ngắt dòng tự nhiên. Label tách biệt rõ với value.
- **Màu**: theo ngữ nghĩa. Dominant (nền, màu thương hiệu) → Supporting (surface, màu phụ) → Accent (CTA, highlight). Không dùng màu trạng thái để trang trí. Màu theo ý nghĩa kinh doanh (doanh thu giảm = đỏ, chi phí giảm = xanh). Trạng thái = màu + chữ (+ icon).
- **State bắt buộc**:
  - Phần tử tương tác: default, hover, focus, active, selected, disabled, loading.
  - Input: thêm filled, error, warning, success, readonly.
  - Vùng dữ liệu: loading (skeleton/progressive), empty, no-result, error, first-use, no-permission. Mỗi state có UI riêng.
- **Tương tác**: Trigger → Feedback → Kết quả. Mọi hành động đều có phản hồi nhìn thấy được. Animation chỉ để dẫn sự chú ý, giải thích chuyển trạng thái hoặc phản hồi.
- **Nút/CTA**: Primary / Secondary / Tertiary (text) / Danger. Mỗi màn hình hoặc section có 1 hành động chính. Nút nguy hiểm đặt tách khỏi hành động thường. Chữ trên nút nói rõ điều gì sẽ xảy ra ("Lưu thay đổi", "Đặt lịch demo").
- **Form**: label luôn hiển thị (placeholder không thay label). Đánh dấu trường bắt buộc. Nhóm trường theo logic. Chỉ hỏi thông tin cần thiết. Có giá trị mặc định khi hợp lý. Báo lỗi ngay tại trường, kèm cách sửa.
- **Lỗi**: nói rõ điều gì xảy ra → tại sao → người dùng làm gì được (kèm nút [Thử lại]). Ngăn lỗi tốt hơn báo lỗi. Chỉ hỏi xác nhận với thao tác xóa/không hoàn tác được/hủy tiến trình. Không hỏi xác nhận với save, filter, navigation, toggle hoàn tác được.
- **Phân quyền**: không chỉ disable. Giải thích lý do thiếu quyền, có "Yêu cầu quyền truy cập" nếu flow cho phép.
- **Microcopy**: ngắn, rõ, làm theo được. "Không thể lưu thay đổi. Kiểm tra kết nối và thử lại." thay cho "Something went wrong".
- **Hình ảnh**: hỗ trợ nội dung, không tranh chấp với nội dung. Chủ thể bên phải thì chữ bên trái (và ngược lại). Ảnh nhiều chi tiết thì đặt chữ ngoài ảnh. Nhân vật nhìn hướng nào thì đặt nội dung theo hướng đó. Với sản phẩm số: UI thật > screenshot > demo > minh họa > ảnh trang trí.
- **Card**: icon/ảnh → tiêu đề → mô tả → metadata → hành động. Xác định rõ vùng click (cả card hay chỉ CTA).
- **Bảng**: header rõ. Số căn phải, chữ căn trái, trạng thái dùng badge. Có sort/filter/search/pagination hoặc virtualization tùy độ lớn dữ liệu. Ít cột mặc định, cho phép chọn cột hiển thị. Hiện dần theo lớp thay vì hiện tất cả.
- **Dark mode**: thiết kế riêng bg/surface/elevated/text/border/accent/chart/shadow, không đảo màu. Chart không được tương phản quá gắt.
- **Design system**: Foundation → Component → Pattern → Template → Page. Token gồm color, typography, spacing, radius, shadow, border, grid, container, breakpoint, motion, icon, density. Cách đặt tên: `color.text.primary` / `--color-text-primary`. Không tạo component trùng lặp. Tùy biến của người dùng không được phá design system.
- **Bàn giao cho dev**: token, component + đủ state, responsive, spacing, typography, asset, interaction, prototype, spec.
