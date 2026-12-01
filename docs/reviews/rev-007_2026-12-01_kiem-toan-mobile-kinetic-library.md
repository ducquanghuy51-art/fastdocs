# Biên bản Kiểm toán Mobile `rev-007` — `style-4-kinetic-library` (*Thư viện Động*)

- **Mã biên bản**: `rev-007`
- **Ngày ghi nhận**: `2026-12-01`
- **Đối tượng kiểm toán**: Toàn bộ 16/16 view ở khung Mobile (`375px` / `≤ 900px`) trên [demo.html](../design/styles/style-4-kinetic-library/demo.html)
- **Kế hoạch khắc phục**: [fix-rev-007_2026-12-01_khac-phuc-mobile-kinetic-library.md](../plans/fix-rev-007_2026-12-01_khac-phuc-mobile-kinetic-library.md)
- **Trạng thái**: `Đã sửa & Kiểm chứng`

---

## 1. Các lỗi Mobile thực tế phát hiện

| Mã lỗi | Mức độ | Mô tả nguyên nhân gốc rễ |
|---|---|---|
| `REV-007-01` | **`P0`** | `.btn { white-space: nowrap }` kết hợp với `grid-template-columns: 1fr` (thiếu `minmax(0, 1fr)` và `min-width: 0` trên grid children) khiến các nút chữ dài (nút chế độ 3 màu `W₅`, nút `← Bài trước / Bài sau →`) ép phình khung vượt `375px`, đẩy toàn bộ nội dung sát/tràn lề phải. |
| `REV-007-02` | **`P0`** | Tỷ lệ lề ngoài / padding trong mất cân đối trên Mobile: `.hero-thesis` (`32px`), `.lab-panel` (`24px`), `.auth-card` (`28px` inline), trong khi bìa sách rộng `100%` (~`340px`) choán hết màn hình. |
| `REV-007-03` | **`P1`** | `.admin-rail` khi chuyển sang `flex-direction: row` ở `≤ 900px` vẫn giữ khối `.admin-brand` và `border-top` của nút quay lại, làm thanh tab Admin bị méo, sát lề và khó bấm. |
| `REV-007-04` | **`P1`** | Các hàng flex thiếu `flex-wrap: wrap` ở `screen-library`, `screen-checkout`, `screen-reader`, `screen-books` (`min-width: 240px` inline) gây bóp nghẹt chữ hoặc tràn ngang trên `375px`. |
| `REV-007-05` | **`P1`** | Va chạm góc dưới trên `375px` giữa `.reader-watermark` (`position: fixed`) và `.dev-switcher`, đồng thời `.dev-switcher.open` chưa căn đều hai lề trái/phải. |
