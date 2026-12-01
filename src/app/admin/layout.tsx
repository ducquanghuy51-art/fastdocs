import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const ADMIN_LINKS = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/orders", label: "Đơn hàng" },
  { href: "/admin/books", label: "Sách" },
  { href: "/admin/combos", label: "Combo" },
  { href: "/admin/entitlements", label: "Quyền đọc" },
];

/**
 * Isolated Admin layout (no StoreHeader/StoreFooter) guarded by role === 'admin'
 * Khung giao diện Quản trị tách biệt, kiểm tra role === 'admin' ở Server
 */
export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.role !== "admin") {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-4"
        style={{ backgroundColor: "var(--store-bg)", color: "var(--store-text)" }}
      >
        <div
          className="max-w-md rounded-md border p-6 text-center"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: "var(--sem-err-text)" }}
          >
            403 · Không có quyền truy cập
          </p>
          <h1 className="font-serif-display mt-2 text-2xl font-bold">
            Khu vực dành riêng cho Quản trị viên
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
            Tài khoản hiện tại ({user.email}) không có quyền quản trị.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-md px-4 text-sm font-semibold"
            style={{
              backgroundColor: "var(--store-accent)",
              color: "var(--store-on-accent)",
            }}
          >
            Quay về Cửa hàng
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--store-bg)", color: "var(--store-text)" }}
    >
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          backgroundColor: "var(--store-surface)",
          borderColor: "var(--store-border)",
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="font-serif-display text-xl font-bold tracking-tight"
            >
              FastDocs Admin
            </Link>
            <span
              className="rounded px-2 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: "var(--store-surface-subtle)",
                color: "var(--store-muted)",
              }}
            >
              {user.email}
            </span>
          </div>

          <nav
            aria-label="Điều hướng Quản trị"
            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
          >
            {ADMIN_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[40px] items-center rounded-md border px-3 text-xs font-semibold transition-colors hover:border-[var(--store-muted)]"
                style={{
                  backgroundColor: "var(--store-bg)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center rounded-md px-3 text-xs font-medium"
              style={{ color: "var(--store-secondary)" }}
            >
              ← Cửa hàng
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
