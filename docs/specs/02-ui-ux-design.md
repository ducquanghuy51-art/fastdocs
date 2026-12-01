# Tài liệu 02: Thiết kế UI/UX & Design System (`FastDocs`)

Cập nhật ngày 01/12/2026 — Phiên bản v1.0.  
Thuộc bộ hồ sơ thiết kế ứng dụng web bán sách **FastDocs** (`d:\1. App bán sách`), kế thừa định vị từ [01-product-prd.md](./01-product-prd.md) và quy chuẩn trình đọc `co-dien` của `mdx-book`.

---

## 1. Triết lý thẩm mỹ, Hình mẫu tham chiếu & Quy tắc Nên / Không nên

### 1.1. Chiến lược tách biệt hai không gian (Dual-Space Contrast)
Thay vì dùng một nền giấy vàng đồng nhất cho toàn bộ website, `FastDocs` tách rõ **hai không gian thị giác độc lập** nhưng gắn kết bằng chung màu nhấn **Đỏ Son**, màu phụ **Xanh Trầm** và phông tiêu đề **`EB Garamond`**:

1. **Không gian Cửa hàng & Quản trị (`--store-*` — Đã chốt `Editorial Spark`)**:
   - Nền giấy sáng ấm (`#F7F5EF` / `#FFFFFF`) hoặc đêm xanh sâu (`#0B0E14` / `#131822`) với độ tương phản cao (chi tiết quy chuẩn khóa tại [03-editorial-spark-governance.md](../design/03-editorial-spark-governance.md)).
   - Mục tiêu: giúp **ảnh bìa sách thiết kế riêng nổi bật tuyệt đối**, bảng giá và thông số định lượng dễ quét nhanh trên cả điện thoại lẫn máy tính.
   - Hỗ trợ nút chuyển **Sáng / Tối** ngay trên thanh điều hướng.
2. **Không gian Trình đọc (`--book-*`)**:
   - Khi người dùng bấm *Đọc thử* hoặc *Đọc tiếp* vào `/read/...`, giao diện chuyển hẳn sang bảng màu sách in cổ điển **`co-dien`** (`giay` `#f7f2e6`, `sepia` `#ecdcbc`, `dem` `#17140f`) — tạo cảm giác tâm lý *"bước vào phòng đọc yên tĩnh"* và không bị ảnh hưởng bởi chế độ sáng/tối của cửa hàng.

### 1.2. Hình mẫu tham chiếu & Định hướng `Editorial Spark` (Đã chốt chính thức)
- **Tạp chí & Nhà xuất bản táo bạo (B — *Stripe Press, The Pudding, Monocle*)**: Display Typography `EB Garamond` cỡ lớn (`52–64px`) phối chữ nghiêng giàu cảm xúc, bố cục Monumental Hero 2 cột, Open-Book Spread và Dark-Ink Combo Band (`#111520`).
- **EdTech Tươi sáng & Tương tác (C — *Brilliant.org, Notion*)**: Nền sáng ấm trong trẻo, mã hóa **4 màu học thuật sinh động theo Series** (Tổ hợp Cobalt `#1E40AF`, Hình học Cam đất `#C26A1B`, Số học Lục bảo `#0D7A56`, Giải tích Tím `#6B3FA0`), kèm đồ thị Euler cánh bướm 5 đỉnh 6 cạnh tương tác trực tiếp ngay trang chủ.
- **Apple Books & Linear** *(Tủ sách & Thanh toán)*: Tủ sách tối giản ưu tiên nút **Đọc tiếp**; trang thanh toán VietQR thiết kế **không gây xao nhãng**.

### 1.3. Quy tắc Nên / Không nên

| NÊN làm | KHÔNG NÊN làm |
|---|---|
| Dùng **Đỏ Son (`#9F2B20` / `#E08B72`)** cho hành động chính duy nhất (*Mua ngay*) và **Cobalt (`#1E40AF` / `#60A5FA`)** cho hành động phụ (*Đọc thử*). | Không làm kiểu sàn TMĐT ồn ào (nhãn "HOT / SALE -80%" nhấp nháy, đồng hồ đếm ngược giả tạo, popup "Vừa có người mua"). |
| Đánh dấu tinh tế 1 gói đề xuất trên bảng giá (viền đỏ son mảnh + nhãn *"Phổ biến nhất"* cho gói 90 ngày). | Không dùng thẻ bo góc quá tròn (`rounded-2xl`/`3xl`), bóng đổ nặng hay nền gradient sặc sỡ; giữ bo góc sắc gọn `4px–6px` và viền mảnh `1px`. |
| Chia trang sách thành các khối dễ quét: *Thông số nhanh → Ai nên học → Mục lục đọc thử → Bảng giá*. | Không để mô tả sách thành một khối văn bản dài đặc chữ. |
| Dùng chữ số thẳng cột (`tabular-nums`) cho mọi giá tiền, mã đơn, thời lượng. | Không dùng nhãn dạng viên thuốc (pill) sặc sỡ rải khắp nơi; giữ nhãn chữ hoa gọn gàng hoặc thẻ viền mảnh. |

---

## 2. Hệ thống màu sắc (Dual Theme Design Tokens — `Editorial Spark`)

### 2.1. Bảng biến Cửa hàng & Quản trị (`--store-*`)

| Token | Light Mode (Mặc định) | Dark Mode | Mục đích sử dụng |
|---|---|---|---|
| `--store-bg` | `#F7F5EF` | `#0B0E14` | Nền trang chính (Giấy sáng ấm / Đêm xanh sâu) |
| `--store-surface` | `#FFFFFF` | `#131822` | Nền thẻ sách, khung bảng giá, modal, bảng admin |
| `--store-surface-subtle` | `#EEEAE0` | `#1B2230` | Nền khối thông số, hover hàng bảng, thanh công cụ |
| `--store-text` | `#111318` | `#F3F1EC` | Chữ chính, tiêu đề |
| `--store-muted` | `#525866` | `#94A3B8` | Chữ phụ, mô tả, metadata |
| `--store-border` | `#DFDAD0` | `#252E3F` | Đường kẻ `1px`, viền thẻ, vạch ngăn |
| `--store-accent` | `#9F2B20` | `#E08B72` | Nút chính (*Mua ngay*), gói đang chọn, liên kết nhấn |
| `--store-on-accent` | `#FFF9F2` | `#18100C` | Chữ trên nền `--store-accent` |
| `--store-secondary` | `#1E40AF` | `#60A5FA` | Hành động phụ (*Đọc thử*), điểm nhấn kỹ thuật |
| `--s1` .. `--s4` | `#1E40AF` / `#C26A1B` / `#0D7A56` / `#6B3FA0` | `#60A5FA` / `#FB923C` / `#34D399` / `#C084FC` | Mã hóa 4 Series sách học thuật |
| `--ink-band` | `#111520` | `#07090E` | Dải nền mực tối Dark-Ink Combo Band |

### 2.2. Bảng biến Trình đọc (`--book-*` — Khớp chuẩn `co-dien`)
Hoạt động độc lập bên trong `/read/[bookSlug]/[lessonSlug]`, lưu tùy chọn riêng của người đọc:

| Token | `giay` (Mặc định) | `sepia` | `dem` |
|---|---|---|---|
| `--book-bg` | `#F7F2E6` | `#ECDCBC` | `#17140F` |
| `--book-text` | `#2A231A` | `#33261A` | `#DDD3C0` |
| `--book-muted` | `#6A5D49` | `#5F4A31` | `#A39780` |
| `--book-line` | `#D8CCB0` | `#C9AE80` | `#3D3527` |
| `--book-accent` | `#8A2A1F` | `#7A2418` | `#E08B72` |
| `--book-accent-2` | `#2F5560` | `#244A54` | `#8FBDC4` |
| `--book-on-accent` | `#FFF8EC` | `#FBEFD6` | `#1B130C` |
| `--book-code-bg` | `#EFE7D4` | `#E3D0AA` | `#211C14` |

### 2.3. Màu ngữ nghĩa (Semantic Colors)

| Trạng thái | Light Mode (Chữ / Nền nhẹ) | Dark Mode (Chữ / Nền nhẹ) | Dùng cho |
|---|---|---|---|
| **Thành công (`--sem-ok-*`)** | `#14532D` / `#DCFCE7` | `#86EFAC` / `#12291C` | Đơn `confirmed`, quyền đang hoạt động |
| **Cảnh báo (`--sem-warn-*`)** | `#78350F` / `#FEF3C7` | `#FCD34D` / `#2B200D` | Đơn `reported_paid`, sách sắp hết hạn ($\le 7$ ngày) |
| **Lỗi / Thu hồi (`--sem-err-*`)** | `#7F1D1D` / `#FEE2E2` | `#FCA5A5` / `#2D1414` | Lỗi form, đơn `cancelled`/`expired`, hết hạn, bị đá thiết bị |
| **Đọc thử** | `#1E40AF` / `#DBEAFE` | `#60A5FA` / `#1E293B` | Nhãn *Đọc thử* trên mục lục |

---

## 3. Hệ thống kiểu chữ (Typography), Khoảng cách & Breakpoints

### 3.1. Cặp phông chữ (Editorial Pair)
Tự lưu trữ font (hoặc `next/font/google` tối ưu subset tiếng Việt) để không giật font khi tải:
1. **`EB Garamond`** *(Có chân — Học thuật)*: Dùng cho tên thương hiệu, tiêu đề sách (`h1`, `h2`), tiêu đề trang lớn và **toàn bộ nội dung bài đọc** trong `/read`.
   - *Quy tắc bắt buộc từ `co-dien`*: **không dùng `small-caps`** (thiếu glyph dấu tiếng Việt); phân cấp nhãn ngắn bằng chữ hoa thường có `letter-spacing: 0.08em`.
2. **`Be Vietnam Pro`** *(Không chân — UI & Số liệu)*: Dùng cho thanh điều hướng, nút bấm, bộ lọc, bảng giá (`font-variant-numeric: tabular-nums`), form đăng nhập/checkout và toàn bộ `/admin`.
3. **`STIX Two Math`**: Phông công thức toán học bên trong trình đọc.

### 3.2. Thang chữ (Type Scale) & Quy chuẩn khung

| Thành phần | Desktop | Mobile | Phông chữ |
|---|---|---|---|
| Tiêu đề Hero / Trang chi tiết sách (`h1`) | `36px–44px` / `1.2` | `28px–32px` / `1.25` | `EB Garamond` (400/500) |
| Tiêu đề mục (`h2`) | `24px–28px` / `1.3` | `20px–22px` / `1.3` | `EB Garamond` (500) |
| Tiêu đề thẻ sách | `18px–20px` / `1.35` | `16px` / `1.35` | `EB Garamond` (500) |
| UI thân bài, mô tả, nút, form | `15px–16px` / `1.6` | `14px–15px` / `1.55` | `Be Vietnam Pro` |
| Giá tiền nổi bật | `24px–28px` (`tabular-nums`) | `20px–24px` | `Be Vietnam Pro` (600) |
| Nhãn phụ, metadata, badge | `12px–13px` | `12px` | `Be Vietnam Pro` |
| Thân bài trong Trình đọc (`/read`) | `21px` mặc định (`18–24px`) / `1.65` | `18px` mặc định (`16–22px`) / `1.65` | `EB Garamond` |

- **Bo góc (Radius)**: `4px` cho nút, ô nhập, badge; `6px` cho thẻ và hộp thoại.
- **Độ rộng khung chứa Cửa hàng**: `max-w-[1200px]`, padding ngang `16px` (Mobile) và `24px–32px` (Desktop).
- **Breakpoints**: Mobile `< 768px` · Tablet `768px – 1023px` · Desktop `≥ 1024px`.

---

## 4. Quy chuẩn Ảnh Bìa Sách & Combo (Không tự sinh)

Bìa sách là điểm chạm thương hiệu đầu tiên quyết định tỷ lệ bấm xem và niềm tin của phụ huynh/giáo viên. **Tuyệt đối không dùng cơ chế tự sinh bìa bằng code cho bản thương mại.**

| Thuộc tính | Quy chuẩn bắt buộc |
|---|---|
| **Tỷ lệ khung hình** | **`17 : 24`** (khớp khổ SGK Việt Nam `17 × 24 cm` và chuẩn ISO `1 : √2`, giữ sự cân bằng giữa dáng sách học thuật thanh thoát và bề ngang đủ rộng cho tiêu đề tiếng Việt dài). CSS: `aspect-[17/24]`. |
| **Kích thước file nguồn** | Khuyến nghị **`1020 × 1440 px`** (tối thiểu `850 × 1200 px`), độ phân giải sắc nét cho màn hình Retina 2x. |
| **Định dạng & Dung lượng** | Xuất `.webp` (chất lượng 82–88%), dung lượng mục tiêu **`< 150 KB` / ảnh**. |
| **Trình bày khung bìa (`BookCover`)** | `object-cover`, bo góc phải `4px` / góc trái `2px`, viền mảnh `1px solid var(--store-border)`, thêm dải nếp gáy mờ tinh tế `6px` bên mép trái để tạo chiều sâu cuốn sách thật. |
| **Bìa sách `coming_soon`** | Dùng ảnh bìa thiết kế riêng ở độ sắc nét đầy đủ (hoặc giảm nhẹ độ bão hòa), gắn dải nhãn góc trên *"Sắp ra mắt"*. |
| **Bìa Combo** | Ưu tiên ảnh bìa thiết kế riêng của Combo (tỷ lệ `17:24`). Nếu một Combo mới tạo chưa kịp thiết kế bìa riêng, hiển thị **bố cục xếp lớp 2–3 ảnh bìa thật** của các cuốn sách thành phần nằm gọn trong khung `17:24`. |

> *Ghi chú giai đoạn Mock trên máy*: Trước khi có bộ ảnh bìa thiết kế riêng cho 10 cuốn, chỉ dùng khung mẫu giữ chỗ đúng tỷ lệ `17:24` để kiểm tra lưới hiển thị và CLS (`0.00`), không coi là tài sản đồ họa chính thức.

---

## 5. Wireframe bố cục Desktop & Mobile cho các màn hình trọng yếu

### 5.1. Trang chủ (`/`) & Danh mục (`/books`, `/combos`)

**Header tối giản (Sticky nhẹ, cao `64px`)**:
```text
Desktop: [ Logo FastDocs ]    [ Sách lẻ ]  [ Combo ]  [ Tủ sách ]      [ ☀/🌙 ] [ Đăng nhập / Tài khoản ]
Mobile : [ ≡ ]  [ Logo FastDocs ]                                               [ ☀/🌙 ] [ Tủ sách / Đăng nhập ]
```
*(Trên Mobile, nút ≡ mở Drawer chứa Sách lẻ, Combo, Tài khoản và link Zalo/Fanpage.)*

**Lưới Danh mục Sách (`/books`)**:
- Bộ lọc 1 hàng gọn: `[ Tất cả môn | Toán | Lý | Hóa | Sinh | Tin ]` + `[ Cấp độ / Kỳ thi ]` + ô tìm tên sách.
- Lưới hiển thị: **Desktop 4 cột** · **Tablet 3 cột** · **Mobile 2 cột** (khoảng cách `16px` mobile / `24px` desktop).
- Cấu trúc mỗi `BookCard`:
  ```text
  ┌─────────────────────┐
  │                     │
  │   Ảnh bìa 17 : 24   │  ← Gắn nhãn "Sắp ra mắt" nếu coming_soon
  │                     │
  ├─────────────────────┤
  │ TOÁN · OLYMPIC THPT │  ← Nhãn phụ 12px uppercase
  │ Lý thuyết Đồ thị    │  ← EB Garamond, tối đa 2 dòng
  │ ứng dụng...         │
  │ 8 chương · 66 bài   │  ← Thông số định lượng rút gọn
  │ Từ 99.000 đ         │  ← Be Vietnam Pro (600, tabular-nums)
  └─────────────────────┘
  ```

### 5.2. Trang Chi tiết Sách (`/books/[slug]`)

**Desktop (2 cột: Trái 65% — Phải 35% sticky)**:
```text
┌─────────────────────────────────────────────┬──────────────────────────────────┐
│ [Bìa 17:24]  TOÁN · OLYMPIC THPT            │ CHỌN GÓI THỜI HẠN                │
│              Lý thuyết Đồ thị ứng dụng...   │ ( ) 30 ngày           99.000 đ   │
│              Ấn bản 1.0.0 · HSG/VMO         │ (•) 90 ngày [Phổ biến]179.000 đ  │
│              [ Đọc thử Chương 1 miễn phí ]  │ ( ) Trọn đời         390.000 đ   │
│─────────────────────────────────────────────│                                  │
│ THÔNG SỐ ĐỊNH LƯỢNG                         │ [         MUA NGAY             ] │
│ 8 chương | 16 bài lý thuyết | 66 bài tập    │ Duyệt đơn 5–15p (07:30–22:30)    │
│ 9 hình SVG | 3 mô phỏng tương tác           │──────────────────────────────────│
│─────────────────────────────────────────────│ TIẾT KIỆM HƠN VỚI COMBO          │
│ ĐỐI TƯỢNG & KIẾN THỨC ĐẦU VÀO               │ Combo Tổ hợp & Đồ thị (3 cuốn)   │
│ ...                                         │ Chỉ 450.000 đ → Xem Combo        │
│─────────────────────────────────────────────│──────────────────────────────────│
│ MỤC LỤC CHI TIẾT (3 TẦNG)                   │ Cần tư vấn? [Zalo] [Fanpage FB]  │
│  ▾ Phần mở đầu (3 bài)          [Đọc thử]   │                                  │
│  ▾ Chương 1: Đường đi Euler     [Đọc thử]   │                                  │
│  ▸ Chương 2: Chu trình Hamilton [Khóa]      │                                  │
│  ...                                        │                                  │
│  ▸ Phần nâng cao & Đề luyện     [Khóa]      │                                  │
└─────────────────────────────────────────────┴──────────────────────────────────┘
```

**Mobile (1 cột dọc + Sticky Bottom Bar)**:
- Thứ tự từ trên xuống: Bìa sách + Tiêu đề → Nút *Đọc thử Chương 1* → Khối chọn gói thời hạn → Thông số định lượng → Đối tượng & Đầu vào → Mục lục 3 tầng → Gợi ý Combo.
- **Sticky Bottom Bar (bám đáy màn hình mobile)**:
  ```text
  ┌──────────────────────────────────────────────┐
  │ 90 ngày · 179.000 đ   [ Đọc thử ] [ Mua ngay ]│
  └──────────────────────────────────────────────┘
  ```

### 5.3. Trang Thanh toán VietQR (`/checkout/[orderId]`)
Thiết kế **Distraction-free** (chỉ giữ Logo + nút *← Quay lại*):
```text
Desktop (2 cột cân đối) / Mobile (Xếp dọc đưa QR lên đầu):
┌───────────────────────────┐  ┌─────────────────────────────────────┐
│    QUÉT MÃ VIETQR         │  │ THÔNG TIN CHUYỂN KHOẢN              │
│   ┌───────────────────┐   │  │ Đơn hàng: #BK7A9M2                  │
│   │                   │   │  │ Sản phẩm: Lý thuyết Đồ thị (90 ngày)│
│   │    [ Ảnh QR ]     │   │  │ Số tiền : 179.000 đ        [Copy]   │
│   │                   │   │  │ Ngân hàng: MB Bank                  │
│   └───────────────────┘   │  │ Số TK   : 0123456789       [Copy]   │
│   [ Tải ảnh mã QR ]       │  │ Nội dung: BK7A9M2          [Copy]   │
│   (Gửi người thân CK hộ)  │  │─────────────────────────────────────│
│                           │  │ Ghi chú người chuyển (tùy chọn):    │
│   Hết hạn đơn sau: 23:45  │  │ [ Tên chủ TK / 4 số cuối STK...   ] │
│                           │  │ [     TÔI ĐÃ CHUYỂN KHOẢN         ] │
│                           │  │ Duyệt trong 5–15p (07:30–22:30)     │
│                           │  │ Hỗ trợ nhanh: [Zalo] [Fanpage FB]   │
└───────────────────────────┘  └─────────────────────────────────────┘
```

### 5.4. Tủ sách của tôi (`/library`)
Gồm 3 tab rõ ràng: **`Sách của tôi`** · **`Lịch sử đơn hàng`** · **`Thiết bị (2/2)`**:
- **Tab Sách của tôi**: Lưới thẻ sách sở hữu (bìa `17:24` + tên sách + thanh tiến độ `%` + nhãn trạng thái thời hạn):
  - Còn hạn: *"Còn 42 ngày"* (hoặc *"Sở hữu trọn đời"*) + nút **[ Đọc tiếp ]** + link nhỏ *Gia hạn*.
  - Sắp hết hạn ($\le 7$ ngày): nhãn cảnh báo vàng hổ phách *"Còn 4 ngày"* + nút **[ Đọc tiếp ]** + nút **[ Gia hạn ngay ]**.
  - Đã hết hạn: giữ nguyên thẻ sách + *"Đã đọc 65% · Đã hết hạn"* + nút chính **[ Gia hạn để đọc tiếp ]**.
- **Tab Thiết bị**: Liệt kê tối đa 2 thiết bị đang hoạt động (`Chrome · Windows — Thiết bị này`, `Safari · iPhone — Hoạt động 2 giờ trước`) kèm nút **[ Đăng xuất thiết bị ]**.

### 5.5. Trình đọc (`/read/[bookSlug]/[lessonSlug]`) & Khung Paywall

**Thanh công cụ trình đọc (cao `52px`, tự ẩn khi cuộn xuống trên mobile, hiện lại khi chạm hoặc cuộn lên)**:
```text
[ ← Tủ sách ]  [ ≡ Mục lục ]     Chương 1 · Bài 1/4     [ A-  A+ ]  (Giấy)(Sepia)(Đêm)
```

**Vùng nội dung đọc**:
- Giữ chuẩn `co-dien`: cột đọc hẹp (~65–70 ký tự/dòng), ghi chú lề phải trên Desktop (`≥ 960px`), công thức `STIX Two Math` / KaTeX, cuối bài có nút `[ ← Bài trước ]` và `[ Bài tiếp theo → ]`.
- Với bài trả phí: lớp phủ **Watermark mờ** (`pointer-events: none`, `user-select: none`, opacity ~4–6%) hiển thị `email · #shortId` lặp thưa nhẹ, không che khuất công thức.

**Khung Paywall trong trình đọc (khi chạm bài khóa)**:
Dùng ngôn ngữ **vạch lề & kẻ đôi** của `co-dien` (không popup che màn hình):
```text
═══════════════════════════════════════════════════════════
CHƯƠNG II · ĐƯỜNG ĐI VÀ CHU TRÌNH HAMILTON (NỘI DUNG TRẢ PHÍ)
-----------------------------------------------------------
Bạn đã hoàn thành phần đọc thử miễn phí. Mở khóa toàn bộ 8 chương,
66 bài tập phân tầng kèm gợi ý 2 tầng và 3 mô phỏng tương tác.

  ( ) 30 ngày: 99.000 đ   (•) 90 ngày: 179.000 đ   ( ) Trọn đời: 390.000 đ

  [ MỞ KHÓA CUỐN SÁCH NÀY ]      hoặc xem Combo tiết kiệm hơn →
═══════════════════════════════════════════════════════════
```

### 5.6. Trang Quản trị (`/admin/orders`) — Mobile-first
Vì Admin thường mở link từ thông báo Telegram trên điện thoại để duyệt đơn trong 10 giây:
- **Bộ lọc tab trên cùng**: **`Chờ duyệt (reported_paid)`** (mặc định) · `Chờ CK (pending)` · `Đã duyệt` · `Đã hủy`.
- **Trên Mobile (dạng thẻ, nút chạm $\ge 44\text{px}$)**:
  ```text
  ┌─────────────────────────────────────────┐
  │ #BK7A9M2  [Copy]        ● Khách đã báo CK│
  │ 179.000 đ · Lý thuyết Đồ thị (90 ngày)  │
  │ Học viên: minh.nguyen@gmail.com         │
  │ Ghi chú : "Nguyen Van A - 4321"         │
  │ Báo lúc : 14:22 hôm nay                 │
  │ [     Xác nhận & Cấp quyền     ] [ Hủy ]│
  └─────────────────────────────────────────┘
  ```
- Bấm *Xác nhận & Cấp quyền* sẽ mở hộp thoại xác nhận nhanh (*"Cấp quyền 90 ngày cho minh.nguyen@gmail.com?"*) để chống chạm nhầm trên màn hình cảm ứng.
- Trên Desktop chuyển sang bảng nhiều cột gọn gàng để dễ tra soát hàng loạt.

---

## 6. Danh mục Trạng thái phụ (Edge UI States)

| Trạng thái | Nơi xuất hiện | Thiết kế hiển thị & Hành động tiếp theo |
|---|---|---|
| **Tủ sách trống** | `/library` | Khung trống trang nhã + thông điệp *"Tủ sách của bạn chưa có cuốn nào"* + 2 nút: **Khám phá danh mục** và **Đọc thử Chương 1 miễn phí**. |
| **Lọc không ra sách** | `/books` | Thông báo *"Không tìm thấy cuốn sách phù hợp bộ lọc"* + nút **Xóa bộ lọc**. |
| **Đơn chờ duyệt (`reported_paid`)** | `/checkout/[orderId]` | Đổi khối QR sang trạng thái *"Đã ghi nhận thông báo chuyển khoản"*, hiện SLA `5–15 phút (07:30–22:30)`, nút **Làm mới trạng thái** và link **Zalo/Fanpage**. |
| **Đơn quá hạn 24h (`expired`)** | `/checkout/[orderId]` | Ẩn mã QR cũ (tránh chuyển nhầm), thông báo *"Đơn hàng đã hết hạn sau 24 giờ"* + nút **Tạo đơn mới** và nhắc liên hệ Zalo nếu đã lỡ chuyển tiền. |
| **Bị đá do quá 2 thiết bị** | `/read/...`, `/library` | Thông báo rõ: *"Tài khoản đã đăng nhập trên thiết bị mới nên phiên này đã được đăng xuất (giới hạn tối đa 2 thiết bị)"* + nút **Đăng nhập lại**. |
| **Sách sắp hết hạn / hết hạn** | `/library` | Giữ nguyên thẻ sách + tiến độ đọc cũ; đổi màu nhãn thời hạn sang cảnh báo/hết hạn và đẩy nút **Gia hạn ngay** thành hành động chính. |
| **Đang tải (Loading)** | Toàn trang | Skeleton đúng tỷ lệ `17:24` cho lưới bìa sách để giữ `CLS = 0`; không dùng spinner quay giữa màn hình trắng. |
| **Lỗi mạng / API** | Checkout, Admin, Reader | Thông báo lỗi cụ thể bằng tiếng Việt + nút **Thử lại**, giữ nguyên dữ liệu người dùng vừa nhập (như ghi chú CK). |

---

## 7. Nguyên tắc Truy cập (Accessibility) & Hiệu năng thị giác

1. **Độ tương phản**: Tất cả cặp màu chữ/nền ở cả Storefront (Light/Dark) và Reader (`giay`/`sepia`/`dem`) đạt chuẩn tối thiểu **WCAG AA ($\ge 4.5:1$)** cho văn bản thường.
2. **Vùng chạm (Touch Target)**: Mọi nút bấm, tab, dòng mục lục trên Mobile có chiều cao tối thiểu **`44px`**.
3. **Điều hướng bàn phím**: Hỗ trợ `Tab` / `Shift+Tab`, trạng thái `focus-visible` rõ nét bằng viền màu `--store-accent` hoặc `--book-accent`; phím `Esc` đóng Drawer mục lục và hộp thoại xác nhận.
4. **Giảm chuyển động**: Tôn trọng `prefers-reduced-motion: reduce`; chuyển đổi theme và đóng/mở mục lục diễn ra mượt nhưng dưới `200ms`, không có hiệu ứng bay nhảy.
5. **Ổn định bố cục (CLS = 0)**: Mọi ảnh bìa khóa cứng `aspect-[17/24]`; thông báo trạng thái đơn hàng dành sẵn chiều cao tối thiểu.

---

## 8. Danh sách Component dùng chung cần xây dựng ở Frontend

Bảng ánh xạ dưới đây làm đầu vào trực tiếp cho **Tài liệu 03 (`docs/specs/03-frontend-architecture.md`)**:

| Component | Vai trò chính | Không gian |
|---|---|---|
| `StoreHeader` & `ThemeToggle` | Thanh điều hướng, Drawer mobile, chuyển Light/Dark cho Storefront | Storefront |
| `BookCover` | Khung ảnh bìa tỷ lệ chuẩn `17:24`, viền mảnh + nếp gáy mờ, hỗ trợ xếp lớp bìa Combo | Storefront |
| `BookCard` | Thẻ sách / combo trên Trang chủ & Danh mục (hỗ trợ `published` & `coming_soon`) | Storefront |
| `PlanSelector` & `StickyBuyBar` | Chọn gói thời hạn (30d / 90d / Trọn đời) + thanh mua bám đáy trên Mobile | Storefront |
| `TocTree` | Cây mục lục 3 tầng (`frontmatter`, `chapters -> lessons`, `backmatter`, `interactives`) gắn nhãn *Đọc thử* / *Khóa* | Storefront & Reader |
| `VietQrPanel` | Hiển thị mã QR VietQR, nút Copy, nút Tải ảnh QR, đồng hồ 24h, form báo đã chuyển khoản | Checkout |
| `ReaderShell` & `ReaderToolbar` | Khung trình đọc độc lập 3 chủ đề `giay`/`sepia`/`dem`, chỉnh cỡ chữ, Drawer mục lục | Reader |
| `ReaderPaywall` | Khung khóa bài học thiết kế theo phong cách `co-dien` khi chạm chương trả phí | Reader |
| `WatermarkOverlay` | Lớp phủ mờ email + mã rút gọn người đọc trên bài trả phí | Reader |
| `AdminOrderCard` | Thẻ/bảng duyệt đơn Mobile-first trong `/admin/orders` kèm hộp thoại xác nhận | Admin |
