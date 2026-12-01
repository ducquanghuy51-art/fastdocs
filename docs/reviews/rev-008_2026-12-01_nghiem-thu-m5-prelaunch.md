# Biên bản Kiểm định Pre-Launch M5 (`rev-008`)

- **Ngày lập**: 2026-12-01
- **Phạm vi**: Kiểm thử 3 tầng, Security Headers, Monitoring & Sẵn sàng Production (M0 → M5)
- **Kết quả tổng hợp**: `0` lỗi `P0`, `0` lỗi `P1`, `0` lỗi `P2` trong phạm vi Local/Mock; **còn hạng mục Tầng 3 & SOP 4 phụ thuộc hạ tầng thật / thiết bị thật của chủ dự án**.

---

## 1. Các hạng mục đã kiểm chứng đạt (100% PASS)

| Hạng mục | Bằng chứng thực tế | Trạng thái |
|---|---|---|
| **Typecheck** (`npm run typecheck`) | `tsc --noEmit` thoát mã `0` | `Đạt` |
| **Tầng 1 & 2 Tests** (`npm run test`) | `7` file, `31/31` test cases xanh (`m0-foundation`, `auth-device`, `catalog-library`, `style-compliance`, `orders-entitlements`, `reader-security`, `production-readiness`) | `Đạt` |
| **Tầng 2B Style Gate** (`npm run test:style`) | `98` file sạch chuẩn `Editorial Spark`, `19/19` token khớp, `0` `small-caps`, `0` chuỗi `$...$` thô | `Đạt` |
| **Production Build** (`npm run build`) | Next.js 15 build sạch toàn bộ routes, API và pages | `Đạt` |
| **Rà soát Client Bundle** | Quét `66` file `.next/static/chunks/*.js`: `0` rò rỉ biến bí mật server (`SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `RESEND_API_KEY`, `SENTRY_AUTH_TOKEN`) | `Đạt` |
| **Security Headers & Region** | `vercel.json` khóa `["sin1"]`; `GET /` trả đủ `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN`; `/api/sessions` trả `Cache-Control: private, no-store` | `Đạt` |
| **Monitoring & Error Boundaries** | `@sentry/nextjs` cấu hình `beforeSend: scrubSensitiveEventData` lọc cookie `mb_device_token` / header `authorization`; Vercel Web Analytics script nạp ở `VERCEL=1`; có `error.tsx` & `global-error.tsx` tiếng Việt | `Đạt` |

---

## 2. Hạng mục Tầng 3 & SOP 4 cần hoàn tất khi nối hạ tầng thật

Các mục sau **chưa thể kiểm tự động trên máy local** và cần người dùng cấu hình tài khoản thật:
1. **Supabase Singapore (`ap-southeast-1`)**: Chạy `supabase/migrations/0001_init.sql`, tạo Private Bucket `books`, nạp nội dung sách thật từ `mdx-book`, gắn `DATA_BACKEND=supabase`, `CONTENT_SOURCE=supabase`.
2. **Resend Custom SMTP + Google OAuth**: Cấu hình SMTP gửi OTP/Magic Link cho `fastdocs.vn` và Client ID/Secret Google OAuth.
3. **Telegram Bot & VietQR thật**: Khai báo `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`, `VIETQR_BANK_ID`, `VIETQR_ACCOUNT_NO`, `VIETQR_ACCOUNT_NAME` trên Vercel `sin1`.
4. **Kiểm thử trên điện thoại thật (iOS Safari & Android Chrome)**: Chạy 1 đơn thật giá trị nhỏ (2.000 đ) → quét VietQR → báo CK → nhận Telegram → Admin duyệt trên điện thoại → đọc bài khóa có Watermark + KaTeX + `iframe` mô phỏng.
