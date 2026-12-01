# Kế hoạch Triển khai Mốc M4: Trình đọc, Bảo mật & Supabase (`FastDocs`)

- **Ngày lập**: 2026-12-01
- **Trạng thái**: `Chờ nghiệm thu`
- **Tài liệu đối chiếu bắt buộc**: [02-ui-ux-design.md](../specs/02-ui-ux-design.md), [03-frontend-architecture.md](../specs/03-frontend-architecture.md), [05-database-design.md](../specs/05-database-design.md), [06-content-and-security.md](../specs/06-content-and-security.md)

---

## 1. Mục tiêu của M4
Xây dựng phòng đọc `(reader)/` theo chuẩn `co-dien` (`giay`/`sepia`/`dem`) với `MockLessonRenderer` tích hợp **KaTeX**, thực thi toàn bộ lớp bảo vệ nội dung trả phí ở Server, hoàn thiện tìm kiếm bảo mật và `SupabaseRepository` + `SupabaseContentSource` sẵn sàng nối Supabase thật.

## 2. Các bước thực hiện chi tiết

1. **Cài đặt gói cần thiết**:
   - Cài `katex` (và `@types/katex` nếu cần) cho `MockLessonRenderer`.
2. **Xây dựng Route Group `(reader)/` & `ReaderBridge`**:
   - Nạp hệ biến `--book-*` (`giay`/`sepia`/`dem`), đọc cookie `fd_reader_theme` & `fd_reader_font_size` lúc SSR (`FOUC = 0`), phông `EB Garamond` + `STIX Two Math` self-hosted.
   - Viết `canRead()` tại `src/lib/mdx-books/access.ts` chạy 100% ở Server Component: nếu `allowed === false`, **tuyệt đối không gọi `getLesson()`**, chỉ truyền metadata tối thiểu xuống `<ReaderPaywall />`.
   - Xây dựng `ReaderBridge` + `MockLessonRenderer` (hỗ trợ KaTeX không tràn ngang mobile, các khối `co-dien`, gợi ý 2 tầng + lời giải) và `ReaderToolbar` (tự ẩn khi cuộn mobile), `ReaderDrawerToc`, nút bài trước/sau.
3. **Thực thi các lớp Bảo vệ Nội dung trả phí**:
   - `WatermarkOverlay` (`email · #shortId`, `opacity 0.045–0.06`, `pointer-events: none`).
   - Chặn `user-select: none` và sự kiện `copy`/`cut`/`contextmenu` trên vùng đọc bài trả phí (giữ nguyên thao tác cho `input`, `textarea`, `button` bài tập và điều khiển mô phỏng).
   - `POST /api/progress` (`IntersectionObserver` + debounce 4s + `navigator.sendBeacon`).
   - `GET /api/media/[bookSlug]/[...path]` (kiểm tra `canRead` + thiết bị → Signed URL 15 phút, `no-store`).
   - `GET /api/interactive/[bookSlug]/[interactiveSlug]` (phục vụ mô phỏng HTML tự chứa vào `iframe sandbox="allow-scripts"`).
   - `GET /api/books/[slug]/search` (tìm kiếm tiếng Việt có dấu & không dấu ở Server; bài khóa chỉ hiện tên chương + *"Nội dung trả phí — Mở khóa để xem"* khi chưa mua).
4. **Hoàn thiện Adapter Supabase (`SupabaseRepository` & `SupabaseContentSource`)**:
   - Viết `src/lib/repositories/supabase-repository.ts` gọi Postgres & RPC `confirm_order_and_grant_access`.
   - Mở rộng `src/lib/mdx-books/content-source.ts` hỗ trợ `CONTENT_SOURCE=supabase` đọc Private Bucket `books` và tạo Signed URL 15 phút.
5. **Viết Test Bảo mật độc lập (`tests/reader-security.test.ts`)**:
   - Test `canRead()` cho `free_preview`, `entitled`, `expired`, `revoked`, `device_revoked`.
   - Test tìm kiếm khi chưa mua không trả trích đoạn bài khóa.
   - Test `GET /api/media/...` và `GET /api/interactive/...` trả `401`/`403` với nội dung trả phí khi chưa mua.

## 3. Tiêu chí nghiệm thu M4
- [ ] `npm run typecheck`, `npm run test`, `npm run test:style`, `npm run build` đều xanh.
- [ ] Kiểm thử trên trình duyệt (Desktop `1280px` & Mobile `375px`): `(reader)` cô lập hoàn toàn khỏi `StoreHeader`/`StoreFooter` và `--store-*`, chỉ dùng `ReaderToolbar` `52px` và `--book-*` (`giay`/`sepia`/`dem`); Chương 1 đọc thử không cần login; sang Chương 2 thấy `ReaderPaywall` và View Source / Network không hề có JSON Chương 2; `0` chuỗi LaTeX `$` thô và KaTeX không tràn ngang `375px`; chặn `Ctrl+C` bài khóa nhưng vẫn gõ được vào ô bài tập.
- [ ] Commit sạch song ngữ Anh–Việt và được người dùng xác nhận đạt M4.
