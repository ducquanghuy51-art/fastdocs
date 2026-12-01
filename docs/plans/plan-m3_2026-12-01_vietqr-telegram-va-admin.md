# Kế hoạch Triển khai Mốc M3: VietQR, Telegram & Khu vực `/admin` (`FastDocs`)

- **Ngày lập**: 2026-12-01
- **Trạng thái**: `Chờ nghiệm thu`
- **Tài liệu đối chiếu bắt buộc**: [01-product-prd.md](../specs/01-product-prd.md), [02-ui-ux-design.md](../specs/02-ui-ux-design.md), [03-frontend-architecture.md](../specs/03-frontend-architecture.md), [04-backend-api.md](../specs/04-backend-api.md)

---

## 1. Mục tiêu của M3
Hoàn thiện trọn vẹn vòng đời mua hàng **Mua ngay → VietQR → Báo đã chuyển khoản → Telegram Bot → Admin duyệt trên điện thoại → Cộng dồn ngày / Bảo toàn Trọn đời**, kèm 3 hàng rào chống báo giả và toàn bộ 5 màn hình `/admin`.

## 2. Các bước thực hiện chi tiết

1. **Xây dựng Domain Services (`src/lib/services/`, `src/lib/vietqr/`, `src/lib/notifications/`)**:
   - `order-service.ts`: sinh `order_code` (`FD` + 6 ký tự loại bỏ `0/O`, `1/I/L`), Lazy Expiration 24 giờ, thực thi **3 hàng rào chống báo giả** (tối đa 2 đơn chờ, báo 1 lần/đơn, hạ nhiệt 24h khi bị `rejected_unpaid` ≥ 3 lần/24h).
   - `vietqr.ts`: tạo URL VietQR chuẩn Napas và hỗ trợ tải ảnh PNG qua server.
   - `telegram.ts`: gửi tin nhắn thông báo 1 chiều kèm link `/admin/orders?highlight=...`, timeout **3 giây** trong `try/catch` chịu lỗi.
2. **Tạo API Route Handlers Đơn hàng & Admin**:
   - Khách hàng: `POST /api/orders`, `GET /api/orders/[id]/status`, `POST /api/orders/[id]/report-paid`, `POST /api/orders/[id]/cancel`, `GET /api/orders/[id]/qr-image`.
   - Admin (`/api/admin/*`, bắt buộc `AdminGuard`): `GET /api/admin/orders`, `POST /api/admin/orders/[id]/confirm` (idempotent + cộng dồn/Trọn đời), `POST /api/admin/orders/[id]/reject-unpaid`, `POST /api/admin/orders/[id]/cancel`, `/api/admin/books`, `POST /api/admin/books/[id]/sync-manifest`, `/api/admin/combos`, `/api/admin/entitlements`.
3. **Xây dựng Trang Thanh toán `(checkout)/checkout/[orderId]/page.tsx`**:
   - Bố cục Distraction-free; nút **Tải ảnh mã QR**; nút Copy từng trường; đồng hồ đếm ngược 24h; SLA `07:30–22:30` (5–15p); hộp thoại xác nhận 2 bước + ô ghi chú; **polling nhẹ mỗi 15–20s** (chỉ khi tab hiển thị); nút tự hủy đơn `pending`.
4. **Xây dựng Khu vực Quản trị (`src/app/admin/`)**:
   - `/admin`: tổng quan nhanh (đơn chờ duyệt, quyền còn hạn, doanh thu).
   - `/admin/orders`: **Mobile-first dạng thẻ** tối ưu duyệt trong 10 giây (tab mặc định `reported_paid`, hộp thoại xác nhận chống chạm nhầm) + dạng bảng trên Desktop.
   - `/admin/books`, `/admin/combos`: quản lý sản phẩm, gói giá, đồng bộ `manifest.json` (`revalidateTag("catalog")`).
   - `/admin/entitlements`: tra cứu email, cấp tay / cộng ngày / nâng Trọn đời / thu hồi quyền (ghi `entitlement_logs`).
5. **Viết Bộ Test độc lập (`tests/orders-entitlements.test.ts`)**:
   - Test ma trận 4 trường hợp cộng dồn & bảo toàn Trọn đời với giá trị ngày cụ thể tính tay.
   - Test bấm duyệt đơn 2 lần liên tiếp (idempotent).
   - Test Lazy Expiration 24h, học viên tự hủy đơn `pending`, và 3 hàng rào chống báo CK giả.
   - Test Telegram lỗi mạng không làm hỏng API `report-paid`, và chặn `403` khi user thường gọi `/api/admin/*`.

## 3. Tiêu chí nghiệm thu M3
- [ ] `npm run typecheck`, `npm run test`, `npm run test:style`, `npm run build` đều xanh.
- [ ] Kiểm thử trọn luồng trên trình duyệt (Desktop `1280px` & Mobile `375px`): `(checkout)` và `admin` ẩn hoàn toàn `StoreHeader`/`StoreFooter`, dùng đúng semantic badges WCAG AA (`--sem-*`), Modal xác nhận 2 bước, Mobile-first Admin Cards; mua lẻ → báo CK → chuyển sang Admin duyệt → tab checkout khách tự chuyển xanh sau ≤ 20s; mua Combo trùng sách đang có Trọn đời → giữ nguyên Trọn đời.
- [ ] Commit sạch song ngữ Anh–Việt và được người dùng xác nhận đạt M3.
