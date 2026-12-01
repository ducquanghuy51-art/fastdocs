"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { apiFetch } from "@/lib/api/client";

interface StoreHeaderProps {
  user: {
    id: string;
    email: string;
    fullName: string | null;
    role: "user" | "admin";
  } | null;
  initialTheme: "light" | "dark";
}

const NAV_LINKS = [
  { href: "/books", label: "Sách lẻ" },
  { href: "/combos", label: "Combo" },
  { href: "/library", label: "Tủ sách" },
];

/**
 * Sticky Editorial Spark store header with mobile hamburger drawer
 * Thanh điều hướng Cửa hàng chuẩn Editorial Spark (có Drawer trên Mobile)
 */
export function StoreHeader({ user, initialTheme }: StoreHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      setDrawerOpen(false);
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-sm"
      style={{
        backgroundColor: "var(--store-bg)",
        borderColor: "var(--store-border)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu điều hướng"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border md:hidden"
            style={{
              backgroundColor: "var(--store-surface)",
              borderColor: "var(--store-border)",
              color: "var(--store-text)",
            }}
          >
            <span aria-hidden="true" className="text-lg">
              ☰
            </span>
          </button>

          <Link
            href="/"
            className="font-serif-display text-2xl font-bold tracking-tight"
            style={{ color: "var(--store-text)" }}
          >
            FastDocs
          </Link>
        </div>

        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium transition-opacity hover:opacity-80"
                style={{
                  color: active ? "var(--store-accent)" : "var(--store-text)",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle initialTheme={initialTheme} />

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/library"
                className="inline-flex min-h-[44px] items-center rounded-md border px-3 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--store-surface)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              >
                {user.fullName || user.email}
              </Link>
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="inline-flex min-h-[44px] items-center rounded-md px-2.5 text-xs font-medium transition-opacity hover:opacity-80 disabled:opacity-60"
                style={{ color: "var(--store-muted)" }}
              >
                {loggingOut ? "..." : "Đăng xuất"}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-md px-3.5 text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--store-accent)",
                color: "var(--store-on-accent)",
              }}
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng di động"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col justify-between border-r p-5"
            style={{
              backgroundColor: "var(--store-surface)",
              borderColor: "var(--store-border)",
              color: "var(--store-text)",
            }}
          >
            <div>
              <div className="mb-6 flex items-center justify-between">
                <span className="font-serif-display text-xl font-bold">FastDocs</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Đóng menu"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border text-sm"
                  style={{ borderColor: "var(--store-border)" }}
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium"
                    style={{
                      backgroundColor:
                        pathname === item.href
                          ? "var(--store-surface-subtle)"
                          : "transparent",
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div
              className="border-t pt-4 text-xs"
              style={{ borderColor: "var(--store-border)" }}
            >
              {user ? (
                <div className="space-y-2">
                  <p className="font-semibold">{user.fullName || user.email}</p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full min-h-[44px] rounded-md border px-3 text-left font-medium"
                    style={{ borderColor: "var(--store-border)" }}
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-md font-semibold"
                  style={{
                    backgroundColor: "var(--store-accent)",
                    color: "var(--store-on-accent)",
                  }}
                >
                  Đăng nhập / Đăng ký
                </Link>
              )}

              <div className="mt-4 flex gap-3" style={{ color: "var(--store-secondary)" }}>
                <a
                  href="https://zalo.me"
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  Hỗ trợ Zalo
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  Fanpage FB
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
