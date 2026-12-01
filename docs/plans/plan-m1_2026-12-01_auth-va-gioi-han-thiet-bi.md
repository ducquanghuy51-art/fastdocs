# Kế hoạch Triển khai Mốc M1: Auth & Giới hạn thiết bị (`FastDocs`)

- **Ngày lập**: 2026-12-01
- **Trạng thái**: `Chờ nghiệm thu`
- **Tài liệu đối chiếu bắt buộc**: [03-frontend-architecture.md](../specs/03-frontend-architecture.md), [04-backend-api.md](../specs/04-backend-api.md), [AGENTS.md](../../AGENTS.md)

---

## 1. Mục tiêu của M1
Hoàn thiện luồng đăng nhập/đăng ký 3 phương thức (Email + mật khẩu, Google OAuth, Magic Link/OTP), cơ chế quản lý phiên thiết bị `mb_device_token` (`2` thiết bị cho học viên, `5` thiết bị cho Admin), và thanh chuyển nhanh tài khoản test khi chạy chế độ mock.

## 2. Các bước thực hiện chi tiết

1. **Cài đặt gói cần thiết (theo danh sách đã chốt)**:
   - Cài `@supabase/supabase-js`, `@supabase/ssr`, `zod`.
2. **Xây dựng tầng Auth & Device Session (`src/lib/auth/`)**:
   - Viết `session.ts`: đọc người dùng hiện tại từ cookie mock `fd_mock_user_id` (khi `DATA_BACKEND=mock`) hoặc từ `@supabase/ssr` (khi `DATA_BACKEND=supabase`).
   - Viết `device.ts`: sinh `mb_device_token` (32 bytes, cookie `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` ở prod), băm SHA-256 lưu vào `active_sessions`, phân tích `device_label` từ `User-Agent`, cập nhật `last_seen_at` tối ưu mỗi **5 phút**.
   - Viết `guards.ts`: `requireUser()`, `requireDeviceSession()`, `requireAdmin()` trả mã lỗi chuẩn (`401 UNAUTHENTICATED`, `401 DEVICE_REVOKED`, `403 FORBIDDEN`).
3. **Tạo API Route Handlers nhóm Auth & Sessions**:
   - `GET /auth/callback` (`src/app/auth/callback/route.ts`)
   - `POST /api/auth/session-sync`
   - `POST /api/auth/logout`
   - `GET /api/sessions` & `DELETE /api/sessions/[id]`
   - `POST /api/dev/switch-user` (chỉ bật khi `DATA_BACKEND=mock`, trả `404` ở production)
4. **Xây dựng giao diện Auth & Mock Switcher**:
   - Tạo `(checkout)/login/page.tsx` và `(checkout)/register/page.tsx` dùng shell không phân tâm chuẩn `Editorial Spark` (ẩn `StoreHeader`/`StoreFooter`), hỗ trợ 3 hình thức đăng nhập (ở mode mock cho chọn nhanh tài khoản test hoặc nhập email mẫu để kiểm luồng).
   - Tạo `src/components/dev/MockRoleSwitcher.tsx` (chuyển nhanh *Khách* / *Học viên* / *Admin*) chỉ render khi `DATA_BACKEND=mock`.
5. **Viết Test độc lập (`tests/auth-device.test.ts`)**:
   - Test học viên đăng nhập thiết bị thứ 3 → thiết bị thứ 1 tự động bị thu hồi (`revoked_at != null`), thiết bị 2 & 3 giữ nguyên.
   - Test Admin đăng nhập 5 thiết bị vẫn hợp lệ, tới thiết bị thứ 6 mới thu hồi thiết bị thứ 1.
   - Test tự xóa thiết bị cũ qua `DELETE /api/sessions/[id]` và chặn xóa thiết bị của người khác (`403`).

## 3. Tiêu chí nghiệm thu M1
- [ ] `npm run typecheck`, `npm run test`, `npm run build` đều xanh.
- [ ] Kiểm thử trên trình duyệt (Desktop & Mobile `375px`): chuyển đổi qua lại giữa 3 vai trò bằng `MockRoleSwitcher`, thử mô phỏng 3 trình duyệt/cookie khác nhau xác nhận thiết bị cũ bị báo `DEVICE_REVOKED`.
- [ ] Commit sạch song ngữ Anh–Việt và được người dùng xác nhận đạt M1.
