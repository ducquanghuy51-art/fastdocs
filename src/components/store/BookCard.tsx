import Link from "next/link";
import { formatVnd } from "@/lib/catalog/catalog-helpers";
import type { BookRecord, SeriesRecord } from "@/lib/repositories/types";
import { BookCover } from "./BookCover";

interface BookCardProps {
  book: BookRecord;
  series?: SeriesRecord;
  lowestPriceVnd: number | null;
  statsSummary?: string;
}

/**
 * Editorial Spark BookCard displaying 17:24 cover, series label, concise stats and lowest price
 * Thẻ sách chuẩn Editorial Spark hiển thị bìa 17:24, thông số ngắn và giá thấp nhất
 */
export function BookCard({
  book,
  series,
  lowestPriceVnd,
  statsSummary = "Chuyên khảo tương tác",
}: BookCardProps) {
  return (
    <Link
      href={`/books/${book.slug}`}
      className="group flex flex-col rounded-md border p-3 transition-colors hover:border-[var(--store-muted)]"
      style={{
        backgroundColor: "var(--store-surface)",
        borderColor: "var(--store-border)",
      }}
    >
      <BookCover
        title={book.title}
        seriesLabel={series?.title ?? "Chuyên khảo"}
        accentHex={series?.accentHex ?? "var(--store-secondary)"}
        status={book.status}
      />

      <div className="mt-3 flex flex-1 flex-col justify-between">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: series?.accentHex ?? "var(--store-muted)" }}
          >
            {series?.title ?? "Toán Olympic"}
          </p>
          <h3
            className="font-serif-display mt-1 line-clamp-2 text-lg font-bold leading-snug group-hover:underline"
            style={{ color: "var(--store-text)" }}
          >
            {book.title}
          </h3>
          <p className="mt-1 text-xs" style={{ color: "var(--store-muted)" }}>
            {statsSummary}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 pt-2">
          {book.status === "coming_soon" ? (
            <span
              className="rounded px-2 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: "var(--sem-warn-bg)",
                color: "var(--sem-warn-text)",
              }}
            >
              Sắp ra mắt
            </span>
          ) : lowestPriceVnd !== null ? (
            <span
              className="text-sm font-semibold tabular-nums"
              style={{ color: "var(--store-accent)" }}
            >
              Từ {formatVnd(lowestPriceVnd)}
            </span>
          ) : (
            <span className="text-xs" style={{ color: "var(--store-muted)" }}>
              Xem chi tiết
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
