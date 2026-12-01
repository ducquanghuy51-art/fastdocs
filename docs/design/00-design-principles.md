# Nguyên lý Thị giác Gốc (`FastDocs`)

> **Phong cách chính thức đã chốt cho v1**: **`Editorial Spark` (`style-bc-editorial-spark`)** — chi tiết token bất biến, quy tắc thi công và 3 lớp kiểm thử tuân thủ được quy định tại [03-editorial-spark-governance.md](./03-editorial-spark-governance.md).

Tài liệu này là **luật thị giác nền tảng** áp dụng cho toàn bộ giao diện `FastDocs`. Mọi màn hình và component mới đều phải kiểm tra theo các nguyên lý dưới đây trước khi nghiệm thu.

---

## 1. Nguyên lý phân bổ màu `60 – 30 – 10`
- **`60%` Không gian tĩnh (Background)**: Nền trang (`--store-bg` hoặc `--book-bg`) giữ trung tính, tạo khoảng thở cho mắt và làm nổi bật ảnh bìa sách.
- **`30%` Cấu trúc (Surface, Text, Borders)**: Bề mặt thẻ (`--store-surface`), chữ chính/phụ, đường kẻ mảnh (`--store-border`) tạo thứ bậc thông tin.
- **`10%` Màu nhấn (Accent)**: Chỉ dành tối đa `10%` diện tích cho màu nhấn Đỏ Son (`--store-accent`) — tập trung vào nút hành động chính (*Mua ngay*, *Xác nhận*), gói thời hạn đang chọn và liên kết quan trọng. Không tô màu nhấn tràn lan làm mất tiêu điểm.

## 2. Hệ lưới & Nhịp khoảng trắng (`8px Spatial System`)
- Mọi giá trị `padding`, `margin`, `gap` tuân thủ bội số của **`4px` / `8px`** (`4, 8, 12, 16, 24, 32, 48, 64px`).
- **Luật Gần gũi (Proximity)**: Khoảng cách *bên trong* một khối luôn nhỏ hơn khoảng cách *giữa* các khối (ví dụ: trong `BookCard`, khoảng cách giữa tên sách và thông số là `4–8px`, trong khi khoảng cách giữa các thẻ là `24px`).
- **Khoảng trắng thay cho hộp viền thừa**: Không đóng khung mọi đoạn văn bản; ưu tiên khoảng trắng và đường kẻ mảnh `1px` để phân tách nhóm thông tin.

## 3. Phân cấp Thị giác tối đa 3 tầng mỗi khung nhìn
Trên bất kỳ màn hình nào (Desktop `1280px` hay Mobile `375px`), tại một khung nhìn chỉ được phép có:
1. **Tầng 1 (1 hành động chính duy nhất)**: Nút tô nền `--store-accent` (*Mua ngay*, *Tôi đã chuyển khoản*, *Xác nhận & Cấp quyền*).
2. **Tầng 2 (1–2 hành động phụ)**: Nút viền mảnh hoặc màu `--store-secondary` (*Đọc thử miễn phí*, *Tải ảnh mã QR*).
3. **Tầng 3 (Thông tin nền & Liên kết phụ)**: Metadata, thông số định lượng, chú thích, nút *Hủy*.

> Tuyệt đối không đặt 2–3 nút cùng tô màu đậm đứng cạnh nhau tranh giành sự chú ý.

## 4. Nguyên lý Typographic Tiếng Việt
- **Độ dài dòng tối ưu**: Khối văn bản mô tả hoặc đọc dài giới hạn **`55 – 75` ký tự/dòng** (`max-w-[65ch]`) để mắt không bị mỏi khi quét ngang.
- **Số liệu thẳng cột**: Mọi giá tiền (`179.000 đ`), mã đơn (`FD7A9M2K`), đồng hồ đếm ngược và bảng thông số bắt buộc dùng `font-variant-numeric: tabular-nums`.
- **Cấm `small-caps`**: Không dùng `font-variant: small-caps` cho tiếng Việt (thiếu glyph dấu); nhãn ngắn dùng chữ hoa thường (`text-transform: uppercase`) cỡ `11px–12px` với `letter-spacing: 0.06em–0.1em`.
- **Tương phản WCAG AA**: Chữ thường đạt tỷ lệ tương phản tối thiểu **`4.5 : 1`**, chữ lớn (`≥ 24px`) tối thiểu **`3.0 : 1`** ở cả Light và Dark mode.

## 5. Quy chuẩn Khung Bìa Sách (`17 : 24`)
- Mọi ảnh bìa sách và combo khóa cứng tỷ lệ **`aspect-[17/24]`** (`object-cover`), tuyệt đối không bóp méo hay tự sinh bìa bằng code cho sản phẩm thương mại.
- Toàn bộ lưới sách giữ chiều cao đồng đều để đạt **`CLS = 0`** khi tải trang.

## 6. Quy tắc Đa dạng Phương án & Phủ đủ 16/16 trang
- Mọi bộ phương án phong cách đề xuất cho người dùng lựa chọn phải khác biệt rõ rệt về **cấu trúc bố cục (Split Hero / Bento / Spotlight), hệ màu chủ đạo (không bó hẹp cùng một màu nhấn ở Cửa hàng), nhịp trang và trải nghiệm tương tác**.
- Mỗi bản demo (`demo.html`) bắt buộc phải dựng **đủ toàn bộ 16 trang của v1** (7 trang Cửa hàng, 3 trang Auth & Checkout, 1 trang Phòng đọc, 5 trang Admin) để người dùng đánh giá toàn diện.
- Nếu các phương án trông na ná nhau hoặc thiếu trang, xem như **vi phạm chuẩn thiết kế (`P0`)** và phải lập biên bản trong `docs/reviews/` để bổ sung/làm lại.

## 7. Điểm nhấn Thị giác & Tương phản Quy mô (Focal Point & Scale Contrast)
- **Hero bắt buộc có Visual Hook**: Trang chủ không được mở đầu bằng khối chữ phẳng đơn điệu; phải có **Display Typography cỡ lớn (`52px–68px` trên Desktop)** kết hợp chữ nghiêng nhấn ý, đi cùng **1 sân khấu tương tác hoặc minh họa toán học sống động** (ví dụ: đồ thị Euler bấm tương tác trực tiếp ngay cạnh cuốn sách tiêu điểm).
- **Tương phản quy mô & chiều sâu vật liệu**: Phải có sự tương phản rõ giữa tiêu đề cỡ lớn, con số định lượng nổi bật (`tabular-nums`), khoảng thở rộng và thẻ sách có **nâng lớp tinh tế khi hover (`translateY(-4px)` + bóng đổ cực mềm)** — tránh phẳng lì nhàm chán từ trên xuống dưới.

## 8. Mã hóa Màu học thuật sinh động theo Series (Vibrant Series Coding)
Kết hợp giữa **chất Tạp chí Xuất bản táo bạo (B)** và **năng lượng EdTech tươi sáng (C)**:
- Mỗi bộ sách (Series) mang một **sắc màu nhận diện học thuật riêng** (dùng ở nhãn Series, điểm nhấn thẻ và đồ họa minh họa):
  - **Series 01 — Tổ hợp & Đồ thị**: Xanh Cobalt tươi (`#254EDA` / Dark `#60A5FA`)
  - **Series 02 — Hình học Phẳng & Xạ ảnh**: Cam San hô (`#D95D39` / Dark `#FB923C`)
  - **Series 03 — Số học Olympic**: Xanh Lục bảo (`#0F8A5F` / Dark `#34D399`)
  - **Series 04 — Đại số & Giải tích**: Tím Mận (`#6D3B9E` / Dark `#C084FC`)
- Toàn bộ giao diện giữ tối đa `10%` diện tích màu rực để trang luôn tươi sáng, có điểm nhấn mà vẫn giữ trọn độ tin cậy học thuật.
