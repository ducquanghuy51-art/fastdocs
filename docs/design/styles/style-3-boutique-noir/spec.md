# Style 3: `Boutique Monograph` ("Thư viện Đêm Cao cấp" — Dark-First)

- **Bản xem thử tương tác**: [demo.html](./demo.html)
- **Cảm hứng**: Leica, Apple Books Editorial, Kinfolk Dark.
- **Ý đồ thẩm mỹ**: **Mặc định chế độ Tối trầm sang trọng** (`#100F0D`), tạo hiệu ứng **đèn rọi sân khấu** làm nổi bật bìa sách `17:24` ở góc phối cảnh 3D nhẹ, kết hợp tầng **Ấn phẩm Tiêu điểm nằm ngang** trước khi xuống kệ sách.

---

## 1. Bảng Token Màu sắc (`--store-*`)

| Token | Dark Mode (**Mặc định**) | Light Mode (Sáng ấm) |
|---|---|---|
| `--store-bg` | `#100F0D` (Đen Espresso) | `#FBF8F3` |
| `--store-surface` | `#1A1815` (Than ấm) | `#FFFFFF` |
| `--store-surface-subtle` | `#24211D` | `#F1ECE3` |
| `--store-text` | `#F2ECE1` (Kem ngà) | `#1C1917` |
| `--store-muted` | `#A69D8E` | `#57534E` |
| `--store-border` | `#2E2A24` | `#E4DDD0` |
| `--store-accent` | `#D4A373` (**Vàng Champagne**) | `#8A5A2B` |
| `--store-secondary` | `#C85A48` (**Đỏ Rượu vang**) | `#8A2A1F` |

---

## 2. Bộ Quy chuẩn Kiểm định Tuân thủ (`Compliance Contract — Pass/Fail`)

| STT | Hạng mục kiểm định | Ngưỡng bắt buộc (`PASS`) | Điều kiện loại (`FAIL`) |
|---|---|---|---|
| 1 | **Dark-First mặc định** | Khi mở trang lần đầu (chưa có cookie), `data-store-theme="dark"` mặc định là nền `#100F0D` | Mặc định mở ra nền trắng sáng |
| 2 | **Đèn rọi & Phối cảnh bìa** | Bìa tiêu điểm ở Hero đặt trên nền **radial-gradient ánh sáng ấm mờ** và có hiệu ứng nghiêng 3D nhẹ (`perspective` + `rotateY`) khi hover | Bìa phẳng đứng im trên nền đơn sắc |
| 3 | **Hệ màu Champagne** | Nút chính dùng nền **Vàng Champagne (`#D4A373`)** chữ tối (`#100F0D`) — độ tương phản đạt WCAG AA (`>= 4.5:1`) | Dùng nền trắng/xanh dương làm nút chính |
| 4 | **Tầng Feature ngang** | Có dải **Ấn phẩm Tiêu điểm nằm ngang** (bìa trái, thông số + trích đoạn định lý phải) trước khi xuống danh sách kệ sách | Chỉ có lưới thẻ giống nhau từ trên xuống dưới |
| 5 | **Typography** | Tiêu đề Hero `EB Garamond` cỡ lớn (`48px–56px` Desktop), giãn dòng thoáng (`1.12`), kết hợp phụ đề `italic` | Tiêu đề nhỏ hoặc khô cứng |
| 6 | **Bo góc** | `2px–4px` tinh tế, đường viền `1px solid var(--store-border)` rất mảnh | Bo tròn `>= 12px` |
