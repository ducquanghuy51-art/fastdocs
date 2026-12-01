"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api/client";
import type { BookManifest, LessonDocument } from "@/lib/mdx-books/contracts";
import { ReaderBridge } from "@/lib/mdx-books/reader-bridge";
import type { SecureSearchResultItem } from "@/lib/mdx-books/search";
import { WatermarkOverlay } from "./WatermarkOverlay";

interface ReaderShellProps {
  manifest: BookManifest;
  lesson: LessonDocument;
  initialTheme: "giay" | "sepia" | "dem";
  initialFontSizePx: number;
  prevSlug: string | null;
  nextSlug: string | null;
  isAuthenticated: boolean;
  watermark: { email: string; shortUserId: string } | null;
}

function isInteractiveInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toUpperCase();
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "BUTTON" ||
    tag === "SELECT" ||
    tag === "A" ||
    target.isContentEditable
  );
}

/**
 * ReaderShell: 52px auto-hide toolbar, TOC Drawer, secure search, copy-protection & progress adapter
 * Vỏ phòng đọc: thanh công cụ 52px tự ẩn trên mobile, Drawer mục lục, tìm kiếm bảo mật & chống copy bài trả phí
 */
export function ReaderShell({
  manifest,
  lesson,
  initialTheme,
  initialFontSizePx,
  prevSlug,
  nextSlug,
  isAuthenticated,
  watermark,
}: ReaderShellProps) {
  const [theme, setTheme] = useState<"giay" | "sepia" | "dem">(initialTheme);
  const [fontSizePx, setFontSizePx] = useState<number>(initialFontSizePx);
  const [tocOpen, setTocOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SecureSearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [toolbarVisible, setToolbarVisible] = useState(true);

  const pendingProgressRef = useRef<{
    bookSlug: string;
    lessonSlug: string;
    blockId: string;
    percent: number;
  } | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isPaidLesson = lesson.access === "paid";

  // Auto-hide toolbar on mobile scroll down
  useEffect(() => {
    let lastY = window.scrollY;
    function onScroll() {
      const curY = window.scrollY;
      if (window.innerWidth < 768) {
        if (curY > 80 && curY - lastY > 10) setToolbarVisible(false);
        else if (lastY - curY > 10 || curY < 40) setToolbarVisible(true);
      } else {
        setToolbarVisible(true);
      }
      lastY = curY;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close drawers on Escape
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setTocOpen(false);
        setSearchOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Flush pending progress on pagehide via sendBeacon
  useEffect(() => {
    function onPageHide() {
      const pending = pendingProgressRef.current;
      if (!pending || !isAuthenticated) return;
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        navigator.sendBeacon(
          "/api/progress",
          new Blob([JSON.stringify(pending)], { type: "application/json" })
        );
        pendingProgressRef.current = null;
      }
    }
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [isAuthenticated]);

  const handleProgressChange = useCallback(
    (payload: { lessonSlug: string; blockId: string; percent: number }) => {
      const fullPayload = {
        bookSlug: manifest.bookSlug,
        lessonSlug: payload.lessonSlug,
        blockId: payload.blockId,
        percent: payload.percent,
      };
      pendingProgressRef.current = fullPayload;

      if (!isAuthenticated) {
        try {
          localStorage.setItem(
            `fd_trial_${manifest.bookSlug}`,
            JSON.stringify(fullPayload)
          );
        } catch {
          // Ignore storage errors
        }
        return;
      }

      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        const latest = pendingProgressRef.current;
        if (!latest) return;
        pendingProgressRef.current = null;
        void apiFetch("/api/progress", {
          method: "POST",
          body: JSON.stringify(latest),
        }).catch(() => {});
      }, 4000);
    },
    [manifest.bookSlug, isAuthenticated]
  );

  function changeTheme(nextTheme: "giay" | "sepia" | "dem") {
    setTheme(nextTheme);
    const root = document.getElementById("reader-theme-root");
    if (root) root.setAttribute("data-book-theme", nextTheme);
    document.cookie = `fd_reader_theme=${nextTheme}; path=/; max-age=31536000; samesite=lax`;
  }

  function changeFontSize(delta: number) {
    const next = Math.max(16, Math.min(24, fontSizePx + delta));
    setFontSizePx(next);
    document.cookie = `fd_reader_font_size=${next}; path=/; max-age=31536000; samesite=lax`;
  }

  async function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const data = await apiFetch<{ results: SecureSearchResultItem[] }>(
        `/api/books/${manifest.bookSlug}/search?q=${encodeURIComponent(searchQuery)}`
      );
      setSearchResults(data.results);
    } finally {
      setSearching(false);
    }
  }

  function guardPaidAction(e: React.SyntheticEvent) {
    if (!isPaidLesson) return;
    if (isInteractiveInput(e.target)) return;
    e.preventDefault();
  }

  return (
    <div
      className={isPaidLesson ? "select-none" : ""}
      onCopy={guardPaidAction}
      onCut={guardPaidAction}
      onContextMenu={guardPaidAction}
      onClick={() => {
        if (!toolbarVisible) setToolbarVisible(true);
      }}
    >
      {isPaidLesson && watermark && (
        <WatermarkOverlay
          email={watermark.email}
          shortUserId={watermark.shortUserId}
        />
      )}

      {/* 52px ReaderToolbar */}
      <header
        className={`sticky top-0 z-30 h-[52px] border-b transition-transform duration-150 ${
          toolbarVisible ? "translate-y-0" : "-translate-y-full"
        }`}
        style={{
          backgroundColor: "var(--book-bg)",
          borderColor: "var(--book-line)",
        }}
      >
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href={`/books/${manifest.bookSlug}`}
              className="inline-flex min-h-[40px] items-center rounded px-2 text-xs font-medium hover:underline"
              style={{ color: "var(--book-muted)" }}
            >
              ← Sách
            </Link>
            <button
              type="button"
              onClick={() => setTocOpen(true)}
              className="inline-flex min-h-[40px] items-center rounded border px-2.5 text-xs font-semibold"
              style={{ borderColor: "var(--book-line)" }}
            >
              Mục lục
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="inline-flex min-h-[40px] items-center rounded border px-2.5 text-xs font-medium"
              style={{ borderColor: "var(--book-line)" }}
            >
              Tìm
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => changeFontSize(-2)}
              aria-label="Giảm cỡ chữ"
              className="min-h-[36px] min-w-[36px] rounded border text-xs font-semibold"
              style={{ borderColor: "var(--book-line)" }}
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => changeFontSize(2)}
              aria-label="Tăng cỡ chữ"
              className="min-h-[36px] min-w-[36px] rounded border text-xs font-semibold"
              style={{ borderColor: "var(--book-line)" }}
            >
              A+
            </button>

            {(["giay", "sepia", "dem"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => changeTheme(t)}
                className="min-h-[36px] rounded border px-2 text-[11px] font-semibold"
                style={
                  theme === t
                    ? {
                        backgroundColor: "var(--book-accent)",
                        borderColor: "var(--book-accent)",
                        color: "#FFF9F2",
                      }
                    : { borderColor: "var(--book-line)" }
                }
              >
                {t === "giay" ? "Giấy" : t === "sepia" ? "Sepia" : "Đêm"}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Search panel */}
      {searchOpen && (
        <div
          className="border-b px-4 py-4"
          style={{
            backgroundColor: "var(--book-bg)",
            borderColor: "var(--book-line)",
          }}
        >
          <div className="mx-auto max-w-3xl space-y-3">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm định lý, khái niệm trong sách..."
                className="min-h-[44px] flex-1 rounded border px-3 text-sm outline-none"
                style={{
                  backgroundColor: "var(--book-bg)",
                  borderColor: "var(--book-line)",
                  color: "var(--book-text)",
                }}
              />
              <button
                type="submit"
                disabled={searching}
                className="min-h-[44px] rounded px-4 text-xs font-semibold"
                style={{ backgroundColor: "var(--book-accent)", color: "#FFF9F2" }}
              >
                {searching ? "..." : "Tìm"}
              </button>
            </form>

            {searchResults.length > 0 && (
              <ul className="space-y-2 text-sm">
                {searchResults.map((item) => (
                  <li
                    key={item.lessonSlug}
                    className="rounded border p-3"
                    style={{ borderColor: "var(--book-line)" }}
                  >
                    <Link
                      href={`/read/${manifest.bookSlug}/${item.lessonSlug}`}
                      onClick={() => setSearchOpen(false)}
                      className="font-semibold hover:underline"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-xs" style={{ color: "var(--book-muted)" }}>
                      {item.excerpt}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Main reading column */}
      <main className="relative z-20 mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <ReaderBridge
          manifest={manifest}
          lesson={lesson}
          theme={theme}
          fontSizePx={fontSizePx}
          onProgressChange={handleProgressChange}
        />

        {/* Prev / Next lesson navigation */}
        <nav
          aria-label="Điều hướng bài học"
          className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t pt-6"
          style={{ borderColor: "var(--book-line)" }}
        >
          {prevSlug ? (
            <Link
              href={`/read/${manifest.bookSlug}/${prevSlug}`}
              className="inline-flex min-h-[44px] items-center rounded border px-4 text-sm font-medium"
              style={{ borderColor: "var(--book-line)" }}
            >
              ← Bài trước
            </Link>
          ) : (
            <span />
          )}
          {nextSlug && (
            <Link
              href={`/read/${manifest.bookSlug}/${nextSlug}`}
              className="inline-flex min-h-[44px] items-center rounded px-5 text-sm font-semibold"
              style={{ backgroundColor: "var(--book-accent)", color: "#FFF9F2" }}
            >
              Bài tiếp theo →
            </Link>
          )}
        </nav>
      </main>

      {/* TOC Drawer */}
      {tocOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mục lục sách"
        >
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setTocOpen(false)}
          />
          <aside
            className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto border-r p-5"
            style={{
              backgroundColor: "var(--book-bg)",
              borderColor: "var(--book-line)",
              color: "var(--book-text)",
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-serif-display text-lg font-bold">
                Mục lục
              </span>
              <button
                type="button"
                onClick={() => setTocOpen(false)}
                aria-label="Đóng mục lục"
                className="min-h-[40px] min-w-[40px] rounded border text-sm"
                style={{ borderColor: "var(--book-line)" }}
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm">
              {manifest.chapters.map((ch) => (
                <div key={ch.slug}>
                  <p className="text-xs font-semibold uppercase" style={{ color: "var(--book-muted)" }}>
                    Chương {ch.order}: {ch.title}
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {ch.lessons.map((l) => (
                      <li key={l.slug}>
                        <Link
                          href={`/read/${manifest.bookSlug}/${l.slug}`}
                          onClick={() => setTocOpen(false)}
                          className="flex min-h-[40px] items-center justify-between rounded px-2 py-1 hover:underline"
                          style={
                            l.slug === lesson.lessonSlug
                              ? {
                                  backgroundColor:
                                    "color-mix(in srgb, var(--book-line) 40%, var(--book-bg))",
                                  fontWeight: 700,
                                }
                              : undefined
                          }
                        >
                          <span className="truncate">{l.title}</span>
                          <span className="ml-2 text-[10px]" style={{ color: "var(--book-muted)" }}>
                            {l.access === "free" ? "Thử" : "Khóa"}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
