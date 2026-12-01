import Link from "next/link";

/**
 * Distraction-free layout for (checkout) route group (login, register, checkout)
 * Khung giao diện tối giản không phân tâm cho nhóm trang (checkout) — ẩn hoàn toàn StoreHeader/StoreFooter
 */
export default function CheckoutGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--store-bg)", color: "var(--store-text)" }}
    >
      <header
        className="border-b"
        style={{
          backgroundColor: "var(--store-surface)",
          borderColor: "var(--store-border)",
        }}
      >
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-80"
            style={{ color: "var(--store-muted)" }}
          >
            <span aria-hidden="true">←</span>
            <span>Quay lại cửa hàng</span>
          </Link>
          <Link
            href="/"
            className="font-serif-display text-xl font-bold tracking-tight"
            style={{ color: "var(--store-text)" }}
          >
            FastDocs
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        {children}
      </main>
    </div>
  );
}
