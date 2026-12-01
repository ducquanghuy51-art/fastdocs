# Kế hoạch Triển khai Mốc M2: Cửa hàng & Tủ sách (`FastDocs`)

- **Ngày lập**: 2026-12-01
- **Trạng thái**: `Chờ nghiệm thu`
- **Tài liệu đối chiếu bắt buộc**: [01-product-prd.md](../specs/01-product-prd.md), [02-ui-ux-design.md](../specs/02-ui-ux-design.md), [03-frontend-architecture.md](../specs/03-frontend-architecture.md)

---

## 1. Mục tiêu của M2
Hoàn thiện toàn bộ giao diện Cửa hàng và Tủ sách theo đúng Design System (`--store-*` Light/Dark, phông `EB Garamond` + `Be Vietnam Pro` self-hosted, ảnh bìa tỷ lệ **`17:24`** không tự sinh, chống chớp màn hình `FOUC = 0`, `StickyBuyBar` trên Mobile).

## 2. Các bước thực hiện chi tiết

1. **Thiết lập Design Tokens, Phông chữ & Web App Manifest**:
   - Cấu hình `EB Garamond` và `Be Vietnam Pro` self-hosted trong `src/app/layout.tsx` (không dùng `small-caps`, dùng `tabular-nums` cho giá tiền).
   - Khai báo đầy đủ biến `--store-*` (Light/Dark) và màu ngữ nghĩa; đọc cookie `fd_store_theme` ngay ở Server Layout để đạt `FOUC = 0`.
   - Tạo `src/app/manifest.webmanifest` cơ bản cho `FastDocs`.
2. **Xây dựng bộ Component Cửa hàng (`src/components/store/` & `src/components/ui/`)**:
   - `StoreHeader` (Drawer mobile, nút `ThemeToggle`), `StoreFooter` (kênh **Zalo**, **Fanpage Facebook**, 3 trang pháp lý).
   - `BookCover`: cố định `aspect-[17/24]`, viền mảnh + nếp gáy mờ, hỗ trợ xếp lớp bìa Combo khi chưa có ảnh riêng (không tự sinh bìa bằng code cho bản thương mại).
   - `BookCard`: hiển thị thông số định lượng ngắn, giá thấp nhất, nhãn *"Sắp ra mắt"* cho `coming_soon`.
   - `CatalogFilters` (đồng bộ URL `searchParams`), `PlanSelector` + `StickyBuyBar` (đồng bộ qua `BookPurchaseContext`), `TocTree` (hiển thị 3 tầng gắn nhãn *Đọc thử* / *Khóa*).
3. **Xây dựng các trang Route Group `(store)/`**:
   - `/` (Trang chủ: giới thiệu ngắn, sách nổi bật, combo tiết kiệm).
   - `/books` & `/books/[slug]` (đầy đủ thông số định lượng, đối tượng & kiến thức đầu vào, mục lục 3 tầng, gợi ý Combo, kênh hỗ trợ, `generateMetadata()` OpenGraph).
   - `/combos` & `/combos/[slug]` (liệt kê sách thành phần, so sánh mức tiết kiệm).
   - `/legal/[slug]` (3 trang: Điều khoản & Bản quyền, Thanh toán & Hoàn tiền, Bảo mật).
4. **Xây dựng Tủ sách (`/library`)**:
   - 3 tab (`Sách của tôi`, `Lịch sử đơn hàng`, `Thiết bị x/2`).
   - Xử lý đủ 3 trạng thái sách: còn hạn (> 7 ngày), sắp hết hạn ($\le 7$ ngày), và đã hết hạn (giữ nguyên thẻ + tiến độ học cũ + nút *Gia hạn để đọc tiếp*).
5. **Viết Test độc lập (`tests/catalog-library.test.ts` & `tests/style-compliance.test.ts`)**:
   - Kiểm tra lọc sách theo môn/từ khóa, phân loại trạng thái `coming_soon` vs `published` vs `archived`, tính số ngày còn lại và trạng thái sắp hết hạn ($\le 7$ ngày).
   - Kiểm tra tuân thủ `Editorial Spark`: cô lập 4 Route Groups, tách biệt `--store-*` và `--book-*`, tỷ lệ bìa `17:24`, `<details>` TOC 3 tầng, và logic đồ thị Euler cánh bướm 5 đỉnh 6 cạnh (bậc chẵn).

## 3. Tiêu chí nghiệm thu M2
- [ ] `npm run typecheck`, `npm run test`, `npm run test:style`, `npm run build` đều xanh.
- [ ] Kiểm thử trên trình duyệt Desktop `1280px` & Mobile `375px` (đạt 12/12 Visual Gate trong `02-visual-review-rubric.md` & `03-editorial-spark-governance.md`): đổi Sáng/Tối bấm F5 không chớp trắng (`FOUC = 0`), Monumental Hero + Đồ thị Euler + Open-Book Spread + Dark-Ink Combo Band `#111520` đúng chuẩn, lưới bìa `17:24` không lệch (`CLS = 0`), `StickyBuyBar` hoạt động mượt trên mobile, Console sạch lỗi đỏ.
- [ ] Commit sạch song ngữ Anh–Việt và được người dùng xác nhận đạt M2.
