"use client";

import Link from "next/link";
import { formatVnd } from "@/lib/catalog/catalog-helpers";
import { useBookPurchase } from "./BookPurchaseContext";

/**
 * Mobile sticky bottom bar synchronized with PlanSelector
 * Thanh mua cố định đáy màn hình Mobile (< lg) đồng bộ với PlanSelector
 */
export function StickyBuyBar() {
  const { selectedPlan, submitting, handleBuyClick, isComingSoon, readTrialHref } =
    useBookPurchase();

  if (isComingSoon || !selectedPlan) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 border-t px-4 py-2.5 shadow-lg lg:hidden"
      style={{
        backgroundColor: "var(--store-surface)",
        borderColor: "var(--store-border)",
      }}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs" style={{ color: "var(--store-muted)" }}>
            {selectedPlan.label}
          </p>
          <p className="text-sm font-bold tabular-nums">
            {formatVnd(selectedPlan.priceVnd)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {readTrialHref && (
            <Link
              href={readTrialHref}
              className="inline-flex min-h-[44px] items-center rounded-md border px-3 text-xs font-semibold"
              style={{
                backgroundColor: "var(--store-surface-subtle)",
                borderColor: "var(--store-border)",
                color: "var(--store-text)",
              }}
            >
              Đọc thử
            </Link>
          )}
          <button
            type="button"
            disabled={submitting}
            onClick={handleBuyClick}
            className="min-h-[44px] rounded-md px-4 text-xs font-semibold disabled:opacity-60"
            style={{
              backgroundColor: "var(--store-accent)",
              color: "var(--store-on-accent)",
            }}
          >
            {submitting ? "Đang tạo..." : "Mua ngay"}
          </button>
        </div>
      </div>
    </div>
  );
}
