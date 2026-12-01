# Biên bản Review Thiết kế `rev-005` — Xử lý trùng lặp `style-s-atelier-vivant`

- **Mã biên bản**: `rev-005`
- **Ngày ghi nhận**: `2026-12-01`
- **Đối tượng kiểm định**: `docs/design/styles/style-s-atelier-vivant/` (so sánh với [Editorial Spark](../design/styles/style-bc-editorial-spark/demo.html))
- **Quy chuẩn đối chiếu**: Quy tắc Đa dạng Phương án Thiết kế (4 trục) tại [AGENTS.md](../../AGENTS.md)
- **Trạng thái**: `Đã sửa & Kiểm chứng` (theo Hướng 2 được người dùng phê duyệt)

---

## 1. Kết quả kiểm định & Vấn đề phát hiện

| Mã lỗi | Mức độ | Mô tả vấn đề | Ảnh hưởng |
|---|---|---|---|
| `REV-005-01` | **`P0`** | **`style-s-atelier-vivant` sao chép khung giao diện và bảng màu của `style-bc-editorial-spark`**: Cùng nền giấy kem `#F6F3EB`, cùng màu nhấn đỏ thẫm `#96281B`, cùng cấu trúc Top Navbar + Hero 2 cột (chữ trái, sách phải) + các dải nội dung tương đồng ~95%, chỉ bổ sung thêm lớp `<canvas>` mờ và 2 tab nhỏ. | Vi phạm **Quy tắc Đa dạng Phương án Thiết kế (4 trục)** trong [AGENTS.md](../../AGENTS.md); không tạo ra giá trị lựa chọn thực sự cho người dùng. |

---

## 2. Phương án xử lý (Hướng 2)

Người dùng đã yêu cầu loại bỏ phương án trùng lặp và thực hiện **Hướng 2**:

1. **Xóa bỏ hoàn toàn** thư mục `docs/design/styles/style-s-atelier-vivant/` khỏi kho thiết kế.
2. **Xây mới 100% từ trang trắng** phong cách **`style-4-kinetic-library` (*Thư viện Động*)** ([spec.md](../design/styles/style-4-kinetic-library/spec.md) · [demo.html](../design/styles/style-4-kinetic-library/demo.html)) với cam kết:
   - Không tái sử dụng HTML/CSS từ `style-bc-editorial-spark`.
   - Khác biệt triệt để trên cả **4 trục**:
     1. **Bố cục & Điều hướng**: **Fixed Left Library Rail (`248px`)** cho `(store)` (thu gọn thành Mobile Drawer `≤ 900px`) + **Exhibition Bento Hero 3 cột** thay vì Top Navbar + Hero 2 cột.
     2. **Thế giới màu sắc**: Phấn phòng tranh mát `#F3F5F7` / `#FFFFFF`, chữ `#0B1917`, CTA thống nhất **Ngọc Lục Bảo `#0F766E`** + điểm nhấn **Cobalt `#2563EB`** (Dark Mode: `#080D0C` / `#101917` / `#14B8A6`) — loại bỏ hoàn toàn `#F6F3EB` và `#96281B`.
     3. **Nhịp trang & Typography**: Giữ `EB Garamond` + `Be Vietnam Pro` + `STIX Two Math` (không `small-caps`), đánh số chỉ mục `01–04`, bo góc studio `12px`, đường kẻ `1px` sắc nét.
     4. **Tương tác Toán học độc lập**: **Thử thách Tô 4 Màu Đồ thị Phẳng Bánh xe `W₅`** (6 đỉnh `v₀..v₅`, 10 cạnh phẳng 100%, sắc số `χ(W₅) = 4`) + Trình khám phá Chứng minh 2 tầng gợi ý.
   - Đáp ứng đủ **16/16 trang v1**, tách chuẩn **4 Route Groups** (`(store)`, `(checkout)`, `(reader)`, `admin`), và **0 hồi quy** so với 10 tiêu chí của `rev-004`.
3. **Cập nhật đồng bộ** [styles/README.md](../design/styles/README.md) và [PROGRESS.md](../PROGRESS.md).

---

## 3. Kiểm chứng sau khi hoàn tất

- [x] Thư mục `docs/design/styles/style-s-atelier-vivant/` đã bị xóa hoàn toàn.
- [x] `style-4-kinetic-library/demo.html` phủ đủ `16/16` screen IDs của v1.
- [x] `0` chuỗi LaTeX `$` thô; toàn bộ JS (`W₅` 4-coloring, 4 Route Groups, countdown `setInterval`, `<details>` TOC, Admin 2-step Modal, Mobile Drawer) chạy sạch không lỗi cú pháp.
- [x] Không còn liên kết `.md` bị gãy trong toàn bộ dự án.
