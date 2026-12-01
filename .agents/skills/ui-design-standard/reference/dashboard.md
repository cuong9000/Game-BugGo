# Dashboard

## D. Dashboard
- **Mục đích**: thấy tình trạng → phát hiện bất thường → xem xu hướng → drill-down tìm nguyên nhân → hành động. Mỗi dashboard phục vụ 1 mục tiêu kinh doanh. Không dồn hết dữ liệu vào một màn.
- **Tầng thông tin**: L1 KPI → L2 xu hướng → L3 phân tích → L4 chi tiết/dữ liệu thô. Detail nằm sau overview. Thông tin quan trọng phải thấy được mà không cần thao tác.
- **Khung bố cục**: Header + action → Filter/khoảng ngày → hàng KPI (khoảng 4) → biểu đồ xu hướng chính (8 cột) + trạng thái (4 cột) → phân tích/so sánh → bảng chi tiết/log.
- **KPI card**: label · giá trị (tương phản mạnh nhất) · mức thay đổi ↑↓% · so với mốc nào · đạt target chưa · sparkline (tùy chọn). Không hiện số trơn không có ngữ cảnh.
- **Biểu đồ**: mỗi biểu đồ trả lời 1 câu hỏi. So sánh → bar; xu hướng → line; tỷ trọng → stacked bar (donut khi ít nhóm); phân bố → histogram; tương quan → scatter; xếp hạng → bar ngang; tiến độ → progress; địa lý → map; realtime → KPI + status. Thứ tự: tiêu đề → subtitle ngữ cảnh → biểu đồ → legend → chú thích điểm bất thường. Tránh pie, gauge, 3D, gradient, quá nhiều màu. Biểu đồ phải có dạng thay thế dễ tiếp cận (bảng/text).
- **Filter**: ngày → chiều chính → chiều phụ → nâng cao. Đặt trên cùng, hiện filter đang áp dụng, có Reset. Hiện tối đa khoảng 6 filter*, phần còn lại đưa vào "Nâng cao".
- **Tương tác**: hover/tooltip, sort, drill-down (Overview → Danh mục → Sản phẩm → Giao dịch), expand/collapse, so sánh kỳ, export.
- **Mobile**: KPI xếp chồng, biểu đồ xếp dọc, bảng cuộn ngang hoặc đổi sang dạng thay thế.
- **Density**: thấp cho executive, vừa cho ops/product/marketing, cao cho monitoring/sysadmin.
- **Biến thể**:
  - Executive: KPI → xu hướng → target vs actual → vấn đề → hành động. Không đưa raw log.
  - Vận hành: trạng thái realtime → cảnh báo → hiệu năng → ngoại lệ → hành động.
  - Phân tích: KPI → xu hướng → phân khúc → so sánh → tương quan → chi tiết.
