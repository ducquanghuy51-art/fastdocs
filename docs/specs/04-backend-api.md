# Tài liệu 04: Kiến trúc Backend & API (`FastDocs`)

Cập nhật ngày 01/12/2026 — Phiên bản v1.0.  
Thuộc bộ hồ sơ thiết kế ứng dụng web bán sách **FastDocs** (`d:\1.%20App%20b%C3%A1n%20s%C3%A1ch`), tiếp nối [01-product-prd.md](./01-product-prd.md) và [03-frontend-architecture.md](./03-frontend-architecture.md).

---

## 1. Tổng quan Kiến trúc Backend & Quy ước JSON / Mã lỗi chuẩn

### 1.1. Kiến trúc phân lớp trong API Route Handlers
Mọi API nằm dưới `src/app/api/` và tuân theo cấu trúc 3 lớp rõ ràng, dễ kiểm thử và sửa lỗi:
1. **Route Handler (`route.ts`)**: Xác thực phiên (`AuthGuard` / `DeviceGuard` / `AdminGuard`), kiểm tra đầu vào bằng `zod`, gọi Service và trả JSON chuẩn.
2. **Domain Service (`src/lib/services/`)**: Chứa toàn bộ luật nghiệp vụ thuần túy (Order State Machine, 3 hàng rào chống báo giả, tính toán cộng dồn thời hạn, sinh mã VietQR, gửi Telegram).
3. **Repository & Adapters (`src/lib/repositories/`, `src/lib/mdx-books/`, `src/lib/notifications/`)**: Giao tiếp dữ liệu qua `AppRepository` (`LocalJsonRepository` khi mock, `SupabaseRepository` khi chạy thật).

### 1.2. Quy ước JSON Response thống nhất
- **Thành công**: `{ "ok": true, "data": { ... } }`
- **Thất bại**: `{ "ok": false, "error": { "code": "...", "message": "...", "details": ... } }` *(trường `message` luôn là tiếng Việt rõ ràng để Frontend hiển thị trực tiếp cho người dùng)*.

### 1.3. Bảng mã HTTP & Mã lỗi ứng dụng chuẩn

| HTTP | `error.code` | Ý nghĩa & Cách xử lý ở Client |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Đầu vào sai định dạng (kèm `details` theo từng field từ `zod`). |
| `401` | `UNAUTHENTICATED` | Chưa đăng nhập → chuyển hướng `/login?next=...`. |
| `401` | `DEVICE_REVOKED` | Phiên thiết bị đã bị thu hồi do vượt giới hạn thiết bị → thông báo rõ và về `/login`. |
| `403` | `FORBIDDEN` | Không có quyền (vd: user thường gọi `/api/admin/*` hoặc thao tác đơn của người khác). |
| `403` | `ORDER_LIMIT_REACHED` | Tài khoản đã đạt tối đa 2 đơn đang chờ (`pending` / `reported_paid`). |
| `403` | `REPORT_COOLDOWN` | Bị tạm khóa nút tự báo CK 24h do bị từ chối `rejected_unpaid` ≥ 3 lần trong 24h. |
| `404` | `NOT_FOUND` | Không tìm thấy sách, combo, gói giá hoặc đơn hàng. |
| `409` | `INVALID_STATE_TRANSITION` | Thao tác sai trạng thái đơn (vd: báo CK trên đơn đã `expired` hoặc `confirmed`). |
| `429` | `RATE_LIMITED` | Gửi request quá nhanh → hiển thị thông báo chờ vài giây. |
| `500` | `INTERNAL_ERROR` | Lỗi hệ thống không mong muốn (không làm lộ stack trace ra ngoài). |

---

## 2. Máy trạng thái Đơn hàng (`Order State Machine`) & Lazy Expiration

### 2.1. Sơ đồ chuyển đổi trạng thái

```mermaid
stateDiagram-v2
    [*] --> pending : "Khách bấm Mua ngay (tạo order_code, hạn 24h)"
    pending --> reported_paid : "Khách bấm Tôi đã chuyển khoản (1 lần)"
    pending --> cancelled : "Khách tự hủy hoặc Admin hủy"
    pending --> expired : "Quá 24h chưa báo CK (Lazy Expiration)"
    reported_paid --> confirmed : "Admin duyệt -> confirmOrderAndGrantAccess"
    reported_paid --> rejected_unpaid : "Admin kiểm tra chưa thấy tiền (+1 vào bộ đếm 24h)"
    confirmed --> [*]
    rejected_unpaid --> [*]
    cancelled --> [*]
    expired --> [*]
```

### 2.2. Quy ước sinh mã đơn (`order_code`) & Lazy Expiration 24 giờ
- **Định dạng `order_code`**: Tiền tố `FD` + 6 ký tự ngẫu nhiên từ bảng chữ cái đã **loại bỏ các ký tự dễ nhìn nhầm (`0/O`, `1/I/L`)** (`23456789ABCDEFGHJKMNPQRSTUVWXYZ`), ví dụ **`FD7A9M2K`**. Hệ thống kiểm tra duy nhất trước khi lưu để bảo đảm đối chiếu sao kê ngân hàng trên điện thoại không bị nhầm lẫn.
- **Hết hạn 24 giờ không cần Cron Job (Lazy Expiration)**:
  - Khi tạo đơn `pending`, lưu `expires_at = created_at + 24 giờ`.
  - Bất cứ khi nào có API đọc đơn (`GET /api/orders/[id]/status`), kiểm tra hạn mức đơn chờ (`POST /api/orders`) hoặc báo chuyển khoản (`POST /api/orders/[id]/report-paid`), nếu thấy `status === 'pending'` và `expires_at <= NOW()`, Backend tự động cập nhật đơn đó sang `expired` trước khi xử lý tiếp.

---

## 3. Danh mục đầy đủ API Endpoints

### 3.1. Nhóm Xác thực & Quản lý thiết bị

| Endpoint | Quyền | Request / Tham số | Response & Hành vi |
|---|---|---|---|
| `GET /auth/callback` | Công khai (OAuth/Magic Link) | `?code=...&next=...` | Đổi code lấy phiên Supabase Auth, tạo `profiles` nếu mới, cấp/kiểm tra `mb_device_token`, thu hồi phiên cũ nhất nếu vượt quá **2 thiết bị (`user`)** hoặc **5 thiết bị (`admin`)**, redirect về `next`. |
| `POST /api/auth/session-sync` | `authenticated` | `—` (đọc từ cookie phiên) | Gọi ngay sau khi đăng nhập Email + mật khẩu thành công để đăng ký `mb_device_token` vào `active_sessions` và thực thi giới hạn thiết bị. |
| `POST /api/auth/logout` | `authenticated` | `—` | Đánh dấu `revoked_at = NOW()` cho `mb_device_token` hiện tại, đăng xuất Supabase Auth và xóa cookie. |
| `GET /api/sessions` | `authenticated` + Device | `—` | Trả danh sách thiết bị đang hoạt động (`id`, `deviceLabel`, `lastSeenAt`, `isCurrent`) và giới hạn tối đa (`2` hoặc `5`). |
| `DELETE /api/sessions/[id]` | `authenticated` + Device | `id` (UUID phiên của chính user) | Cho phép người dùng tự đăng xuất một thiết bị cũ (`revoked_at = NOW()`). Lỗi `403` nếu xóa phiên của người khác. |
| `POST /api/dev/switch-user` | Chỉ `DATA_BACKEND=mock` | `{ role: "guest" \| "user" \| "admin" }` | Đổi cookie `fd_mock_user_id` trên máy dev để test đủ vai trò. Trả `404` nếu không ở chế độ mock. |

### 3.2. Nhóm Đơn hàng & Thanh toán VietQR (Khách hàng)

| Endpoint | Quyền | Request (Zod Schema) | Response & Hành vi |
|---|---|---|---|
| `POST /api/orders` | `authenticated` | `{ planId: uuid }` | Chạy Lazy Expiration; kiểm tra số đơn đang `pending` / `reported_paid` của user (`< 2`, nếu ≥ 2 trả `403 ORDER_LIMIT_REACHED`); chụp snapshot `amount_vnd`, `duration_days_snapshot`, sinh `order_code` và trả `{ order, vietqrUrl }`. |
| `GET /api/orders/[id]/status` | `authenticated` (chủ đơn) | `id` | Kiểm tra Lazy Expiration; trả payload gọn `{ id, status, orderCode, expiresAt, confirmedAt, rejectedAt, rejectionReason }` phục vụ polling 15–20s. |
| `POST /api/orders/[id]/report-paid` | `authenticated` (chủ đơn) | `{ note?: string (max 200) }` | Thực thi **3 hàng rào chống báo giả** (xem mục 7); chuyển đơn sang `reported_paid`, lưu `reported_paid_at` + `note`, kích hoạt gửi Telegram bất đồng bộ chịu lỗi. |
| `POST /api/orders/[id]/cancel` | `authenticated` (chủ đơn) | `id` | Chỉ cho phép khi `status === 'pending'` (ngược lại trả `409 INVALID_STATE_TRANSITION`). Chuyển sang `cancelled` để học viên tự giải phóng hạn mức 2 đơn chờ. |
| `GET /api/orders/[id]/qr-image` | `authenticated` (chủ đơn) | `id` | Proxy tải ảnh PNG mã VietQR kèm header `Content-Disposition: attachment; filename="VietQR-<order_code>.png"` cho nút **"Tải ảnh mã QR"** (không bị lỗi CORS trên trình duyệt). |

### 3.3. Nhóm Đọc sách, Media & Tiến độ

| Endpoint | Quyền | Request / Tham số | Response & Hành vi |
|---|---|---|---|
| `POST /api/progress` | `authenticated` + Device | `{ bookSlug: string, lessonSlug: string, blockId?: string, percent: number (0..100) }` | Kiểm tra `canRead`; lưu hoặc cập nhật `reading_progress` cho `(user_id, book_id)`. |
| `GET /api/media/[bookSlug]/[...path]` | Tùy bài (Free hoặc `authenticated` + Device) | Đường dẫn tương đối tài nguyên | Kiểm tra bài chứa media đó có phải `free` hay không; nếu `paid` phải qua `canRead` + `mb_device_token` hợp lệ rồi trả Redirect tới **Signed URL 15 phút** (`Cache-Control: private, no-store`). |

### 3.4. Nhóm Quản trị (`/api/admin/*` — Bắt buộc `role === 'admin'` + Device hợp lệ)

| Endpoint | Request / Tham số | Response & Hành vi |
|---|---|---|
| `GET /api/admin/orders` | `?status=reported_paid&q=...` | Trả danh sách đơn hàng kèm email học viên, tên sách/combo, gói thời hạn, ghi chú chuyển khoản. |
| `POST /api/admin/orders/[id]/confirm` | `id` | Gọi hàm lõi nguyên tử/idempotent `confirmOrderAndGrantAccess(id, adminId)`. |
| `POST /api/admin/orders/[id]/reject-unpaid` | `{ reason?: string (max 200) }` | Chuyển đơn `reported_paid → rejected_unpaid`, lưu `rejected_at`, tăng bộ đếm vi phạm 24h của học viên (sách vẫn khóa nguyên). |
| `POST /api/admin/orders/[id]/cancel` | `id` | Hủy đơn đang `pending` hoặc `reported_paid`. |
| `GET / POST / PATCH /api/admin/books` | Metadata sách & mảng `pricingPlans` | Tạo/sửa thông tin sách, `status` (`draft`/`coming_soon`/`published`/`archived`), gói giá; tự gọi `revalidateTag("catalog")`. |
| `POST /api/admin/books/[id]/sync-manifest` | `id` | Đọc `manifest.json` từ `ContentSource`, cập nhật `stats_json` & `edition` vào bảng `books`, gọi `revalidateTag("catalog")`. |
| `GET / POST / PATCH /api/admin/combos` | Metadata combo, `bookIds[]`, `pricingPlans[]` | Tạo/sửa combo cố định & gói giá; tự gọi `revalidateTag("catalog")`. |
| `GET /api/admin/entitlements` | `?email=...` | Tra cứu danh sách sách đang sở hữu, ngày hết hạn và `entitlement_logs` của học viên. |
| `POST /api/admin/entitlements` | `{ userId, bookId, action: "extend" \| "upgrade_lifetime" \| "revoke", days?: number, note?: string }` | Cấp tay / cộng thêm ngày / nâng Trọn đời / thu hồi quyền đọc và bắt buộc ghi `entitlement_logs`. |

---

## 4. Xác thực 2 tầng & Quản lý Giới hạn thiết bị (`2` User / `5` Admin)

### 4.1. Cấu trúc `mb_device_token`
- Cookie tên `mb_device_token`, thuộc tính: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` (trên HTTPS), thời hạn `90 ngày`.
- Giá trị cookie là chuỗi ngẫu nhiên 32 bytes (hex/base64url). Database chỉ lưu **bản băm SHA-256 (`device_token_hash`)** trong bảng `active_sessions`, tuyệt đối không lưu token gốc.
- Nhãn thiết bị (`device_label`) được rút gọn dễ hiểu từ `User-Agent` (ví dụ: `"Chrome · Windows"`, `"Safari · iPhone"`, `"Edge · Windows"`).

### 4.2. Quy tắc thực thi giới hạn theo vai trò
- Cấu hình qua biến môi trường:
  - `MAX_ACTIVE_DEVICES_USER=2` (Học viên / Phụ huynh / Giáo viên)
  - `MAX_ACTIVE_DEVICES_ADMIN=5` (Quản trị viên — thoải mái dùng song song PC soạn sách, laptop, điện thoại duyệt đơn)
- Khi đăng nhập thiết bị mới:
  1. Nếu trình duyệt đã có `mb_device_token` còn hợp lệ (`revoked_at IS NULL`) cho `user_id` đó → giữ nguyên phiên, cập nhật `last_seen_at`.
  2. Nếu là thiết bị mới → thêm bản ghi vào `active_sessions`.
  3. Đếm các phiên `revoked_at IS NULL` của `user_id`; nếu vượt quá hạn mức (`2` hoặc `5`), đánh dấu `revoked_at = NOW()` cho các phiên có `last_seen_at` cũ nhất cho tới khi đúng hạn mức.

### 4.3. Tối ưu hiệu năng cập nhật `last_seen_at`
- Để tránh mỗi lần chuyển bài học lại ghi DB một lần, `DeviceGuard` chỉ cập nhật `active_sessions.last_seen_at = NOW()` khi `NOW() - last_seen_at > 5 phút`.

---

## 5. Hàm lõi `confirmOrderAndGrantAccess` & Đường mở rộng Webhook tự động

### 5.1. Nguyên tắc nguyên tử & Chống bấm đúp (Idempotent)
Dù được gọi từ nút duyệt tay của Admin ở v1 hay từ Webhook ngân hàng ở v2, mọi xác nhận thanh toán đều đi qua **duy nhất 1 hàm lõi** `confirmOrderAndGrantAccess(orderId, actorId)`:
1. Mở transaction và khóa dòng đơn hàng (`FOR UPDATE` trên Supabase).
2. Nếu `order.status === 'confirmed'` → trả về kết quả thành công ngay lập tức (an toàn tuyệt đối khi Admin bấm đúp hoặc webhook gửi lặp).
3. Nếu `order.status !== 'pending' && order.status !== 'reported_paid'` → ném lỗi `409 INVALID_STATE_TRANSITION`.
4. Xác định danh sách `book_id` (`1` cuốn nếu `target_type === 'book'`, toàn bộ `combo_items` nếu `target_type === 'combo'`).
5. Với từng `book_id`, tính `new_expires_at` theo đúng **Ma trận 4 tình huống** (đã chốt ở Tài liệu 01):
   - Đang là `Trọn đời (NULL)` → giữ nguyên `NULL`.
   - Gói mới là `Trọn đời (duration_days_snapshot IS NULL)` → nâng lên `NULL`.
   - Cả hai đều có hạn → `GREATEST(COALESCE(old_expires_at, NOW()), NOW()) + duration_days_snapshot ngày`.
6. Cập nhật `entitlements`, ghi `entitlement_logs` và chuyển `orders.status = 'confirmed'`, `confirmed_at = NOW()`, `confirmed_by = actorId`.

### 5.2. Đường mở rộng sang Webhook tự động ở v2 (SePay / PayOS / Casso)
Khi lượng đơn hàng tăng cao ở v2, chỉ cần thêm 1 endpoint `POST /api/webhooks/payment` thực hiện 4 bước:
1. Xác thực chữ ký / API Key từ nhà cung cấp (từ chối `401` nếu sai).
2. Tách `order_code` (theo mẫu `FD[A-Z0-9]{6}`) từ nội dung chuyển khoản ngân hàng.
3. Tìm đơn hàng đang `pending` hoặc `reported_paid`, kiểm tra `so_tien_nhan >= order.amount_vnd`.
4. Gọi lại đúng hàm `confirmOrderAndGrantAccess(order.id, null)` (với `payment_method = 'vietqr_auto'`) — không phải viết lại bất kỳ logic cộng dồn ngày hay mở khóa sách nào.

---

## 6. Tích hợp VietQR & Thông báo Telegram Bot chịu lỗi

### 6.1. Sinh mã VietQR chuẩn Napas
- URL ảnh tạo trên server theo mẫu:
  `https://img.vietqr.io/image/${VIETQR_BANK_ID}-${VIETQR_ACCOUNT_NO}-${VIETQR_TEMPLATE}.png?amount=${order.amountVnd}&addInfo=${order.orderCode}&accountName=${encodeURIComponent(VIETQR_ACCOUNT_NAME)}`
- Cung cấp thêm `GET /api/orders/[id]/qr-image` tải ảnh từ server về rồi trả cho trình duyệt kèm `Content-Disposition: attachment` để nút **"Tải ảnh mã QR"** hoạt động ổn định trên cả iOS Safari và Android Chrome.

### 6.2. Thông báo Telegram Bot (Chỉ thông báo một chiều, chịu lỗi)
- Khi `POST /api/orders/[id]/report-paid` lưu DB thành công, gọi `notifyAdminOrderReported(order)` gửi tin nhắn tới `TELEGRAM_ADMIN_CHAT_ID`:
  ```text
  [FastDocs] Khách báo đã chuyển khoản
  Mã đơn: FD7A9M2K
  Số tiền: 179.000 đ
  Sản phẩm: Lý thuyết Đồ thị ứng dụng... (90 ngày)
  Học viên: minh.nguyen@gmail.com
  Ghi chú: Nguyen Van A - 4321
  Duyệt nhanh: https://fastdocs.vn/admin/orders?highlight=<orderId>
  ```
- **Chịu lỗi (Fault-Tolerant)**: dùng `AbortController` với timeout **3 giây** bọc trong `try/catch`. Nếu `TELEGRAM_BOT_TOKEN` chưa cấu hình (ở máy mock) hoặc Telegram bị chậm/lỗi mạng, chỉ ghi `console.warn`, tuyệt đối không trả lỗi `500` cho khách.

---

## 7. Validation (`zod`), 3 Hàng rào chống báo giả & Rate Limiting

### 7.1. Thực thi 3 Hàng rào chống báo chuyển khoản giả ở Server
1. **Giới hạn đơn chờ**: Trong `POST /api/orders`, sau khi chạy Lazy Expiration, đếm số đơn của `user_id` có `status IN ('pending', 'reported_paid')`. Nếu `>= 2` → trả `403 ORDER_LIMIT_REACHED`.
2. **Báo 1 lần trên đúng trạng thái**: Trong `POST /api/orders/[id]/report-paid`, bắt buộc `order.status === 'pending'` và chưa quá 24h; chuyển sang `reported_paid` ngay trong giao dịch nên không thể bấm báo lặp.
3. **Hạ nhiệt 24h khi bị từ chối nhiều lần**: Đếm số đơn của `user_id` có `status === 'rejected_unpaid'` và `rejected_at >= NOW() - 24 giờ`. Nếu `>= 3` → từ chối `report-paid` với mã `403 REPORT_COOLDOWN`.

### 7.2. Giới hạn tần suất (Rate Limiting)

| Nhóm API | Ngưỡng đề xuất | Mục đích |
|---|---|---|
| `POST /api/orders` | 10 lần / 10 phút / user | Tránh spam tạo đơn liên tục |
| `POST /api/orders/[id]/report-paid` | 5 lần / 10 phút / user | Phối hợp cùng 3 hàng rào chống spam Telegram |
| `GET /api/orders/[id]/status` | 30 lần / phút / IP+user | Đủ cho polling 15–20s, chặn quét tự động |
| `GET /api/media/...` | 60 lần / phút / user | Đủ cho bài học nhiều hình, chặn script tải hàng loạt |

---

## 8. Thiết kế `Repository Pattern` (`LocalJsonRepository` vs `SupabaseRepository`)

Mọi Route Handler và Service chỉ làm việc với interface `AppRepository` tại `src/lib/repositories/types.ts`:

```ts
export interface AppRepository {
  // Danh mục công khai & Admin
  listBooks(filter?: { subject?: string; grade?: string; q?: string; includeAllStatuses?: boolean }): Promise<BookRecord[]>;
  getBookBySlug(slug: string): Promise<BookWithPlans | null>;
  listCombos(includeAllStatuses?: boolean): Promise<ComboWithPlans[]>;
  getComboBySlug(slug: string): Promise<ComboWithPlans | null>;
  upsertBook(input: UpsertBookInput): Promise<BookRecord>;
  upsertCombo(input: UpsertComboInput): Promise<ComboWithPlans>;

  // Đơn hàng
  createOrder(input: { userId: string; planId: string; maxPendingOrders: number }): Promise<OrderRecord>;
  getOrderById(orderId: string): Promise<OrderDetail | null>;
  listOrdersForUser(userId: string): Promise<OrderDetail[]>;
  listOrdersForAdmin(filter?: { status?: OrderStatus; q?: string }): Promise<OrderDetail[]>;
  reportOrderPaid(input: { orderId: string; userId: string; note?: string }): Promise<OrderRecord>;
  cancelOrder(input: { orderId: string; actorId: string; isAdmin: boolean }): Promise<OrderRecord>;
  rejectOrderUnpaid(input: { orderId: string; adminId: string; reason?: string }): Promise<OrderRecord>;
  confirmOrderAndGrantAccess(input: { orderId: string; actorId: string | null }): Promise<ConfirmOrderResult>;

  // Quyền đọc & Tiến độ
  getEntitlement(userId: string, bookId: string): Promise<EntitlementRecord | null>;
  listUserLibrary(userId: string): Promise<LibraryItem[]>;
  adjustEntitlementManual(input: ManualEntitlementInput): Promise<EntitlementRecord>;
  getProgress(userId: string, bookId: string): Promise<ReadingProgressRecord | null>;
  saveProgress(input: SaveProgressInput): Promise<void>;

  // Phiên thiết bị
  registerOrTouchDeviceSession(input: RegisterDeviceInput): Promise<DeviceSessionResult>;
  verifyDeviceSession(userId: string, deviceTokenHash: string): Promise<{ valid: boolean; sessionId?: string }>;
  listActiveSessions(userId: string): Promise<ActiveSessionRecord[]>;
  revokeSession(input: { sessionId: string; userId: string }): Promise<void>;
}
```

- **`LocalJsonRepository`**: Đọc/ghi file JSON có khóa tuần tự (in-process mutex) trong `.local-data/` để tránh ghi đè khi nhiều request đến cùng lúc trên máy local.
- **`SupabaseRepository`**: Gọi PostgreSQL qua `@supabase/supabase-js` (Service Role trên server) và gọi RPC `confirm_order_and_grant_access` cho thao tác duyệt đơn nguyên tử.

---

## 9. Checklist kiểm thử tầng Backend

| STT | Ca kiểm thử bắt buộc | Kết quả mong đợi |
|---|---|---|
| 1 | Bấm duyệt cùng 1 đơn `POST /api/admin/orders/[id]/confirm` 2 lần liên tiếp | Lần 1 mở sách + cộng ngày; lần 2 trả thành công idempotent, **không cộng đôi ngày**. |
| 2 | Học viên đang còn hạn 20 ngày, mua thêm gói 90 ngày (hoặc Combo chứa sách đó) | Hạn mới = `hạn cũ + 90 ngày`, có ghi nhận trong `entitlement_logs`. |
| 3 | Học viên đang có **Trọn đời**, mua thêm Combo có gói 90 ngày chứa sách đó | Sách đó **giữ nguyên Trọn đời** (`expires_at = NULL`); các sách khác trong Combo được cộng 90 ngày. |
| 4 | Đơn `pending` quá 24 giờ | Tự động chuyển `expired` khi đọc hoặc bấm báo CK; từ chối `report-paid` với `409`. |
| 5 | Tạo đơn thứ 3 khi đang có 2 đơn `pending`/`reported_paid` | Trả `403 ORDER_LIMIT_REACHED`; sau khi tự hủy 1 đơn thì tạo mới thành công. |
| 6 | Tài khoản bị Admin đánh dấu `rejected_unpaid` 3 lần trong 24h rồi bấm báo CK lần 4 | Sách vẫn khóa; lần 4 bị chặn `403 REPORT_COOLDOWN`. |
| 7 | User thường đăng nhập thiết bị thứ 3; Admin đăng nhập thiết bị thứ 3 và thứ 6 | User thường bị thu hồi thiết bị thứ 1 (`401 DEVICE_REVOKED`); Admin dùng được 5 thiết bị, tới thiết bị thứ 6 mới thu hồi thiết bị thứ 1. |
| 8 | User thường gọi `/api/admin/orders`, hoặc tắt mạng Telegram khi báo CK | `/api/admin/*` trả `403 FORBIDDEN`; lỗi Telegram không làm thất bại `POST /api/orders/[id]/report-paid`. |
