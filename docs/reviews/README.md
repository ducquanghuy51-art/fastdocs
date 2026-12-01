# Biên bản Review & Kiểm định (`docs/reviews/`)

Thư mục này lưu biên bản kiểm định sau mỗi mốc (`M0 → M5`) hoặc các đợt review bảo mật / UI / nghiệp vụ độc lập.

## Quy ước đặt tên
- `rev-NNN_YYYY-MM-DD_<chu-de>.md` (ví dụ: `rev-001_2026-12-05_nghiem-thu-m0.md`)

## Quy tắc phân loại mức độ lỗi
- **`P0` (Chặn mốc / Bảo mật / Sai tiền)**: Bắt buộc sửa xong và kiểm chứng đạt mới được qua mốc.
- **`P1` (Quan trọng / UX / Logic phụ)**: Sửa trong cùng mốc hoặc đầu mốc kế tiếp theo phê duyệt.
- **`P2` (Cải thiện nhỏ)**: Ghi nhận để tối ưu sau.

## Mẫu chuẩn cho `rev-NNN_...md`

```markdown
# Biên bản Review `rev-NNN`: <Chủ đề>

- Ngày: YYYY-MM-DD
- Phạm vi kiểm định: Mốc `M<k>` / Module `...`
- Kết luận: `Đạt` | `Cần sửa P0 trước khi qua mốc`

| Mã lỗi | Mức độ | Mô tả vấn đề & Vị trí | Kế hoạch sửa (`../plans/`) | Trạng thái |
|---|---|---|---|---|
| `REV-NNN-01` | `P0` | ... | `fix-rev-NNN_...` | `Mở` |
```
