# Tài liệu 03: Kiến trúc Frontend (`FastDocs`)

Cập nhật ngày 01/12/2026 — Phiên bản v1.0.  
Thuộc bộ hồ sơ thiết kế ứng dụng web bán sách **FastDocs** (`d:\1.%20App%20b%C3%A1n%20s%C3%A1ch`), tiếp nối [01-product-prd.md](./01-product-prd.md) và [02-ui-ux-design.md](./02-ui-ux-design.md).

---

## 1. Tổng quan Kiến trúc Frontend & 4 Route Groups

- **Framework**: Next.js (App Router, TypeScript), Tailwind CSS.
- **Quản lý gói**: `npm` với một `package.json` duy nhất (tương thích ổ `D:` định dạng exFAT, không dùng workspaces).
- **Hệ giao diện chính thức**: Tuân thủ 100% phong cách **`Editorial Spark` (`style-bc-editorial-spark`)** theo [03-editorial-spark-governance.md](../design/03-editorial-spark-governance.md). Toàn bộ token `--store-*` và `--book-*` khai báo tại `src/app/globals.css`, điều khiển qua `data-store-theme` (trên `<html>`) tách biệt hoàn toàn khỏi `data-book-theme` (trên vỏ trình đọc).
- **Tổ chức 4 Route Groups độc lập** (bắt buộc kiểm chứng bằng `tests/style-compliance.test.ts` — `(checkout)`, `(reader)` và `admin` tuyệt đối không render `StoreHeader`/`StoreFooter`): Dùng cơ chế `(group)` của Next.js App Router để tách biệt hoàn toàn layout, thanh điều hướng và bộ biến CSS của từng không gian mà không làm dài URL:

```text
src/app/
  layout.tsx                      # Root layout: nạp font self-hosted, đọc cookie theme
  manifest.webmanifest/           # Metadata Web App cơ bản (thêm ra màn hình chính)
  (store)/
    layout.tsx                    # StoreHeader + StoreFooter + biến --store-* (Light/Dark)
    page.tsx                      # Trang chủ (/)
    books/page.tsx                # Danh mục sách lẻ (/books)
    books/[slug]/page.tsx         # Chi tiết sách (/books/[slug])
    combos/page.tsx               # Danh mục combo (/combos)
    combos/[slug]/page.tsx        # Chi tiết combo (/combos/[slug])
    library/page.tsx              # Tủ sách của tôi (/library)
    legal/[slug]/page.tsx         # Điều khoản, Chính sách thanh toán, Bảo mật
  (checkout)/
    layout.tsx                    # Layout Distraction-free: chỉ Logo + Quay lại
    login/page.tsx                # Đăng nhập (Email/MK, Google, Magic Link/OTP)
    register/page.tsx             # Đăng ký
    checkout/[orderId]/page.tsx   # Thanh toán VietQR & theo dõi duyệt đơn
  (reader)/
    layout.tsx                    # Layout phòng đọc: chỉ nạp biến --book-* (giay/sepia/dem)
    read/[bookSlug]/[lessonSlug]/page.tsx
  admin/
    layout.tsx                    # Guard kiểm tra role === 'admin' + điều hướng Admin
    page.tsx                      # Tổng quan (/admin)
    books/page.tsx                # Quản lý sách & gói giá
    combos/page.tsx               # Quản lý combo
    orders/page.tsx               # Duyệt đơn hàng (Mobile-first)
    entitlements/page.tsx         # Tra cứu & cấp/gia hạn/thu hồi quyền đọc thủ công
  api/                            # Toàn bộ API Route Handlers (/api/...)
```

---

## 2. Ranh giới Server Components vs Client Components

### 2.1. Nguyên tắc bảo mật tuyệt đối (Không rò rỉ RSC Payload)
Trong Next.js App Router, dữ liệu mà Server Component truyền qua props xuống Client Component sẽ được tuần tự hóa vào HTML/RSC payload. Nếu tải cả `lesson.json` ở Server rồi truyền xuống Client kèm cờ `isLocked={true}`, người dùng chỉ cần mở DevTools/View Source là đọc được toàn bộ bài khóa.

**Quy tắc bắt buộc tại `(reader)/read/[bookSlug]/[lessonSlug]/page.tsx`**:
1. Gọi `getManifest(bookSlug)` và kiểm tra `canRead({ userId, bookSlug, lessonSlug, manifest })` **hoàn toàn trên Server**.
2. Nếu `allowed === false`: **tuyệt đối không gọi `getLesson()`**. Server chỉ truyền metadata tối thiểu (tên chương/bài bị khóa, tóm tắt, danh sách gói thời hạn) xuống `<ReaderPaywall />`.
3. Nếu `allowed === true`: mới đọc `lesson.json` trên Server và truyền xuống `<ReaderBridge />` kèm thông tin watermark (`email`, `shortUserId`).

### 2.2. Bảng phân loại thành phần

| Thành phần | Loại Component | Lý do |
|---|---|---|
| Các trang `page.tsx`, `layout.tsx` | **Server Component** | Đọc DB/Repository trực tiếp, kiểm tra quyền & phiên, tạo SEO metadata, đọc cookie theme lúc SSR. |
| `BookCover`, `BookCard`, `TocTree` (phần hiển thị) | **Server Component** (hoặc thuần render) | Giảm lượng JavaScript tải xuống trình duyệt, hiển thị tức thì. |
| `ThemeToggle`, `PlanSelector` + `StickyBuyBar`, `VietQrPanel`, `ReaderToolbar`, `ReaderBridge`, `AdminOrderCard` | **Client Component** (`"use client"`) | Cần tương tác người dùng (đổi theme, chọn gói đồng bộ với thanh đáy mobile, copy STK, polling đơn, đóng/mở gợi ý, lưu tiến độ). |

---

## 3. Cơ chế Dual Theme & Chống chớp màn hình (`FOUC = 0`)

Để người dùng chuyển giữa Cửa hàng (Light/Dark) và Trình đọc (`giay`/`sepia`/`dem`) mà **không bị chớp sáng/tối** khi tải trang:
- Lưu 3 tùy chọn gọn vào **Cookie** (song song đồng bộ `localStorage` nếu cần):
  - `fd_store_theme`: `"light"` (mặc định) | `"dark"`
  - `fd_reader_theme`: `"giay"` (mặc định) | `"sepia"` | `"dem"`
  - `fd_reader_font_size`: `"18"` .. `"24"` (Desktop) / `"16"` .. `"22"` (Mobile)
- Tại `layout.tsx` trên Server, đọc trực tiếp `cookies()` của Next.js để gắn thuộc tính `data-store-theme="..."` vào thẻ bọc `(store)`/`admin`, và `data-book-theme="..."` vào thẻ bọc `(reader)` ngay từ HTML đầu tiên trả về trình duyệt.
- Khi người dùng bấm nút chuyển theme ở Client, cập nhật tức thì thuộc tính trên DOM (mượt dưới `150ms`) và ghi lại cookie cho lần tải trang sau.

---

## 4. Chiến lược Render, Caching, SEO & Web App Manifest

### 4.1. Phân tầng Render & Caching

| Nhóm trang | Chiến lược Render | Cache Header | Lý do |
|---|---|---|---|
| `/`, `/books`, `/books/[slug]`, `/combos`, `/combos/[slug]`, `/legal/[slug]` | SSR có gắn tag cache `revalidateTag("catalog")` | Cho phép cache ngắn | Tốc độ tải nhanh; khi Admin sửa giá, thêm sách hoặc đổi `coming_soon → published`, API `/api/admin/...` gọi `revalidateTag("catalog")` để cập nhật ngay. |
| `/library`, `/checkout/[orderId]`, `/read/[bookSlug]/[lessonSlug]`, `/admin/*` | `export const dynamic = "force-dynamic"` | `Cache-Control: private, no-store` | Dữ liệu cá nhân và bài khóa tuyệt đối không được lưu vào cache công khai của CDN Vercel. |

### 4.2. SEO, OpenGraph & Phông chữ Self-hosted
- Các trang `/books/[slug]` và `/combos/[slug]` dùng `generateMetadata()` để sinh thẻ `<title>`, `description` và `openGraph.images` trỏ tới ảnh bìa tỷ lệ **`17 : 24`**, giúp khi dán link chia sẻ lên Zalo/Facebook hiển thị thẻ xem trước sắc nét.
- **Phông chữ Self-hosted**: Đóng gói sẵn `EB Garamond`, `Be Vietnam Pro` và `STIX Two Math` trong bundle ứng dụng (qua `next/font` hoặc `@fontsource`), tuyệt đối không gọi CDN phông chữ bên ngoài lúc đang đọc.

### 4.3. Web App Manifest (`manifest.webmanifest`)
Cấu hình file `src/app/manifest.webmanifest` tối giản (tên `FastDocs`, tên ngắn `FastDocs`, icon, `display: "standalone"`, `start_url: "/library"`, màu nền `#FAFAF8`, màu chủ đạo `#8A2A1F`) để học sinh có thể bấm **"Thêm vào màn hình chính"** trên điện thoại và mở thẳng vào Tủ sách toàn màn hình gọn gàng. *(Chưa cài đặt Service Worker đọc offline ở v1.)*

---

## 5. Quản lý Trạng thái (4 lớp tinh gọn)

Không sử dụng thư viện quản lý state nặng (Redux/Zustand). Toàn bộ trạng thái Frontend chia thành 4 lớp rõ ràng:
1. **URL State (`searchParams`)**: Bộ lọc danh mục (`/books?subject=toan&grade=thpt&q=...`), tab của `/library?tab=devices`, tab lọc của `/admin/orders?status=reported_paid` → chia sẻ link được, bấm Back không mất vị trí.
2. **Server State (RSC + `router.refresh()`)**: Dữ liệu sách, đơn hàng, quyền đọc, danh sách thiết bị. Sau khi thao tác API thành công, gọi `router.refresh()` để Server Component lấy lại dữ liệu mới nhất.
3. **Preference State (Cookie)**: Theme Cửa hàng, Theme Trình đọc, cỡ chữ đọc.
4. **Local UI State (`useState` / React Context cục bộ)**:
   - Tại `/books/[slug]`: bọc khối chọn gói bằng `BookPurchaseContext` để gói thời hạn đang chọn trên **`PlanSelector` (Desktop/Thân trang)** và **`StickyBuyBar` (Mobile đáy màn hình)** luôn đồng bộ tức thì với nhau.
   - Trạng thái mở/đóng Drawer mục lục, hộp thoại xác nhận, ô nhập ghi chú chuyển khoản.

---

## 6. Giao tiếp dữ liệu qua API Route Handlers (`/api/...`)

Thống nhất dùng **Next.js API Route Handlers (`/api/...`)** chuẩn JSON thay cho Server Actions cho mọi luồng nghiệp vụ chính, giúp dễ kiểm soát HTTP status code, dễ theo dõi trong Network tab và tách bạch rõ giữa Frontend và Backend.

### Quy ước Client API Wrapper (`src/lib/api/client.ts`)
- Mọi API đều trả về định dạng JSON thống nhất:
  - Thành công: `{ ok: true, data: ... }`
  - Thất bại: `{ ok: false, error: { code: string, message: string } }`
- Hàm `apiFetch()` ở Client tự động xử lý các mã lỗi hệ thống dùng chung:
  - `401 UNAUTHENTICATED`: lưu URL hiện tại và chuyển về `/login?next=...`.
  - `401 DEVICE_REVOKED`: hiển thị thông báo *"Tài khoản đã đăng nhập trên thiết bị mới (giới hạn 2 thiết bị)"* và chuyển về `/login`.
  - `429 RATE_LIMITED`: hiển thị thông báo tiếng Việt thân thiện kèm thời gian thử lại.

---

## 7. Luồng Frontend Checkout VietQR, Polling nhẹ & 3 Hàng rào chống báo giả

### 7.1. Sơ đồ trạng thái giao diện trên `/checkout/[orderId]`

```mermaid
flowchart TD
    S["Trang /checkout/[orderId] tải trạng thái đơn"] --> Check{"order.status"}
    Check -- "pending" --> P["Hiện mã VietQR + nút Tải QR + Đếm ngược 24h"]
    P --> Click["Khách bấm 'Tôi đã chuyển khoản'"]
    Click --> Modal["Hộp thoại xác nhận 2 bước + ô Ghi chú tùy chọn"]
    Modal -->|"Gửi POST /api/orders/[id]/report-paid"| RP["Chuyển sang trạng thái Chờ duyệt (reported_paid)"]
    Check -- "reported_paid" --> RP
    RP --> Poll["Polling nhẹ 15–20s (chỉ khi tab hiển thị) + nút Làm mới"]
    Poll -->|"Admin bấm Duyệt"| OK["Hiện trạng thái Xanh: 'Đã mở khóa — Đọc sách ngay'"]
    Poll -->|"Admin bấm Chưa nhận được tiền"| Rej["Hiện thông báo Từ chối + hướng dẫn CK lại hoặc nhắn Zalo/FB"]
    Check -- "confirmed" --> OK
    Check -- "rejected_unpaid" --> Rej
    Check -- "expired / cancelled" --> Exp["Ẩn QR cũ, báo hết hạn 24h + nút Tạo đơn mới"]
```

### 7.2. Cơ chế Polling nhẹ sau khi báo chuyển khoản
- Chỉ kích hoạt khi đơn ở trạng thái `reported_paid`.
- Cứ mỗi **15–20 giây** gọi `GET /api/orders/[id]/status` (chỉ trả về `{ status, confirmedAt }`, payload rất nhỏ).
- **Tối ưu tài nguyên**: chỉ chạy khi `document.visibilityState === "visible"` (khách chuyển tab khác thì tạm dừng, quay lại tab thì kiểm tra ngay 1 nhịp); tự dừng hẳn khi đơn sang `confirmed`, `rejected_unpaid`, `cancelled`, `expired`, hoặc sau 30 phút (lúc đó khách dùng nút *"Làm mới trạng thái"*).

### 7.3. Ba hàng rào chống khách bấm "Tôi đã chuyển khoản" khi chưa trả tiền
Để bảo vệ quyền lợi nội dung tuyệt đối và tránh spam thông báo Telegram của Admin:
1. **Nguyên tắc nền tảng**: Nút *"Tôi đã chuyển khoản"* **không bao giờ mở khóa sách**; nó chỉ chuyển đơn sang `reported_paid` và gửi thông báo cho Admin đối chiếu ngân hàng. Nếu Admin kiểm tra không thấy tiền vào sẽ bấm **"Chưa nhận được tiền"** (`rejected_unpaid`), sách vẫn khóa nguyên.
2. **Hàng rào 1 — Giới hạn đơn chờ theo tài khoản**: Mỗi tài khoản chỉ được giữ **tối đa 2 đơn đang chờ (`pending` hoặc `reported_paid`)** cùng lúc. Muốn tạo đơn mới phải hủy đơn cũ.
3. **Hàng rào 2 — Xác nhận 2 bước & Khóa nút theo đơn**: Khi bấm *"Tôi đã chuyển khoản"*, hiện hộp thoại nhắc rõ *"Vui lòng chỉ xác nhận sau khi ứng dụng ngân hàng đã báo chuyển tiền thành công"* và cho nhập ghi chú; sau khi gửi thành công, nút báo chuyển khoản của đơn đó bị khóa lại (mỗi đơn chỉ báo được 1 lần).
4. **Hàng rào 3 — Hạ nhiệt tự động khi báo sai nhiều lần**: Nếu một tài khoản bị Admin đánh dấu `rejected_unpaid` quá **3 lần trong 24 giờ**, nút tự báo chuyển khoản sẽ bị **tạm khóa trong 24 giờ** trên giao diện (kèm thông báo hướng dẫn nhắn trực tiếp Zalo/Fanpage kèm ảnh chụp biên lai nếu có nhu cầu mua thật).

---

## 8. Kiến trúc `ReaderBridge`, `MockLessonRenderer` (có KaTeX) & Lưu tiến độ đọc

### 8.1. Giao diện cầu nối `ReaderBridge`
Nằm tại `src/lib/mdx-books/reader-bridge.tsx`, tách rời hoàn toàn phần hiển thị bài học khỏi lớp bảo vệ và thanh công cụ của web bán sách:

```ts
export interface ReaderBridgeProps {
  manifest: BookManifest;
  lesson: LessonDocument;
  theme: "giay" | "sepia" | "dem";
  fontSizePx: number;
  initialBlockId?: string;
  onProgressChange: (payload: { lessonSlug: string; blockId: string; percent: number }) => void;
}
```

- **Giai đoạn đầu (v1)**: `ReaderBridge` gọi `MockLessonRenderer` nội bộ.
- **Khi `mdx-book` hoàn thành M2/M3 và đóng gói `.tgz`**: Cài gói `.tgz` vào `package.json`, thay đúng phần gọi component bên trong `ReaderBridge` mà không sửa bất kỳ file nào ở route `/read`, Paywall, Watermark hay Drawer mục lục.

### 8.2. Đặc tả `MockLessonRenderer` (Tích hợp KaTeX ngay từ bản Mock)
- Ánh xạ các khối chuẩn phong cách `co-dien` (`heading`, `paragraph`, `definition`, `theorem`, `pitfall`, `example`, `proof`, `code`, `exercise`, `figure`, `interactive_embed`) kèm CSS bám thuộc tính `data-block` và `data-part`.
- **Tích hợp sẵn KaTeX**: Công thức inline (`$...$`) và công thức khối (`$$...$$`) được render sắc nét bằng `katex` ngay ở bản mock, đặt trong khung có `overflow-x: auto` cho công thức dài để **tuyệt đối không làm tràn ngang màn hình điện thoại**.
- Khối `exercise` hỗ trợ đóng/mở **Gợi ý tầng 1 → Gợi ý tầng 2 → Lời giải** đúng cấu trúc sư phạm của `book-01`.

### 8.3. Lưu tiến độ đọc (`ProgressAdapter`)
- Trong vùng đọc, gắn `IntersectionObserver` theo dõi các khối có `data-block-id`.
- Khi người dùng cuộn qua khối mới, tính phần trăm vị trí trong bài và **debounce 4 giây** trước khi gọi `POST /api/progress` (tránh gửi request liên tục mỗi lần cuộn).
- Khi người dùng đóng tab hoặc chuyển trang (`pagehide`), gửi lần lưu cuối cùng bằng `navigator.sendBeacon("/api/progress", ...)` nếu có thay đổi chưa lưu.
- Nếu khách đang **đọc thử chưa đăng nhập**: chỉ lưu tạm vào `localStorage`, không gọi API.

---

## 9. Cây thư mục Component Frontend & Tiêu chí kiểm tra

### 9.1. Cấu trúc `src/components/`

```text
src/components/
  ui/            # Button, Input, Modal/ConfirmDialog, Badge, Skeleton (17:24), Toast
  store/         # StoreHeader, StoreFooter, ThemeToggle, BookCover, BookCard,
                 # PlanSelector, StickyBuyBar, TocTree, CatalogFilters
  checkout/      # VietQrPanel, OrderStatusPoller, ReportPaidModal
  library/       # LibraryBookCard, OrderHistoryTable, ActiveDevicesList
  reader/        # ReaderShell, ReaderToolbar, ReaderDrawerToc, ReaderPaywall,
                 # WatermarkOverlay, MockLessonRenderer (KaTeX)
  admin/         # AdminNav, AdminOrderCard, AdminOrderTable, AdminBookForm,
                 # AdminComboForm, AdminEntitlementPanel
  dev/           # MockRoleSwitcher (chỉ render khi DATA_BACKEND=mock)
```

### 9.2. Bảng tiêu chí kiểm tra tầng Frontend

| Tiêu chí | Cách kiểm chứng |
|---|---|
| **Không rò rỉ bài khóa** | Mở DevTools Network & View Source tại trang bài khóa khi chưa mua: không có chuỗi nội dung bài học nào trong HTML/RSC payload. |
| **Chống chớp màn hình (FOUC = 0)** | Chọn Dark Mode ở Cửa hàng hoặc `dem` ở Trình đọc, bấm F5 tải lại trang: không bị nháy nền trắng. |
| **Ổn định bố cục (`CLS = 0`)** | Ảnh bìa `17:24` dùng khung `aspect-[17/24]`, Skeleton tải trang cùng tỷ lệ, không nhảy dòng khi cuộn. |
| **Tương thích Mobile** | Thanh `StickyBuyBar`, nút duyệt đơn `/admin/orders` cao $\ge 44\text{px}$; công thức KaTeX dài cuộn ngang trong khối riêng, không vỡ trang `375px`. |
| **Polling & Chống báo giả** | Bấm báo đã CK → khóa nút trên đơn đó; test báo sai 3 lần/24h → khóa nút tự báo; Admin duyệt → trang checkout tự chuyển xanh sau $\le 20\text{s}$. |
