# Kế hoạch Triển khai Mốc M5: Kiểm thử 3 tầng & Deploy Production (`FastDocs`)

- **Ngày lập**: 2026-12-01
- **Trạng thái**: `Đã duyệt`
- **Tài liệu đối chiếu bắt buộc**: [06-content-and-security.md](../specs/06-content-and-security.md), [07-operations-and-testing.md](../specs/07-operations-and-testing.md), [AGENTS.md](../../AGENTS.md)

---

## 1. Mục tiêu của M5
Cấu hình hoàn chỉnh lớp bảo mật HTTP Headers, giám sát lỗi Sentry & Analytics, chạy trọn bộ Kiểm thử 3 tầng (Unit + Integration + Điện thoại thật) và đưa ứng dụng lên vận hành thực tế trên Vercel Singapore (`sin1`) + Supabase Singapore (`ap-southeast-1`) với tên miền dự kiến `fastdocs.vn`.

## 2. Các bước thực hiện chi tiết

1. **Cấu hình Security Headers & Monitoring**:
   - Cấu hình `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` trong `next.config.ts`.
   - Cài `@sentry/nextjs` (lọc bỏ cookie phiên và khóa bí mật) và bật `@vercel/analytics`.
   - Cấu hình `vercel.json` ép region `sin1` (Singapore).
2. **Kiểm thử Tự động Tầng 1 & Tầng 2**:
   - Chạy toàn bộ bộ test độc lập (`vitest`) bao phủ nghiệp vụ, state machine, idempotency, 3 hàng rào chống báo giả, giới hạn thiết bị và bảo mật API/Reader.
   - Rà soát bundle JS client bảo đảm không lộ bất kỳ biến môi trường server nào.
3. **Thiết lập Hạ tầng Production (SOP 4 trong Tài liệu 07)**:
   - Tạo project Supabase (`ap-southeast-1`), chạy `supabase/migrations/0001_init.sql`, tạo Private Bucket `books`, đẩy dữ liệu sách lên Storage.
   - Cấu hình Supabase Auth (Email/MK, Google OAuth, Magic Link/OTP) + **Resend Custom SMTP** cho `fastdocs.vn`.
   - Tạo Telegram Bot & điền đầy đủ biến môi trường trên Vercel.
   - Đăng ký tài khoản Admin đầu tiên và gán `role = 'admin'` qua SQL.
4. **Kiểm thử Tầng 3 trên Điện thoại thật (Pre-Launch Checklist)**:
   - Chạy checklist trên **iOS Safari** và **Android Chrome**: đọc thử Chương 1, Paywall Chương 2, quét VietQR & tải ảnh QR gửi Zalo, test 1 đơn thật giá trị nhỏ → nhận Telegram → duyệt trên điện thoại → đọc bài khóa có Watermark + KaTeX + mô phỏng `iframe`.
5. **Nghiệm thu cuối & Lưu trữ Biên bản Review**:
   - Lập biên bản kiểm định cuối cùng trong `docs/reviews/rev-001_...md` (ghi rõ mọi mục đã kiểm và mọi giới hạn nếu có).

## 3. Tiêu chí nghiệm thu M5
- [x] `npm run typecheck`, `npm run test`, `npm run test:style`, `npm run build` đều xanh.
- [ ] Toàn bộ checklist 3 tầng + 12/12 Visual Gate `Editorial Spark` (trên Desktop `1280px`, Mobile `375px`, điện thoại thật iOS/Android và 1 đơn thật) đạt 100%. *(Đã đạt Tầng 1, 2, 2B và kiểm định Headers/Bundle; còn Tầng 3 trên thiết bị thật khi deploy)*
- [x] Commit sạch song ngữ Anh–Việt và được người dùng xác nhận hoàn thành M5.
