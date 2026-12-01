---
name: ui-design-standard
description: Use when designing, building, generating, or reviewing UI for a website, dashboard, landing page, or web application (admin, SaaS, enterprise) — layout, grid, spacing, typography, color, design tokens, components and states, forms, tables, charts, KPI cards, CTA, responsive/mobile, dark mode, accessibility (WCAG, contrast), UX review or design QA against the team design standard ("tiêu chuẩn thiết kế").
---

# Tiêu chuẩn thiết kế UI/UX

## Tổng quan
Tiêu chuẩn thiết kế của nhóm cho 4 loại sản phẩm. Nguyên tắc cốt lõi: **phần đo được thì tool kiểm tra, phần cần phán đoán thì đọc rule**. Không tự "ước lượng" contrast, spacing hay cỡ chữ bằng mắt khi có thể chạy script.

## Cách dùng
1. **Xác định loại** rồi chỉ đọc file cần thiết:

   | Loại | Đọc |
   |---|---|
   | Mọi loại | `reference/common.md` + `reference/constraints.md` |
   | Website doanh nghiệp/sản phẩm | + `reference/website.md` |
   | Dashboard / báo cáo / monitoring | + `reference/dashboard.md` |
   | Landing page / campaign / trang chuyển đổi | + `reference/landing.md` |
   | App web, admin, SaaS, CRUD | + `reference/application.md` |

2. **Trước khi thiết kế**: điền brief của loại đó (landing: mục tiêu, người dùng, vấn đề, value prop, khác biệt, CTA chính, chỉ số chuyển đổi; app: người dùng, bối cảnh, task, tần suất, tiêu chí thành công). Thiếu thông tin thì hỏi người dùng, không tự bịa.
3. **Khi sinh code**: lấy giá trị trong `constraints.md` làm ràng buộc cứng (thang spacing, cỡ chữ theo loại, line-height, container, contrast, vùng chạm). Mọi giá trị đi qua token.
4. **Kiểm tra** (bắt buộc trước khi báo xong):
   ```bash
   bash <skill>/scripts/setup.sh        # chỉ lần đầu (khi chưa có <skill>/scripts/node_modules)
   node <skill>/scripts/check-ui.mjs <url|file.html> --type=landing|dashboard|app|website
   bash <skill>/scripts/lint-css.sh "src/**/*.css"
   ```
   Chạy từ thư mục dự án. Không cần cài gì vào dự án: script dùng dependency của dự án nếu có, không thì dùng dependency của skill. Trang chạy bằng dev server thì truyền URL (vd. `http://localhost:3000`). Sửa hết FAIL. Với WARN thì sửa, hoặc nêu lý do giữ lại.
5. **Review phần phán đoán**: đi qua tiêu chí review cuối file của loại đó và báo cáo theo từng tiêu chí.

## Tool kiểm tra được gì

| Script | Rule |
|---|---|
| `check-ui.mjs` (Playwright + axe, 1440/768/375, light + dark) | A11Y-1..5, SEM-1, SEO-1, TYP-1..4, LAY-1,2,4, MOT-1, CTA-1,2, CPY-1, STA-1, TBL-1, NAV-1, PERF-2, cỡ chữ theo loại |
| `lint-css.sh` → `stylelint.config.mjs` | TOK-1, TOK-2, TYP-1, MOT-1 (tĩnh; file `tokens.css`/`variables.css`/`theme.css` được miễn) |
| Ngoài skill | PERF-1: Lighthouse CI · STA-2: Storybook · SPL-1: cspell |

CTA-1 nhận diện nút primary qua `.btn-primary, [data-variant="primary"], [data-primary]`. Dự án dùng class khác thì truyền `--primary="<selector>"`.

## Lỗi thường gặp
- Đọc cả 4 file loại sản phẩm: tốn context. Chỉ đọc loại đang làm.
- Báo "đã đạt WCAG" khi chưa chạy axe ở cả light và dark.
- Mọi section có cùng visual weight, nhiều CTA ngang hàng.
- Responsive chỉ thu nhỏ, không sắp xếp lại; ẩn dữ liệu quan trọng trên mobile.
- KPI chỉ có con số, không có so sánh hay target. Trạng thái chỉ thể hiện bằng màu.
- Chỉ thiết kế state default, thiếu hover/focus/disabled/loading/empty/error.
- Coi script pass là xong: script không đánh giá được value prop, phân cấp nội dung, việc chọn biểu đồ hay bố cục ảnh.
