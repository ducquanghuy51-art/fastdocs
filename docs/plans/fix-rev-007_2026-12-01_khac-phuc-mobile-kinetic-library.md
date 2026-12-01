# Kế hoạch Khắc phục Mobile `fix-rev-007` — `style-4-kinetic-library`

- **Mã kế hoạch**: `fix-rev-007`
- **Biên bản nguồn**: [rev-007_2026-12-01_kiem-toan-mobile-kinetic-library.md](../reviews/rev-007_2026-12-01_kiem-toan-mobile-kinetic-library.md)
- **File mục tiêu**: [demo.html](../design/styles/style-4-kinetic-library/demo.html)
- **Trạng thái**: `Đã sửa & Kiểm chứng`

---

## Bảng ánh xạ 1-1 Mã lỗi → Giải pháp → Kiểm chứng

| Mã lỗi | Giải pháp CSS / HTML trên `demo.html` | Cách kiểm chứng |
|---|---|---|
| `REV-007-01` | Đổi mọi grid ở `@media (max-width: 900px)` sang `grid-template-columns: minmax(0, 1fr);`, thêm `min-width: 0` cho các phần tử con trực tiếp; ở `@media (max-width: 640px)` đặt `.btn { white-space: normal; text-align: center; line-height: 1.35; }`. | Không còn `.btn { white-space: nowrap }` ép tràn `375px`; mọi grid con đều `min-width: 0`. |
| `REV-007-02` | Chuẩn hóa lề thở Mobile: `.app-main { padding: 20px 18px 104px; }`, `.mobile-topbar { padding: 0 16px; }`, `.checkout-header { padding: 12px 16px; }`, `.hero-thesis { padding: 20px 18px; }`, `.hero-stage { padding: 20px 16px; }`, `.lab-panel { padding: 18px 16px; }`, `.card { padding: 16px; }`, `.book-card .book-cover, .book-detail-layout .book-cover { max-width: 200px; margin: 0 auto; }`, dùng class `.auth-card` thay inline `padding: 28px`. | Mọi view Mobile có khoảng thở `16–18px` đều hai bên, bìa sách cân đối. |
| `REV-007-03` | Gắn `.admin-brand` và `.admin-back-wrap`; ở `≤ 900px` ẩn `.admin-brand`, bỏ `border-top` của `.admin-back-wrap`, đặt `.admin-rail { padding: 10px 16px; gap: 6px; align-items: center; }` và `.admin-rail .rail-link { width: auto; white-space: nowrap; flex-shrink: 0; }`. | Thanh Admin trên Mobile là dải pill ngang gọn gàng, không vỡ khung. |
| `REV-007-04` | Sửa `screen-books` dùng `.books-search-wrap` (`min-width: 0; width: 100%;` trên mobile); `screen-library` dùng `.library-book-card` xếp dọc gọn ở `≤ 520px`; `screen-checkout` và `screen-reader` thêm `flex-wrap: wrap` + `.reader-article { padding: 24px 18px 96px; }`. | `0` inline `min-width: 240px`; không còn hàng flex ép nghẹt chữ ở `375px`. |
| `REV-007-05` | Ở `@media (max-width: 640px)`: `.reader-watermark { position: static; margin-top: 24px; }` và `.dev-switcher.open { left: 16px; right: 16px; max-width: none; }`. | Không đè watermark và không lệch lề khi mở Dev Switcher trên Mobile. |
