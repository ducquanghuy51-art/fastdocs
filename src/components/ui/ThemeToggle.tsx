"use client";

import { useState } from "react";

interface ThemeToggleProps {
  initialTheme: "light" | "dark";
}

/**
 * Storefront Light/Dark theme toggle persisting to fd_store_theme cookie (FOUC = 0)
 * Nút chuyển Sáng/Tối cho Cửa hàng, lưu cookie fd_store_theme để không chớp màn hình khi F5
 */
export function ThemeToggle({ initialTheme }: ThemeToggleProps) {
  const [theme, setTheme] = useState<"light" | "dark">(initialTheme);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-store-theme", next);
    document.cookie = `fd_store_theme=${next}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
      title={theme === "dark" ? "Chế độ Sáng" : "Chế độ Tối"}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border px-2.5 text-xs font-medium transition-opacity hover:opacity-80"
      style={{
        backgroundColor: "var(--store-surface-subtle)",
        borderColor: "var(--store-border)",
        color: "var(--store-text)",
      }}
    >
      <span aria-hidden="true">{theme === "dark" ? "☀" : "🌙"}</span>
      <span className="ml-1.5 hidden sm:inline">
        {theme === "dark" ? "Sáng" : "Tối"}
      </span>
    </button>
  );
}
