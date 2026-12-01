# Kế hoạch Sửa lỗi Review `rev-004`: Khắc phục 10 Lỗi `Editorial Spark`

- **Nguồn review**: [rev-004_2026-12-01_kiem-dinh-chuyen-sau-editorial-spark.md](../reviews/rev-004_2026-12-01_kiem-dinh-chuyen-sau-editorial-spark.md)
- **Ngày lập**: 2026-12-01
- **Trạng thái chung**: `Đã sửa & Kiểm chứng`

| Mã lỗi | Mức độ | File cần sửa | Giải pháp & Cách kiểm chứng | Trạng thái |
|---|---|---|---|---|
| `REV-004-01` | `P0` | `docs/design/styles/style-bc-editorial-spark/demo.html` | Loại bỏ 100% chuỗi `$...$` thô; render công thức bằng HTML/CSS toán học (`EB Garamond` italic + ký hiệu chuẩn `≥`, `deg(v)`). Kiểm chứng regex HTML body: `0` chuỗi `$` thô. | `Đã sửa & Kiểm chứng` |
| `REV-004-02` | `P0` | `docs/design/styles/style-bc-editorial-spark/demo.html` | Cài đặt `applyRouteGroupChrome()` tách 4 không gian: `(store)` có StoreHeader+Footer, `(checkout)` Distraction-free, `(reader)` chỉ có `ReaderToolbar`, `admin` có `AdminHeader` 5 tab. | `Đã sửa & Kiểm chứng` |
| `REV-004-03` | `P0` | `docs/design/styles/style-bc-editorial-spark/demo.html` | Đồng bộ dùng bìa sách SVG `17:24` có nếp gáy & chiều sâu ở `/books`, `/books/[slug]`, `/combos`, `/library`. | `Đã sửa & Kiểm chứng` |
| `REV-004-04` | `P0` | `docs/design/styles/style-bc-editorial-spark/demo.html` | Thay đồ thị $K_4$ bằng **đồ thị cánh bướm 5 đỉnh – 6 cạnh** (tâm bậc 4, 4 đỉnh ngoài bậc 2 — tồn tại chu trình Euler thật qua cả 6 cạnh). | `Đã sửa & Kiểm chứng` |
| `REV-004-05` | `P1` | `docs/design/styles/style-bc-editorial-spark/demo.html` | Thống nhất **1 màu Primary CTA duy nhất** (`--store-accent`) trên toàn bộ 16 trang (kể cả Combo Band). | `Đã sửa & Kiểm chứng` |
| `REV-004-06` | `P1` | `docs/design/styles/style-bc-editorial-spark/demo.html` | Hero cột phải chỉ dành trọn cho cuốn sách 3D cỡ lớn (`265px`); đưa Phòng thực hành Euler xuống tầng riêng cạnh *Open-Book Spread*. | `Đã sửa & Kiểm chứng` |
| `REV-004-07` | `P1` | `docs/design/styles/style-bc-editorial-spark/demo.html` | Dùng biến semantic `--sem-ok/warn/err` đạt WCAG AA cho Light/Dark; cho *Open-Book Spread* tự chuyển nền tối `co-dien` khi bật Dark Mode. | `Đã sửa & Kiểm chứng` |
| `REV-004-08` | `P1` | `docs/design/styles/style-bc-editorial-spark/demo.html` | Thêm nút Hamburger (`≡`) + Mobile Drawer ở `375px`; cho `.toc-row` tự bọc dòng gọn không tràn ngang. | `Đã sửa & Kiểm chứng` |
| `REV-004-09` | `P2` | `docs/design/styles/style-bc-editorial-spark/demo.html` | Tô sáng mục `Active Nav` trên Header & AdminHeader; bổ sung `Breadcrumb` cho trang chi tiết và `/admin/*`. | `Đã sửa & Kiểm chứng` |
| `REV-004-10` | `P2` | `docs/design/styles/style-bc-editorial-spark/demo.html` | Thêm bìa `17:24` & `<details>` accordion mục lục ở `/books/[slug]`; chạy đồng hồ 24h thật bằng `setInterval`; thêm tab lọc + Confirm Modal ở `/admin/orders`. | `Đã sửa & Kiểm chứng` |
