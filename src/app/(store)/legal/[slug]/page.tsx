import { notFound } from "next/navigation";

const LEGAL_PAGES: Record<
  string,
  { title: string; updatedAt: string; sections: Array<{ heading: string; body: string }> }
> = {
  "dieu-khoan": {
    title: "Điều khoản sử dụng & Bản quyền",
    updatedAt: "01/12/2026",
    sections: [
      {
        heading: "1. Quyền sử dụng nội dung",
        body: "Mỗi tài khoản được cấp quyền đọc trực tuyến cho tối đa 2 thiết bị cá nhân cùng lúc (đối với học viên). Nội dung bài học, công thức và mô phỏng tương tác thuộc bản quyền của FastDocs.",
      },
      {
        heading: "2. Nghiêm cấm chia sẻ tài khoản & sao chép",
        body: "Người dùng không được chia sẻ thông tin đăng nhập công khai, không sao chép hoặc phát tán lại toàn bộ nội dung trả phí dưới bất kỳ hình thức nào.",
      },
    ],
  },
  "thanh-toan": {
    title: "Chính sách thanh toán & Hoàn tiền",
    updatedAt: "01/12/2026",
    sections: [
      {
        heading: "1. Hình thức thanh toán VietQR",
        body: "Học viên thanh toán bằng cách quét mã VietQR theo đúng số tiền và nội dung chuyển khoản mã đơn FDxxxxxx. Đơn hàng được giữ hiệu lực 24 giờ.",
      },
      {
        heading: "2. Thời gian duyệt đơn (SLA)",
        body: "Trong khung giờ 07:30–22:30 hằng ngày, đơn hàng sau khi bấm 'Tôi đã chuyển khoản' được kiểm tra và kích hoạt trong 5–15 phút. Các đơn ngoài giờ được xử lý vào đầu ca sáng hôm sau.",
      },
      {
        heading: "3. Chính sách hỗ trợ sai sót",
        body: "Nếu chuyển nhầm số tiền hoặc sai nội dung đơn hàng, vui lòng liên hệ Zalo hoặc Fanpage Facebook kèm ảnh chụp biên lai để Ban Biên Tập hỗ trợ đối soát và kích hoạt hoặc hoàn tiền.",
      },
    ],
  },
  "bao-mat": {
    title: "Chính sách bảo mật dữ liệu",
    updatedAt: "01/12/2026",
    sections: [
      {
        heading: "1. Dữ liệu thu thập",
        body: "FastDocs chỉ lưu trữ email, họ tên hiển thị, tiến độ đọc sách và bản băm SHA-256 của mã thiết bị để bảo vệ giới hạn thiết bị và đồng bộ việc học.",
      },
      {
        heading: "2. Bảo vệ thông tin cá nhân",
        body: "Mọi dữ liệu tài khoản và lịch sử đơn hàng được truyền tải qua kết nối mã hóa và không chia sẻ cho bên thứ ba.",
      },
    ],
  },
};

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = LEGAL_PAGES[slug];
  if (!doc) notFound();

  return (
    <article
      className="mx-auto max-w-3xl rounded-md border p-6 sm:p-10"
      style={{
        backgroundColor: "var(--store-surface)",
        borderColor: "var(--store-border)",
      }}
    >
      <p
        className="text-xs font-semibold uppercase tracking-widest"
        style={{ color: "var(--store-accent)" }}
      >
        Chính sách FastDocs · Cập nhật {doc.updatedAt}
      </p>
      <h1 className="font-serif-display mt-2 text-3xl font-bold sm:text-4xl">
        {doc.title}
      </h1>

      <div className="mt-8 space-y-6">
        {doc.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="font-serif-display text-xl font-bold">{sec.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--store-muted)" }}>
              {sec.body}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
