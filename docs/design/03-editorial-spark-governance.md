# Quy chuẩn & Kiểm thử Phong cách `Editorial Spark` (`style-bc-editorial-spark`)

> **QUYẾT ĐỊNH CHỐT PHONG CÁCH CHÍNH THỨC v1**: Kể từ `2026-12-01`, **`Editorial Spark` (`style-bc-editorial-spark`)** là **phong cách giao diện duy nhất được phê duyệt** cho toàn bộ ứng dụng web **FastDocs** (M0 → M5). Các bản thử nghiệm khác (`style-1-swiss-gallery`, `style-2-math-blueprint`, `style-3-boutique-noir`, `style-4-kinetic-library`) chỉ được lưu trữ làm tư liệu tham khảo lịch sử.
>
> Bản mẫu đối chiếu chuẩn: [demo.html](./styles/style-bc-editorial-spark/demo.html) · Hợp đồng kiểm định: [spec.md](./styles/style-bc-editorial-spark/spec.md) · Quy tắc gốc: [AGENTS.md](../../AGENTS.md)

---

## 1. Hệ thống Token Bất biến (`Single Source of Truth`)

Mọi biến CSS của Cửa hàng & Quản trị (`--store-*`) trong `src/app/globals.css` **bắt buộc** khớp chính xác từng mã màu sau (trích xuất nguyên bản từ [demo.html](./styles/style-bc-editorial-spark/demo.html)):

### 1.1. Biến Cửa hàng & Quản trị (`--store-*`)

| Token | Light Mode (`:root`) | Dark Mode (`[data-store-theme="dark"]`) | Vai trò bắt buộc |
|---|---|---|---|
| `--store-bg` | `#F7F5EF` | `#0B0E14` | Nền không gian chính (Giấy ấm / Đêm xanh sâu) |
| `--store-surface` | `#FFFFFF` | `#131822` | Nền thẻ sách, khung giá, modal, bảng admin |
| `--store-surface-subtle` | `#EEEAE0` | `#1B2230` | Vùng nhấn nhẹ, hover hàng bảng, thanh phụ |
| `--store-text` | `#111318` | `#F3F1EC` | Chữ chính, tiêu đề |
| `--store-muted` | `#525866` | `#94A3B8` | Chữ phụ, mô tả, metadata (WCAG AA ≥ 4.5:1) |
| `--store-border` | `#DFDAD0` | `#252E3F` | Đường kẻ `1px`, viền thẻ, vạch phân cách |
| `--store-accent` | `#9F2B20` | `#E08B72` | **CTA chính duy nhất toàn hệ thống** (*Mua ngay*, *Duyệt đơn*) |
| `--store-on-accent` | `#FFF9F2` | `#18100C` | Chữ trên nút CTA chính |
| `--store-secondary` | `#1E40AF` | `#60A5FA` | Nút phụ, liên kết học thuật, chỉ mục |

### 1.2. Mã hóa 4 Màu Học thuật theo Series, Ngữ nghĩa WCAG AA & Bề mặt Đặc trưng

| Nhóm Token | Light Mode | Dark Mode | Ý nghĩa |
|---|---|---|---|
| `--s1` (Tổ hợp & Đồ thị) | `#1E40AF` | `#60A5FA` | Series 01 |
| `--s2` (Hình học & Xạ ảnh) | `#C26A1B` | `#FB923C` | Series 02 |
| `--s3` (Số học Olympic) | `#0D7A56` | `#34D399` | Series 03 |
| `--s4` (Đại số & Giải tích) | `#6B3FA0` | `#C084FC` | Series 04 |
| `--sem-ok-text` / `--sem-ok-bg` | `#14532D` / `#DCFCE7` | `#86EFAC` / `#12291C` | Trạng thái thành công / Đã duyệt / Miễn phí |
| `--sem-warn-text` / `--sem-warn-bg` | `#78350F` / `#FEF3C7` | `#FCD34D` / `#2B200D` | Chờ duyệt / Đã báo CK / Sắp phát hành |
| `--sem-err-text` / `--sem-err-bg` | `#7F1D1D` / `#FEE2E2` | `#FCA5A5` / `#2D1414` | Từ chối / Hết hạn / Lỗi |
| `--spread-bg` / `--spread-text` | `#F7F2E6` / `#2A231A` | `#17140F` / `#DDD3C0` | Khối trang sách mở đôi (Open-Book Spread) |
| `--spread-line` / `--spread-edge` | `#D8CCB0` / `#EDE4CE` | `#3D3527` / `#211C14` | Đường kẻ & mép trang sách mở đôi |
| `--ink-band` / `--ink-band-text` | `#111520` / `#F4EFE6` | `#07090E` / `#F4EFE6` | Dải nền mực tối cuối trang chủ (Dark-Ink Combo Band) |
| `--shadow-book` | `0 24px 48px rgba(17,19,24,0.16), 0 4px 12px rgba(17,19,24,0.08)` | `0 24px 52px rgba(0,0,0,0.55)` | Bóng đổ sách nổi 3D |

### 1.3. Biến Phòng đọc (`--book-*` — Tách biệt tuyệt đối)
- `[data-book-theme="giay"]`: `--book-bg: #F7F2E6`, `--book-text: #2A231A`, `--book-muted: #6A5D49`, `--book-line: #D8CCB0`, `--book-accent: #8A2A1F`
- `[data-book-theme="sepia"]`: `--book-bg: #ECDCBC`, `--book-text: #2E2216`, `--book-muted: #6E5940`, `--book-line: #D2BC96`, `--book-accent: #7C2D12`
- `[data-book-theme="dem"]`: `--book-bg: #17140F`, `--book-text: #DDD3C0`, `--book-muted: #9F927C`, `--book-line: #362E22`, `--book-accent: #E08B72`

---

## 2. 8 Nguyên lý & Quy tắc Cứng khi Thi công `Editorial Spark`

1. **Tách tuyệt đối 4 Route Groups**:
   - `(store)` (7 trang): có `StoreHeader` (Sticky Topbar + Mobile Hamburger Drawer `≤ 900px`) và `StoreFooter`.
   - `(checkout)` (3 trang): ẩn hoàn toàn `StoreHeader` và `StoreFooter`; chỉ dùng header tối giản (`← Quay lại cửa hàng`).
   - `(reader)` (1 trang): ẩn hoàn toàn `StoreHeader` và `StoreFooter`; chỉ dùng `ReaderToolbar` (`52px`) và hệ biến `--book-*`.
   - `admin` (5 trang): ẩn `StoreHeader` và `StoreFooter`; dùng `AdminHeader` / thanh điều hướng Admin riêng.
2. **Thống nhất Primary CTA**: Mọi nút hành động chính trên toàn bộ 16 trang dùng duy nhất `--store-accent` (`#9F2B20` Light / `#E08B72` Dark), không pha màu tím/xanh lá/cam làm nút chính.
3. **Nhịp điệu Trang chủ chuẩn `Editorial Spark`**:
   - **Monumental Hero 2 cột**: Trái là tuyên ngôn biên tập (`EB Garamond`) + CTA kép + chỉ mục Series; Phải là tác phẩm tiêu điểm `17:24` đặt nổi trên sân khấu.
   - **Phòng thí nghiệm Toán học tương tác**: Đồ thị Euler cánh bướm **5 đỉnh, 6 cạnh** (bậc chẵn `2, 2, 4, 2, 2`) cho phép đi hết 6 cạnh quay về điểm xuất phát.
   - **Open-Book Spread**: Hai trang sách mở đôi mô phỏng trải nghiệm đọc + gợi ý 2 tầng trước khi mua.
   - **Dark-Ink Combo Band (`#111520`)**: Dải nền mực tối trình diễn bộ bìa `17:24` xếp quạt cho gói Combo.
4. **Typography chuẩn mực, cấm `small-caps`**: Chỉ dùng `EB Garamond` (hiển thị & ruột sách), `Be Vietnam Pro` (UI), `STIX Two Math` (công thức) và `JetBrains Mono` (mã đơn `FDxxxxxx`, số liệu kỹ thuật). Tuyệt đối không dùng `font-variant: small-caps`.
5. **Tỷ lệ bìa `17:24` (`aspect-[17/24]`)**: Bắt buộc đồng nhất trên mọi thẻ sách và trang chi tiết; bản thương mại phải dùng ảnh thiết kế riêng (`1020×1440 px`, `.webp`), tuyệt đối không tự sinh bìa bằng code.
6. **Không chuỗi LaTeX `$` thô**: Mọi công thức trong giao diện cửa hàng và trình đọc phải được render bằng KaTeX hoặc HTML/Unicode sạch; tuyệt đối `0` ký tự `$...$` thô xuất hiện trên DOM.
7. **Mobile-first `375px` không tràn ngang**: `scrollWidth <= 375px`; `/books/[slug]` có `StickyBuyBar` trên Mobile; `/admin/orders` có thẻ đơn hàng Mobile-first và Modal xác nhận 2 bước.
8. **Không biến thành sàn TMĐT ồn ào**: Cấm badge nhấp nháy, cấm popup giả, cấm đồng hồ đếm ngược khuyến mãi giả (chỉ hiển thị đồng hồ đếm ngược 24h thật của đơn VietQR trên `/checkout/[orderId]`).

---

## 3. Hệ thống Kiểm thử Tuân thủ Phong cách 3 Lớp

Để đảm bảo mã nguồn `src/` từ M0 đến M5 không bao giờ đi chệch khỏi `Editorial Spark`, dự án áp dụng **3 lớp kiểm thử bắt buộc**:

### Lớp A — Static Style Gate (`scripts/verify-editorial-spark.mjs` → `npm run test:style`)
Khởi tạo từ **M0** và chạy trong mọi lần kiểm định mốc:
1. Kiểm tra `src/app/globals.css` chứa đủ toàn bộ biến `--store-*`, `--s1..--s4`, `--sem-*`, `--spread-*`, `--ink-band`, và `--book-*` với đúng mã hex chuẩn tại Mục 1.
2. Quét `src/**/*.css` và `src/**/*.tsx`: **thất bại ngay** nếu phát hiện `small-caps`.
3. Quét `src/**/*.tsx`: cảnh báo/chặn nếu có chuỗi `$...$` thô trong JSX text (trừ biểu thức code/tiền tệ đã thoát).
4. Kiểm tra component bìa sách (`BookCover`) giữ đúng `aspect-[17/24]` hoặc `aspect-ratio: 17 / 24`.

### Lớp B — Vitest Style & Route-Group Compliance Tests (`tests/style-compliance.test.ts`)
Xây dựng từ **M2** và mở rộng qua **M3–M4**:
1. Kiểm tra Layout từng Route Group: render/kiểm tra cấu trúc `(checkout)`, `(reader)`, `admin` xác nhận **không** chứa `StoreHeader` và `StoreFooter`.
2. Kiểm tra tách biệt Dual Theme: thay đổi `--store-*` (`data-store-theme`) không làm thay đổi biến `--book-*` (`data-book-theme`).
3. Kiểm tra dữ liệu trang chi tiết sách: có đầy đủ `<details>` mục lục 3 tầng phân tách bài Đọc thử vs bài Khóa, có `StickyBuyBar` cho Mobile.
4. Kiểm tra thuật toán/logic tương tác trang chủ (nếu có module đồ thị Euler 5 đỉnh 6 cạnh): kiểm chứng bậc đỉnh chẵn và chu trình Euler hợp lệ.

### Lớp C — Visual Gate 12 Điểm & Responsive Audit
Chạy trước khi nghiệm thu **M2, M3, M4, M5** theo [02-visual-review-rubric.md](./02-visual-review-rubric.md):
- Mở trực tiếp trên trình duyệt ở **Desktop `1280px`** và **Mobile `375px`** (cả Light & Dark Mode).
- Kiểm tra `0` lỗi Console, `scrollWidth <= innerWidth`, kiểm tra `document.fonts.ready`, tương phản WCAG AA trên mọi badge và nút.
