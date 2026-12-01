# Style 2: `Mathematical Blueprint` ("Xưởng Toán học Tương tác")

- **Bản xem thử tương tác**: [demo.html](./demo.html)
- **Cảm hứng**: Quanta Magazine, 3Blue1Brown, Brilliant.org.
- **Ý đồ thẩm mỹ**: Tôn vinh bản chất **Toán học & STEM tương tác** của `FastDocs`. Nền có lưới chấm tọa độ mờ, Hero dùng **Bento Modular Grid** kết hợp **mô phỏng đồ thị Euler SVG bấm tương tác thật** ngay trên trang chủ; chế độ Tối mang đúng chất **bảng đen nghiên cứu 3Blue1Brown**.

---

## 1. Bảng Token Màu sắc (`--store-*`)

| Token | Light Mode (Giấy kỹ thuật) | Dark Mode (Bảng đen 3Blue1Brown) |
|---|---|---|
| `--store-bg` | `#F8FAFC` | `#0B1020` (Xanh đêm sâu) |
| `--store-surface` | `#FFFFFF` | `#121931` |
| `--store-surface-subtle` | `#EEF2F7` | `#1A2342` |
| `--store-text` | `#0F172A` | `#F1F5F9` |
| `--store-muted` | `#475569` | `#94A3B8` |
| `--store-border` | `#CBD5E1` | `#243052` |
| `--store-accent` | `#0F766E` (**Xanh Ngọc Khoa học**) | `#38BDF8` (**Cyan sáng**) |
| `--store-secondary` | `#D97706` (**Cam Hổ phách**) | `#F59E0B` (**Vàng đồng**) |

---

## 2. Bộ Quy chuẩn Kiểm định Tuân thủ (`Compliance Contract — Pass/Fail`)

| STT | Hạng mục kiểm định | Ngưỡng bắt buộc (`PASS`) | Điều kiện loại (`FAIL`) |
|---|---|---|---|
| 1 | **Nền lưới tọa độ** | Nền trang có `radial-gradient` lưới chấm mờ (khoảng cách `24px`, opacity ≤ 8%) | Nền trơn hoàn toàn không có cấu trúc tọa độ |
| 2 | **Bento Modular Hero** | Hero chia thành các **ô Bento không đều** (ô chính giới thiệu sách + ô **mô phỏng tương tác SVG thật** + ô thông số định lượng) | Dùng Hero chữ trái + lưới 4 cột phẳng thông thường |
| 3 | **Tương tác sống trên trang chủ** | Có ít nhất 1 thành phần toán học tương tác (vd: đồ thị Euler bấm cạnh trực tiếp) ngay tại Hero | Chỉ có ảnh tĩnh hoặc chữ thuần |
| 4 | **Bo góc & Viền** | `border-radius: 8px` cho ô Bento/thẻ, `6px` cho nút; `border: 1px solid var(--store-border)`, `box-shadow: none` | Góc vuông `0px` hoặc bóng đổ nặng |
| 5 | **Hệ màu & Dark Mode** | Light dùng Xanh Ngọc (`#0F766E`) + Cam Hổ phách (`#D97706`); Dark dùng nền xanh đêm `#0B1020` + nhấn Cyan `#38BDF8` | Dark mode dùng nền nâu/đen ấm hoặc nhấn Đỏ Son |
| 6 | **Typography kỹ thuật** | Tiêu đề `Be Vietnam Pro` (`700`, `letter-spacing: -0.025em`); chỉ số & mã dùng `JetBrains Mono` / `tabular-nums` | Dùng `EB Garamond` làm tiêu đề chính ở Cửa hàng |
