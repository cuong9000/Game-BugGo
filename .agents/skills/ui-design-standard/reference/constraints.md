# Ràng buộc đo được

Dùng làm constraint khi sinh code. Rule có tool tự động được `scripts/check-ui.mjs` kiểm tra (ID khớp). Giá trị `*` là đề xuất, dự án có thể chỉnh.

| ID | Quy tắc | Giá trị | Tool |
|---|---|---|---|
| A11Y-1 | Độ tương phản chữ (chạy cả light và dark) | ≥4.5:1, chữ lớn ≥3:1, UI/focus ≥3:1 | axe-core |
| A11Y-2 | Ảnh có alt; input có label; link/nút có tên truy cập được | bắt buộc | axe-core |
| A11Y-3 | Focus nhìn thấy được; mọi thao tác làm được bằng bàn phím | bắt buộc | axe + Playwright (Tab) |
| A11Y-4 | Vùng chạm | ≥44×44px* (WCAG 2.2 tối thiểu 24) | axe target-size |
| A11Y-5 | Tôn trọng `prefers-reduced-motion` | bắt buộc* | stylelint/grep |
| SEM-1 | Đúng 1 H1/trang; heading không nhảy cấp | bắt buộc | axe |
| SEO-1 | Có title, meta description, og:*, URL sạch | bắt buộc (W, L) | Lighthouse SEO |
| TOK-1 | Spacing nằm trong thang | 4,8,12,16,24,32,40,48,64,80,96,120,160 | stylelint-scales |
| TOK-2 | Color/font-size/radius/shadow chỉ lấy từ token (không hex rời) | bắt buộc | stylelint-declaration-strict-value |
| TYP-1 | Số font family | ≤2 (nên dùng 1) | CSS analyzer |
| TYP-2 | Font weight: 400 body, 500 nav/meta/CTA, 600 subhead, 700 heading, 800 chỉ cho hero | ≤4 weight/trang* | CSS analyzer |
| TYP-3 | Line-height | body 1.5–1.7; H1 1.05–1.2 | Playwright computed style |
| TYP-4 | Độ dài dòng body | 55–75 ký tự | Playwright |
| LAY-1 | Container max-width | 1200–1440px | Playwright @1440 |
| LAY-2 | Lề ngang | desktop 24–48, tablet 32–48, mobile 16–24px | Playwright @1440/768/375 |
| LAY-3 | Grid | desktop 12, tablet 8, mobile 4 cột | Playwright/CSS |
| LAY-4 | Không tràn ngang | scrollWidth ≤ clientWidth @375, @768 | Playwright |
| MOT-1 | Thời lượng chuyển động | micro 150–300ms; chuyển trang 200–400ms | stylelint |
| CTA-1 | Số nút primary | ≤1 mỗi section/viewport | DOM count |
| CTA-2 | Chữ CTA bị cấm | Submit, Click here, More, OK, Continue (khi hành động thực là Save) | copy lint |
| CPY-1 | Thông báo lỗi bị cấm | "Invalid input", "Something went wrong", "Lỗi 500" (với người dùng thường) | grep i18n |
| STA-1 | Badge trạng thái có chữ, không chỉ chấm màu | bắt buộc | DOM check |
| STA-2 | Mỗi component có story cho từng state ở §1 | bắt buộc | Storybook story check |
| TBL-1 | Ô số căn phải | bắt buộc | Playwright |
| NAV-1 | Số menu cấp 1 | ≤7* | DOM count |
| PERF-1 | Core Web Vitals | LCP ≤2.5s, CLS ≤0.1, INP ≤200ms* | Lighthouse CI |
| PERF-2 | Ảnh WebP/AVIF, có srcset, lazy load dưới fold, font tối ưu | bắt buộc | Lighthouse |
| SPL-1 | Không lỗi chính tả | bắt buộc | cspell (vi, en) |

Kích thước theo loại (px):

| | Page title / H1 | Section / H2 | Card/H3 | Body | Caption | Khác |
|---|---|---|---|---|---|---|
| D | 24–32 | 18–20 | 14–16 | 14 | 12–13 | KPI 24–36; data label 11–13 |
| L | 48–72 (≤3 dòng) | 32–48 | 20–28 | 16 (lớn 18–20) | 12–14 | nút 14–16 |
| A | 24–32 | 18–20 | 14–16 | 14–16 | 12–13 | data 13–16 |

Spacing theo loại (px):
- **D**: trong component 8–16; card padding 16–24; giữa các card 16–24; giữa section 32–48 (section lớn 48–64); gutter 16–24; margin 24–40.
- **L**: label→heading 8–16; heading→mô tả 16–24; mô tả→CTA 24–32; card padding 24–32; nhóm nội dung 32–48; section 80–120; hero 96–160; gutter 20–24; lề mobile 16–20.
- **A**: micro 4–8; component 12–16; card/nhóm 24; section 32–48; layout 48–64; gutter 16–24. Density (card padding): comfortable 24 / default 16 / compact 12.

---
