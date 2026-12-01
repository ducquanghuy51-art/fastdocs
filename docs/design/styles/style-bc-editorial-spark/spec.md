# Phong cách Chủ đạo: `Editorial Spark` (Kết hợp B + C — Bản Chế tác Cao cấp)

- **Bản xem thử tương tác**: [demo.html](./demo.html)
- **Định hướng**: Kết hợp **B (Tạp chí Xuất bản táo bạo — *Stripe Press, The Pudding, Monocle*)** và **C (EdTech Tươi sáng, tương tác — *Brilliant.org, Quanta Magazine*)**.
- **Ý đồ thẩm mỹ**: Loại bỏ hoàn toàn cảm giác "SaaS template chung chung". Tạo nên một không gian **tạp chí toán học sống động** với vân giấy siêu mịn, Display Typography cỡ lớn (`64–68px`), sách 3D có độ dày vật lý, phòng thực hành Euler có logic toán học thật (đếm bậc đỉnh chẵn/lẻ), trang sách mở đôi đọc thử ngay tại trang chủ và cao trào nền mực tối cho Combo.

---

## 1. Bảng Token Màu sắc (`--store-*` & Vibrant Series)

| Token | Light Mode (Mặc định) | Dark Mode |
|---|---|---|
| `--store-bg` | `#F7F5EF` (Giấy sáng tinh khiết) | `#0B0E14` (Đêm xanh sâu) |
| `--store-surface` | `#FFFFFF` | `#131822` |
| `--store-surface-subtle` | `#EEEAE0` | `#1B2230` |
| `--store-text` | `#111318` | `#F3F1EC` |
| `--store-muted` | `#525866` | `#94A3B8` |
| `--store-border` | `#DFDAD0` | `#252E3F` |
| `--store-accent` | `#9F2B20` (Đỏ Son hành động chính) | `#E08B72` |
| `--store-secondary` | `#1E40AF` (Cobalt học thuật) | `#60A5FA` |

**4 màu mã hóa Series học thuật**:
- `Series 01 — Tổ hợp & Đồ thị`: `#1E40AF` (Dark `#60A5FA`)
- `Series 02 — Hình học & Xạ ảnh`: `#C26A1B` (Dark `#FB923C`)
- `Series 03 — Số học Olympic`: `#0D7A56` (Dark `#34D399`)
- `Series 04 — Đại số & Giải tích`: `#6B3FA0` (Dark `#C084FC`)

---

## 2. Bộ Quy chuẩn Kiểm định Tuân thủ (`Compliance Contract — Pass/Fail`)

| STT | Hạng mục kiểm định | Ngưỡng bắt buộc (`PASS`) | Điều kiện loại (`FAIL`) |
|---|---|---|---|
| 1 | **Chống bố cục SaaS chung chung (Anti-Generic)** | Không dùng chuỗi lặp *pill + 4 ô stat trắng + 4 thẻ phẳng*; trang chủ bắt buộc có ít nhất 3 nhịp bố cục khác nhau (*Monumental Hero + Open-Book Spread + Asymmetric Catalog / Dark-Ink Combo Band*) | Dùng lại khuôn mẫu 4 ô số liệu trắng và lưới 4 thẻ giống hệt nhau |
| 2 | **Display Typography Hero (B)** | `EB Garamond`, `font-size >= 56px` (Desktop) / `>= 34px` (Mobile), phối chữ nghiêng màu nhấn + đường kẻ mực kiến trúc | Tiêu đề Hero nhỏ (`< 48px`) hoặc đều màu không có tương phản quy mô |
| 3 | **Tương tác toán học có logic thật (C)** | Thành phần tương tác trên Hero phản hồi theo đúng logic toán học (vd: bấm cạnh đồ thị Euler tự động tính và đổi màu bậc chẵn/lẻ của từng đỉnh) | Chỉ đổi màu trang trí không có logic toán |
| 4 | **Chiều sâu Vật lý của Bìa sách `17:24`** | Bìa sách tiêu điểm có độ dày mép trang/gáy sách, đồ họa vector toán học tinh xảo và phản hồi nghiêng/nâng nhẹ khi hover (`translateY(-4px)`) | Khối chữ nhật phẳng tô 1 màu trơn |
| 5 | **Tầng Mở trang sách thật (Open-Book Spread)** | Có khối mô phỏng 2 trang sách mở đối xứng cho phép bấm mở **Gợi ý tầng 1 → Gợi ý tầng 2 → Lời giải** ngay trên trang chủ | Không cho người mua cảm nhận cấu trúc sư phạm thật |
| 6 | **Tương phản nền mực tối (Dark-Ink Combo Band)** | Khối Combo nổi bật đặt trên nền mực tối (`#121620`) với bộ bìa `17:24` xếp quạt tạo điểm dừng mắt cuối trang | Banner viền trái đơn điệu |
