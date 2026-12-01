# Hướng dẫn cho Gemini / Antigravity (`FastDocs`)

Mọi phiên làm việc trên dự án `FastDocs` (`d:\1. App bán sách`) **bắt buộc đọc và tuân thủ tuyệt đối** bộ quy chuẩn tại:
- Quy tắc thực hiện gốc: `AGENTS.md`
- Tóm tắt điều hành & mục lục: `docs/PLAN.md`
- Theo dõi tiến độ & nghiệm thu: `docs/PROGRESS.md`
- Bộ đặc tả chi tiết: `docs/specs/01-product-prd.md` → `docs/specs/07-operations-and-testing.md`

Lưu ý nhanh:
1. Tên biến/hàm/file mã nguồn dùng tiếng Anh; **comment và commit message viết song ngữ Anh – Việt**; UI & lỗi API dùng tiếng Việt.
2. Viết **test độc lập** (không tái dùng chính hàm đang test để tạo expected value).
3. Giới hạn cứng **2 lần sửa lỗi** — không hết hoặc vướng lỗi môi trường phải dừng lại báo cáo.
4. Khi thiết kế hoặc quy tắc thay đổi, **cập nhật đồng bộ ngay tất cả các file tài liệu liên quan**.
5. Hết mốc hiện tại và được người dùng xác nhận mới sang mốc sau.
