# Style 1: `Swiss Editorial Gallery` ("Bảo tàng Tri thức")

- **Bản xem thử tương tác**: [demo.html](./demo.html)
- **Cảm hứng**: Taschen, Monocle, Swiss Typographic Style.
- **Ý đồ thẩm mỹ**: Biến trang bán sách thành **triển lãm ấn phẩm tri thức** với lưới đường kẻ lộ thiên (`Exposed Grid`), phân tách không gian bằng đường kẻ mực `1px` chạy suốt chiều rộng, số thứ tự khổ lớn (`01 / 02 / 03 / 04`) và **khối trích đoạn mở trang** cho đọc thử ngay tại Hero.

---

## 1. Bảng Token Màu sắc (`--store-*`)

| Token | Light Mode (Mặc định) | Dark Mode |
|---|---|---|
| `--store-bg` | `#F5F2EB` (Xương ngà) | `#0E0E0D` (Mực sâu) |
| `--store-surface` | `#FCFBF8` | `#161614` |
| `--store-surface-subtle` | `#EAE5D9` | `#20201D` |
| `--store-text` | `#111110` | `#F3EFE6` |
| `--store-muted` | `#57534E` | `#A8A29E` |
| `--store-border` | `#1C1917` (Đường kẻ mực mảnh `1px`) | `#383530` |
| `--store-accent` | `#1D3557` (**Xanh Cobalt học thuật**) | `#7CA5D6` |
| `--store-secondary` | `#B07D3B` (**Vàng đồng**) | `#D4A373` |

---

## 2. Bộ Quy chuẩn Kiểm định Tuân thủ (`Compliance Contract — Pass/Fail`)

| STT | Hạng mục kiểm định | Ngưỡng bắt buộc (`PASS`) | Điều kiện loại (`FAIL`) |
|---|---|---|---|
| 1 | **Bố cục Hero** | **Asymmetric Split Hero**: 2 cột chia đường kẻ dọc `1px` ở giữa (trái là ấn phẩm tiêu điểm `01`, phải là trích đoạn + CTA) | Dùng Hero 1 cột căn giữa hoặc 4 cột đều ngay đầu trang |
| 2 | **Exposed Grid & Bo góc** | `border-radius: 0px` trên toàn bộ thẻ, nút, bảng giá; các khối nối nhau bằng đường kẻ `1px solid var(--store-border)` | Có `border-radius >= 4px` hoặc dùng thẻ rời có bóng đổ |
| 3 | **Hệ màu chủ đạo** | Nhấn bằng **Xanh Cobalt (`#1D3557`)** & **Vàng đồng (`#B07D3B`)**, nền `#F5F2EB` | Dùng Đỏ Son làm màu nhấn chính ở Cửa hàng |
| 4 | **Đánh số ấn phẩm** | Mỗi series / sách có chỉ mục số thứ tự (`01`, `02`, `03`, `04`) dùng `tabular-nums` | Thiếu chỉ mục đánh số kiến trúc |
| 5 | **Typography** | Tiêu đề `EB Garamond` (`400–500`, cỡ lớn `44px+` ở Hero), UI `Be Vietnam Pro` | Tiêu đề Hero nhỏ hơn `36px` hoặc dùng sans-serif cho Hero |
| 6 | **Trích đoạn mở trang** | Trang chủ có sẵn 1 khối trích đoạn định lý/câu hỏi khám phá đọc ngay trước khi bấm vào sách | Trang chủ chỉ liệt kê bìa và giá mà không cho thấy chiều sâu nội dung |
