# Tài liệu 06: Hợp đồng Nội dung `mdx-book` & Bảo mật (`FastDocs`)

Cập nhật ngày 01/12/2026 — Phiên bản v1.0.  
Thuộc bộ hồ sơ thiết kế ứng dụng web bán sách **FastDocs** (`d:\1.%20App%20b%C3%A1n%20s%C3%A1ch`), tiếp nối [03-frontend-architecture.md](./03-frontend-architecture.md), [04-backend-api.md](./04-backend-api.md) và [05-database-design.md](./05-database-design.md).

---

## 1. Hợp đồng lưu trữ trên Supabase Storage Private Bucket & Local Mock

Cả lệnh `mdx-book publish` (từ kho `D:\0. CSDL_Giao_Duc\mdx-book`) và web bán sách `FastDocs` dùng chung một cấu trúc thư mục cố định trong **Private Bucket `books`** trên Supabase Storage (hoặc thư mục `mock-books/` khi chạy local):

```text
books/
  <book-slug>/                         # vd: ly-thuyet-do-thi-olympic
    manifest.json                      # Cây 3 tầng + thông số định lượng + phân quyền từng mục
    search-index.json                  # Chỉ mục tìm kiếm tiếng Việt (chỉ đọc ở Server)
    lessons/
      frontmatter--01-loi-noi-dau.json
      ch-01--01-bac-cua-dinh.json
      ch-02--01-dieu-kien-can.json
      backmatter--01-de-luyen.json
    media/
      figures/fig-01-euler.svg
    interactives/
      euler.html                       # Mô phỏng miễn phí (1 file HTML tự chứa)
      hall.html                        # Mô phỏng trả phí (1 file HTML tự chứa)
      to-mau.html                      # Mô phỏng trả phí (1 file HTML tự chứa)
```

### 1.1. Thứ tự xuất bản an toàn (Publish Order)
Khi tác giả cập nhật nội dung sách và chạy `mdx-book publish`:
1. Tải toàn bộ `lessons/*.json`, `media/*`, `interactives/*.html` và `search-index.json` lên **trước**.
2. Ghi đè `manifest.json` **cuối cùng**.
3. Mục đích: Tránh trường hợp học viên mở sách đúng lúc đang upload nửa chừng khiến `manifest.json` trỏ vào bài học chưa tồn tại (404).

### 1.2. Kiểm soát phiên bản định dạng (`schemaVersion`)
- Mọi file `manifest.json` và `lesson.json` bắt buộc có `"schemaVersion": 1`.
- Khi Admin bấm **"Đồng bộ manifest"** trong `/admin/books`, server kiểm tra `schemaVersion`: nếu `mdx-book` nâng lên phiên bản mới hơn mà web chưa hỗ trợ, hệ thống từ chối đồng bộ và cảnh báo cần cập nhật gói `mdx-book` trên web trước.

---

## 2. Đặc tả Hợp đồng JSON (`manifest.json`, `lesson.json`, `search-index.json`)

### 2.1. `manifest.json` (Ví dụ chuẩn từ `book-01`)
```json
{
  "schemaVersion": 1,
  "slug": "ly-thuyet-do-thi-olympic",
  "title": "Lý thuyết Đồ thị ứng dụng trong Olympic",
  "edition": "1.0.0",
  "locale": "vi",
  "subject": "toan",
  "grade": "HSG / VMO",
  "audience": "Học sinh THPT ôn thi HSG Tỉnh/TP, VMO và giáo viên chuyên Toán",
  "prerequisites": ["Tính chẵn lẻ", "Quy nạp toán học", "Nguyên lý Dirichlet"],
  "stats": {
    "chapterCount": 8,
    "lessonCount": 16,
    "exerciseCount": 66,
    "figureCount": 9,
    "interactiveCount": 3
  },
  "frontmatter": [
    { "id": "fm-01", "slug": "frontmatter--01-loi-noi-dau", "title": "Lời nói đầu", "order": 1, "kind": "frontmatter", "access": "free" }
  ],
  "chapters": [
    {
      "id": "ch-01",
      "slug": "ch-01",
      "order": 1,
      "title": "Bậc đỉnh, liên thông và đường đi Euler",
      "access": "free",
      "lessons": [
        { "id": "ch01-01", "slug": "ch-01--01-bac-cua-dinh", "title": "Bậc của đỉnh", "order": 1, "kind": "lesson", "access": "free" }
      ]
    },
    {
      "id": "ch-02",
      "slug": "ch-02",
      "order": 2,
      "title": "Đường đi và chu trình Hamilton",
      "access": "paid",
      "lessons": [
        { "id": "ch02-01", "slug": "ch-02--01-dieu-kien-can", "title": "Điều kiện cần", "order": 1, "kind": "lesson", "access": "paid" }
      ]
    }
  ],
  "backmatter": [
    { "id": "bm-01", "slug": "backmatter--01-de-luyen", "title": "Đề luyện tổng hợp liên chương", "order": 1, "kind": "backmatter", "access": "paid" }
  ],
  "interactives": [
    { "id": "int-euler", "slug": "euler", "title": "Phòng thực hành Euler", "entryPath": "interactives/euler.html", "access": "free" },
    { "id": "int-hall", "slug": "hall", "title": "Phòng thực hành Định lý Hall", "entryPath": "interactives/hall.html", "access": "paid" }
  ]
}
```

### 2.2. `lesson.json` & `search-index.json`
- **`lesson.json`**: Chứa cây khối tĩnh (`id`, `type`, `props`, `children`) và `mediaPaths[]`. Mỗi khối mang một `id` ổn định để lưu tiến độ đọc chính xác đến từng đoạn; **tuyệt đối không chứa biểu thức JS động hay `import`/`export`**.
- **`search-index.json`**: Danh sách các mục tìm kiếm đã tách sẵn cả **tiếng Việt có dấu** và **không dấu**, mỗi mục bắt buộc gắn `lessonSlug`, `lessonTitle`, `access: "free" | "paid"`, `snippet`.

---

## 3. Quy chuẩn Mô phỏng tương tác (`interactives/`) & Cô lập `iframe`

1. **Đóng gói tự chứa & Tách file theo quyền**:
   - Mỗi mô phỏng bắt buộc đóng gói thành **1 file HTML duy nhất (single-file bundle — gộp inline CSS và JS)** để hoạt động độc lập khi tải từ private bucket.
   - Bắt buộc **tách riêng file `free` và file `paid`** (ví dụ tách `do-thi.html` cũ thành `euler.html` miễn phí và `hall.html`, `to-mau.html` trả phí).
2. **Phục vụ qua Server Gate**:
   - Mô phỏng được nhúng qua `/api/interactive/[bookSlug]/[interactiveSlug]`.
   - Server kiểm tra `access` trong `manifest.json`: nếu `paid` phải qua `canRead` + `mb_device_token`, trả về nội dung HTML kèm `Cache-Control: private, no-store`.
3. **Cô lập `iframe` tuyệt đối**:
   - Render với `sandbox="allow-scripts"` (**tuyệt đối không thêm `allow-same-origin`**) để mã JS bên trong mô phỏng không bao giờ đọc được `document.cookie` hay `localStorage` của FastDocs.
   - Giao tiếp đổi theme (`giay`/`sepia`/`dem`) hoặc chiều cao khung qua `window.postMessage` với danh sách loại thông điệp cho phép cố định.

---

## 4. Bảo vệ Tìm kiếm không lộ trích đoạn bài khóa (`GET /api/books/[slug]/search`)

File `search-index.json` **chỉ được đọc ở Server**, tuyệt đối không tải xuống trình duyệt. Khi người dùng tìm kiếm trong một cuốn sách:
- **Nếu người dùng đã mua (còn hạn hoặc Trọn đời)**: Trả đầy đủ kết quả khớp (tên bài + trích đoạn) cho cả bài `free` và `paid`.
- **Nếu người dùng là khách đọc thử / chưa mua / hết hạn**:
  - Bài `access: "free"`: Trả tên bài + trích đoạn khớp bình thường.
  - Bài `access: "paid"` *(Phương án A đã chốt)*: **Chỉ trả tên chương/bài khớp + số lần xuất hiện + nhãn `"Nội dung trả phí — Mở khóa để xem"`**, tuyệt đối không trả về bất kỳ đoạn văn bản trích đoạn nào của bài khóa.

---

## 5. Ma trận Mô hình Mối đe dọa (Threat Model — Mức Trung bình)

| Mối đe dọa thực tế | Mức phòng thủ | Cơ chế bảo vệ tại FastDocs |
|---|---|---|
| **1. Gọi thẳng URL bài khóa / Xem Source / RSC Payload** | **Chặn 100%** | `canRead()` chạy 100% ở Server Component; nếu chưa đủ quyền **không đọc `lesson.json`**, chỉ render `<ReaderPaywall />`; header `Cache-Control: private, no-store`. |
| **2. Mua 1 tài khoản chia sẻ cho cả lớp dùng chung** | **Chặn hiệu quả** | Giới hạn **2 thiết bị** (`active_sessions`, admin 5 thiết bị) theo `mb_device_token`; đăng nhập thiết bị thứ 3 sẽ đá thiết bị cũ nhất ngay lập tức. |
| **3. Chia sẻ link ảnh / media bài khóa ra ngoài** | **Chặn hiệu quả** | Bucket Storage đặt **Private**; `/api/media/...` kiểm tra quyền rồi mới cấp **Signed URL ngắn hạn 15 phút**. |
| **4. Bôi đen, chuột phải, `Ctrl+C` sao chép bài trả phí** | **Chặn phổ thông** | *(Phương án B đã chốt)* Bật `user-select: none` và chặn sự kiện `copy` / `cut` / `contextmenu` trên vùng nội dung bài trả phí; **vẫn cho phép thao tác bình thường** trong ô nhập liệu bài tập (`input`, `textarea`, `button`) và thanh điều khiển mô phỏng. |
| **5. Chụp màn hình / Quay video phát tán** | **Răn đe & Truy vết** | **Watermark mờ** hiển thị `email · #shortUserId` lặp thưa nhẹ trên vùng đọc bài trả phí. |
| **6. Chèn mã độc XSS qua bài học / SVG / Mô phỏng** | **Chặn 100%** | `mdx-book` biên dịch JSON thuần (không `eval`), lọc SVG lúc build; `iframe` dùng `sandbox="allow-scripts"` không kèm `allow-same-origin` + `CSP` chuẩn. |
| **7. Leo thang quyền `admin` / Spam tạo đơn báo giả** | **Chặn 100%** | Trigger DB chặn tự sửa `profiles.role`; bật RLS 100% bảng; 3 hàng rào chống báo CK giả + Rate Limiting. |

> *Ghi chú minh bạch*: Về mặt kỹ thuật trình duyệt, chặn bôi đen và `Ctrl+C` (`user-select: none`) giúp ngăn hành vi copy-paste phổ thông của học sinh; lớp bảo vệ gốc vẫn nằm ở việc **không gửi dữ liệu bài khóa khi chưa mua**, **giới hạn 2 thiết bị** và **Watermark truy vết**.

---

## 6. Thiết kế Watermark mờ & Bảo vệ Media Signed URL

### 6.1. Watermark mờ (`WatermarkOverlay`)
- Chỉ kích hoạt khi đang xem bài hoặc mô phỏng có `access === 'paid'`.
- Nội dung hiển thị: `email-nguoi-doc · #6-ky-tu-id` (ví dụ: `minh.nguyen@gmail.com · #9F2A1C`).
- Thuộc tính CSS: `position: fixed/absolute`, `pointer-events: none`, `user-select: none`, `z-index: 20`, xoay nhẹ `-24deg`, `opacity: 0.045` (Light/`giay`/`sepia`) và `0.06` (Dark/`dem`) để đủ truy vết khi chụp ảnh nhưng không làm mỏi mắt khi đọc công thức toán.

### 6.2. Bảo vệ Media qua Signed URL 15 phút
- Mọi hình vẽ hoặc file âm thanh/video nội bộ của bài khóa đều đi qua `/api/media/[bookSlug]/[...path]`.
- Server đối chiếu đường dẫn media với bài học tương ứng: nếu thuộc phần trả phí, bắt buộc kiểm tra `canRead` + `mb_device_token` rồi dùng `SUPABASE_SERVICE_ROLE_KEY` tạo **Signed URL có thời hạn `900` giây (15 phút)** từ private bucket.

---

## 7. Security Headers chuẩn cho Next.js / Vercel

Cấu hình trong `next.config.ts` cho mọi phản hồi từ ứng dụng:

| Header | Giá trị khuyến nghị | Mục đích |
|---|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://img.vietqr.io https://*.supabase.co; frame-src 'self'; frame-ancestors 'none';` | Chống XSS, chỉ cho phép tải ảnh QR từ `img.vietqr.io` và media từ Supabase Storage; cấm trang ngoài nhúng FastDocs vào iframe. |
| `X-Content-Type-Options` | `nosniff` | Ngăn trình duyệt tự đoán sai MIME type |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Không rò rỉ URL nội bộ/orderId sang tên miền ngoài |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Tắt các quyền phần cứng không dùng tới |

**Nguyên tắc quản lý khóa bí mật**: `SUPABASE_SERVICE_ROLE_KEY` và `TELEGRAM_BOT_TOKEN` **tuyệt đối không bao giờ** đặt tiền tố `NEXT_PUBLIC_`, chỉ đọc ở server runtime.

---

## 8. Checklist Kiểm thử Bảo mật trước khi mở bán

| STT | Kịch bản kiểm thử | Kết quả bắt buộc |
|---|---|---|
| 1 | Gửi request `GET /read/<book>/<bai-khoa>` không có cookie đăng nhập | HTML & RSC payload **không chứa bất kỳ dòng nội dung nào** của bài khóa; chỉ hiện `<ReaderPaywall />`. |
| 2 | Mở `GET /api/media/<book>/<anh-bai-khoa>` khi chưa mua hoặc quyền đã hết hạn | Trả `401` hoặc `403`, không trả về Signed URL. |
| 3 | Tìm kiếm từ khóa chỉ có ở Chương 4 qua `GET /api/books/<book>/search` khi chưa mua | Chỉ trả tên Chương 4 + *"Nội dung trả phí — Mở khóa để xem"*, **không lộ trích đoạn**. |
| 4 | Thử đọc `document.cookie` hoặc `window.parent` từ bên trong `iframe` mô phỏng | Trình duyệt chặn hoàn toàn do `sandbox="allow-scripts"` không có `allow-same-origin`. |
| 5 | Bôi đen / nhấn `Ctrl+C` / chuột phải vào định lý ở bài trả phí | Bị chặn; nhưng **vẫn gõ được vào ô đáp án bài tập** và bấm được nút mô phỏng. |
| 6 | Đăng nhập thiết bị thứ 3 (tài khoản học viên) rồi bấm F5 ở thiết bị thứ 1 khi đang đọc bài khóa | Thiết bị thứ 1 nhận `401 DEVICE_REVOKED`, dừng tải bài khóa và yêu cầu đăng nhập lại. |
| 7 | Dùng token của học viên thường gọi `PATCH` lên `profiles` để tự đổi `role = 'admin'` | Trigger DB từ chối và ném lỗi, không thể leo thang quyền. |
| 8 | Kiểm tra mã bundle JS phía Client (`_next/static`) | Không chứa chuỗi `SUPABASE_SERVICE_ROLE_KEY` hay `TELEGRAM_BOT_TOKEN`. |
