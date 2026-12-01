import Link from "next/link";

/**
 * Editorial Spark StoreFooter with Zalo/Facebook support channels and 3 legal pages
 * Chân trang Cửa hàng gồm kênh hỗ trợ Zalo/Fanpage và 3 trang pháp lý
 */
export function StoreFooter() {
  return (
    <footer
      className="mt-16 border-t"
      style={{
        backgroundColor: "var(--store-surface)",
        borderColor: "var(--store-border)",
        color: "var(--store-text)",
      }}
    >
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-serif-display text-xl font-bold">FastDocs</p>
          <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
            Thư viện chuyên khảo Toán Olympic &amp; STEM tương tác. Đọc trực tuyến
            trên mọi thiết bị với công thức KaTeX và mô phỏng trực quan.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--store-muted)" }}>
            Hỗ trợ &amp; Tư vấn (07:30–22:30)
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a
                href="https://zalo.me"
                target="_blank"
                rel="noreferrer"
                className="underline transition-opacity hover:opacity-80"
                style={{ color: "var(--store-secondary)" }}
              >
                Nhắn tin Zalo Ban Biên Tập
              </a>
            </li>
            <li>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="underline transition-opacity hover:opacity-80"
                style={{ color: "var(--store-secondary)" }}
              >
                Fanpage Facebook FastDocs
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--store-muted)" }}>
            Thông tin &amp; Chính sách
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/legal/dieu-khoan" className="hover:underline">
                Điều khoản sử dụng &amp; Bản quyền
              </Link>
            </li>
            <li>
              <Link href="/legal/thanh-toan" className="hover:underline">
                Chính sách thanh toán &amp; Hoàn tiền
              </Link>
            </li>
            <li>
              <Link href="/legal/bao-mat" className="hover:underline">
                Chính sách bảo mật dữ liệu
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div
        className="border-t py-4 text-center text-xs"
        style={{
          borderColor: "var(--store-border)",
          color: "var(--store-muted)",
        }}
      >
        © 2026 FastDocs · Hệ thống chuyên khảo Toán học &amp; STEM.
      </div>
    </footer>
  );
}
