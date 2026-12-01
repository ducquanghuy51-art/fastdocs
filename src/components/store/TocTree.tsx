import Link from "next/link";
import type { BookManifest } from "@/lib/mdx-books/contracts";

interface TocTreeProps {
  manifest: BookManifest;
}

function AccessBadge({ access }: { access: "free" | "paid" }) {
  if (access === "free") {
    return (
      <span
        className="rounded px-2 py-0.5 text-[11px] font-semibold"
        style={{
          backgroundColor: "var(--sem-ok-bg)",
          color: "var(--sem-ok-text)",
        }}
      >
        Đọc thử
      </span>
    );
  }
  return (
    <span
      className="rounded px-2 py-0.5 text-[11px] font-medium"
      style={{
        backgroundColor: "var(--store-surface-subtle)",
        color: "var(--store-muted)",
      }}
    >
      Khóa
    </span>
  );
}

/**
 * 3-tier Table of Contents using native <details> with Free vs Locked badges
 * Mục lục chi tiết 3 tầng dùng thẻ <details> phân tách bài Đọc thử vs bài Khóa
 */
export function TocTree({ manifest }: TocTreeProps) {
  return (
    <div className="space-y-3">
      {manifest.frontmatter.length > 0 && (
        <details
          open
          className="rounded-md border"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          <summary className="flex min-h-[44px] cursor-pointer items-center justify-between px-4 py-2.5 text-sm font-semibold">
            <span>Phần mở đầu ({manifest.frontmatter.length} bài)</span>
            <AccessBadge access="free" />
          </summary>
          <ul
            className="divide-y border-t"
            style={{ borderColor: "var(--store-border)" }}
          >
            {manifest.frontmatter.map((item) => (
              <li
                key={item.slug}
                className="flex min-h-[44px] items-center justify-between gap-3 px-4 py-2 text-sm"
                style={{ borderColor: "var(--store-border)" }}
              >
                <Link
                  href={`/read/${manifest.bookSlug}/${item.slug}`}
                  className="hover:underline"
                >
                  {item.title}
                </Link>
                <AccessBadge access={item.access} />
              </li>
            ))}
          </ul>
        </details>
      )}

      {manifest.chapters.map((chapter, idx) => {
        const hasFree = chapter.lessons.some((l) => l.access === "free");
        return (
          <details
            key={chapter.slug}
            open={idx === 0}
            className="rounded-md border"
            style={{
              backgroundColor: "var(--store-surface)",
              borderColor: "var(--store-border)",
            }}
          >
            <summary className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-sm font-semibold">
              <span>
                Chương {chapter.order}: {chapter.title} ({chapter.lessons.length} bài)
              </span>
              <AccessBadge access={hasFree ? "free" : "paid"} />
            </summary>
            <ul
              className="divide-y border-t"
              style={{ borderColor: "var(--store-border)" }}
            >
              {chapter.lessons.map((lesson) => (
                <li
                  key={lesson.slug}
                  className="flex min-h-[44px] items-center justify-between gap-3 px-4 py-2 text-sm"
                  style={{ borderColor: "var(--store-border)" }}
                >
                  <Link
                    href={`/read/${manifest.bookSlug}/${lesson.slug}`}
                    className="hover:underline"
                  >
                    {lesson.title}
                  </Link>
                  <AccessBadge access={lesson.access} />
                </li>
              ))}
            </ul>
          </details>
        );
      })}

      {manifest.backmatter.length > 0 && (
        <details
          className="rounded-md border"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          <summary className="flex min-h-[44px] cursor-pointer items-center justify-between px-4 py-2.5 text-sm font-semibold">
            <span>Phụ lục &amp; Tổng kết ({manifest.backmatter.length} mục)</span>
            <AccessBadge
              access={
                manifest.backmatter.some((b) => b.access === "free")
                  ? "free"
                  : "paid"
              }
            />
          </summary>
          <ul
            className="divide-y border-t"
            style={{ borderColor: "var(--store-border)" }}
          >
            {manifest.backmatter.map((item) => (
              <li
                key={item.slug}
                className="flex min-h-[44px] items-center justify-between gap-3 px-4 py-2 text-sm"
                style={{ borderColor: "var(--store-border)" }}
              >
                <Link
                  href={`/read/${manifest.bookSlug}/${item.slug}`}
                  className="hover:underline"
                >
                  {item.title}
                </Link>
                <AccessBadge access={item.access} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
