# Theo dõi Tiến độ Dự án `FastDocs`

Cập nhật ngày 01/12/2026.  
Quy tắc chuyển trạng thái: **Chỉ chuyển sang `Đã duyệt` sau khi hoàn tất đủ 4 điều kiện nghiệm thu trong [AGENTS.md](../AGENTS.md) và được người dùng xác nhận trực tiếp.**

---

## 1. Tổng quan trạng thái

- **Giai đoạn 0 — Hồ sơ Thiết kế, Kế hoạch & Quy chuẩn**: `Hoàn thành` — **Đã chốt chính thức phong cách [`Editorial Spark`](./design/03-editorial-spark-governance.md)**.
- **Giai đoạn 1 — Triển khai Kỹ thuật (M0 → M5)**: `6 / 6 mốc đã duyệt` (Hoàn thành M0–M5; sẵn sàng triển khai SOP 4 lên hạ tầng thật).
- **Nhánh ngoài lộ trình — Gắn thư viện mdx-books (M6.1 của dự án mdx-book, 02/12/2026)**: `Đã duyệt` (người dùng xác nhận 02/12/2026). Trình đọc sách đã đăng chạy bằng `mdx-books` qua cổng đọc, nơi lưu là thư mục máy, chưa Supabase. Xem [kế hoạch](./plans/plan-mdx-books_2026-12-02_gan-thu-vien-mdx-books.md).
- **Chế độ "Lật trang" ở phòng đọc sách mdx-books (07/12/2026)**: `Đã duyệt` (người dùng xác nhận Đạt 07/12/2026). Gắn mdx-books 0.34.1; thêm nút "Lật trang" vào thanh công cụ `MdxReaderShell.tsx` (chỉ sách đăng bằng mdx-books, sách cũ không có). Lựa chọn lưu theo máy ở khóa `mdx-books.view`. AI đã kiểm trên trình duyệt: bật/tắt, số trang "1 / 4", nhớ khi tải lại; `tsc` và 62 test đạt; chưa chạy `next build`, chưa thử điện thoại.

---

## 2. Giai đoạn 0: Hồ sơ Thiết kế & Quy chuẩn

| Tài liệu | Vai trò | Trạng thái |
|---|---|---|
| [AGENTS.md](../AGENTS.md) | Quy tắc thực hiện gốc (10 nhóm quy chuẩn) | `Hoàn thành` |
| [CLAUDE.md](../CLAUDE.md) | File trỏ quy tắc cho Claude Code | `Hoàn thành` |
| [GEMINI.md](../GEMINI.md) | File trỏ quy tắc cho Gemini / Antigravity | `Hoàn thành` |
| [docs/PLAN.md](./PLAN.md) | Tóm tắt điều hành, mục lục & lộ trình | `Hoàn thành` |
| [docs/PROGRESS.md](./PROGRESS.md) | Bảng theo dõi tiến độ & checklist nghiệm thu | `Hoàn thành` |
| [01-product-prd.md](./specs/01-product-prd.md) | Đặc tả Sản phẩm & Nghiệp vụ | `Hoàn thành` |
| [02-ui-ux-design.md](./specs/02-ui-ux-design.md) | Thiết kế UI/UX & Design System | `Hoàn thành` |
| [03-frontend-architecture.md](./specs/03-frontend-architecture.md) | Kiến trúc Frontend (App Router) | `Hoàn thành` |
| [04-backend-api.md](./specs/04-backend-api.md) | Kiến trúc Backend & API Route Handlers | `Hoàn thành` |
| [05-database-design.md](./specs/05-database-design.md) | Thiết kế Cơ sở dữ liệu (11 bảng, RLS, RPC) | `Hoàn thành` |
| [06-content-and-security.md](./specs/06-content-and-security.md) | Hợp đồng `mdx-book` & Threat Model | `Hoàn thành` |
| [07-operations-and-testing.md](./specs/07-operations-and-testing.md) | Vận hành, Kiểm thử 3 tầng & Triển khai | `Hoàn thành` |
| [plan-m0](./plans/plan-m0_2026-12-01_nen-mong-va-mock-data.md) → [plan-m5](./plans/plan-m5_2026-12-01_kiem-thu-3-tang-va-deploy.md) | 6 file kế hoạch triển khai chi tiết M0–M5 | `Hoàn thành` |
| [docs/design/](./design/styles/README.md) | Nguyên lý thị giác (`00`–`02`), [Quy chuẩn `Editorial Spark`](./design/03-editorial-spark-governance.md) (Đã chốt) & Demo 16/16 trang | `Hoàn thành` |

---

## 3. Bảng Tiến độ Triển khai (M0 → M5)

Quy ước trạng thái: `Chưa bắt đầu` · `Đang thực hiện` · `Chờ nghiệm thu` · `Đã duyệt`

| Mốc | Nội dung chính | Kế hoạch chi tiết | Trạng thái | Ngày hoàn thành | Commit | File Review |
|---|---|---|---|---|---|---|
| **M0** | Nền móng Next.js trên NTFS `C:\Projects\fastdocs`, Git, `0001_init.sql`, `mock-books/`, `LocalJsonRepository` | [plan-m0](./plans/plan-m0_2026-12-01_nen-mong-va-mock-data.md) | `Đã duyệt` | 2026-12-01 | `7704d55` | — |
| **M1** | Auth 3 phương thức & Giới hạn thiết bị (`2` user / `5` admin), thanh chuyển user test | [plan-m1](./plans/plan-m1_2026-12-01_auth-va-gioi-han-thiet-bi.md) | `Đã duyệt` | 2026-12-01 | `1b7cf80` | — |
| **M2** | Cửa hàng Dual Theme (Sáng/Tối), bìa `17:24`, Chi tiết sách + `StickyBuyBar`, Combo, `/library` | [plan-m2](./plans/plan-m2_2026-12-01_cua-hang-va-tu-sach.md) | `Đã duyệt` | 2026-12-01 | `4b51e1b` | — |
| **M3** | Mua ngay, VietQR (tải QR + polling + 3 hàng rào), Telegram Bot, `/admin/*` Mobile-first | [plan-m3](./plans/plan-m3_2026-12-01_vietqr-telegram-va-admin.md) | `Đã duyệt` | 2026-12-01 | `670e4e8` | — |
| **M4** | `ReaderBridge` + `MockLessonRenderer` (KaTeX, `giay`/`sepia`/`dem`), Paywall, Watermark, chặn copy, nối Supabase | [plan-m4](./plans/plan-m4_2026-12-01_trinh-doc-bao-mat-va-supabase.md) | `Đã duyệt` | 2026-12-01 | `8466777` | — |
| **M5** | Kiểm thử 3 tầng (`vitest` + API + điện thoại thật), Resend SMTP, Sentry, Deploy Vercel `sin1` | [plan-m5](./plans/plan-m5_2026-12-01_kiem-thu-3-tang-va-deploy.md) | `Đã duyệt` | 2026-12-01 | `65d2097` | [rev-008](./reviews/rev-008_2026-12-01_nghiem-thu-m5-prelaunch.md) |

---

## 4. Checklist Nghiệm thu chi tiết theo Mốc

### M0. Nền móng & Mock Data
- [x] Khởi tạo Next.js + TypeScript + Tailwind với **1 `package.json`** tại `C:\Projects\fastdocs` (không workspaces).
- [x] Kiểm chứng `npm run dev`, `npm run typecheck`, `npm run test`, `npm run test:style`, `npm run build` chạy sạch trên NTFS (`C:\Projects\fastdocs`).
- [x] Khởi tạo Git, cấu hình `.gitignore` (chặn `.env.local`, `.local-data/`), tạo cấu trúc `docs/reviews/`, `docs/plans/`, `scripts/`, `tests/`.
- [x] Viết đầy đủ `supabase/migrations/0001_init.sql` (11 bảng, Exclusive Arc, No Hard Delete, 7 Index, Trigger, RPC `confirm_order_and_grant_access`, RLS).
- [x] Tạo dữ liệu `mock-books/` từ `book-01` và cài đặt `LocalJsonRepository` khớp `AppRepository`.

### M1. Auth & Giới hạn thiết bị
- [x] Luồng đăng nhập/đăng ký (Email+MK, Google OAuth, Magic Link/OTP) + `/auth/callback`.
- [x] Cơ chế `mb_device_token` (SHA-256 hash trong `active_sessions`): giới hạn `2` thiết bị cho `user` và `5` thiết bị cho `admin`.
- [x] Thanh chuyển vai trò nhanh (`MockRoleSwitcher`) chỉ hiển thị khi `DATA_BACKEND=mock`.
- [x] Unit/Integration tests độc lập cho giới hạn thiết bị và `DEVICE_REVOKED`.

### M2. Cửa hàng & Tủ sách
- [x] Dual Theme Sáng/Tối (`--store-*`) + cookie `fd_store_theme` (`FOUC = 0`).
- [x] Trang chủ `/`, Danh mục `/books`, `/combos` (hỗ trợ `coming_soon` và bộ lọc URL `searchParams`).
- [x] Chi tiết sách `/books/[slug]` (thông số định lượng, mục lục 3 tầng, `PlanSelector` đồng bộ `StickyBuyBar` mobile, bìa `17:24`).
- [x] Trang `/library` 3 tab (*Sách của tôi*, *Lịch sử đơn hàng*, *Thiết bị x/2*).

### M3. VietQR, Telegram & `/admin`
- [x] Máy trạng thái 6 trạng thái + Lazy Expiration 24 giờ + mã đơn `FDxxxxxx` + học viên tự hủy đơn `pending`.
- [x] Trang `/checkout/[orderId]` (Distraction-free, proxy tải ảnh QR, polling nhẹ 15–20s, 3 hàng rào chống báo CK giả).
- [x] Hook thông báo Telegram Bot chịu lỗi (timeout 3 giây).
- [x] Toàn bộ khu vực `/admin/*` (đơn hàng Mobile-first, sách + đồng bộ manifest, combo, cấp/gia hạn/thu hồi quyền thủ công).
- [x] Test độc lập cho idempotency duyệt đơn 2 lần, cộng dồn ngày, bảo toàn Trọn đời, 3 hàng rào chống báo giả.

### M4. Trình đọc, Bảo mật & Supabase
- [x] `ReaderBridge` + `MockLessonRenderer` tích hợp **KaTeX** + 3 chủ đề `giay`/`sepia`/`dem` (`FOUC = 0`).
- [x] Chặn bài khóa 100% ở Server Component (không rò RSC payload), hiển thị `ReaderPaywall` chuẩn `co-dien`.
- [x] Watermark mờ, chặn `user-select`/`Ctrl+C` bài trả phí (trừ ô bài tập & nút mô phỏng), tìm kiếm không lộ trích đoạn, `iframe sandbox="allow-scripts"`.
- [x] Lưu tiến độ (`IntersectionObserver` + debounce 4s + `sendBeacon`), `SupabaseRepository` & `SupabaseContentSource` sẵn sàng.

### M5. Kiểm thử 3 tầng & Deploy Production
- [x] Toàn bộ Unit Tests & Integration Tests xanh.
- [ ] Kiểm thử trên điện thoại thật (iOS Safari & Android Chrome) theo checklist Tài liệu 07.
- [ ] Cấu hình hoàn chỉnh Vercel `sin1` (`fastdocs.vn`), Supabase `ap-southeast-1`, Resend Custom SMTP, Sentry Free & Vercel Web Analytics.

---

## 5. Vòng lặp Review & Khắc phục ([`reviews/`](./reviews/README.md) ↔ [`plans/`](./plans/README.md))

| Mã Review | Ngày | Phạm vi | Số lỗi (`P0`/`P1`/`P2`) | Kế hoạch sửa (`docs/plans/`) | Trạng thái |
|---|---|---|---|---|---|
| [rev-001](./reviews/rev-001_2026-12-01_danh-gia-3-phong-cach-demo-v1.md) | 2026-12-01 | 3 phong cách demo UI vòng 1 | `1` (`P0`) / `0` / `0` | Thay trực tiếp bằng 3 phong cách mới khác biệt từ gốc | `Đã sửa & Kiểm chứng` |
| [rev-002](./reviews/rev-002_2026-12-01_danh-gia-3-phong-cach-demo-v2.md) | 2026-12-01 | 3 phong cách demo UI vòng 2 | `1` (`P0`) / `0` / `0` | Nâng cấp nguyên lý (`00`, `02`) & dựng `style-bc-editorial-spark` (B + C) | `Đã sửa & Kiểm chứng` |
| [rev-003](./reviews/rev-003_2026-12-01_danh-gia-editorial-spark-v1.md) | 2026-12-01 | `Editorial Spark` bản đầu (v1) | `1` (`P0`) / `0` / `0` | Nâng cấp `spec.md` (Anti-Generic) & chế tác lại toàn diện `demo.html` | `Đã sửa & Kiểm chứng` |
| [rev-004](./reviews/rev-004_2026-12-01_kiem-dinh-chuyen-sau-editorial-spark.md) | 2026-12-01 | Kiểm định chuyên sâu `Editorial Spark` (16/16 trang) | `4` (`P0`) / `4` (`P1`) / `2` (`P2`) | [fix-rev-004](./plans/fix-rev-004_2026-12-01_khac-phuc-editorial-spark.md) | `Đã sửa & Kiểm chứng` |
| [rev-005](./reviews/rev-005_2026-12-01_trung-lap-atelier-vivant.md) | 2026-12-01 | Trùng lặp khung & màu `style-s-atelier-vivant` | `1` (`P0`) / `0` / `0` | Xóa `style-s-atelier-vivant`; xây mới 100% [Kinetic Library](./design/styles/style-4-kinetic-library/demo.html) | `Đã sửa & Kiểm chứng` |
| [rev-006](./reviews/rev-006_2026-12-01_kiem-dinh-chuyen-sau-kinetic-library.md) | 2026-12-01 | Kiểm định chuyên sâu `Kinetic Library` (16/16 trang) | `3` (`P0`) / `4` (`P1`) / `1` (`P2`) | [fix-rev-006](./plans/fix-rev-006_2026-12-01_khac-phuc-kinetic-library.md) | `Đã sửa & Kiểm chứng` |
| [rev-007](./reviews/rev-007_2026-12-01_kiem-toan-mobile-kinetic-library.md) | 2026-12-01 | Kiểm toán toàn diện Mobile `375px` (`Kinetic Library`) | `2` (`P0`) / `3` (`P1`) / `0` (`P2`) | [fix-rev-007](./plans/fix-rev-007_2026-12-01_khac-phuc-mobile-kinetic-library.md) | `Đã sửa & Kiểm chứng` |
| [rev-008](./reviews/rev-008_2026-12-01_nghiem-thu-m5-prelaunch.md) | 2026-12-01 | Kiểm định Pre-Launch M5 (Tầng 1, 2, 2B, Headers & Bundle) | `0` / `0` / `0` | — (Còn Tầng 3 & SOP 4 trên hạ tầng thật) | `Đã duyệt M5` |

---

## 6. Rủi ro & Hạng mục cần kiểm sớm

| Rủi ro / Phụ thuộc | Mốc kiểm tra | Trạng thái |
|---|---|---|
| Next.js `dev` và `build` chạy trên ổ `D:` (exFAT) | M0 (làm đầu tiên) | `Đã xử lý (chuyển sang NTFS C:\Projects\fastdocs)` |
| Bộ ảnh bìa thiết kế riêng tỷ lệ `17:24` cho 10 cuốn sách | M2 / Trước mở bán | `Chờ tài nguyên` |
| Gói `.tgz` chính thức từ `D:\0. CSDL_Giao_Duc\mdx-book` | Sau M4 (thay ruột `ReaderBridge`) | `Chờ kho mdx-book` |
