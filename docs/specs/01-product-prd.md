# Tài liệu 01: Đặc tả Sản phẩm & Nghiệp vụ (`FastDocs`)

Cập nhật ngày 01/12/2026 — Phiên bản v1.0.  
Thuộc bộ hồ sơ thiết kế ứng dụng web bán sách **FastDocs** (`d:\1. App bán sách`).

---

## 1. Tổng quan sản phẩm & Thương hiệu `FastDocs`

### 1.1. Tên thương hiệu & Định vị
- **Tên thương hiệu**: **FastDocs** (đồng bộ với hệ sinh thái công cụ giáo dục `fast*`: `fastgeo`, `fastcalc`, `fastgraph`, `faststat` và thư viện biên soạn `mdx-books`).
- **Định vị sản phẩm**: Nền tảng xuất bản và phân phối **sách giáo dục STEM tương tác dạng web** (Toán, Vật lý, Hóa học, Sinh học, Tin học), khởi đầu với bộ **10 đầu sách Olympic Toán THPT** chia theo 4 series, mở màn bằng cuốn `book-01` (*Lý thuyết Đồ thị ứng dụng trong Olympic*).
- **Thẩm mỹ chủ đạo**: Phong cách **nhà xuất bản học thuật cao cấp** (đồng điệu với theme `co-dien` / `EB Garamond` và 3 chế độ màu `giay`, `sepia`, `dem` của `mdx-book`), tạo cảm giác tin cậy, chuẩn mực cho người học và giáo viên.

### 1.2. Giá trị cốt lõi (Vì sao người đọc trả tiền thay vì tải PDF miễn phí?)
1. **Đọc trực tiếp trên web, tối ưu mọi màn hình**: Công thức toán (KaTeX, mhchem), mã nguồn và hình vẽ vector sắc nét trên cả điện thoại, máy tính bảng và máy tính mà không cần zoom tay như file PDF.
2. **Tư duy sư phạm & Tương tác**: Cấu trúc bài học khám phá tư duy, hệ thống **Gợi ý 2 tầng** (tránh lộ lời giải sớm), bảng tổng kết chiến thuật cuối chương và **phòng thực hành mô phỏng tương tác** (`iframe`).
3. **Sách sống (Living Book)**: Người đọc còn hạn hoặc sở hữu trọn đời luôn tự động nhận các bản sửa lỗi, bổ sung bài tập và nâng cấp ấn bản mới nhất ngay trên web.

---

## 2. Chân dung người dùng (Personas) & Đặc thù "Người đọc ≠ Người trả tiền"

Thị trường sách giáo dục phổ thông & Olympic tại Việt Nam có sự tách biệt rõ rệt giữa **người sử dụng nội dung** và **người quyết định thanh toán**, chia thành 3 nhóm chính:

| Nhóm người dùng | Nhu cầu & Hành vi chính | Yêu cầu rút ra cho sản phẩm |
|---|---|---|
| **1. Học sinh THPT ôn HSG / VMO** | Đọc thử trên điện thoại hoặc laptop; quan tâm độ sâu lời giải, bài tập phân tầng, mô phỏng. Thường không có sẵn tiền trong tài khoản ngân hàng nên hay **nhờ bố mẹ chuyển khoản hộ**. | - Cho đọc thử trọn Chương 1 **không cần đăng nhập**.<br>- Trang thanh toán có nút **"Tải ảnh mã QR"** để gửi qua Zalo cho người thân quét hộ. |
| **2. Phụ huynh mua cho con** | Không đọc sâu ký hiệu toán; đánh giá sản phẩm qua độ chỉn chu, thông tin tác giả/môn/lớp, sự minh bạch về giá, thời hạn và **có người thật hỗ trợ khi cần**. | - Trang chi tiết sách hiển thị rõ đối tượng, kiến thức đầu vào, cam kết thời gian duyệt.<br>- Hiện rõ nút liên hệ **Zalo & Fanpage Facebook** ở trang sách, thanh toán và footer. |
| **3. Giáo viên chuyên / Luyện thi** | Tìm tài liệu giảng dạy hệ thống, bài tập chuẩn có hướng dẫn chấm và mô phỏng minh họa trên lớp; sẵn sàng chi trả cao hơn cho **Combo cả bộ** hoặc **Gói Trọn đời**. | - Có **Combo cố định** theo series kèm mức tiết kiệm rõ ràng.<br>- Hỗ trợ gói **Sở hữu trọn đời (`Lifetime`)**. |

---

## 3. Danh mục sản phẩm & Trạng thái xuất bản

### 3.1. Đơn vị bán hàng
- **Sách lẻ**: Bán trọn vẹn 1 cuốn sách (schema dữ liệu dự phòng sẵn khả năng mở rộng bán lẻ từng chương/chuyên đề ở các phiên bản sau).
- **Combo cố định**: Gói gồm một tập hợp các cuốn sách chọn sẵn (ví dụ: *Combo Tổ hợp & Lý thuyết Đồ thị*, *Combo Hình học phẳng & Xạ ảnh*), có mức giá ưu đãi hơn mua lẻ từng cuốn.

### 3.2. Bốn trạng thái xuất bản của sản phẩm (`status`)

| Trạng thái | Hiển thị trên cửa hàng | Cho phép mua mới | Cho phép người đã mua đọc | Mục đích sử dụng |
|---|---|---|---|---|
| `draft` | Ẩn hoàn toàn | Không | Không | Sách/combo đang soạn nội dung hoặc cấu hình giá |
| `coming_soon` | Có (gắn nhãn *Sắp ra mắt*) | Không (hiện thông báo dự kiến) | Không | Trưng bày lộ trình bộ 4 series (10 cuốn Olympic Toán) ngay từ ngày đầu để tạo niềm tin và giữ chân người học |
| `published` | Có | Có | Có | Sách/combo đang mở bán chính thức |
| `archived` | Ẩn khỏi danh mục bán | Không | **Có** (nếu còn hạn hoặc Trọn đời) | Ngừng bán ấn bản cũ nhưng vẫn bảo toàn quyền lợi người đã mua |

### 3.3. Chính sách Đọc thử miễn phí
- **Mở miễn phí (không cần đăng nhập)**: Trang giới thiệu, toàn bộ `frontmatter` (Lời nói đầu, Lộ trình học, Bảng ký hiệu), trọn vẹn **Chương 1** và các mô phỏng thuộc phần đọc thử (ví dụ: mô phỏng Euler trong `book-01`).
- **Khóa trả phí**: Từ **Chương 2 trở đi**, toàn bộ `backmatter` (đề luyện tổng hợp, chuyên đề chứng minh mở rộng) và các mô phỏng nâng cao.

---

## 4. Hành trình người dùng cốt lõi (User Journeys)

### 4.1. Hành trình người mua & đọc sách

```mermaid
flowchart TD
    A["Khách vào FastDocs từ link hoặc tìm kiếm"] --> B["Xem Danh mục / Chi tiết sách & thông số định lượng"]
    B --> C["Bấm Đọc thử Chương 1 (không cần đăng nhập)"]
    C --> D["Chuyển sang Chương 2 -> Gặp khung Paywall mượt"]
    D --> E["Chọn gói thời hạn (30 ngày / 90 ngày / Trọn đời) hoặc Combo"]
    E --> F{"Đã đăng nhập?"}
    F -- "Chưa" --> G["Đăng nhập: Email+MK / Google / Magic Link OTP"]
    G --> H["Tạo đơn pending & hiển thị trang VietQR"]
    F -- "Rồi" --> H
    H --> I["Quét QR hoặc Tải ảnh QR gửi người thân chuyển khoản"]
    I --> J["Bấm 'Tôi đã chuyển khoản' (kèm ghi chú nếu cần)"]
    J --> K["Admin đối chiếu & bấm Duyệt đơn trong /admin"]
    K --> L["Sách mở khóa ngay trong Tủ sách của tôi (/library)"]
    L --> M["Đọc sách có Watermark + Lưu tiến độ + Gia hạn khi sắp hết hạn"]
```

### 4.2. Hành trình vận hành của Quản trị viên (1 người vận hành)
1. Nhận thông báo tức thì qua **Telegram Bot** khi có khách bấm *"Tôi đã chuyển khoản"* (kèm mã đơn, số tiền, email học viên và link mở thẳng `/admin/orders`).
2. Mở app ngân hàng đối chiếu biến động số dư theo `order_code` (hoặc ghi chú người chuyển).
3. Bấm **"Xác nhận & Cấp quyền"** trên điện thoại hoặc máy tính trong vòng 10 giây; hệ thống tự động mở sách hoặc cộng dồn ngày hạn cho học viên.
4. Khi có yêu cầu hỗ trợ qua Zalo/Fanpage (nhầm tiền, nâng cấp gói, đổi thiết bị), tra cứu theo email tại `/admin/entitlements` và thao tác trực tiếp.

---

## 5. Chính sách Giá, Thời hạn xem, Gia hạn & Cập nhật ấn bản

### 5.1. Đa dạng gói thời hạn & Gói Trọn đời
Mỗi sách lẻ hoặc combo hỗ trợ nhiều gói thời hạn song song để phù hợp từng mục tiêu ôn thi (ví dụ từ `book-01`):
- **Gói ngắn hạn (30 ngày)**: Phù hợp ôn nước rút trước kỳ thi HSG Tỉnh/Thành phố.
- **Gói trung hạn (90 ngày / 1 năm)**: Phù hợp ôn thi VMO hoặc học xuyên suốt năm học.
- **Gói Sở hữu trọn đời (`Lifetime`)**: Không giới hạn thời gian xem, phù hợp học sinh học dài hạn và giáo viên.

### 5.2. Mốc bắt đầu tính thời hạn
- Thời hạn xem **chỉ bắt đầu tính từ thời điểm Admin xác nhận mở khóa đơn hàng (`confirmed_at`)**, tuyệt đối không tính từ lúc khách bấm tạo đơn (`created_at`). Điều này đảm bảo người mua không bị mất ngày nếu tạo đơn vào ban đêm.

### 5.3. Quy tắc cộng dồn thời hạn & Xử lý trùng Combo
Khi người dùng gia hạn hoặc mua một Combo có chứa cuốn sách họ đã sở hữu, hệ thống **chỉ cộng dồn thời gian** (không khấu trừ tiền phần trùng) và tuân thủ chặt 4 trường hợp:

| Quyền hiện có của học viên | Gói mới mua / được cấp | Kết quả thời hạn mới |
|---|---|---|
| Chưa có hoặc đã hết hạn (`expires_at <= NOW()`) | Gói có hạn (`D` ngày) | `NOW() + D ngày` |
| Đang còn hạn (`expires_at > NOW()`) | Gói có hạn (`D` ngày) | `expires_at_cũ + D ngày` |
| Bất kỳ (chưa có, hết hạn, đang còn hạn) | Gói **Trọn đời** | **Trọn đời** (`expires_at = NULL`) |
| Đang là **Trọn đời** | Gói có hạn hoặc Trọn đời | **Giữ nguyên Trọn đời** (không bao giờ ghi đè giảm quyền) |

### 5.4. Vòng đời hiển thị trong "Tủ sách của tôi" (`/library`)
- **Còn trên 7 ngày**: Hiển thị trạng thái bình thường kèm số ngày còn lại và thanh tiến độ đọc.
- **Còn từ 1 đến 7 ngày**: Hiển thị nhãn nhắc nhẹ **"Sắp hết hạn"** kèm nút **"Gia hạn ngay"** (cộng dồn tiếp vào hạn hiện tại).
- **Đã hết hạn**: **Không xóa sách khỏi Tủ sách**. Vẫn giữ nguyên thẻ sách và tiến độ học cũ (ví dụ: *"Đã đọc 65% · Đã hết hạn"*) cùng nút **"Gia hạn để đọc tiếp"**.

### 5.5. Cập nhật ấn bản & Nâng cấp gói
- **Cập nhật ấn bản (`1.0.0` → `1.1.0`)**: Mọi người dùng đang còn hạn hoặc sở hữu Trọn đời tự động đọc phiên bản mới nhất khi tác giả xuất bản lại sách.
- **Nâng cấp gói (ví dụ từ 30 ngày lên Trọn đời)**: Ở v1 không xây dựng luồng tính bù trừ tự động trên web; học viên nhắn qua **Zalo / Fanpage Facebook**, chuyển phần chênh lệch và Admin nâng cấp thủ công lên Trọn đời tại `/admin/entitlements`.

---

## 6. Quy trình Thanh toán VietQR thủ công & Xử lý ngoại lệ

### 6.1. Quy tắc thanh toán cốt lõi (v1)
- Áp dụng mô hình **Mua ngay (Buy Now)** — chưa có giỏ hàng và chưa có mã giảm giá ở v1.
- Mỗi đơn hàng sinh một mã duy nhất `order_code` (ví dụ `BK7A9M2`) để làm nội dung chuyển khoản VietQR.
- **Thời hạn đơn chờ (`pending`)**: Tự động chuyển sang hết hạn/hủy (`expired`) sau **24 giờ** nếu khách chưa báo chuyển khoản, tránh tồn đọng đơn rác hoặc dùng lại mã QR cũ sau khi đổi giá.

### 6.2. Cam kết thời gian duyệt đơn (SLA)
Hiển thị minh bạch ngay trên trang `/checkout/[orderId]`:
- **Khung giờ duyệt nhanh (07:30 – 22:30 hằng ngày)**: Duyệt trong vòng **5 – 15 phút** kể từ khi khách bấm *"Tôi đã chuyển khoản"*.
- **Đơn phát sinh sau 22:30**: Sẽ được duyệt vào đầu giờ sáng hôm sau (từ 07:30).

### 6.3. Bảng xử lý các tình huống ngoại lệ (Edge Cases)

| STT | Tình huống thực tế | Cách hệ thống & Admin xử lý |
|---|---|---|
| 1 | **Bố mẹ chuyển khoản hộ / Quên ghi `order_code`** | Khi bấm *"Tôi đã chuyển khoản"*, giao diện có 1 ô ghi chú tùy chọn (vd: *"Tên người chuyển hoặc 4 số cuối STK"*). Admin dựa vào ghi chú + số tiền để đối chiếu và duyệt bình thường. |
| 2 | **Đơn `pending` bỏ quá 24 giờ mới nhớ chuyển tiền** | Hệ thống đánh dấu đơn `expired`. Nếu khách vẫn lỡ chuyển tiền theo ảnh QR cũ và liên hệ Zalo/Fanpage, Admin kiểm tra sao kê và dùng `/admin/entitlements` cấp quyền thủ công cho khách. |
| 3 | **Khách chuyển thiếu hoặc thừa tiền** | Chưa duyệt đơn; Admin liên hệ khách qua kênh hỗ trợ (Zalo/Fanpage/Email) để chuyển bổ sung hoặc hoàn phần thừa rồi mới duyệt. |
| 4 | **Khách chuyển khoản trùng 2 lần cho cùng một nhu cầu** | Duyệt 1 đơn chuẩn, hoàn tiền 100% phần chuyển trùng (hoặc cộng thêm thời hạn nếu khách đồng ý). |
| 5 | **Admin bấm duyệt đơn nhầm 2 lần liên tiếp** | Hệ thống xử lý nguyên tử & **idempotent**: khóa dòng đơn hàng, phát hiện đơn đã `confirmed` thì bỏ qua, tuyệt đối không cộng đôi ngày hạn. |
| 6 | **Học viên đổi điện thoại/máy tính và bị đá khỏi phiên đọc** | Do giới hạn tối đa **2 thiết bị**, thiết bị thứ 3 đăng nhập sẽ tự động đăng xuất thiết bị cũ nhất. Học viên có thể xem và tự xóa thiết bị cũ ngay trong mục *Thiết bị* tại `/library`. |

---

## 7. Chính sách Bảo vệ nội dung, Hoàn tiền & Pháp lý cơ bản

### 7.1. Nguyên tắc bảo vệ nội dung (Mức Trung bình)
- Nội dung chương trả phí và đường dẫn media được kiểm soát hoàn toàn ở phía **server**; trình duyệt chưa có quyền sẽ không nhận được dữ liệu bài học.
- Giới hạn **tối đa 2 thiết bị đăng nhập đồng thời** dựa trên `device_token` (không khóa theo địa chỉ IP để tránh làm phiền học sinh chuyển giữa Wi-Fi và 4G).
- Hiển thị **watermark mờ** (email + mã người dùng rút gọn) trên nội dung bài trả phí để răn đe hành vi chụp ảnh màn hình phát tán.

### 7.2. Chính sách hoàn tiền
- Vì mọi cuốn sách đều có **bản đọc thử miễn phí trọn Chương 1** để đánh giá chất lượng trước khi mua, **FastDocs không hoàn tiền sau khi đơn hàng đã được xác nhận mở khóa toàn bộ sách**.
- **Ngoại lệ hoàn tiền 100%**: Lỗi kỹ thuật từ hệ thống khiến khách không thể đọc được nội dung đã mua (và đội ngũ không khắc phục được), hoặc khách chuyển khoản nhầm/trùng đơn.

### 7.3. Thông tin pháp lý & Hỗ trợ tối thiểu trên web
Footer và các trang liên quan phải cung cấp đủ:
1. **Kênh hỗ trợ chính thức**: Link trực tiếp tới **Zalo** và **Fanpage Facebook** của FastDocs.
2. **Ba trang văn bản ngắn**:
   - *Điều khoản sử dụng & Bản quyền* (nêu rõ tài khoản chỉ dùng cho cá nhân, tối đa 2 thiết bị, nghiêm cấm sao chép/phát tán).
   - *Chính sách thanh toán, Thời hạn & Hoàn tiền*.
   - *Chính sách bảo mật thông tin* (chỉ thu thập email/tên để quản lý quyền đọc và hỗ trợ).

---

## 8. Phạm vi v1 & Tiêu chí thành công

### 8.1. Phân định phạm vi phiên bản 1 (v1) và các phiên bản sau

| Hạng mục | Trong phạm vi v1 | Để dành cho phiên bản sau |
|---|---|---|
| Sản phẩm | Sách lẻ & Combo cố định; trạng thái `coming_soon` | Bán lẻ từng chương/chuyên đề; Combo động theo năm học |
| Mua hàng & Giá | Mua ngay (Buy Now); nhiều gói thời hạn + Trọn đời | Giỏ hàng nhiều món; Mã giảm giá (Voucher) & Mã kích hoạt (Redeem code) |
| Thanh toán | VietQR + Duyệt thủ công + Thông báo Telegram Bot | Webhook VietQR tự động 100% (SePay / PayOS / Casso) |
| Tài khoản & Bảo mật | Email/Pass, Google OAuth, Magic Link/OTP; 2 thiết bị; Watermark | Email tự động nhắc sắp hết hạn; Nhật ký đăng nhập nâng cao |
| Tương tác cộng đồng | Chỉ đọc sách & phản hồi qua Zalo/Fanpage | Đánh giá/bình luận dưới sách; Hỏi đáp bài tập |
| Trình đọc | Hợp đồng `mdx-books` + Mock Reader v1 | Gắn gói `.tgz` chính thức từ `D:\0. CSDL_Giao_Duc\mdx-book` |

### 8.2. Chỉ số cần theo dõi ở giai đoạn đầu (v1)
1. **Tỷ lệ chuyển đổi đọc thử → tạo đơn**: Số đơn được tạo trên tổng số người đọc hết Chương 1 đọc thử.
2. **Tỷ lệ hoàn tất thanh toán**: Số đơn `confirmed` trên tổng số đơn `pending` được tạo (đánh giá mức độ thuận tiện của luồng VietQR).
3. **Thời gian duyệt đơn trung bình**: Khoảng cách giữa `reported_paid_at` và `confirmed_at` (mục tiêu $\le 15$ phút trong khung giờ cam kết).
4. **Tỷ lệ gia hạn**: Tỷ lệ người dùng hết hạn quay lại gia hạn hoặc nâng cấp lên gói dài hơn / Trọn đời.

---

## 9. Lộ trình bộ hồ sơ thiết kế tiếp theo

Sau khi hoàn tất và chốt **Tài liệu 01** này, các tài liệu thiết kế tiếp theo trong `docs/` sẽ được lần lượt tư vấn và hoàn thiện theo thứ tự:
- `docs/specs/02-ui-ux-design.md` — Thiết kế UI/UX, Design System & Wireframe Mobile/Desktop
- `docs/specs/03-frontend-architecture.md` — Kiến trúc Frontend (Next.js App Router)
- `docs/specs/04-backend-api.md` — Kiến trúc Backend, API, Auth & Thanh toán
- `docs/specs/05-database-design.md` — Thiết kế Cơ sở dữ liệu, Index, RPC & RLS
- `docs/specs/06-content-and-security.md` — Hợp đồng `mdx-book` & Mô hình mối đe dọa bảo mật
- `docs/specs/07-operations-and-testing.md` — Vận hành, Kịch bản kiểm thử & Triển khai
