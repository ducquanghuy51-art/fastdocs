# FastDocs — Nền tảng Sách Giáo dục STEM Tương tác

Ứng dụng web bán sách và trình đọc trực tuyến (Next.js App Router, TypeScript, Tailwind CSS, Supabase), đồng bộ với hệ sinh thái nội dung `D:\0. CSDL_Giao_Duc\mdx-book`.

---

## Cấu trúc thư mục dự án

```text
.
├── README.md                  # Cổng vào dự án (tài liệu này)
├── AGENTS.md                  # Quy tắc thực hiện gốc (Single Source of Truth)
├── CLAUDE.md                  # Hướng dẫn trỏ về AGENTS.md cho Claude Code
├── GEMINI.md                  # Hướng dẫn trỏ về AGENTS.md cho Gemini / Antigravity
└── docs/
    ├── PLAN.md                # Hồ sơ Thiết kế Tổng thể, Mục lục & Lộ trình M0–M5
    ├── PROGRESS.md            # Bảng theo dõi tiến độ & Checklist nghiệm thu M0–M5
    ├── specs/                 # 7 tài liệu đặc tả thiết kế chuẩn (01 -> 07)
    ├── design/                # Nguyên lý thị giác, quy chuẩn kiểm định phong cách & demo HTML
    ├── plans/                 # Kế hoạch triển khai mốc & kế hoạch sửa lỗi review
    └── reviews/               # Biên bản kiểm định / review sau mỗi mốc
```

*(Khi bắt đầu triển khai kỹ thuật từ Mốc M0, các thư mục mã nguồn `src/`, `tests/`, `scripts/`, `supabase/migrations/`, `mock-books/` sẽ được đặt gọn tại gốc, tách biệt hoàn toàn khỏi `docs/`.)*

---

## Tài liệu cần đọc trước khi làm việc

- **Quy chuẩn bắt buộc**: [AGENTS.md](./AGENTS.md)
- **Tổng quan thiết kế & lộ trình**: [docs/PLAN.md](./docs/PLAN.md)
- **Kế hoạch chi tiết từng mốc**: [docs/plans/](./docs/plans/README.md) (`plan-m0` → `plan-m5`)
- **Tiến độ & checklist nghiệm thu**: [docs/PROGRESS.md](./docs/PROGRESS.md)
- **Nguyên lý & Demo 3 phong cách UI**: [docs/design/styles/README.md](./docs/design/styles/README.md) · [Bảng chấm điểm Visual Gate](./docs/design/02-visual-review-rubric.md)
