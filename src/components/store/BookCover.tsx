import type { ProductStatus } from "@/lib/repositories/types";

interface BookCoverProps {
  title: string;
  seriesLabel?: string;
  accentHex?: string;
  status?: ProductStatus;
  variant?: "book" | "combo";
  elevated?: boolean;
}

/**
 * 17:24 book cover frame with spine crease and physical depth (placeholder for mock stage)
 * Khung bìa sách tỷ lệ chuẩn 17:24 có nếp gáy mờ và độ sâu vật lý (giữ chỗ giai đoạn mock)
 */
export function BookCover({
  title,
  seriesLabel = "Chuyên khảo",
  accentHex = "var(--s1)",
  status = "published",
  variant = "book",
  elevated = false,
}: BookCoverProps) {
  return (
    <div className="relative">
      {variant === "combo" && (
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-2 -translate-y-1.5 rotate-2 rounded-r-[4px] rounded-l-[2px] border"
          style={{
            backgroundColor: "var(--store-surface-subtle)",
            borderColor: "var(--store-border)",
          }}
        />
      )}

      <div
        className={`relative aspect-[17/24] w-full overflow-hidden rounded-r-[4px] rounded-l-[2px] border transition-transform duration-200 hover:-translate-y-1 ${
          status === "coming_soon" ? "saturate-75" : ""
        }`}
        style={{
          backgroundColor: "var(--store-surface)",
          borderColor: "var(--store-border)",
          boxShadow: elevated ? "var(--shadow-book)" : undefined,
        }}
      >
        {/* Subtle 6px spine crease / Nếp gáy mờ 6px bên mép trái */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
          style={{
            background:
              "linear-gradient(90deg, rgba(17,19,24,0.14) 0%, rgba(17,19,24,0.03) 70%, transparent 100%)",
          }}
        />

        {/* Top academic series band / Dải màu định danh Series */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full"
          style={{ backgroundColor: accentHex }}
        />

        <div className="flex h-[calc(100%-6px)] flex-col justify-between p-4 pl-5">
          <div>
            <p
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: accentHex }}
            >
              {seriesLabel}
            </p>
            <p
              className="font-serif-display mt-2 line-clamp-4 text-lg font-bold leading-snug sm:text-xl"
              style={{ color: "var(--store-text)" }}
            >
              {title}
            </p>
          </div>

          <div className="flex items-end justify-between gap-2 border-t pt-2.5" style={{ borderColor: "var(--store-border)" }}>
            <span
              className="font-mono-code text-[10px]"
              style={{ color: "var(--store-muted)" }}
            >
              Bìa mẫu 17:24
            </span>
            <span
              className="font-serif-display text-xs italic"
              style={{ color: "var(--store-muted)" }}
            >
              FastDocs
            </span>
          </div>
        </div>

        {status === "coming_soon" && (
          <span
            className="absolute right-2 top-3 rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: "var(--sem-warn-bg)",
              color: "var(--sem-warn-text)",
            }}
          >
            Sắp ra mắt
          </span>
        )}
      </div>
    </div>
  );
}
