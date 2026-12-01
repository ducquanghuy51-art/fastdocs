# Hồ sơ Thiết kế Tổng thể: Web Bán Sách `FastDocs`

Cập nhật ngày 01/12/2026 — Bản tổng hợp điều hành (đồng bộ 100% với bộ quy chuẩn và 7 tài liệu chuyên sâu `docs/specs/01` → `docs/specs/07`).  
Thư mục dự án: `d:\1. App bán sách`  
Hệ sinh thái nội dung liên kết: `D:\0. CSDL_Giao_Duc\mdx-book` và `D:\0. CSDL_Giao_Duc\Toán học\Sách mdx-books để bán`.

---

## 1. Quy chuẩn & Theo dõi Tiến độ

- **Quy tắc thực hiện bắt buộc**: [AGENTS.md](../AGENTS.md) *(trỏ kèm [CLAUDE.md](../CLAUDE.md) và [GEMINI.md](../GEMINI.md))*
- **Bảng theo dõi tiến độ & Checklist nghiệm thu**: [PROGRESS.md](./PROGRESS.md)
- **Nguyên lý Thị giác, Quy chuẩn `Editorial Spark` (Đã chốt) & Demo HTML**: [docs/design/03-editorial-spark-governance.md](./design/03-editorial-spark-governance.md) · [docs/design/styles/README.md](./design/styles/README.md) · [Visual Gate Rubric](./design/02-visual-review-rubric.md)

---

## 2. Mục lục Bộ Hồ sơ Thiết kế (`docs/`)

| Tài liệu | Phạm vi chuyên sâu |
|---|---|
| [01-product-prd.md](./specs/01-product-prd.md) | **Sản phẩm & Nghiệp vụ (PRD)**: Thương hiệu `FastDocs`, 3 chân dung người dùng, 4 trạng thái sản phẩm (`coming_soon`), đọc thử không cần đăng nhập, ma trận thời hạn + Trọn đời, SLA duyệt đơn, hủy đơn 24h, xử lý 6 ca ngoại lệ, kênh Zalo/Fanpage và pháp lý. |
| [02-ui-ux-design.md](./specs/02-ui-ux-design.md) | **UI/UX & Design System**: Dual Theme (`--store-*` Sáng/Tối vs `--book-*` `giay`/`sepia`/`dem`), cặp phông `EB Garamond` + `Be Vietnam Pro` + `STIX Two Math`, quy chuẩn ảnh bìa thiết kế riêng **`17:24`** (`1020×1440 px`, `.webp`), Wireframe Desktop & Mobile (`StickyBuyBar`, `AdminOrderCard`), 8 trạng thái phụ. |
| [03-frontend-architecture.md](./specs/03-frontend-architecture.md) | **Kiến trúc Frontend**: 4 Route Groups độc lập, ranh giới Server Components chống rò RSC payload, chống chớp màn hình (`FOUC = 0`), SEO OpenGraph + `manifest.webmanifest`, API Route Handlers (`/api/...`), polling nhẹ 15–20s, 3 hàng rào chống báo CK giả, `ReaderBridge` + `MockLessonRenderer` (có KaTeX) và lưu tiến độ. |
| [04-backend-api.md](./specs/04-backend-api.md) | **Kiến trúc Backend & API**: Máy trạng thái đơn hàng 6 trạng thái + Lazy Expiration 24h, mã đơn `FDxxxxxx`, danh mục đầy đủ API Endpoints, quản lý `mb_device_token` (`2` user / `5` admin), hàm lõi `confirmOrderAndGrantAccess` (nguyên tử + idempotent) sẵn sàng gắn webhook tự động, Telegram Bot chịu lỗi, `AppRepository`. |
| [05-database-design.md](./specs/05-database-design.md) | **Thiết kế Cơ sở dữ liệu**: ERD 11 bảng (có `series`), Exclusive Arc cho `pricing_plans`, No Hard Delete + snapshot bất biến trên `orders`, 7 Index trọng điểm, Trigger & Postgres RPC `confirm_order_and_grant_access`, ma trận RLS 100% bảng, ánh xạ Mock JSON và Migration. |
| [06-content-and-security.md](./specs/06-content-and-security.md) | **Hợp đồng `mdx-book` & Bảo mật**: Cấu trúc Private Bucket `books` & thứ tự xuất bản, hợp đồng `manifest.json` 3 tầng / `lesson.json` / `search-index.json`, mô phỏng `interactives/` 1 file HTML tự chứa tách `free`/`paid` trong `iframe sandbox="allow-scripts"`, tìm kiếm không lộ trích đoạn bài khóa, Threat Model, Watermark mờ, chặn `Ctrl+C`/bôi đen bài trả phí (trừ ô bài tập), Signed URL 15 phút, Security Headers. |
| [07-operations-and-testing.md](./specs/07-operations-and-testing.md) | **Vận hành, Kiểm thử & Triển khai**: Hạ tầng Singapore (`ap-southeast-1`), tên miền dự kiến `fastdocs.vn`, Resend Custom SMTP (3.000 mail/tháng), dự trù chi phí, 4 SOP vận hành cho 1 người, chiến lược kiểm thử 3 tầng (`vitest` + API + điện thoại thật), Sentry Free + Vercel Web Analytics. |

---

## 3. Bảng tóm tắt các quyết định đã chốt

| Chủ đề | Quyết định cuối cùng |
|---|---|
| **Thương hiệu & Tên miền** | **FastDocs** — tên miền dự kiến tạm thời `fastdocs.vn`; hỗ trợ qua **Zalo & Fanpage Facebook** |
| **Stack & Gói** | Next.js (App Router, TypeScript), Tailwind CSS, `npm` với **1 `package.json`** (ổ `D:` exFAT), Vercel + Supabase (`ap-southeast-1` Singapore) |
| **Sản phẩm & Giá** | Sách lẻ (dự phòng mở rộng bán chương lẻ) & Combo cố định; hỗ trợ `coming_soon`; nhiều gói có hạn + **Sở hữu trọn đời (`Lifetime`)** |
| **Gia hạn & Trùng Combo** | Tính hạn từ lúc duyệt đơn (`confirmed_at`); chỉ **cộng dồn thời gian** và luôn **bảo toàn Trọn đời** |
| **Thanh toán (v1)** | Mua ngay (chưa giỏ hàng, chưa voucher); **VietQR + duyệt thủ công** (`07:30–22:30` trong 5–15p) + **Telegram Bot** + tự hủy đơn `pending` sau **24 giờ**; học viên tự hủy được đơn `pending`; 3 hàng rào chống báo CK giả; sẵn sàng gắn webhook tự động ở v2 |
| **Đăng nhập & Thiết bị** | Email + MK, Google OAuth, Magic Link / OTP (qua **Resend Custom SMTP**); giới hạn **2 thiết bị** cho học viên, **5 thiết bị** cho Admin (theo `mb_device_token`, không khóa IP) |
| **Giao diện & Bìa sách** | **Đã chốt chính thức: `Editorial Spark` (`style-bc-editorial-spark`)** ([03-editorial-spark-governance.md](./design/03-editorial-spark-governance.md)) — Cửa hàng `--store-*` (`#F7F5EF`/`#0B0E14`, CTA `#9F2B20`/`#E08B72`, 4 màu Series), Trình đọc giữ **`giay`/`sepia`/`dem`** (`co-dien`); bìa sách thiết kế riêng **`17:24`** (`1020×1440 px`, `.webp`, không tự sinh) |
| **Bảo vệ nội dung** | Chặn 100% bài khóa ở Server Component & API (`no-store`); tìm kiếm không lộ trích đoạn bài khóa; `iframe sandbox="allow-scripts"`; Signed URL 15 phút; Watermark mờ; tắt `user-select` & `Ctrl+C` ở bài trả phí (trừ ô bài tập) |
| **Tích hợp `mdx-book`** | Phương án A: lớp hợp đồng `src/lib/mdx-books/` + **Mock-first trên máy** (`LocalJsonRepository` + `MockLessonRenderer` có KaTeX) trước khi nối Supabase và gắn gói `.tgz` |

---

## 4. Lộ trình triển khai kỹ thuật (M0 → M5)

| Mốc | Nội dung chính | Kế hoạch chi tiết | Nghiệm thu theo đặc tả | Trạng thái | Ngày / Commit |
|---|---|---|---|---|---|
| **M0. Nền móng & Mock Data** | Khởi tạo Next.js + Tailwind (`1 package.json`), chạy trên NTFS `C:\Projects\fastdocs`, viết `0001_init.sql`, dựng `mock-books/` từ `book-01` & `LocalJsonRepository` | [plan-m0](./plans/plan-m0_2026-12-01_nen-mong-va-mock-data.md) | `03`, `05`, `06` | `Đã duyệt` | 2026-12-01 / `7704d55` |
| **M1. Auth & Thiết bị** | Supabase Auth 3 cách, cơ chế `mb_device_token` (`2` user / `5` admin), thanh chuyển user test ở mode mock | [plan-m1](./plans/plan-m1_2026-12-01_auth-va-gioi-han-thiet-bi.md) | `03`, `04` | `Đã duyệt` | 2026-12-01 / `1b7cf80` |
| **M2. Cửa hàng & Tủ sách** | Dual Theme Sáng/Tối, bìa `17:24`, Trang chủ, Danh mục, Chi tiết sách + `StickyBuyBar`, Combo, `/library` 3 tab | [plan-m2](./plans/plan-m2_2026-12-01_cua-hang-va-tu-sach.md) | `01`, `02` | `Đã duyệt` | 2026-12-01 / `4b51e1b` |
| **M3. VietQR, Telegram & `/admin`** | Luồng Mua ngay, Lazy Expiration 24h, `/checkout/[orderId]` (tải QR + polling + 3 hàng rào), Telegram hook, `/admin/*` Mobile-first | [plan-m3](./plans/plan-m3_2026-12-01_vietqr-telegram-va-admin.md) | `01`, `02`, `03`, `04` | `Đã duyệt` | 2026-12-01 / `670e4e8` |
| **M4. Trình đọc, Bảo mật & Supabase** | `ReaderBridge` + `MockLessonRenderer` (KaTeX, `giay`/`sepia`/`dem`), Paywall, Watermark, chặn copy bài khóa, tìm kiếm bảo mật, nối `SupabaseRepository` | [plan-m4](./plans/plan-m4_2026-12-01_trinh-doc-bao-mat-va-supabase.md) | `02`, `03`, `05`, `06` | `Đã duyệt` | 2026-12-01 / `8466777` |
| **M5. Kiểm thử 3 tầng & Deploy** | Unit + Integration tests (`vitest`), checklist điện thoại thật iOS/Android, cấu hình Resend + Sentry + Vercel `sin1` (`fastdocs.vn`) | [plan-m5](./plans/plan-m5_2026-12-01_kiem-thu-3-tang-va-deploy.md) | `06`, `07` | `Đã duyệt` | 2026-12-01 / `65d2097` |
