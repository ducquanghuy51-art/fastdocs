"use client";

import Link from "next/link";
import { browserProgressStore, DoneCount, DoneMark, LessonDone, ProgressProvider } from "mdx-books/reader";
import { useEffect, useState, type ReactNode } from "react";
import { apiFetch } from "@/lib/api/client";
import { serverProgressStore } from "@/lib/mdx-books/progress-store";
import type { SecureSearchResultItem } from "@/lib/mdx-books/search";
import { WatermarkOverlay } from "./WatermarkOverlay";

export interface MdxTocGroup {
  title: string;
  /** Bài trong nhóm này tính vào "đã học" (các bài chương; trang phụ đầu, cuối sách thì không). */
  markable: boolean;
  lessons: { id: string; title: string; locked: boolean }[];
}

interface MdxReaderShellProps {
  bookSlug: string;
  lessonId: string;
  toc: MdxTocGroup[];
  isPaidLesson: boolean;
  /** Nơi lưu dấu "đã học": máy chủ cho người đã đăng nhập, trình duyệt cho khách. */
  progress: "server" | "browser";
  /** Bài này có nút "Đánh dấu đã học" không (không có ở trang phụ). */
  showDone: boolean;
  initialTheme: "giay" | "sepia" | "dem";
  initialFontSizePx: number;
  prev: { id: string; title: string } | null;
  next: { id: string; title: string } | null;
  watermark: { email: string; shortUserId: string } | null;
  /** Ruột bài do thư viện mdx-books vẽ ở máy chủ (LessonView). */
  children: ReactNode;
}

const CLASSIC_THEME = { giay: "paper", sepia: "sepia", dem: "night" } as const;

/** Cỡ chữ 16–24 px của FastDocs → bốn cỡ chữ của theme classic. */
function classicSize(px: number): "small" | "medium" | "large" | "x-large" {
  if (px <= 18) return "small";
  if (px <= 20) return "medium";
  if (px <= 22) return "large";
  return "x-large";
}

/** Cách đọc của mdx-books: lựa chọn lưu theo máy ở khóa này, thư viện đọc lại khi có sự kiện "storage". */
const VIEW_KEY = "mdx-books.view";

function isInteractiveInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return ["INPUT", "TEXTAREA", "BUTTON", "SELECT", "A"].includes(target.tagName.toUpperCase()) || target.isContentEditable;
}

/**
 * Vỏ phòng đọc cho sách đã đăng bằng mdx-books: giữ thanh công cụ, mục lục, tìm kiếm, chủ đề, cỡ chữ,
 * watermark và chặn sao chép bài khóa của FastDocs; phần ruột bài là `children` (do thư viện vẽ, theme classic).
 */
export function MdxReaderShell({
  bookSlug,
  lessonId,
  toc,
  isPaidLesson,
  progress,
  showDone,
  initialTheme,
  initialFontSizePx,
  prev,
  next,
  watermark,
  children,
}: MdxReaderShellProps) {
  const [theme, setTheme] = useState(initialTheme);
  const [fontSizePx, setFontSizePx] = useState(initialFontSizePx);
  const [tocOpen, setTocOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [displayOpen, setDisplayOpen] = useState(false);
  const [paged, setPaged] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SecureSearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);

  // Theme classic đọc cỡ chữ từ thuộc tính trên thẻ <html>.
  useEffect(() => {
    const root = document.documentElement;
    const before = root.getAttribute("data-reader-size");
    root.setAttribute("data-reader-size", classicSize(fontSizePx));
    return () => {
      if (before) root.setAttribute("data-reader-size", before);
      else root.removeAttribute("data-reader-size");
    };
  }, [fontSizePx]);

  // Cách đọc "Lật trang": đọc lựa chọn đã lưu của máy này khi mở trang.
  useEffect(() => {
    try {
      setPaged(window.localStorage.getItem(VIEW_KEY) === "paged");
    } catch {
      // Trình duyệt chặn lưu trữ: giữ chế độ cuộn.
    }
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setTocOpen(false);
        setSearchOpen(false);
        setDisplayOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function changeTheme(value: "giay" | "sepia" | "dem") {
    setTheme(value);
    document.getElementById("reader-theme-root")?.setAttribute("data-book-theme", value);
    document.cookie = `fd_reader_theme=${value}; path=/; max-age=31536000; samesite=lax`;
  }

  function changeFontSize(delta: number) {
    const value = Math.max(16, Math.min(24, fontSizePx + delta));
    setFontSizePx(value);
    document.cookie = `fd_reader_font_size=${value}; path=/; max-age=31536000; samesite=lax`;
  }

  function changeView(value: "scroll" | "paged") {
    setPaged(value === "paged");
    try {
      window.localStorage.setItem(VIEW_KEY, value);
    } catch {
      // Không lưu được thì lựa chọn chỉ giữ tới khi tải lại trang.
    }
    // Báo cho thư viện đọc lại lựa chọn; thư viện áp lại thuộc tính cỡ chữ nên đặt lại cỡ chữ của FastDocs.
    window.dispatchEvent(new StorageEvent("storage", { key: VIEW_KEY }));
    document.documentElement.setAttribute("data-reader-size", classicSize(fontSizePx));
  }

  async function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const data = await apiFetch<{ results: SecureSearchResultItem[] }>(
        `/api/books/${bookSlug}/search?q=${encodeURIComponent(query)}`
      );
      setResults(data.results);
    } finally {
      setSearching(false);
    }
  }

  function guardPaidAction(e: React.SyntheticEvent) {
    if (!isPaidLesson || isInteractiveInput(e.target)) return;
    e.preventDefault();
  }

  const line = { borderColor: "var(--book-line)" };
  const markableIds = toc.filter((g) => g.markable).flatMap((g) => g.lessons.map((l) => l.id));

  // Cỡ chữ và nền: máy rộng nằm trên thanh, điện thoại gom vào bảng mở bằng nút "Aa" (F2, xem tổng thể M6).
  const displayControls = (
    <>
      <button type="button" onClick={() => changeFontSize(-2)} aria-label="Giảm cỡ chữ" className="min-h-[36px] min-w-[36px] rounded border text-xs font-semibold" style={line}>
        A-
      </button>
      <button type="button" onClick={() => changeFontSize(2)} aria-label="Tăng cỡ chữ" className="min-h-[36px] min-w-[36px] rounded border text-xs font-semibold" style={line}>
        A+
      </button>
      {(["giay", "sepia", "dem"] as const).map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => changeTheme(t)}
          className="min-h-[36px] rounded border px-2 text-[11px] font-semibold"
          style={theme === t ? { backgroundColor: "var(--book-accent)", borderColor: "var(--book-accent)", color: "#FFF9F2" } : line}
        >
          {t === "giay" ? "Giấy" : t === "sepia" ? "Sepia" : "Đêm"}
        </button>
      ))}
      <button
        type="button"
        onClick={() => changeView(paged ? "scroll" : "paged")}
        aria-pressed={paged}
        className="min-h-[36px] whitespace-nowrap rounded border px-2 text-[11px] font-semibold"
        style={paged ? { backgroundColor: "var(--book-accent)", borderColor: "var(--book-accent)", color: "#FFF9F2" } : line}
      >
        Lật trang
      </button>
    </>
  );

  return (
    <ProgressProvider store={progress === "server" ? serverProgressStore : browserProgressStore}>
    <div className={isPaidLesson ? "select-none" : ""} onCopy={guardPaidAction} onCut={guardPaidAction} onContextMenu={guardPaidAction}>
      {isPaidLesson && watermark && <WatermarkOverlay email={watermark.email} shortUserId={watermark.shortUserId} />}

      <header className="sticky top-0 z-30 h-[52px] border-b" style={{ backgroundColor: "var(--book-bg)", ...line }}>
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Link href={`/books/${bookSlug}`} className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded px-2 text-xs font-medium hover:underline" style={{ color: "var(--book-muted)" }}>
              ← Sách
            </Link>
            <button type="button" onClick={() => setTocOpen(true)} className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded border px-2.5 text-xs font-semibold" style={line}>
              Mục lục
            </button>
            <button type="button" onClick={() => setSearchOpen((v) => !v)} className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded border px-2.5 text-xs font-medium" style={line}>
              Tìm
            </button>
          </div>
          <div className="hidden items-center gap-1.5 sm:flex">{displayControls}</div>
          <button
            type="button"
            onClick={() => setDisplayOpen((v) => !v)}
            aria-label="Cỡ chữ và màu nền"
            aria-expanded={displayOpen}
            className="inline-flex min-h-[40px] min-w-[44px] items-center justify-center rounded border text-sm font-semibold sm:hidden"
            style={line}
          >
            Aa
          </button>
        </div>
        {displayOpen && (
          <div
            role="group"
            aria-label="Cỡ chữ và màu nền"
            className="absolute right-2 top-full mt-1 flex items-center gap-1.5 rounded border p-2 sm:hidden"
            style={{ backgroundColor: "var(--book-bg)", ...line }}
          >
            {displayControls}
          </div>
        )}
      </header>

      {searchOpen && (
        <div className="border-b px-4 py-4" style={{ backgroundColor: "var(--book-bg)", ...line }}>
          <div className="mx-auto max-w-3xl space-y-3">
            <form onSubmit={submitSearch} className="flex gap-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm định lý, khái niệm trong sách..."
                className="min-h-[44px] flex-1 rounded border px-3 text-sm outline-none"
                style={{ backgroundColor: "var(--book-bg)", color: "var(--book-text)", ...line }}
              />
              <button type="submit" disabled={searching} className="min-h-[44px] rounded px-4 text-xs font-semibold" style={{ backgroundColor: "var(--book-accent)", color: "#FFF9F2" }}>
                {searching ? "..." : "Tìm"}
              </button>
            </form>
            {results.length > 0 && (
              <ul className="space-y-2 text-sm">
                {results.map((item) => (
                  <li key={item.lessonSlug} className="rounded border p-3" style={line}>
                    <Link href={`/read/${bookSlug}/${item.lessonSlug}`} onClick={() => setSearchOpen(false)} className="font-semibold hover:underline">
                      {item.title}
                    </Link>
                    <p className="mt-1 text-xs" style={{ color: "var(--book-muted)" }}>
                      {item.locked ? "Bài khóa" : item.excerpt}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <main className="relative z-20 mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div data-style="classic" data-theme={CLASSIC_THEME[theme]} data-lesson={lessonId}>
          {children}
          {showDone && <LessonDone bookId={bookSlug} lessonId={lessonId} />}
        </div>
        <nav aria-label="Điều hướng bài học" className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t pt-6" style={line}>
          {prev ? (
            <Link href={`/read/${bookSlug}/${prev.id}`} className="inline-flex min-h-[44px] items-center rounded border px-4 text-sm font-medium" style={line}>
              ← Bài trước
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/read/${bookSlug}/${next.id}`} className="inline-flex min-h-[44px] items-center rounded px-5 text-sm font-semibold" style={{ backgroundColor: "var(--book-accent)", color: "#FFF9F2" }}>
              Bài tiếp theo →
            </Link>
          )}
        </nav>
      </main>

      {tocOpen && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Mục lục sách">
          <div className="fixed inset-0 bg-black/45" onClick={() => setTocOpen(false)} />
          <aside className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto border-r p-5" style={{ backgroundColor: "var(--book-bg)", color: "var(--book-text)", ...line }}>
            <div className="mb-4 flex items-center justify-between">
              <span className="font-serif-display text-lg font-bold">Mục lục</span>
              <button type="button" onClick={() => setTocOpen(false)} aria-label="Đóng mục lục" className="min-h-[40px] min-w-[40px] rounded border text-sm" style={line}>
                ✕
              </button>
            </div>
            <div className="mb-3 text-xs" style={{ color: "var(--book-muted)" }}>
              <DoneCount bookId={bookSlug} lessonIds={markableIds} />
            </div>
            <div className="space-y-4 text-sm">
              {toc.map((group) => (
                <div key={group.title}>
                  <p className="text-xs font-semibold uppercase" style={{ color: "var(--book-muted)" }}>
                    {group.title}
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {group.lessons.map((l) => (
                      <li key={l.id}>
                        <Link
                          href={`/read/${bookSlug}/${l.id}`}
                          onClick={() => setTocOpen(false)}
                          className="flex min-h-[40px] items-center justify-between rounded px-2 py-1 hover:underline"
                          style={l.id === lessonId ? { backgroundColor: "color-mix(in srgb, var(--book-line) 40%, var(--book-bg))", fontWeight: 700 } : undefined}
                        >
                          <span className="truncate">{l.title}</span>
                          <span className="ml-2 flex items-center gap-1.5 text-[10px]" style={{ color: "var(--book-muted)" }}>
                            {group.markable && !l.locked && <DoneMark bookId={bookSlug} lessonId={l.id} />}
                            {l.locked ? "Khóa" : "Mở"}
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
    </ProgressProvider>
  );
}
