# Quy tắc Thực hiện Dự án `FastDocs`

Tài liệu này là **quy chuẩn bắt buộc (Single Source of Truth)** cho mọi phiên làm việc, mọi kỹ sư và mọi công cụ AI khi thiết kế, viết mã, kiểm thử hoặc vận hành dự án web bán sách **FastDocs** tại `d:\1. App bán sách`.

---

## 1. Tài liệu tham chiếu bắt buộc (Đọc trước khi làm)

Trước khi chỉnh sửa hoặc xây dựng bất kỳ thành phần nào, **bắt buộc đọc đúng tài liệu tương ứng**:
- Tổng quan, mục lục & lộ trình: `docs/PLAN.md`
- Theo dõi tiến độ & checklist nghiệm thu: `docs/PROGRESS.md`
- Nghiệp vụ, gói giá, SLA, ngoại lệ: `docs/specs/01-product-prd.md`
- Giao diện, bảng màu, typography, wireframe Desktop/Mobile: `docs/specs/02-ui-ux-design.md`
- Nguyên lý thị giác, quy chuẩn phong cách **`Editorial Spark` (Đã chốt chính thức)**, bảng kiểm định & bản demo: `docs/design/00-design-principles.md`, `docs/design/02-visual-review-rubric.md`, `docs/design/03-editorial-spark-governance.md`, `docs/design/styles/style-bc-editorial-spark/`
- Route Groups, RSC vs Client, theme cookie, `ReaderBridge`: `docs/specs/03-frontend-architecture.md`
- API Endpoints, State Machine, `AppRepository`, thiết bị, Telegram: `docs/specs/04-backend-api.md`
- Schema 11 bảng, Index, RPC nguyên tử, RLS: `docs/specs/05-database-design.md`
- Hợp đồng `mdx-book`, mô phỏng `iframe`, tìm kiếm bảo mật, Threat Model: `docs/specs/06-content-and-security.md`
- Hạ tầng Singapore, Runbook 4 SOP, kiểm thử 3 tầng, Sentry: `docs/specs/07-operations-and-testing.md`

---

## 2. Cấu trúc thư mục chuẩn & Vòng lặp `docs/reviews/` ↔ `docs/plans/`

### 2.1. Cây thư mục chuẩn của dự án
```text
d:\1. App bán sách\
  README.md                  # Cổng vào dự án
  AGENTS.md                  # Quy tắc thực hiện gốc (Single Source of Truth)
  CLAUDE.md                  # File ngắn trỏ sang AGENTS.md
  GEMINI.md                  # File ngắn trỏ sang AGENTS.md
  docs/
    PLAN.md                  # Tóm tắt điều hành, mục lục & bảng tiến độ M0–M5
    PROGRESS.md              # Bảng theo dõi tiến độ chi tiết & checklist nghiệm thu
    specs/                   # 7 tài liệu đặc tả thiết kế chuẩn (01 -> 07)
    design/                  # Nguyên lý thị giác, bảng kiểm định phong cách & demo HTML
    reviews/                 # Biên bản review / kiểm định sau mỗi mốc hoặc review độc lập
    plans/                   # Kế hoạch triển khai từng mốc & kế hoạch sửa lỗi từ review
  scripts/                   # Script tiện ích (seed mock, kiểm tra nội bộ)
  supabase/migrations/       # SQL migrations đánh số tiến tới (0001_init.sql, ...)
  mock-books/                # Sách JSON mẫu chạy local (chuyển thể từ book-01)
  tests/                     # Unit tests & Integration tests độc lập (Vitest)
  src/                       # Mã nguồn Next.js (app/, components/, lib/)
  .local-data/               # Dữ liệu runtime chế độ mock (gitignored)
```

### 2.2. Quy ước đặt tên & Quy trình Review → Fix Plan
1. **File Review (`docs/reviews/`)**: đặt tên theo mẫu `docs/reviews/rev-NNN_YYYY-MM-DD_<chu-de>.md` (ví dụ `rev-001_2026-12-05_nghiem-thu-m0.md`).
   - Mọi vấn đề phát hiện phải gắn mã riêng (`REV-NNN-01`, `REV-NNN-02`...) và phân loại **3 mức độ**:
     - **`P0` (Chặn mốc / Bảo mật / Sai tiền)**: Bắt buộc sửa xong và kiểm chứng đạt mới được qua mốc.
     - **`P1` (Quan trọng / UX / Logic phụ)**: Sửa trong cùng mốc hoặc đầu mốc kế tiếp theo phê duyệt.
     - **`P2` (Cải thiện nhỏ)**: Ghi nhận để tối ưu sau.
2. **File Kế hoạch sửa lỗi (`docs/plans/`)**: đặt tên `docs/plans/fix-rev-NNN_YYYY-MM-DD_<chu-de>.md`, ánh xạ 1-1 từng mã `REV-NNN-xx` → file cần sửa → cách kiểm chứng. Chỉ đánh dấu `Đã sửa & Kiểm chứng` sau khi chạy test và kiểm tra thực tế đạt; đồng thời cập nhật trạng thái vào cả file `rev-NNN`, `fix-rev-NNN` và `docs/PROGRESS.md`.
3. **File Kế hoạch triển khai mốc (`docs/plans/`)**: nếu cần tách chi tiết trước khi code một mốc, đặt tên `docs/plans/plan-m<k>_YYYY-MM-DD_<ten-moc>.md`.

---

## 3. Quy tắc Tuân thủ Thiết kế & Đồng bộ Tài liệu ngay lập tức

1. **Không tự ý thay đổi Design System (`Editorial Spark` đã chốt chính thức)**:
   - Phong cách giao diện duy nhất được phê duyệt cho v1 là **`Editorial Spark` (`style-bc-editorial-spark`)**; mọi chi tiết token, nguyên lý và kiểm thử tuân thủ quy chuẩn tại `docs/design/03-editorial-spark-governance.md`.
   - Giữ nguyên 2 hệ biến độc lập (`--store-*` Sáng/Tối và `--book-*` `giay`/`sepia`/`dem`) với đúng mã màu đã khóa trong `03-editorial-spark-governance.md`.
   - Giữ bộ phông `EB Garamond` + `Be Vietnam Pro` + `STIX Two Math` + `JetBrains Mono` (self-hosted, tuyệt đối không dùng `small-caps`).
   - Giữ tỷ lệ bìa sách **`17:24`** (`aspect-[17/24]`). **Tuyệt đối không tự sinh bìa bằng code** cho sản phẩm thương mại.
   - Không biến giao diện thành kiểu sàn TMĐT ồn ào (không popup giả, không nhãn nhấp nháy, không bóng đổ nặng).
   - **Quy tắc Đa dạng Phương án Thiết kế**: Khi xây dựng các phong cách để so sánh/lựa chọn, mỗi phương án bắt buộc phải khác biệt từ gốc ở ít nhất **4 trục**: (1) Bố cục & Hero, (2) Thế giới màu sắc, (3) Cá tính typography & nhịp trang, (4) Cách trưng bày & tương tác. Cấm sao chép cùng một khung wireframe rồi chỉ đổi bo góc hoặc sắc nền.
   - **Quy tắc Phủ đủ 16/16 trang cho Bản Demo Phong cách**: Mọi file `demo.html` trong `docs/design/styles/` bắt buộc phải thể hiện **đủ toàn bộ 16 trang của ứng dụng v1** (7 trang Cửa hàng `(store)`, 3 trang Auth & Checkout `(checkout)`, 1 trang Phòng đọc `(reader)`, 5 trang Quản trị `admin`), không chỉ làm 3–5 trang đại diện.
   - **Ghi nhận minh bạch vấn đề thiết kế**: Mọi lỗi hoặc điểm chưa đạt về thiết kế (kể cả ở bản mẫu) phải được ghi thẳng thắn vào `docs/reviews/` và cập nhật vào `docs/PROGRESS.md`, tuyệt đối không giấu diếm hay lấp liếm.
2. **Không tự ý mở rộng phạm vi v1**: Không tự thêm giỏ hàng, voucher/redeem code, đánh giá/bình luận, thanh toán tự động webhook, hay thư viện state nặng (Redux/Zustand) khi chưa có yêu cầu mới.
3. **Khi có mâu thuẫn hoặc thiếu quy tắc**: Dừng lại hỏi người dùng, **tuyệt đối không tự ý sửa thiết kế hay tự bịa luật nghiệp vụ**.
4. **Cập nhật đồng bộ tất cả tài liệu ngay lập tức**: Khi người dùng duyệt bất kỳ thay đổi nào về thiết kế, luồng nghiệp vụ hoặc quy tắc, **bắt buộc cập nhật đồng bộ ngay lập tức** vào tất cả các file liên quan (`docs/PLAN.md`, `docs/specs/01`–`07`, `docs/plans/`, `AGENTS.md`, `docs/PROGRESS.md`) trước hoặc cùng lúc sửa mã nguồn.

---

## 4. Quy tắc Bảo mật không nhân nhượng (Zero-Compromise)

1. **Chặn nội dung khóa tuyệt đối ở Server**:
   - `canRead()` chạy 100% ở Server Component / API Route. Khi `allowed === false`, **tuyệt đối không gọi `getLesson()`** và không đưa bất kỳ nội dung bài khóa nào vào HTML/RSC payload.
   - Mọi route cá nhân, checkout, trình đọc và `/admin` bắt buộc khai báo `export const dynamic = "force-dynamic"` và trả `Cache-Control: private, no-store`.
2. **Bảo vệ bí mật & Quyền truy cập**:
   - Tuyệt đối không đặt tiền tố `NEXT_PUBLIC_` cho `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `RESEND_API_KEY`, `SENTRY_AUTH_TOKEN`.
   - Mọi endpoint `/api/admin/*` bắt buộc kiểm tra `profiles.role === 'admin'` ở server.
3. **Toàn vẹn tài chính & Thời hạn**:
   - Thao tác duyệt đơn (`confirmOrderAndGrantAccess`) bắt buộc **nguyên tử + idempotent** (bấm đúp không cộng đôi ngày) và luôn **bảo toàn Trọn đời (`expires_at IS NULL`)**.
   - Áp dụng **No Hard Delete** (`ON DELETE RESTRICT`) cho sách, combo, gói giá đã có giao dịch; luôn lưu snapshot bất biến trên `orders`.
   - Luôn thực thi đầy đủ **3 hàng rào chống báo chuyển khoản giả** ở Server (tối đa 2 đơn chờ, báo 1 lần/đơn, hạ nhiệt 24h nếu bị `rejected_unpaid` ≥ 3 lần/24h).
4. **Bảo vệ trải nghiệm trả phí**:
   - Tìm kiếm phía Server, không gửi `search-index.json` xuống trình duyệt khi chưa mua; khách đọc thử không thấy trích đoạn bài khóa.
   - `iframe` mô phỏng dùng `sandbox="allow-scripts"`, **không kèm `allow-same-origin`**.
   - Media bài khóa cấp qua Signed URL tối đa 15 phút; hiển thị Watermark mờ; bật `user-select: none` và chặn `copy`/`cut`/`contextmenu` trên bài trả phí (ngoại trừ `input`, `textarea`, `button` bài tập và điều khiển mô phỏng).

---

## 5. Quy tắc Kiểm chứng thực tế, Test độc lập & Nghiệm thu theo Mốc

1. **Tuần tự từng mốc**: Làm xong và được người dùng xác nhận mốc hiện tại (M0 → M5) mới chuyển sang mốc tiếp theo.
2. **Viết Test độc lập**: Đáp án mong đợi (expected values) trong unit/integration tests **phải được tính toán từ nguồn độc lập** (hoặc viết tay giá trị cụ thể), tuyệt đối không gọi lại chính hàm/logic đang kiểm thử để tự sinh giá trị kỳ vọng.
3. **Một mốc chỉ được coi là hoàn thành khi đạt đủ 4 điều kiện**:
   - `npm run typecheck`, `npm run test`, `npm run test:style` (kiểm tra tuân thủ `Editorial Spark`) và `npm run build` đều xanh.
   - Chạy thực tế trên trình duyệt (kiểm tra Console không có lỗi đỏ, kiểm tra cả Desktop `1280px` lẫn Mobile `375px`, **đối chiếu 12/12 tiêu chí Visual Gate tại `docs/design/02-visual-review-rubric.md`, `docs/design/03-editorial-spark-governance.md` và Compliance Contract tại `docs/design/styles/style-bc-editorial-spark/spec.md`**).
   - Báo cáo đầy đủ cho người dùng: **lệnh chạy, URL kiểm tra, các điểm cần xem**, và **ghi trung thực những phần chưa kiểm được** (ví dụ: chưa có điện thoại iOS thật, chưa nối Supabase thật).
   - **Chờ người dùng xác nhận** — tuyệt đối không tự kết luận đã đạt và chỉ chuyển trạng thái sang `Đã duyệt` trong `docs/PLAN.md` và `docs/PROGRESS.md` sau khi người dùng đồng ý.

---

## 6. Quy tắc Giới hạn cứng 2 lần khi gặp lỗi / bị tắc

- Nếu thử sửa một lỗi **quá 2 lần** vẫn không dứt điểm, hoặc gặp sự cố môi trường/kiến trúc (ví dụ: lỗi hệ thống tệp exFAT của Next.js trên ổ `D:`), **bắt buộc dừng lại ngay**.
- Báo cáo rõ: đã thử gì, nguyên nhân gốc rễ quan sát được, và các phương án xử lý để người dùng quyết định — tuyệt đối không tự ý thử lần 3 bằng cách đổi kiến trúc hoặc cài thư viện thay thế.

---

## 7. Quy tắc Môi trường ổ `D:` (exFAT), Kiểm soát `npm install` & Kiến trúc Mock-first

1. **Quản lý gói**: Chỉ dùng `npm` với **một `package.json` duy nhất** ở thư mục gốc `d:\1. App bán sách`. Không dùng workspaces, không dùng `pnpm` hay symlink.
2. **Kiểm soát thư viện ngoài**: Không tự ý cài thêm package mới ngoài bộ thư viện đã thống nhất trong hồ sơ thiết kế khi chưa hỏi và được người dùng đồng ý.
3. **Đồng nhất Mock & Production**: Mọi thao tác dữ liệu bắt buộc đi qua interface `AppRepository` (`LocalJsonRepository` khi `DATA_BACKEND=mock` và `SupabaseRepository` khi `DATA_BACKEND=supabase`), không viết logic nghiệp vụ trực tiếp trong component UI.

---

## 8. Quy tắc Kỷ luật mã nguồn (Code Hygiene)

1. **Cấm tạo file rác ở thư mục gốc**: Không để file nháp/test tạm ở gốc; script tiện ích đặt vào `scripts/`.
2. **Giữ file gọn, tách module rõ ràng**: Khi file component/service vượt ngưỡng ~300–400 dòng hoặc ôm nhiều trách nhiệm, tách thành sub-component hoặc helper theo đúng cây thư mục `docs/specs/03-frontend-architecture.md` và `docs/specs/04-backend-api.md`.
3. **Đường dẫn import**: Thống nhất dùng alias `@/` (`@/lib/...`, `@/components/...`) thay cho đường dẫn tương đối nhiều cấp.

---

## 9. Quy tắc Ngôn ngữ trong Mã nguồn, Giao diện & Git

1. **Định danh mã nguồn**: Tên biến, hàm, lớp, kiểu dữ liệu và tên file mã nguồn dùng **tiếng Anh chuẩn kỹ thuật** (ví dụ `confirmOrderAndGrantAccess`, `BookCard.tsx`).
2. **Comment & Git Commit Message**: Sử dụng **song ngữ Anh – Việt** (ví dụ: `feat(m0): initialize Next.js app and mock books / khởi tạo ứng dụng Next.js và dữ liệu sách mẫu`).
3. **Giao diện & Lỗi API**: Toàn bộ UI người dùng cuối, nhãn nút và thông báo lỗi API (`error.message`) phải viết bằng **tiếng Việt tự nhiên, rõ ràng, lịch sự**.
4. **Git & Bí mật**: Khởi tạo Git ngay từ M0; mỗi mốc hoàn thành có ít nhất **1 commit sạch**. Tuyệt đối không commit `.env.local`, `.local-data/` hoặc bất kỳ khóa bí mật nào.

---

## 10. Đồng bộ Công cụ AI

`AGENTS.md` là nguồn quy chuẩn duy nhất; `CLAUDE.md` và `GEMINI.md` đóng vai trò trỏ trực tiếp về tài liệu này để đảm bảo mọi công cụ AI đều tuân thủ đồng nhất.

---

## 11. Làm việc cùng các dự án khác trong Web Docs

Cả bốn dự án trong Web Docs (`mdx-book`, `fastdocs`, `js-compute-packages`, `js-interface-packages`) đều được sửa. Khi chuyển từ dự án này sang dự án khác, hỏi chủ dự án có cần chỉnh phần tích hợp ở dự án kia không (nêu cụ thể: sửa gì, ở file nào, vì sao); không tự sửa dự án kia khi chưa được đồng ý, và khi sửa thì theo `AGENTS.md` của dự án đó.
