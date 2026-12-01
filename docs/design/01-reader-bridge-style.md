# Nguyên lý Chuyển tiếp Không gian Cửa hàng ↔ Phòng đọc (`FastDocs`)

Tài liệu này quy định cách kết nối thị giác giữa **Cửa hàng (`--store-*`)** và **Phòng đọc (`--book-*` chuẩn `co-dien` của `mdx-book`)** để tạo sự tương phản có chủ đích mà không bị cảm giác hai trang web chắp vá.

---

## 1. Sợi dây nhận diện xuyên suốt
Dù đổi không gian màu từ Cửa hàng sang Phòng đọc, 3 yếu tố sau luôn giữ đồng nhất:
1. **Màu nhấn Đỏ Son**: `#8A2A1F` (nền sáng) và `#E08B72` (nền tối).
2. **Phông chữ Học thuật**: `EB Garamond` cho tiêu đề sách ở Cửa hàng và toàn bộ văn bản trong Phòng đọc.
3. **Kỷ luật tối giản**: Không bóng đổ nặng, không bo góc quá tròn, phân cấp bằng khoảng trắng và đường kẻ mảnh.

## 2. Thanh công cụ Phòng đọc (`ReaderToolbar`)
- Chiều cao cố định **`52px`**, nền cùng tông `--book-bg` kèm đường kẻ dưới mảnh `1px solid var(--book-line)` (không nổi bóng đổ).
- Trên Mobile (`< 768px`), tự động thu gọn khi cuộn xuống và hiện lại khi chạm hoặc cuộn lên để nhường tối đa diện tích cho công thức toán.
- Chỉ giữ 5 điều khiển thiết yếu: *← Tủ sách*, *≡ Mục lục*, *Tên chương/bài*, *Cỡ chữ `A-/A+`*, và *3 nút tròn chọn chủ đề (`Giấy` / `Sepia` / `Đêm`)*.

## 3. Khung Paywall trong Phòng đọc (`ReaderPaywall`)
- **Tuyệt đối không dùng popup che mờ màn hình** kiểu quảng cáo.
- Dùng đúng ngôn ngữ **vạch lề và đường kẻ đôi** của `co-dien`:
  - Đường kẻ đôi trên & dưới màu `var(--book-line)`.
  - Nhãn chương bị khóa viết chữ hoa màu `var(--book-accent)`.
  - Tóm tắt ngắn số bài & giá trị chương khóa, hàng chọn gói thời hạn gọn và 1 nút chính **Mở khóa cuốn sách này**.

## 4. Lớp phủ Watermark (`WatermarkOverlay`)
- Chỉ hiển thị trên bài trả phí (`access === 'paid'`), sử dụng màu `var(--book-text)` với `opacity: 0.045` (nền `giay`/`sepia`) và `0.06` (nền `dem`) để tự động hòa hợp với cả 3 chủ đề mà không che khuất ký hiệu toán học.
