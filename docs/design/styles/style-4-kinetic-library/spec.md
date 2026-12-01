# Đặc tả Phong cách `style-4-kinetic-library` — *Thư viện Động (Kinetic Library)*

> **Triết lý**: *Read.cv × Linear × Taschen* — Một thư viện chuyên khảo Toán học hiện đại hoạt động như **xưởng nghiên cứu số (Digital Reading Studio)**. Thay vì thanh điều hướng ngang truyền thống, toàn bộ cửa hàng vận hành trên trục **Thanh điều hướng trái cố định (`Fixed Left Library Rail 248px`)**, sân khấu **Exhibition Spread 2 cột rộng thoáng**, Trình khám phá Chứng minh 2 tầng gợi ý, và phòng thí nghiệm đồ thị phẳng tương tác trực tiếp.

---

## 1. Đối chiếu Khác biệt 4 Trục với `style-bc-editorial-spark`

| Trục thiết kế | `style-bc-editorial-spark` | `style-4-kinetic-library` (Phong cách mới 100%) |
|---|---|---|
| **1. Bố cục & Điều hướng** | Top Horizontal Navbar + Monumental Hero 2 cột (chữ trái, sách phải) | **Fixed Left Library Rail (`248px`)** cho `(store)` (Mobile `≤ 900px`: Topbar hiển thị tên trang + Drawer) + **Exhibition Spread 2 cột rộng thoáng** (Trái: Luận điểm, CTA & Chỉ mục 4 Series · Phải: Sân khấu trưng bày bìa `17:24` nổi bật) |
| **2. Thế giới màu sắc** | Kem giấy ấm `#F6F3EB` + Đỏ thẫm `#96281B` | **Phấn phòng tranh mát `#F3F5F7` / `#FFFFFF`**, chữ `#0B1917`, CTA thống nhất **Ngọc Lục Bảo `#0F766E`** + điểm nhấn phụ **Cobalt `#2563EB`** (Dark Mode: `#080D0C` / `#101917` / `#14B8A6`) |
| **3. Nhịp trang & Typography** | Dải nội dung dàn trang tạp chí, bo góc cổ điển `4px`, tách dải Dark-Ink Combo | Vỏ thư viện chuyên khảo `1px` hairline grid, đánh số chỉ mục `01–04`, bo góc studio `12px`, `tabular-nums`, vẫn giữ chuẩn `EB Garamond` + `Be Vietnam Pro` + `STIX Two Math` (không `small-caps`) |
| **4. Tương tác Toán học** | Đồ thị Euler cánh bướm (5 đỉnh, 6 cạnh) | **Thử thách Tô 4 Màu Đồ thị Phẳng Bánh xe `W₅`** (6 đỉnh `v₀..v₅`, 10 cạnh phẳng 100%, sắc số `χ(W₅) = 4`) + Trình khám phá Chứng minh 2 tầng gợi ý |

---

## 2. Hệ thống Token Màu sắc (Độc lập `--store-*` và `--book-*`)

### 2.1. Cửa hàng & Quản trị (`--store-*`)
| Token | Light Mode | Dark Mode | Vai trò |
|---|---|---|---|
| `--store-bg` | `#F3F5F7` | `#080D0C` | Nền không gian chính |
| `--store-surface` | `#FFFFFF` | `#101917` | Thẻ, Left Rail, Bảng |
| `--store-surface-alt` | `#E8EEF2` | `#162421` | Vùng nhấn nhẹ, Hover |
| `--store-border` | `#D5DEE5` | `#223632` | Đường viền `1px` hairline |
| `--store-ink` | `#0B1917` | `#ECF5F3` | Chữ chính (tương phản > 12:1) |
| `--store-muted` | `#475A57` | `#96ABA7` | Chữ phụ, chú thích (WCAG AA ≥ 4.5:1) |
| `--store-primary` | `#0F766E` | `#14B8A6` | **CTA chính duy nhất toàn hệ thống** |
| `--store-primary-ink` | `#FFFFFF` | `#042F2E` | Chữ trên nút CTA chính |
| `--store-accent` | `#2563EB` | `#60A5FA` | Điểm nhấn phụ / Liên kết học thuật |
| `--store-danger` | `#BE123C` | `#FB7185` | Cảnh báo / Xung đột cạnh đồ thị |
| `--store-warn` | `#B45309` | `#FBBF24` | Chờ xử lý / Đã báo CK |

### 2.2. Trình đọc (`--book-*` — tách biệt hoàn toàn)
- `giay`: nền `#FAF9F5`, chữ `#181A18`, nhấn `#0F766E`
- `sepia`: nền `#F2E7D3`, chữ `#2E2216`, nhấn `#8C4A1C`
- `dem`: nền `#0F1413`, chữ `#DFEAE7`, nhấn `#2DD4BF`

---

## 3. Kiến trúc 4 Route Groups & Quy tắc Phủ 16/16 Trang

1. **`(store)` — 7 trang** (`screen-home`, `screen-books`, `screen-book-detail`, `screen-combos`, `screen-combo-detail`, `screen-library`, `screen-legal`):
   - Dùng **Fixed Left Library Rail (`248px`)** trên Desktop (`> 900px`) và **Mobile Topbar + Slide-out Drawer** trên `≤ 900px`.
   - Active Nav luôn tô sáng đúng mục đang xem; mọi trang con có **Breadcrumb**.
2. **`(checkout)` — 3 trang** (`screen-login`, `screen-register`, `screen-checkout`):
   - **Ẩn hoàn toàn** Left Rail và Footer cửa hàng; chỉ hiển thị header tối giản (`FastDocs` + nút `← Quay lại cửa hàng` + nút Đổi Sáng/Tối).
   - `screen-checkout`: VietQR SVG, mã đơn `FD8K3M9Q`, nút sao chép có toast, **đồng hồ đếm ngược 24h chạy thật (`setInterval`)**, nút "Tôi đã chuyển khoản", ghi chú 3 hàng rào chống gian lận, SLA `07:30–22:30`.
3. **`(reader)` — 1 trang** (`screen-reader`):
   - **Ẩn hoàn toàn** Left Rail và Footer; chỉ có `ReaderToolbar` cao `52px` (chuyển theme `giay`/`sepia`/`dem`, cỡ chữ `A-`/`A+`, mở mục lục drawer, thoát về chi tiết sách).
   - Ruột bài học theo chuẩn `co-dien`: Định lý, Ví dụ minh họa, **2 tầng gợi ý (`<details>`)**, Watermark mờ, chặn bôi đen chọn chữ trên vùng bài trả phí (trừ nút/input tương tác).
4. **`admin` — 5 trang** (`screen-admin-dashboard`, `screen-admin-orders`, `screen-admin-books`, `screen-admin-combos`, `screen-admin-entitlements`):
   - **Ẩn** Store Left Rail; dùng **Admin Left Rail riêng biệt (`220px`)** (thu gọn thành thanh tab cuộn ngang trên mobile).
   - `screen-admin-orders` có **4 tab lọc hoạt động thật** (`Tất cả`, `Đã báo CK`, `Chờ CK`, `Đã duyệt`) + **Modal xác nhận 2 bước** khi Duyệt đơn / Từ chối.

---

## 4. Đặc tả Toán học cho Thử thách Đồ thị Phẳng `W₅`

- **Cấu trúc đồ thị Bánh xe `W₅`**:
  - 6 đỉnh: tâm `v₀` ở giữa `(200, 145)` nối với chu trình 5 đỉnh ngoài `v₁..v₅` trên ngũ giác đều bán kính `100px`.
  - 10 cạnh: 5 cạnh nan hoa `(v₀, v₁)..(v₀, v₅)` và 5 cạnh vành ngoài `(v₁, v₂), (v₂, v₃), (v₃, v₄), (v₄, v₅), (v₅, v₁)`.
  - Hoàn toàn phẳng (0 giao điểm cạnh).
- **Tính chất sắc số**:
  - Vành ngoài `C₅` là chu trình lẻ nên cần đúng `3` màu (`χ(C₅) = 3`).
  - Đỉnh tâm `v₀` kề với cả 5 đỉnh của `C₅`, nên `v₀` bắt buộc phải dùng màu thứ `4`.
  - Do đó sắc số chính xác là **`χ(W₅) = 4`** — minh họa trực quan hoàn hảo cho Định lý 4 Màu trên đồ thị phẳng.
- **Tương tác**: Chọn 1 trong 4 màu (Ngọc, Cobalt, Hổ phách, Tím) hoặc bật **Chế độ Thử 3 màu** (khóa màu thứ 4) → click từng đỉnh để tô (click lại màu đang chọn để bỏ tô) → kiểm tra tức thì mọi cạnh `(u, v)` có `color[u] === color[v]` để tô đỏ cảnh báo và chỉ đích danh cặp đỉnh xung đột; cung cấp nút `Gợi ý định lý`, `Tô mẫu hợp lệ`, và `Đặt lại`.

---

## 5. Hợp đồng Kiểm định Pass/Fail (Compliance Contract)

| Tiêu chí | Ngưỡng Pass bắt buộc | Cách kiểm tra |
|---|---|---|
| Phủ trang v1 | Đủ `16/16` screen IDs | Script kiểm tra DOM / Dev Switcher |
| Tách Route Groups | `(checkout)`, `(reader)`, `admin` không chứa Store Left Rail & Store Footer | Inspect `data-route-group` trên `<body>` |
| Chuỗi LaTeX thô | `0` ký tự `$...$` thô trong HTML hiển thị | Regex audit toàn file `demo.html` |
| Tỷ lệ bìa sách | `aspect-ratio: 17 / 24` đồng nhất (kèm SVG riêng từng Series cho demo) | Computed Style `aspectRatio` |
| Màu sắc độc lập | Không dùng `#F6F3EB` hay `#96281B`; Primary CTA thống nhất `#0F766E` / `#14B8A6` | Kiểm tra CSS `:root` & `[data-theme="dark"]` |
| Tương phản WCAG AA | Mọi chữ & badge Sáng/Tối đạt tỷ lệ ≥ `4.5:1` | Kiểm tra tương phản Light & Dark |
| Mobile `375px` | Không tràn ngang (`scrollWidth <= 375px`), mở được Mobile Drawer & StickyBuyBar | DevTools Responsive `375×812` |
| JS tương tác thật | `W₅` 4-coloring, `setInterval` countdown, `<details>` TOC, 4 tab & Modal Admin chạy 0 lỗi Console | Console + Click test từng luồng |
