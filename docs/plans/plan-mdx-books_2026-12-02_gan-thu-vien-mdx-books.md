# Gắn thư viện mdx-books vào FastDocs (nhánh M6.1 của dự án mdx-book)

Ngày 02/12/2026. Trạng thái: `Đã duyệt` (02/12/2026). Tiêu chí nghiệm thu gốc nằm ở `docs/project/plan.md` mục "M6.1" của dự án mdx-book (`D:\Docs Business\Web Docs\mdx-book`).

## Phạm vi

- Cài `mdx-books` 0.31.0 từ `vendor/mdx-books-0.31.0.tgz` (thêm một thư viện ngoài: người dùng đã duyệt ngày 02/12/2026).
- Nơi lưu sách: thư mục `.published/` (đã ghi trong `.gitignore`), cấu hình bằng `MDX_PUBLISHED_DIR`. **Không dùng Supabase.**
- 5 sách mẫu (`calculus-intro`, `derivative`, `derivative-showcase`, `block-samples`, `calculus-models`) được đăng vào đó ở dự án mdx-book bằng `npm run book:publish -- books/<sách> "<đường dẫn fastdocs>/.published"`.
- Sách cũ `ly-thuyet-do-thi-olympic` và đường đọc cũ **giữ nguyên**: trang đọc thử cổng mdx-books trước, nếu sách chưa đăng thì chạy nhánh cũ.

## Các file chính

| File | Việc |
|---|---|
| `src/lib/mdx-books/published.ts` | Nơi lưu, cổng đọc `gate`, **một chỗ quyết quyền** (`canReadBookPaidContent` có sẵn), chuyển mục lục sang manifest 3 tầng của cửa hàng |
| `src/lib/mdx-books/viewer.ts` | Người đang xem theo cookie (vai khách, học viên, admin; thiết bị) |
| `src/lib/mdx-books/content-source.ts` | `createBookContentSource()` ưu tiên mục lục từ sách đã đăng |
| `src/app/api/mdx/{asset,simulation,media}/route.ts` | Ảnh, mô phỏng, âm thanh đều qua cổng (mô phỏng đặt nguyên văn tiêu đề của thư viện; âm thanh hỗ trợ Range) |
| `src/app/api/books/[slug]/search/route.ts` | Tìm kiếm qua cổng cho sách đã đăng; bài khóa chỉ khớp tên bài, tên chương |
| `src/app/(reader)/read/[bookSlug]/[lessonSlug]/page.tsx` | Nhánh sách đã đăng: `LessonView` trong `MdxReaderShell`; bài khóa chưa có quyền ra `ReaderPaywall` |
| `src/components/reader/MdxReaderShell.tsx` | Vỏ phòng đọc (thanh công cụ, mục lục, tìm, giấy/sepia/đêm, cỡ chữ, watermark, chặn sao chép) bao quanh ruột bài |
| `next.config.ts` | Tiêu đề bảo mật chung **không áp cho** `/api/mdx/simulation` (nếu không sẽ ghi đè chỉ thị `sandbox` của thư viện) |
| `scripts/add-mdx-books.ts` | `npm run seed:mdx-books`: thêm 5 sách, gói giá Trọn đời và quyền đọc thử cho học viên (`calculus-intro`, `derivative`) |
| `tests/mdx-books-gate.test.ts` | Test cổng: khách, chưa mua, đã mua, lỗi kiểm quyền, mã dò đường, mục lục |

## Chạy thử

```powershell
cd "D:\Docs Business\Web Docs\fastdocs"
npm run seed:mock          # nếu chưa có .local-data/db.json
npm run seed:mdx-books     # thêm 5 sách mẫu
npm run dev
```

Mở `http://localhost:3000/books`; dùng thanh "MOCK" ở góc dưới chọn Khách, Học viên, Admin.

## Chưa làm, chưa kiểm

- Khung mô phỏng trong trang bài chưa xem được trong trình duyệt tích hợp của công cụ AI (khung con bị chặn ở phía trình duyệt đó, mở thẳng địa chỉ mô phỏng thì chạy). Cần mở bằng trình duyệt thật của người dùng.
- Ảnh bìa sách mẫu dùng tạm `/covers/book-04.webp`.
- Supabase, thanh toán thật, đưa lên mạng, điện thoại thật: chưa.

## M6.2: tiến độ đọc cho sách đã đăng (02/12/2026, `Đã duyệt`)

- Cuối bài chính có nút "Đánh dấu đã học" của thư viện (không có ở trang phụ đầu, cuối sách). Mục lục trong phòng đọc có ✓ cạnh bài đã học và "Đã học x/y bài".
- Người đã đăng nhập: lưu ở máy chủ (`readingProgress`) qua `/api/mdx/progress` (GET danh sách, POST ghi/bỏ; bắt buộc đăng nhập + thiết bị hợp lệ; chỉ nhận bài có trong sách và đọc được). Khách: lưu trong trình duyệt.
- Hàm mới `AppRepository.setLessonCompleted` (bản máy đã test; bản Supabase **chưa kiểm với Supabase thật**). Test: `tests/reading-progress.test.ts`, `tests/mdx-books-gate.test.ts`.
- Cần thư viện `mdx-books` 0.30.0 (xuất `DoneMark`, `DoneCount`).
- Chưa làm ở M6.2 (hai việc đầu đã làm ở M6.3, M6.4): gộp dấu của khách khi đăng nhập, "Đọc tiếp" ở trang sách, tab "Đang đọc" của thư viện sách, thống kê cho admin.

## M6.3: "Đọc tiếp" ở trang sách (02/12/2026, `Đã duyệt`)

- Trang `/books/<sách đã đăng>` có nút "Bắt đầu đọc" (có quyền cả cuốn) / "Đọc thử miễn phí" (chỉ đọc được bài miễn phí) / "Đọc tiếp: <bài>" theo dấu đã học của M6.2. Chỉ tính bài chính (trong chương) người xem đọc được, nên không bao giờ dẫn tới bài khóa. Sách cũ giữ nút cũ.
- File: `src/components/store/MdxStartReading.tsx`, `getReadableChapterLessons` ở `src/lib/mdx-books/published.ts`, trang `src/app/(store)/books/[slug]/page.tsx`. Cần thư viện 0.31.0 (xuất `StartReading`). Test: `tests/mdx-books-gate.test.ts`.
- Lưu ý: khung mua hàng bên phải (`PlanSelector`) vẫn có liên kết "Đọc thử Chương 1 miễn phí" riêng, không đổi.

## M6.4: gộp dấu "đã học" của khách vào tài khoản (03/12/2026, `Đã duyệt`, gộp tự động)

- Người đã đăng nhập mở trang sách hoặc một bài: dấu khách của cuốn đó trong trình duyệt được gộp vào tài khoản qua `POST /api/mdx/progress/merge`. Bắt buộc đăng nhập + thiết bị hợp lệ; chỉ nhận bài có trong sách và đọc được; chỉ cộng thêm; tối đa 500 bài một lần.
- Chỉ xóa khỏi trình duyệt những dấu máy chủ đã nhận. Gộp lỗi thì giữ nguyên, lần sau thử lại. Trên máy dùng chung, ai đăng nhập đầu tiên nhận các dấu khách còn lại (đã chấp nhận khi chọn gộp tự động).
- File: `src/lib/mdx-books/progress-merge.ts`, `progress-store.ts`, `filterProgressTargets` ở `published.ts`, `src/app/api/mdx/progress/merge/route.ts`. Test: `tests/progress-merge.test.ts`, `tests/mdx-books-gate.test.ts`.
- Chưa làm: gộp mọi cuốn ngay lúc đăng nhập, tiến độ theo phần trăm cuộn của sách cũ. Chưa kiểm với Supabase thật.

## Sửa sau xem tổng thể M6: F1, F2 (03/12/2026, `Đã duyệt`)

- **F1:** đăng nhập giả (đổi vai, `/auth/callback?mockUserId=`, đăng nhập bằng email, cookie `fd_mock_user_id`) chỉ còn khi `DATA_BACKEND=mock` **và** không phải bản build; một chỗ quyết `isMockLoginEnabled()` ở `src/lib/auth/config.ts`. Bản build chế độ mock: mọi người là khách, `/login` báo chưa cấu hình. Muốn thử các vai thì dùng `npm run dev`. Test: `tests/mock-login.test.ts`.
- **F2:** `MdxReaderShell`, màn hình dưới 640 px gom cỡ chữ và nền vào nút "Aa".
- Còn lại: `ReaderShell.tsx` (sách cũ) có cùng lỗi nút đè trên điện thoại, chưa sửa. Chạy `npm run dev` vẫn cho máy khác trong mạng nội bộ đổi vai; chỉ chạy trên mạng tin cậy.
