"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ClientApiError, apiFetch } from "@/lib/api/client";
import { formatVnd, getOrderStatusLabel } from "@/lib/catalog/catalog-helpers";
import type { OrderRecord } from "@/lib/repositories/types";

export interface AdminOrderRow extends OrderRecord {
  userEmail: string;
  userFullName: string | null;
}

type ModalAction =
  | { type: "confirm"; order: AdminOrderRow }
  | { type: "reject"; order: AdminOrderRow }
  | null;

const STATUS_TABS: Array<{ key: string; label: string }> = [
  { key: "reported_paid", label: "Chờ duyệt" },
  { key: "pending", label: "Chờ CK" },
  { key: "confirmed", label: "Đã duyệt" },
  { key: "rejected_unpaid", label: "Chưa thấy tiền" },
  { key: "all", label: "Tất cả" },
];

/**
 * Mobile-first Admin Order Approval UI (cards on mobile, table on desktop, 2-step modal)
 * Giao diện duyệt đơn Admin ưu tiên Mobile 375px (duyệt nhanh trong 10 giây, Modal 2 bước)
 */
export function AdminOrdersClient({
  orders,
  initialStatus,
  highlightId,
}: {
  orders: AdminOrderRow[];
  initialStatus: string;
  highlightId?: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(initialStatus || "reported_paid");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalAction, setModalAction] = useState<ModalAction>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (activeTab !== "all" && o.status !== activeTab) return false;
      if (q) {
        const hay = [o.orderCode, o.userEmail, o.snapshotTitle, o.reportNote ?? ""]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, activeTab, searchQuery]);

  async function executeModalAction() {
    if (!modalAction || busy) return;
    setBusy(true);
    setFeedback(null);

    try {
      if (modalAction.type === "confirm") {
        await apiFetch(`/api/admin/orders/${modalAction.order.id}/confirm`, {
          method: "POST",
        });
        setFeedback({
          ok: true,
          text: `Đã duyệt đơn ${modalAction.order.orderCode} và mở khóa sách cho ${modalAction.order.userEmail}.`,
        });
      } else {
        await apiFetch(`/api/admin/orders/${modalAction.order.id}/reject-unpaid`, {
          method: "POST",
          body: JSON.stringify({ reason: rejectReason.trim() || undefined }),
        });
        setFeedback({
          ok: true,
          text: `Đã đánh dấu đơn ${modalAction.order.orderCode} chưa thấy tiền.`,
        });
      }
      setModalAction(null);
      setRejectReason("");
      router.refresh();
    } catch (err) {
      setFeedback({
        ok: false,
        text:
          err instanceof ClientApiError
            ? err.message
            : "Không thể xử lý đơn hàng.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className="min-h-[44px] rounded-md border px-3 text-xs font-semibold"
                style={
                  active
                    ? {
                        backgroundColor: "var(--store-accent)",
                        borderColor: "var(--store-accent)",
                        color: "var(--store-on-accent)",
                      }
                    : {
                        backgroundColor: "var(--store-surface)",
                        borderColor: "var(--store-border)",
                        color: "var(--store-text)",
                      }
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm mã FD..., email, ghi chú..."
          aria-label="Tìm kiếm đơn hàng"
          className="min-h-[44px] w-full rounded-md border px-3 text-xs outline-none sm:w-64"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
            color: "var(--store-text)",
          }}
        />
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-md border px-4 py-3 text-sm"
          style={{
            backgroundColor: feedback.ok ? "var(--sem-ok-bg)" : "var(--sem-err-bg)",
            color: feedback.ok ? "var(--sem-ok-text)" : "var(--sem-err-text)",
            borderColor: "var(--store-border)",
          }}
        >
          {feedback.text}
        </div>
      )}

      {filtered.length === 0 ? (
        <div
          className="rounded-md border p-8 text-center text-sm"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
            color: "var(--store-muted)",
          }}
        >
          Không có đơn hàng nào trong mục này.
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((order) => {
            const isHighlighted = highlightId === order.id;
            const badgeStyle =
              order.status === "confirmed"
                ? { backgroundColor: "var(--sem-ok-bg)", color: "var(--sem-ok-text)" }
                : order.status === "rejected_unpaid" || order.status === "expired"
                ? { backgroundColor: "var(--sem-err-bg)", color: "var(--sem-err-text)" }
                : { backgroundColor: "var(--sem-warn-bg)", color: "var(--sem-warn-text)" };

            return (
              <article
                key={order.id}
                className="rounded-md border p-4 sm:p-5"
                style={{
                  backgroundColor: "var(--store-surface)",
                  borderColor: isHighlighted
                    ? "var(--store-accent)"
                    : "var(--store-border)",
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code text-sm font-bold">
                        {order.orderCode}
                      </span>
                      <span
                        className="rounded px-2 py-0.5 text-[11px] font-semibold"
                        style={badgeStyle}
                      >
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-base font-bold">
                      {order.snapshotTitle} ({order.snapshotPlanLabel})
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: "var(--store-muted)" }}>
                      Học viên: <strong style={{ color: "var(--store-text)" }}>{order.userEmail}</strong>
                    </p>
                    {order.reportNote && (
                      <p
                        className="mt-1.5 rounded px-2.5 py-1 text-xs"
                        style={{
                          backgroundColor: "var(--store-surface-subtle)",
                          color: "var(--store-text)",
                        }}
                      >
                        Ghi chú CK: {order.reportNote}
                      </p>
                    )}
                  </div>

                  <div className="text-left sm:text-right">
                    <p
                      className="text-lg font-bold tabular-nums"
                      style={{ color: "var(--store-accent)" }}
                    >
                      {formatVnd(order.amountVnd)}
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--store-muted)" }}>
                      {new Date(order.createdAt).toLocaleString("vi-VN")}
                    </p>
                  </div>
                </div>

                {(order.status === "reported_paid" || order.status === "pending") && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t pt-3" style={{ borderColor: "var(--store-border)" }}>
                    <button
                      type="button"
                      onClick={() => setModalAction({ type: "confirm", order })}
                      className="min-h-[44px] flex-1 rounded-md px-4 text-xs font-semibold sm:flex-none"
                      style={{
                        backgroundColor: "var(--store-accent)",
                        color: "var(--store-on-accent)",
                      }}
                    >
                      Duyệt &amp; Mở sách
                    </button>

                    {order.status === "reported_paid" && (
                      <button
                        type="button"
                        onClick={() => setModalAction({ type: "reject", order })}
                        className="min-h-[44px] flex-1 rounded-md border px-4 text-xs font-semibold sm:flex-none"
                        style={{
                          backgroundColor: "var(--sem-err-bg)",
                          color: "var(--sem-err-text)",
                          borderColor: "var(--store-border)",
                        }}
                      >
                        Chưa thấy tiền
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* 2-Step Confirmation Modal */}
      {modalAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận thao tác duyệt đơn"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => !busy && setModalAction(null)}
          />
          <div
            className="relative z-10 w-full max-w-md rounded-md border p-6"
            style={{
              backgroundColor: "var(--store-surface)",
              borderColor: "var(--store-border)",
              color: "var(--store-text)",
            }}
          >
            <h2 className="font-serif-display text-2xl font-bold">
              {modalAction.type === "confirm"
                ? `Duyệt đơn ${modalAction.order.orderCode}?`
                : `Đánh dấu chưa thấy tiền (${modalAction.order.orderCode})?`}
            </h2>
            <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
              {modalAction.type === "confirm"
                ? `Hệ thống sẽ kích hoạt "${modalAction.order.snapshotTitle}" (${modalAction.order.snapshotPlanLabel}) với số tiền ${formatVnd(modalAction.order.amountVnd)} cho ${modalAction.order.userEmail}.`
                : `Đơn sẽ chuyển sang trạng thái rejected_unpaid và sách vẫn khóa nguyên.`}
            </p>

            {modalAction.type === "reject" && (
              <div className="mt-4">
                <label htmlFor="reject-reason" className="mb-1 block text-xs font-medium">
                  Lý do (tùy chọn)
                </label>
                <input
                  id="reject-reason"
                  type="text"
                  maxLength={200}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Chưa thấy giao dịch vào tài khoản"
                  className="w-full rounded-md border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: "var(--store-bg)",
                    borderColor: "var(--store-border)",
                    color: "var(--store-text)",
                  }}
                />
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setModalAction(null)}
                className="min-h-[44px] rounded-md border px-4 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--store-surface-subtle)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={executeModalAction}
                className="min-h-[44px] rounded-md px-4 text-xs font-semibold disabled:opacity-60"
                style={{
                  backgroundColor:
                    modalAction.type === "confirm"
                      ? "var(--store-accent)"
                      : "var(--sem-err-bg)",
                  color:
                    modalAction.type === "confirm"
                      ? "var(--store-on-accent)"
                      : "var(--sem-err-text)",
                }}
              >
                {busy ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
