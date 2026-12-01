# Biên bản Kiểm định Chuyên sâu `rev-006` — `style-4-kinetic-library` (*Thư viện Động*)

- **Mã biên bản**: `rev-006`
- **Ngày ghi nhận**: `2026-12-01`
- **Đối tượng kiểm định**: [demo.html](../design/styles/style-4-kinetic-library/demo.html) và [spec.md](../design/styles/style-4-kinetic-library/spec.md)
- **Kế hoạch khắc phục**: [fix-rev-006_2026-12-01_khac-phuc-kinetic-library.md](../plans/fix-rev-006_2026-12-01_khac-phuc-kinetic-library.md)
- **Quy chuẩn đối chiếu**: [AGENTS.md](../../AGENTS.md), [02-visual-review-rubric.md](../design/02-visual-review-rubric.md)
- **Trạng thái**: `Đã sửa & Kiểm chứng`

---

## 1. Tổng kết Mức độ Vấn đề

| Mức độ | Số lượng | Mã lỗi |
|---|---|---|
| **`P0` (Chặn duyệt / Vỡ bố cục / Lỗi tương tác lõi)** | `3` | `REV-006-01`, `REV-006-02`, `REV-006-03` |
| **`P1` (Quan trọng / Trải nghiệm & Thiếu chi tiết 16 trang)** | `4` | `REV-006-04`, `REV-006-05`, `REV-006-06`, `REV-006-07` |
| **`P2` (Cải thiện tinh xảo & Accessibility)** | `1` | `REV-006-08` |

---

## 2. Danh sách Vấn đề Chi tiết

### `REV-006-01` (`P0`) — Vỡ bố cục Mobile `375px` & Bóp nghẹt lưới Desktop `1280px`
- **Vị trí**: `screen-book-detail`, `screen-combo-detail`, và `.grid-4` trong `demo.html`.
- **Hiện tượng**:
  - `screen-book-detail` dùng inline `style="grid-template-columns:280px 1fr; gap:28px; align-items:start;"` và `screen-combo-detail` dùng inline `style="display:grid; grid-template-columns:1.3fr 0.7fr; gap:24px; align-items:center;"`. Vì inline style có độ ưu tiên cao hơn CSS `@media (max-width: 900px)`, trên màn hình Mobile `375px` hai trang này **không co về 1 cột**, gây tràn ngang và bóp nát nội dung.
  - Thiếu breakpoint trung gian (`1024px–1280px`): khi có Left Rail `248px` bên trái, `.grid-4` ở vùng nội dung còn lại bị ép xuống ~210px/cột, quá chật cho bìa sách và tiêu đề dài.

### `REV-006-02` (`P0`) — Lỗi tương tác giả trên Sidebar Series & Bộ lọc Danh mục
- **Vị trí**: `.rail-series-list` trong Left Rail và `#screen-books`.
- **Hiện tượng**:
  - Cả 4 nút lọc nhanh theo Series ở thanh bên trái (`Tổ hợp & Đồ thị`, `Số học & Đại số`, `Hình học Phẳng`, `Giải tích & BĐT`) đều gọi nhầm `filterBooksSeries('all')` thay vì truyền mã series tương ứng (`to-hop`, `so-hoc`, `hinh-hoc`, `giai-tich`).
  - Nút lọc trên `#screen-books` ghi `"Tất cả (4)"` nhưng danh sách chỉ có **3 cuốn** (thiếu cuốn Giải tích & Bất đẳng thức), thiếu ô tìm kiếm theo tên/từ khóa, thiếu lọc trạng thái (`Đang mở bán` / `Sắp phát hành`) và không đổi trạng thái `active` trên nút lọc đang chọn.

### `REV-006-03` (`P0`) — Bìa sách SVG `17:24` sơ sài & Tràn chữ
- **Vị trí**: Các thẻ `.book-cover` ở `screen-home`, `screen-books`, `screen-book-detail`, `screen-library`.
- **Hiện tượng**:
  - Bìa `Số học Đồng dư` đặt chuỗi `a ≡ b (mod p)` cỡ `24px` nằm tràn ra ngoài khung `rect width="100"`.
  - Các bìa SVG còn lại mới ở mức phác thảo thô, thiếu cấu trúc lưới bìa xuất bản đồng nhất (gáy sách, mã Series, tác giả, minh họa hình học chuẩn tọa độ).

### `REV-006-04` (`P1`) — Bento Hero chật chội, tái phạm motif 3 ô KPI SaaS & thiếu Proof Explorer
- **Vị trí**: `.bento-hero` trên `screen-home` và đối chiếu với [spec.md](../design/styles/style-4-kinetic-library/spec.md).
- **Hiện tượng**:
  - Hero 3 cột (`1.35fr 0.9fr 0.95fr`) bên cạnh Left Rail `248px` khiến cột tiêu đề bị ép hẹp ở `1280px`, làm `h1` gãy nhiều dòng nặng nề.
  - Cột 3 dùng 3 ô số liệu (`10`, `5–15p`, `100%`) giống khuôn mẫu SaaS chung chung.
  - `spec.md` cam kết trang chủ có **Trình khám phá Chứng minh 2 tầng gợi ý**, nhưng `demo.html` chưa đưa vào trang chủ.

### `REV-006-05` (`P1`) — Phòng thí nghiệm `W₅` lỗi Dark Mode & thiếu UX chứng minh
- **Vị trí**: Hàm `renderW5()` và `#w5-svg` trên `screen-home`.
- **Hiện tượng**:
  - Ở Dark Mode (`[data-theme="dark"]`), đỉnh chưa tô vẫn cứng màu `#FFFFFF` với viền `#0B1917`, gây chói và mất hài hòa nền tối.
  - Khi có cạnh xung đột, hệ thống chỉ báo số lượng mà chưa chỉ đích danh cặp đỉnh trùng màu (ví dụ `(v₀, v₁)`), chưa cho phép click lại đỉnh để bỏ tô, và thiếu nút thử thách 3 màu để người dùng tự trải nghiệm vì sao 3 màu thất bại trên `W₅`.

### `REV-006-06` (`P1`) — Nhiều trang phụ & Admin còn sơ sài (stub) so với đặc tả `01–07`
- **Vị trí**: `screen-reader`, `screen-legal`, `screen-library`, `screen-checkout`, `screen-admin-*`.
- **Hiện tượng**:
  - `screen-reader`: thiếu nút & Drawer Mục lục (TOC), thiếu nút chuyển Bài trước / Bài sau, `ReaderToolbar` dễ tràn trên `375px`.
  - `screen-legal`: chỉ có 1 thẻ tĩnh 3 đoạn, thiếu tab chuyển 3 văn bản pháp lý (`Điều khoản`, `Bảo mật`, `Hoàn tiền & SLA`).
  - `screen-library`: thiếu tab lọc (`Tất cả` / `Đang hiệu lực` / `Trọn đời`), thanh tiến độ đọc và mục quản lý thiết bị (`1 / 2 thiết bị`).
  - `screen-checkout`: thiếu thông tin ngân hàng thụ hưởng (Ngân hàng, Số TK, Chủ TK) + nút sao chép từng trường.
  - `screen-admin-orders`: thiếu giao diện thẻ Mobile-first (`375px`), thiếu ô tìm kiếm mã đơn/email, và sau khi Duyệt/Từ chối qua Modal, nút hành động cũ trên dòng không ẩn/cập nhật sạch.
  - `screen-admin-books`, `screen-admin-combos`, `screen-admin-entitlements`: bảng tĩnh quá mỏng (2–3 dòng), thiếu thanh tìm kiếm/lọc và thao tác quản trị.

### `REV-006-07` (`P1`) — Đè lớp UI giữa `Dev Screen Switcher` và `StickyBuyBar` trên Mobile
- **Vị trí**: `.dev-switcher` và `#sticky-buy-bar` ở chế độ Mobile (`≤ 900px`) trên `screen-book-detail`.
- **Hiện tượng**: Cả hai cùng ghim ở góc dưới (`bottom: 14px; right: 14px` vs `bottom: 0; right: 0`), khiến `.dev-switcher` (`z-index: 90`) che khuất nút `"Mua ngay VietQR"` của `.sticky-buy-bar`.

### `REV-006-08` (`P2`) — Thiếu `:focus-visible`, độ sâu phân lớp và chỉ báo trang trên Mobile Topbar
- **Vị trí**: CSS chung và `.mobile-topbar`.
- **Hiện tượng**: Chưa khai báo `:focus-visible` rõ nét cho nút và đỉnh SVG tương tác bàn phím; thẻ nền trắng `#FFFFFF` trên nền `#F3F5F7` thiếu bóng viền tinh tế; Mobile Topbar chưa hiển thị tên trang đang xem.
