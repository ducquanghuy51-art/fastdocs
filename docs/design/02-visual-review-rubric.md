# Bảng Chấm điểm Visual Gate (`FastDocs`)

Mọi màn hình triển khai ở các mốc `M2`, `M3`, `M4`, `M5` chỉ được nghiệm thu khi đạt **12/12 tiêu chí định lượng** dưới đây trên cả **Desktop (`1280px`)** và **Mobile (`375px`)**, vượt qua **`npm run test:style`**, và thỏa mãn [03-editorial-spark-governance.md](./03-editorial-spark-governance.md) cùng [Compliance Contract](./styles/style-bc-editorial-spark/spec.md) của phong cách **`Editorial Spark` (Đã chốt)**.

| STT | Tiêu chí Visual Gate | Cách đo / Kiểm chứng cụ thể | Ngưỡng Đạt (`PASS`) |
|---|---|---|---|
| 1 | **Tuân thủ Token màu (`--store-*` / `--book-*`)** | Kiểm tra Computed Styles trong DevTools | 100% màu nền, chữ, viền, nút dùng CSS variables của phong cách đã chọn; không hardcode màu lệch bảng |
| 2 | **Phân bổ màu `60–30–10` & 1 nút Primary** | Quan sát từng khung nhìn `1280×800` và `375×812` | Không có 2 nút Primary tô nền accent đứng cạnh nhau; diện tích màu nhấn ≤ 10% |
| 3 | **Tương phản WCAG AA** | Kiểm tra bằng DevTools Accessibility / Contrast checker | Chữ thường `≥ 4.5 : 1`; chữ lớn `≥ 3.0 : 1` ở cả Light và Dark |
| 4 | **Tỷ lệ bìa sách `17 : 24`** | Kiểm tra kích thước render ảnh bìa trên lưới & chi tiết | Tỷ lệ `width / height = 17 / 24` (`0.708 ± 0.01`), `object-fit: cover`, không méo ảnh |
| 5 | **Kiểu chữ & Số liệu** | Kiểm tra Computed `font-family` & `font-variant-numeric` | Giá tiền, mã đơn dùng `tabular-nums`; không có `font-variant: small-caps` |
| 6 | **Không tràn ngang trên Mobile `375px`** | Mở DevTools Responsive `375px`, kiểm `scrollWidth <= clientWidth` | `document.documentElement.scrollWidth === 375` ở mọi màn hình (kể cả công thức KaTeX dài) |
| 7 | **Vùng chạm Mobile (`Touch Target`)** | Đo chiều cao các nút bấm, tab, dòng mục lục trên `375px` | Mọi nút/liên kết thao tác chính cao tối thiểu **`44px`** |
| 8 | **Chống chớp màn hình (`FOUC = 0`)** | Bật Dark Mode / `dem`, bấm F5 tải lại trang | Không nháy nền sáng trước khi áp theme tối |
| 9 | **Ổn định bố cục (`CLS = 0`)** | Kiểm tra khi tải trang & chuyển trạng thái Skeleton → Nội dung | Ảnh bìa và khung nút không bị nhảy vị trí sau khi tải |
| 10 | **Sạch Console & Không yếu tố rác** | Mở Console & kiểm đối chiếu Quy tắc Không nên | `0` lỗi đỏ; không popup giả, không nhãn nhấp nháy, không bóng đổ nặng |
| 11 | **Điểm nhấn Thị giác & Tương phản Quy mô** | Kiểm tra trang chủ tại `1280×800` và `375×812` | Hero có Display Typography (`>= 48px` Desktop), Visual Hook tương tác/đồ họa rõ nét, phân biệt màu theo Series; không phẳng đều đơn điệu |
| 12 | **Độ phủ trang của Bản Demo** | Kiểm tra danh sách màn hình trong `demo.html` | Phủ đủ **16/16 trang v1** chia 4 nhóm không gian (7 Cửa hàng, 3 Auth/Checkout, 1 Phòng đọc, 5 Admin) trên cả Desktop & `375px` |
