# Kế hoạch Khắc phục `fix-rev-006` — `style-4-kinetic-library` (*Thư viện Động*)

- **Mã kế hoạch**: `fix-rev-006`
- **Biên bản nguồn**: [rev-006_2026-12-01_kiem-dinh-chuyen-sau-kinetic-library.md](../reviews/rev-006_2026-12-01_kiem-dinh-chuyen-sau-kinetic-library.md)
- **File mục tiêu**: [demo.html](../design/styles/style-4-kinetic-library/demo.html), [spec.md](../design/styles/style-4-kinetic-library/spec.md)
- **Trạng thái**: `Đã sửa & Kiểm chứng`

---

## 1. Bảng ánh xạ 1-1 Mã lỗi → Giải pháp → Kiểm chứng

| Mã lỗi | Mức độ | File sửa | Giải pháp kỹ thuật & Thiết kế | Cách kiểm chứng |
|---|---|---|---|---|
| `REV-006-01` | `P0` | `demo.html` | Loại bỏ 100% `grid-template-columns` inline ở `screen-book-detail` và `screen-combo-detail`, chuyển sang class CSS responsive (`.book-detail-layout`, `.combo-detail-layout`). Bổ sung breakpoint `@media (max-width: 1240px)` đưa `.grid-4` về 2 cột và tối ưu padding khi có Left Rail. | `0` inline `grid-template-columns`; Mobile `375px` `scrollWidth <= 375`; Desktop `1280px` không bóp cột. |
| `REV-006-02` | `P0` | `demo.html` | Sửa cả 4 nút Series trên Left Rail gọi đúng `filterBooksSeries('to-hop' \| 'so-hoc' \| 'hinh-hoc' \| 'giai-tich')`, đồng thời highlight nút filter đang active trên `#screen-books`. Bổ sung đầy đủ cuốn thứ 4 (*Bất đẳng thức & Hàm lồi*), ô tìm kiếm theo tên/chủ đề và lọc trạng thái. | Click từng Series trên Left Rail nhảy sang `/books` và lọc đúng 100% thẻ sách tương ứng. |
| `REV-006-03` | `P0` | `demo.html` | Thiết kế lại trọn bộ 4 bìa SVG `17:24` theo cùng một hệ lưới xuất bản: dải gáy bên trái theo màu Series, mã số chuyên khảo, hình minh họa toán học nằm gọn trong `viewBox="0 0 170 240"` (khắc phục tràn chữ `a ≡ b (mod p)`), tiêu đề & tên tác giả cân đối. | Kiểm tra tọa độ SVG, không tràn khung ở cả 4 bìa, giữ chuẩn `aspect-ratio: 17 / 24`. |
| `REV-006-04` | `P1` | `demo.html`, `spec.md` | Tái cấu trúc Hero thành **Exhibition Spread 2 cột rộng thoáng** (trái: luận điểm chính + CTA + chỉ mục 4 Series; phải: sân khấu trưng bày bìa `17:24` nổi bật) — loại bỏ hoàn toàn 3 ô KPI kiểu SaaS. Bổ sung **Trình khám phá Chứng minh 2 tầng gợi ý** ngay trên Trang chủ dưới phần Hero/Lab. | Hero không còn 3 ô KPI SaaS; có Proof Explorer 2 tầng hoạt động trên `screen-home`; `spec.md` đồng bộ. |
| `REV-006-05` | `P1` | `demo.html` | Dùng CSS variables cho màu đỉnh/viền chưa tô trong `renderW5()` để hài hòa Dark Mode; cho phép click lại đỉnh đang cùng màu để bỏ tô; hiển thị đích danh cặp cạnh xung đột (vd `v₀–v₁`); thêm chế độ **Thử 3 màu** để minh họa trực tiếp lý do `χ(W₅) = 4`. | Kiểm tra W₅ ở cả Light & Dark Mode; thử 3 màu vs 4 màu hoạt động chính xác. |
| `REV-006-06` | `P1` | `demo.html` | Nâng cấp 6 nhóm màn hình phụ: (1) `screen-reader`: thêm **TOC Drawer** + nút `← Bài trước` / `Bài sau →` + toolbar gọn trên `375px`; (2) `screen-legal`: 3 tab văn bản pháp lý; (3) `screen-library`: tab lọc + progress bar + quản lý `1/2 thiết bị`; (4) `screen-checkout`: đủ thông tin ngân hàng + nút copy từng dòng; (5) `screen-admin-orders`: Mobile-first Order Cards (`≤ 900px`), ô tìm kiếm đơn, và xóa nút hành động cũ sau khi Modal duyệt/từ chối; (6) `screen-admin-books/combos/entitlements`: bổ sung thanh lọc & thao tác. | Kiểm tra từng màn hình trong `16/16` trang đều có dữ liệu đầy đủ và tương tác thật. |
| `REV-006-07` | `P1` | `demo.html` | Khi đang mở `screen-book-detail` trên Mobile (`≤ 900px`), tự động đẩy `.dev-switcher` lên `bottom: 76px` để không che khuất `.sticky-buy-bar`. | Kiểm tra vị trí 2 thanh trên viewport `375×812`. |
| `REV-006-08` | `P2` | `demo.html` | Thêm `:focus-visible` outline rõ nét (`2px solid var(--store-primary)`), thêm `box-shadow` hairline nhẹ cho `.card`, và hiển thị tên màn hình hiện tại trên `.mobile-topbar`. | Tab bàn phím thấy rõ focus ring; Mobile Topbar hiện ngữ cảnh trang. |

---

## 2. Quy trình thực hiện sau khi được phê duyệt
1. Cập nhật đồng bộ [spec.md](../design/styles/style-4-kinetic-library/spec.md) theo cấu trúc Hero Exhibition Spread mới.
2. Nâng cấp toàn diện [demo.html](../design/styles/style-4-kinetic-library/demo.html) giải quyết triệt để 8/8 mã lỗi `REV-006-01` → `REV-006-08`.
3. Chạy kiểm chứng tự động qua Node.js (đủ `16/16` screen IDs, `0` inline grid, `0` raw `$` LaTeX, JS hợp lệ, `0` broken links) và chuyển trạng thái `rev-006`, `fix-rev-006`, `PROGRESS.md` sang `Đã sửa & Kiểm chứng`.
