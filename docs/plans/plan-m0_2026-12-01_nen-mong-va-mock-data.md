# Kế hoạch Triển khai Mốc M0: Nền móng & Mock Data (`FastDocs`)

- **Ngày lập**: 2026-12-01
- **Trạng thái**: `Chờ nghiệm thu`
- **Tài liệu đối chiếu bắt buộc**: [03-frontend-architecture.md](../specs/03-frontend-architecture.md), [05-database-design.md](../specs/05-database-design.md), [06-content-and-security.md](../specs/06-content-and-security.md), [AGENTS.md](../../AGENTS.md)

---

## 1. Mục tiêu của M0
Dựng khung ứng dụng Next.js chạy sạch trên ổ `D:` (exFAT) với một `package.json` duy nhất, hoàn thiện schema SQL chuẩn và bộ dữ liệu mock trên máy (`LocalJsonRepository` + `mock-books/` chuyển thể từ `book-01`) để sẵn sàng phát triển độc lập ở các mốc sau.

## 2. Các bước thực hiện chi tiết

1. **Khởi tạo dự án & Kiểm thử exFAT (làm đầu tiên)**:
   - Tạo `package.json` duy nhất tại `d:\1. App bán sách` (Next.js App Router, TypeScript, Tailwind CSS, `vitest`). Không dùng workspaces hay symlink.
   - Thiết lập `tsconfig.json` với path alias `@/* -> ./src/*`, `next.config.ts`, `.env.example`, `.gitignore` (chặn `.env.local`, `.local-data/`, `node_modules/`, `.next/`).
   - Khởi tạo Git và tạo cấu trúc thư mục `src/`, `tests/`, `scripts/`, `supabase/migrations/`, `mock-books/`, `.local-data/`.
   - Chạy thử `npm run dev`, `npm run typecheck`, `npm run build` ngay để xác nhận ổ `D:` (exFAT) không phát sinh lỗi hệ thống tệp.
2. **Viết SQL Migration chuẩn (`supabase/migrations/0001_init.sql`)**:
   - Đầy đủ **11 bảng** (`profiles`, `series`, `books`, `combos`, `combo_items`, `pricing_plans`, `orders`, `entitlements`, `entitlement_logs`, `reading_progress`, `active_sessions`).
   - Áp dụng **Exclusive Arc** trên `pricing_plans`, **No Hard Delete** (`ON DELETE RESTRICT`), **7 Index trọng điểm**, 3 Trigger (`handle_new_user`, `prevent_role_self_escalation`, `set_updated_at`), RPC nguyên tử/idempotent `confirm_order_and_grant_access`, và **RLS 100% các bảng**.
3. **Tạo Hợp đồng `mdx-books` & Dữ liệu mẫu `mock-books/`**:
   - Viết `src/lib/mdx-books/contracts.ts` (đầy đủ interface `BookManifest`, `LessonDocument`, `BookContentSource`, `AccessDecision`, `CanReadFn`, `ProgressAdapter`).
   - Viết `src/lib/mdx-books/content-source.ts` đọc từ `mock-books/` khi `CONTENT_SOURCE=local`.
   - Chuyển thể `book-01` (*Lý thuyết Đồ thị ứng dụng trong Olympic*) sang `mock-books/ly-thuyet-do-thi-olympic/` gồm `manifest.json` 3 tầng (`frontmatter`, `chapters`, `backmatter`, `interactives`), vài bài mẫu `free`/`paid` (có công thức LaTeX), `search-index.json` và 2 file mô phỏng tách riêng (`interactives/euler.html` free, `interactives/hall.html` paid).
4. **Cài đặt `AppRepository` & `LocalJsonRepository`**:
   - Viết `src/lib/repositories/types.ts` và `src/lib/repositories/local-json-repository.ts` (lưu `.local-data/db.json` với in-process mutex).
   - Viết script `scripts/seed-mock.ts` khởi tạo 4 series Olympic Toán, `book-01` (`published`), vài đầu sách khác (`coming_soon`), 2 combo mẫu và 3 tài khoản test (`guest`, `user`, `admin`).
5. **Thiết lập Design System `Editorial Spark` & Static Style Gate**:
   - Khai báo đầy đủ token `--store-*`, `--s1..--s4`, `--sem-*`, `--spread-*`, `--ink-band` và `--book-*` trong `src/app/globals.css` khớp 100% [03-editorial-spark-governance.md](../design/03-editorial-spark-governance.md), nạp 4 phông `EB Garamond`, `Be Vietnam Pro`, `STIX Two Math`, `JetBrains Mono` (cấm `small-caps`).
   - Tạo script `scripts/verify-editorial-spark.mjs` và lệnh `npm run test:style`.
6. **Viết Test độc lập đầu tiên (`tests/`)**:
   - Kiểm tra validate `BookManifest` 3 tầng, kiểm tra `LocalJsonRepository` đọc/ghi seed sạch sẽ.

## 3. Tiêu chí nghiệm thu M0
- [ ] `npm run typecheck`, `npm run test`, `npm run test:style`, `npm run build` đều xanh trên ổ `D:`.
- [ ] Mở trang chủ tạm trên trình duyệt (Desktop & Mobile `375px`) thấy ứng dụng chạy sạch, Console không có lỗi đỏ.
- [ ] File `0001_init.sql` và `mock-books/` khớp 100% đặc tả `docs/specs/05` và `docs/specs/06`.
- [ ] Commit sạch song ngữ Anh–Việt và được người dùng xác nhận đạt M0.
