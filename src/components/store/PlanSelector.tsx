"use client";

import Link from "next/link";
import { formatVnd } from "@/lib/catalog/catalog-helpers";
import { useBookPurchase } from "./BookPurchaseContext";

/**
 * Duration plan selector synchronized with mobile StickyBuyBar via BookPurchaseContext
 * Khối chọn gói thời hạn đồng bộ tức thì với StickyBuyBar trên Mobile
 */
export function PlanSelector({ title = "CHỌN GÓI THỜI HẠN" }: { title?: string }) {
  const {
    plans,
    selectedPlan,
    setSelectedPlanId,
    buyNotice,
    buyError,
    submitting,
    handleBuyClick,
    isComingSoon,
    readTrialHref,
  } = useBookPurchase();

  return (
    <div
      className="rounded-md border p-5"
      style={{
        backgroundColor: "var(--store-surface)",
        borderColor: "var(--store-border)",
      }}
    >
      <p
        className="text-xs font-semibold uppercase tracking-widest"
        style={{ color: "var(--store-muted)" }}
      >
        {title}
      </p>

      {isComingSoon ? (
        <div
          className="mt-4 rounded-md border p-4 text-sm"
          style={{
            backgroundColor: "var(--sem-warn-bg)",
            color: "var(--sem-warn-text)",
            borderColor: "var(--store-border)",
          }}
        >
          Cuốn sách đang trong giai đoạn biên tập hoàn thiện và chưa mở bán. Bạn có
          thể theo dõi Zalo/Fanpage để nhận thông báo khi phát hành.
        </div>
      ) : plans.length === 0 ? (
        <p className="mt-4 text-sm" style={{ color: "var(--store-muted)" }}>
          Chưa có gói giá đang mở bán.
        </p>
      ) : (
        <>
          <div className="mt-4 space-y-2.5" role="radiogroup" aria-label={title}>
            {plans.map((plan) => {
              const selected = selectedPlan?.id === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSelectedPlanId(plan.id)}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left transition-colors"
                  style={
                    selected
                      ? {
                          backgroundColor: "var(--store-surface-subtle)",
                          borderColor: "var(--store-accent)",
                        }
                      : {
                          backgroundColor: "var(--store-bg)",
                          borderColor: "var(--store-border)",
                        }
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full border"
                      style={{
                        borderColor: selected
                          ? "var(--store-accent)"
                          : "var(--store-muted)",
                      }}
                    >
                      {selected && (
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: "var(--store-accent)" }}
                        />
                      )}
                    </span>
                    <span className="text-sm font-semibold">{plan.label}</span>
                    {plan.isRecommended && (
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: "var(--sem-ok-bg)",
                          color: "var(--sem-ok-text)",
                        }}
                      >
                        Phổ biến
                      </span>
                    )}
                  </span>

                  <span className="text-sm font-bold tabular-nums">
                    {formatVnd(plan.priceVnd)}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleBuyClick}
            className="mt-4 min-h-[44px] w-full rounded-md px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              backgroundColor: "var(--store-accent)",
              color: "var(--store-on-accent)",
            }}
          >
            {submitting
              ? "Đang tạo đơn VietQR..."
              : `Mua ngay ${selectedPlan ? `· ${formatVnd(selectedPlan.priceVnd)}` : ""}`}
          </button>

          {buyError && (
            <p
              role="alert"
              className="mt-3 rounded border px-3 py-2 text-xs"
              style={{
                backgroundColor: "var(--sem-err-bg)",
                color: "var(--sem-err-text)",
                borderColor: "var(--store-border)",
              }}
            >
              {buyError}
            </p>
          )}

          {readTrialHref && (
            <Link
              href={readTrialHref}
              className="mt-2.5 flex min-h-[44px] w-full items-center justify-center rounded-md border px-4 text-sm font-medium transition-opacity hover:opacity-85"
              style={{
                backgroundColor: "var(--store-surface-subtle)",
                borderColor: "var(--store-border)",
                color: "var(--store-text)",
              }}
            >
              Đọc thử Chương 1 miễn phí
            </Link>
          )}

          {buyNotice && (
            <p
              role="status"
              className="mt-3 rounded border px-3 py-2 text-xs"
              style={{
                backgroundColor: "var(--sem-ok-bg)",
                color: "var(--sem-ok-text)",
                borderColor: "var(--store-border)",
              }}
            >
              {buyNotice}
            </p>
          )}

          <p className="mt-3 text-xs" style={{ color: "var(--store-muted)" }}>
            Thanh toán VietQR · Duyệt đơn 5–15 phút (07:30–22:30).
          </p>
        </>
      )}
    </div>
  );
}
