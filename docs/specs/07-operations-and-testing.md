# Tài liệu 07: Vận hành, Kiểm thử & Triển khai (`FastDocs`)

Cập nhật ngày 01/12/2026 — Phiên bản v1.0.  
Thuộc bộ hồ sơ thiết kế ứng dụng web bán sách **FastDocs** (`d:\1.%20App%20b%C3%A1n%20s%C3%A1ch`), khép lại chuỗi tài liệu từ `01` đến `06`.

---

## 1. Hạ tầng Triển khai, Region & Dự trù Chi phí

### 1.1. Cấu hình Hạ tầng chuẩn cho Việt Nam
- **Tên miền dự kiến**: `fastdocs.vn` (linh hoạt thay đổi qua biến môi trường `NEXT_PUBLIC_SITE_URL`).
- **Khu vực máy chủ (Region)**: Bắt buộc đặt **Singapore (`ap-southeast-1` / Vercel `sin1`)** cho cả **Supabase Project** lẫn **Vercel Serverless Functions** (`vercel.json`) để độ trễ từ Việt Nam chỉ ~30–50ms.
- **Email gửi OTP / Magic Link**: Không dùng SMTP mặc định của Supabase Free (giới hạn 2 email/giờ và dễ vào Spam). Cấu hình **Resend Custom SMTP** (gói miễn phí **3.000 email/tháng**, tối đa 100 email/ngày) đã xác thực SPF/DKIM cho tên miền `fastdocs.vn`.

### 1.2. Bảng dự trù chi phí theo giai đoạn

| Hạng mục | Giai đoạn Mock & Thử nghiệm | Giai đoạn Thương mại ổn định |
|---|---|---|
| **Vercel** | Hobby (0 đ/tháng) | Pro (\$20/tháng — phù hợp điều khoản thương mại) |
| **Supabase** | Free (0 đ/tháng) | Pro (\$25/tháng — tránh tự tạm dừng sau 7 ngày & có backup tự động) |
| **Resend (Email)** | Free (0 đ/tháng, 3.000 mail) | Free hoặc Pro khi vượt 3.000 mail/tháng |
| **Sentry & Analytics** | Sentry Free + Vercel Web Analytics | Sentry Free + Vercel Web Analytics |
| **Telegram Bot & VietQR** | Miễn phí | Miễn phí |
| **Tên miền `.vn`** | — | ~300.000 – 800.000 đ/năm |

---

## 2. Sổ tay Vận hành cho 1 người (Solo-Founder Runbook)

### SOP 1: Xuất bản sách mới hoặc cập nhật ấn bản (`1.0.0 → 1.1.0`)
1. Tại kho `D:\0. CSDL_Giao_Duc\mdx-book`, chạy `mdx-book build` kiểm tra không lỗi cú pháp/tham chiếu.
2. Chạy `mdx-book publish` lên Private Bucket `books` (hệ thống tự upload `lessons/`, `media/`, `interactives/`, `search-index.json` trước, ghi đè `manifest.json` sau cùng).
3. Vào `/admin/books` trên FastDocs → bấm **"Đồng bộ manifest"** để cập nhật `stats_json` & `edition`.
4. Mở trang `/books/[slug]` kiểm tra mục lục 3 tầng, đọc thử Chương 1 và mô phỏng miễn phí.
5. Nếu là sách mới: tải ảnh bìa `17:24` (`1020 × 1440 px`, `.webp`), cấu hình gói giá và chuyển trạng thái `coming_soon → published`.

### SOP 2: Duyệt đơn VietQR trong 10 giây trên điện thoại
1. Nhận thông báo Telegram Bot (chỉ bắn khi khách bấm *"Tôi đã chuyển khoản"*).
2. Mở app ngân hàng đối chiếu mã **`FDxxxxxx`** (hoặc ghi chú tên người chuyển) và đúng số tiền `amount_vnd`.
3. Bấm link trong tin nhắn Telegram để mở thẳng `/admin/orders?highlight=<orderId>`.
4. Bấm **"Xác nhận & Cấp quyền"** (xác nhận hộp thoại chống bấm nhầm).
   - *Nếu kiểm tra ngân hàng không có tiền*: bấm **"Chưa nhận được tiền"** (`rejected_unpaid`) — sách giữ nguyên trạng thái khóa.

### SOP 3: Xử lý 4 yêu cầu hỗ trợ thường gặp qua Zalo / Fanpage
1. **Khách quên ghi `order_code` hoặc nhờ bố mẹ chuyển hộ**: Tìm theo email hoặc số tiền ở tab `reported_paid` / `pending` trong `/admin/orders`; đối chiếu xong duyệt bình thường.
2. **Khách lỡ chuyển tiền cho đơn đã hết hạn 24h (`expired`)**: Kiểm tra sao kê ngân hàng xác nhận có tiền vào → vào `/admin/entitlements`, tra email khách → cấp ngày thủ công đúng gói khách mua (ghi rõ mã đơn cũ vào ô ghi chú).
3. **Khách muốn nâng cấp từ gói 30 ngày lên Trọn đời**: Khách chuyển khoản phần chênh lệch qua Zalo/Fanpage → Admin vào `/admin/entitlements` bấm **"Nâng Trọn đời"** cho cuốn sách đó.
4. **Học viên đổi máy và bị vướng giới hạn 2 thiết bị**: Hướng dẫn học viên tự vào `/library` → tab **Thiết bị** bấm *"Đăng xuất thiết bị cũ"*.

### SOP 4: Quy trình 8 bước chuyển từ Mock trên máy sang Supabase Production
1. Tạo project Supabase ở region **Singapore (`ap-southeast-1`)**.
2. Chạy file `supabase/migrations/0001_init.sql` trong SQL Editor để tạo 11 bảng, index, trigger, RPC và RLS.
3. Tạo Storage Bucket tên `books` ở chế độ **Private**.
4. Cấu hình Supabase Auth: bật Email/Password, Google OAuth (Client ID/Secret), Magic Link/OTP và gắn **Resend Custom SMTP** cho `fastdocs.vn`.
5. Tạo Telegram Bot qua `@BotFather` và lấy `TELEGRAM_BOT_TOKEN` + `TELEGRAM_ADMIN_CHAT_ID`.
6. Khai báo toàn bộ biến môi trường trên Vercel (`DATA_BACKEND=supabase`, `CONTENT_SOURCE=supabase`...).
7. Đăng ký tài khoản Admin đầu tiên trên web thật, rồi chạy SQL:
   `UPDATE public.profiles SET role = 'admin' WHERE email = 'email-cua-ban@gmail.com';`
8. Thực hiện **1 đơn test thật trị giá nhỏ (vd 2.000 đ)** từ tạo đơn → quét VietQR → báo CK → nhận Telegram → duyệt đơn → đọc bài khóa trên điện thoại.

---

## 3. Chiến lược Kiểm thử 3 tầng

### Tầng 1: Unit Tests (`vitest`)
Phủ 100% logic nghiệp vụ thuần túy:
- Ma trận **4 tình huống cộng dồn thời hạn & bảo toàn Trọn đời**.
- **Lazy Expiration 24 giờ** cho đơn `pending`.
- Sinh mã `order_code` (`FD` + 6 ký tự loại bỏ `0/O`, `1/I/L`).
- Logic tính **3 hàng rào chống báo giả** (hạn mức 2 đơn chờ, khóa báo lặp, hạ nhiệt 24h khi bị từ chối ≥ 3 lần/24h).
- Giới hạn thiết bị: **2 thiết bị (`user`)** vs **5 thiết bị (`admin`)**.

### Tầng 2: API / Integration Tests (Chạy trên `LocalJsonRepository`)
Kiểm thử đầu-cuối các API Route Handlers:
- Duyệt đơn 2 lần liên tiếp → **idempotent**, không cộng đôi ngày.
- Mua Combo chứa 1 sách đã có Trọn đời + 1 sách mới → sách Trọn đời giữ nguyên, sách mới mở đúng hạn.
- Học viên tự hủy đơn `pending` → giải phóng hạn mức để tạo đơn mới.
- User thường gọi `/api/admin/*` → trả `403 FORBIDDEN`.
- Telegram timeout/lỗi mạng → `POST /api/orders/[id]/report-paid` vẫn trả `200 OK`.

### Tầng 2B: Kiểm thử Tuân thủ Phong cách `Editorial Spark` (`npm run test:style` & `style-compliance.test.ts`)
Ngăn mã nguồn trượt khỏi phong cách đã chốt [03-editorial-spark-governance.md](../design/03-editorial-spark-governance.md):
- **`scripts/verify-editorial-spark.mjs` (`npm run test:style`)**: kiểm tra `src/app/globals.css` giữ nguyên mã hex chuẩn của `Editorial Spark`, cấm `small-caps`, cấm chuỗi `$...$` thô trong JSX UI, kiểm tra tỷ lệ bìa `17:24`.
- **`tests/style-compliance.test.ts` (Vitest)**: kiểm tra cô lập 4 Route Groups (`(checkout)`, `(reader)`, `admin` không chứa `StoreHeader`/`StoreFooter`), tách biệt `data-store-theme` và `data-book-theme`, và đồ thị Euler cánh bướm 5 đỉnh 6 cạnh.
- **Visual Gate 12 điểm**: đối chiếu [02-visual-review-rubric.md](../design/02-visual-review-rubric.md) trên Desktop `1280px` và Mobile `375px`.

### Tầng 3: Checklist Kiểm thử thủ công trên Điện thoại thật (Pre-Launch)
Chạy trên cả **iOS Safari** và **Android Chrome** trước khi mở bán:
- [ ] Trang chủ & Danh mục: ảnh bìa `17:24` sắc nét, không nhảy bố cục (`CLS = 0`), đổi Sáng/Tối mượt không chớp trang.
- [ ] Chi tiết sách: `StickyBuyBar` bám đáy hoạt động đồng bộ với `PlanSelector`, đọc thử Chương 1 không cần đăng nhập.
- [ ] Thanh toán VietQR: quét thử bằng app ngân hàng đúng số tiền + `FDxxxxxx`; nút **Tải ảnh mã QR** lưu được ảnh về máy để gửi Zalo.
- [ ] Polling & Duyệt đơn: Admin duyệt trên điện thoại → màn hình khách tự chuyển xanh sau ≤ 20 giây.
- [ ] Trình đọc (`/read`): công thức KaTeX dài không làm tràn ngang màn hình `375px`; đổi `giay`/`sepia`/`dem` mượt; watermark mờ hiển thị nhẹ; chặn `Ctrl+C`/bôi đen ở bài trả phí nhưng **gõ được vào ô đáp án bài tập**; `iframe` mô phỏng chạy mượt.
- [ ] Thiết bị: đăng nhập thiết bị thứ 3 (tài khoản học viên) → thiết bị thứ 1 báo `DEVICE_REVOKED`.

---

## 4. Giám sát lỗi (Monitoring) & Thống kê truy cập

- **Sentry (gói miễn phí)**: Gắn cho cả Server API Route Handlers và Client Error Boundary để nhận cảnh báo tức thì khi phát sinh lỗi `500` hoặc lỗi runtime. Cấu hình lọc bỏ cookie phiên (`mb_device_token`), token bí mật và không gửi dữ liệu nhạy cảm.
- **Vercel Web Analytics**: Bật mặc định để theo dõi lượt xem từng cuốn sách và nguồn truy cập (Zalo, Facebook, tìm kiếm) mà không cần banner hỏi cookie phức tạp.

---

## 5. Quản lý Biến môi trường & Bảo mật vận hành

| Biến môi trường | Local Mock | Vercel Production | Phạm vi |
|---|---|---|---|
| `DATA_BACKEND` | `mock` | `supabase` | Server |
| `CONTENT_SOURCE` | `local` | `supabase` | Server |
| `MAX_ACTIVE_DEVICES_USER` | `2` | `2` | Server |
| `MAX_ACTIVE_DEVICES_ADMIN` | `5` | `5` | Server |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `https://fastdocs.vn` | Công khai |
| `NEXT_PUBLIC_SUPABASE_URL` | *(trống)* | URL Supabase | Công khai |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | *(trống)* | Anon key Supabase | Công khai |
| `SUPABASE_SERVICE_ROLE_KEY` | *(trống)* | Service Role key | **Tuyệt mật (Server)** |
| `SUPABASE_BOOKS_BUCKET` | `books` | `books` | Server |
| `VIETQR_BANK_ID` | `MB` | Mã ngân hàng thật | Server |
| `VIETQR_ACCOUNT_NO` | STK mẫu | STK nhận tiền thật | Server |
| `VIETQR_ACCOUNT_NAME` | Tên mẫu | Tên chủ TK thật | Server |
| `VIETQR_TEMPLATE` | `compact2` | `compact2` | Server |
| `TELEGRAM_BOT_TOKEN` | *(trống — tắt)* | Token Bot | **Tuyệt mật (Server)** |
| `TELEGRAM_ADMIN_CHAT_ID` | *(trống — tắt)* | Chat ID Admin | Server |
| `NEXT_PUBLIC_SENTRY_DSN` | *(trống)* | DSN Sentry | Công khai |

---

## 6. Quy trình Sao lưu & Khôi phục sự cố

- **Sao lưu dữ liệu**: Kích hoạt daily backup trên Supabase (khi lên Pro) và xuất dump SQL thủ công trước mỗi đợt mở bán sách mới hoặc trước khi chạy file migration mới.
- **Xử lý rủi ro ổ `D:` exFAT**: Dự án dùng duy nhất 1 `package.json` (không dùng workspaces/symlink). Nếu trong quá trình phát triển trên Windows, Next.js build trên ổ `D:` exFAT phát sinh lỗi hệ thống tệp, chuyển thư mục code sang ổ `C:` (NTFS) và giữ nguyên Git remote.

---

## 7. Lộ trình triển khai kỹ thuật (M0 → M5) gắn với bộ hồ sơ thiết kế

| Mốc | Phạm vi triển khai | Tài liệu đối chiếu nghiệm thu |
|---|---|---|
| **M0. Nền móng & Mock Data** | Khởi tạo Next.js + Tailwind (`1 package.json`), test `dev`/`build` trên `D:`, viết `0001_init.sql`, tạo `mock-books/` từ `book-01` & `LocalJsonRepository` | Tài liệu `03`, `05`, `06` |
| **M1. Auth & Giới hạn thiết bị** | Supabase Auth (Email/MK, Google, Magic Link/OTP), `mb_device_token` (`2` user / `5` admin), thanh chuyển user test khi mock | Tài liệu `03`, `04` |
| **M2. Cửa hàng & Tủ sách** | Dual Theme (`--store-*` Sáng/Tối), bìa `17:24`, Trang chủ, Danh mục, Chi tiết sách + `StickyBuyBar`, Combo, `/library` 3 tab | Tài liệu `01`, `02` |
| **M3. VietQR, Telegram & `/admin`** | Luồng Mua ngay, Lazy Expiration 24h, `/checkout/[orderId]` (tải QR + polling + 3 hàng rào chống báo giả), Telegram hook, `/admin/*` Mobile-first | Tài liệu `01`, `02`, `03`, `04` |
| **M4. Trình đọc, Bảo mật & Supabase** | `ReaderBridge` + `MockLessonRenderer` (KaTeX, `giay`/`sepia`/`dem`), Paywall, Watermark, chặn copy bài khóa, tìm kiếm không lộ trích đoạn, nối `SupabaseRepository` | Tài liệu `02`, `03`, `05`, `06` |
| **M5. Kiểm thử 3 tầng & Deploy** | Chạy Unit + Integration tests, checklist điện thoại thật iOS/Android, cấu hình Resend + Sentry + Vercel `sin1` (`fastdocs.vn`) | Tài liệu `06`, `07` |
