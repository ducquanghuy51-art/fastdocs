# Kế hoạch Triển khai & Sửa lỗi (`docs/plans/`)

Thư mục này lưu toàn bộ **kế hoạch triển khai từng mốc** và **kế hoạch khắc phục vấn đề** phát hiện từ biên bản review trong `../reviews/`.

## Quy ước đặt tên
- **Kế hoạch triển khai mốc**: `plan-m<k>_YYYY-MM-DD_<ten-moc>.md` (ví dụ: `plan-m0_2026-12-02_nen-mong.md`)
- **Kế hoạch sửa lỗi từ review**: `fix-rev-NNN_YYYY-MM-DD_<chu-de>.md` (ví dụ: `fix-rev-001_2026-12-05_nghiem-thu-m0.md`)

- **Gắn thư viện ngoài**: [plan-mdx-books_2026-12-02_gan-thu-vien-mdx-books.md](./plan-mdx-books_2026-12-02_gan-thu-vien-mdx-books.md) (mdx-books, M6.1)

## Mẫu chuẩn cho `fix-rev-NNN_...md`

```markdown
# Kế hoạch Sửa lỗi Review `rev-NNN`

- Nguồn review: [rev-NNN_...](../reviews/rev-NNN_YYYY-MM-DD_<chu-de>.md)
- Trạng thái chung: `Đang sửa` | `Đã sửa & Kiểm chứng`

| Mã lỗi | Mức độ | File cần sửa | Cách sửa & Cách kiểm chứng | Trạng thái |
|---|---|---|---|---|
| `REV-NNN-01` | `P0` | `src/...` | Mô tả ngắn + test/kiểm tra thực tế | `Chưa sửa` |
```
