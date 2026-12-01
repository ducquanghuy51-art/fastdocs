"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ClientApiError, apiFetch } from "@/lib/api/client";
import { formatVnd } from "@/lib/catalog/catalog-helpers";
import type { OrderRecord } from "@/lib/repositories/types";

interface VietQrPanelProps {
  initialOrder: OrderRecord;
  vietqrUrl: string;
  bankId: string;
  accountNo: string;
  accountName: string;
  isCooldownActive: boolean;
  backHref: string;
}

function formatCountdown(msLeft: number): string {
  if (msLeft <= 0) return "00:00:00";
  const totalSec = Math.floor(msLeft / 1000);
  const h = Math.floor(totalSec / 3600)
    .toString()
    .padStart(2, "0");
  const m = Math.floor((totalSec % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const s = (totalSec % 60).toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
}

/**
 * Interactive VietQR Checkout Panel with 5 states, 2-step confirmation modal & visibility-aware polling
 * Bảng thanh toán VietQR đầy đủ 5 trạng thái, xác nhận 2 bước và polling nhẹ 15 giây
 */
export function VietQrPanel({
  initialOrder,
  vietqrUrl,
  bankId,
  accountNo,
  accountName,
  isCooldownActive,
  backHref,
}: VietQrPanelProps) {
  const router = useRouter();
  const [order, setOrder] = useState<OrderRecord>(initialOrder);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<string>(() =>
    formatCountdown(Date.parse(initialOrder.expiresAt) - Date.now())
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pollStatus = useCallback(async () => {
    try {
      const data = await apiFetch<{
        id: string;
        status: OrderRecord["status"];
        confirmedAt: string | null;
        rejectedAt: string | null;
        rejectionReason: string | null;
      }>(`/api/orders/${order.id}/status`);

      setOrder((prev) => ({
        ...prev,
        status: data.status,
        confirmedAt: data.confirmedAt,
        rejectedAt: data.rejectedAt,
        rejectionReason: data.rejectionReason,
      }));
    } catch {
      // Ignore transient polling failures
    }
  }, [order.id]);

  // Countdown timer for pending orders
  useEffect(() => {
    if (order.status !== "pending") return;
    const tick = () => {
      const left = Date.parse(order.expiresAt) - Date.now();
      setCountdown(formatCountdown(left));
      if (left <= 0) {
        void pollStatus();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [order.status, order.expiresAt, pollStatus]);

  // Visibility-aware 15s polling when reported_paid (stops after 30 minutes)
  useEffect(() => {
    if (order.status !== "reported_paid") return;
    const startedAt = Date.now();
    const maxDurationMs = 30 * 60 * 1000;

    const interval = setInterval(() => {
      if (Date.now() - startedAt > maxDurationMs) {
        clearInterval(interval);
        return;
      }
      if (document.visibilityState === "visible") {
        void pollStatus();
      }
    }, 15000);

    function onVisibility() {
      if (document.visibilityState === "visible") {
        void pollStatus();
      }
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [order.status, pollStatus]);

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setErrorMsg("Trình duyệt chưa cấp quyền sao chép. Vui lòng bôi đen để copy.");
    }
  }

  async function handleConfirmReportPaid() {
    setBusy(true);
    setErrorMsg(null);
    try {
      const data = await apiFetch<{ order: OrderRecord }>(
        `/api/orders/${order.id}/report-paid`,
        {
          method: "POST",
          body: JSON.stringify({ note: note.trim() || undefined }),
        }
      );
      setOrder(data.order);
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(
        err instanceof ClientApiError
          ? err.message
          : "Không thể gửi thông báo chuyển khoản."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleCancelOrder() {
    setBusy(true);
    setErrorMsg(null);
    try {
      const data = await apiFetch<{ order: OrderRecord }>(
        `/api/orders/${order.id}/cancel`,
        { method: "POST" }
      );
      setOrder(data.order);
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof ClientApiError ? err.message : "Không thể hủy đơn hàng."
      );
    } finally {
      setBusy(false);
    }
  }

  if (order.status === "confirmed") {
    return (
      <div
        className="w-full max-w-xl rounded-md border p-6 sm:p-8 text-center"
        style={{
          backgroundColor: "var(--store-surface)",
          borderColor: "var(--store-border)",
        }}
      >
        <span
          className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
          style={{
            backgroundColor: "var(--sem-ok-bg)",
            color: "var(--sem-ok-text)",
          }}
        >
          Đã mở khóa thành công
        </span>
        <h1 className="font-serif-display mt-3 text-3xl font-bold">
          Đơn hàng {order.orderCode} đã được kích hoạt
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
          {order.snapshotTitle} ({order.snapshotPlanLabel}) đã sẵn sàng trong Tủ
          sách của bạn.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/library"
            className="inline-flex min-h-[44px] items-center rounded-md px-5 text-sm font-semibold"
            style={{
              backgroundColor: "var(--store-accent)",
              color: "var(--store-on-accent)",
            }}
          >
            Mở Tủ sách &amp; Đọc ngay
          </Link>
        </div>
      </div>
    );
  }

  if (order.status === "expired" || order.status === "cancelled") {
    return (
      <div
        className="w-full max-w-xl rounded-md border p-6 sm:p-8 text-center"
        style={{
          backgroundColor: "var(--store-surface)",
          borderColor: "var(--store-border)",
        }}
      >
        <span
          className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
          style={{
            backgroundColor: "var(--sem-err-bg)",
            color: "var(--sem-err-text)",
          }}
        >
          {order.status === "expired" ? "Đơn hàng đã hết hạn 24h" : "Đơn hàng đã hủy"}
        </span>
        <h1 className="font-serif-display mt-3 text-2xl font-bold">
          Mã QR cũ không còn hiệu lực
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
          Để tránh chuyển nhầm nội dung cũ, vui lòng tạo đơn hàng mới. Nếu bạn đã
          lỡ chuyển tiền cho đơn {order.orderCode}, hãy nhắn Zalo kèm ảnh biên lai
          để được hỗ trợ ngay.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={backHref}
            className="inline-flex min-h-[44px] items-center rounded-md px-5 text-sm font-semibold"
            style={{
              backgroundColor: "var(--store-accent)",
              color: "var(--store-on-accent)",
            }}
          >
            Tạo đơn hàng mới
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl">
      {errorMsg && (
        <div
          role="alert"
          className="mb-4 rounded-md border px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--sem-err-bg)",
            color: "var(--sem-err-text)",
            borderColor: "var(--store-border)",
          }}
        >
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-12">
        {/* Left column: QR Code or Waiting State */}
        <section
          className="rounded-md border p-5 sm:p-6 md:col-span-5 flex flex-col items-center text-center"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          {order.status === "reported_paid" ? (
            <div className="py-4 space-y-4">
              <span
                className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--sem-warn-bg)",
                  color: "var(--sem-warn-text)",
                }}
              >
                Đã ghi nhận thông báo chuyển khoản
              </span>
              <h2 className="font-serif-display text-2xl font-bold">
                Đang đối soát giao dịch
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: "var(--store-muted)" }}>
                Ban Biên Tập sẽ kiểm tra và kích hoạt trong{" "}
                <strong style={{ color: "var(--store-text)" }}>
                  5–15 phút (07:30–22:30)
                </strong>
                . Trang này sẽ tự động cập nhật ngay khi đơn được duyệt.
              </p>
              <button
                type="button"
                onClick={() => void pollStatus()}
                className="min-h-[44px] rounded-md border px-4 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--store-surface-subtle)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              >
                Làm mới trạng thái
              </button>
            </div>
          ) : order.status === "rejected_unpaid" ? (
            <div className="py-4 space-y-3">
              <span
                className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--sem-err-bg)",
                  color: "var(--sem-err-text)",
                }}
              >
                Chưa nhận được tiền
              </span>
              <h2 className="font-serif-display text-2xl font-bold">
                Chưa thấy giao dịch vào tài khoản
              </h2>
              <p className="text-sm" style={{ color: "var(--store-muted)" }}>
                {order.rejectionReason ??
                  "Vui lòng kiểm tra lại ứng dụng ngân hàng hoặc nhắn Zalo kèm ảnh biên lai."}
              </p>
              <Link
                href={backHref}
                className="inline-flex min-h-[44px] items-center rounded-md px-4 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--store-accent)",
                  color: "var(--store-on-accent)",
                }}
              >
                Tạo đơn hàng mới
              </Link>
            </div>
          ) : (
            <>
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "var(--store-accent)" }}
              >
                Quét mã VietQR
              </p>
              <div
                className="mt-3 overflow-hidden rounded-md border p-2"
                style={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "var(--store-border)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={vietqrUrl}
                  alt={`Mã VietQR cho đơn ${order.orderCode}`}
                  width={240}
                  height={240}
                  className="h-60 w-60 object-contain"
                />
              </div>

              <a
                href={`/api/orders/${order.id}/qr-image`}
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-md border px-4 text-xs font-semibold transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: "var(--store-surface-subtle)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              >
                Tải ảnh mã QR (gửi người thân CK hộ)
              </a>

              <p className="mt-3 text-xs" style={{ color: "var(--store-muted)" }}>
                Hết hạn đơn sau:{" "}
                <strong className="font-mono-code tabular-nums" style={{ color: "var(--store-text)" }}>
                  {countdown}
                </strong>
              </p>
            </>
          )}
        </section>

        {/* Right column: Bank details & 2-step report button */}
        <section
          className="rounded-md border p-5 sm:p-6 md:col-span-7 flex flex-col justify-between"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-widest"
              style={{ color: "var(--store-muted)" }}
            >
              Thông tin chuyển khoản
            </p>
            <h1 className="font-serif-display mt-1 text-2xl font-bold">
              {order.snapshotTitle}
            </h1>
            <p className="mt-0.5 text-xs" style={{ color: "var(--store-muted)" }}>
              Gói: {order.snapshotPlanLabel} · Mã đơn{" "}
              <span className="font-mono-code font-bold">{order.orderCode}</span>
            </p>

            <dl
              className="mt-5 divide-y border-y text-sm"
              style={{ borderColor: "var(--store-border)" }}
            >
              <div className="flex items-center justify-between gap-2 py-3">
                <dt style={{ color: "var(--store-muted)" }}>Số tiền</dt>
                <dd className="flex items-center gap-2 font-bold tabular-nums">
                  <span style={{ color: "var(--store-accent)" }}>
                    {formatVnd(order.amountVnd)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("amount", String(order.amountVnd))}
                    className="rounded border px-2 py-1 text-[11px] font-medium"
                    style={{ borderColor: "var(--store-border)" }}
                  >
                    {copiedKey === "amount" ? "Đã copy" : "Copy"}
                  </button>
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2 py-3">
                <dt style={{ color: "var(--store-muted)" }}>Ngân hàng</dt>
                <dd className="font-semibold">
                  {bankId} · {accountName}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2 py-3">
                <dt style={{ color: "var(--store-muted)" }}>Số tài khoản</dt>
                <dd className="flex items-center gap-2 font-mono-code font-bold">
                  <span>{accountNo}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy("acc", accountNo)}
                    className="rounded border px-2 py-1 font-sans text-[11px] font-medium"
                    style={{ borderColor: "var(--store-border)" }}
                  >
                    {copiedKey === "acc" ? "Đã copy" : "Copy"}
                  </button>
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2 py-3">
                <dt style={{ color: "var(--store-muted)" }}>Nội dung CK</dt>
                <dd className="flex items-center gap-2 font-mono-code font-bold">
                  <span style={{ color: "var(--store-secondary)" }}>
                    {order.orderCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("code", order.orderCode)}
                    className="rounded border px-2 py-1 font-sans text-[11px] font-medium"
                    style={{ borderColor: "var(--store-border)" }}
                  >
                    {copiedKey === "code" ? "Đã copy" : "Copy"}
                  </button>
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 space-y-3">
            {order.status === "pending" && (
              <>
                {isCooldownActive ? (
                  <div
                    className="rounded-md border p-3.5 text-xs"
                    style={{
                      backgroundColor: "var(--sem-warn-bg)",
                      color: "var(--sem-warn-text)",
                      borderColor: "var(--store-border)",
                    }}
                  >
                    Nút tự báo chuyển khoản đang tạm khóa 24 giờ do có nhiều lần
                    báo chưa thấy tiền. Vui lòng nhắn Zalo kèm ảnh chụp biên lai
                    để được duyệt trực tiếp.
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setModalOpen(true)}
                    className="min-h-[44px] w-full rounded-md px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
                    style={{
                      backgroundColor: "var(--store-accent)",
                      color: "var(--store-on-accent)",
                    }}
                  >
                    Tôi đã chuyển khoản
                  </button>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCancelOrder}
                  className="min-h-[44px] w-full rounded-md border px-4 text-xs font-medium transition-opacity hover:opacity-80 disabled:opacity-60"
                  style={{
                    backgroundColor: "var(--store-surface-subtle)",
                    borderColor: "var(--store-border)",
                    color: "var(--store-muted)",
                  }}
                >
                  Hủy đơn này
                </button>
              </>
            )}

            <p className="text-xs" style={{ color: "var(--store-muted)" }}>
              Duyệt đơn trong <strong>5–15 phút (07:30–22:30)</strong>. Cần hỗ
              trợ?{" "}
              <a
                href="https://zalo.me"
                target="_blank"
                rel="noreferrer"
                className="underline"
                style={{ color: "var(--store-secondary)" }}
              >
                Zalo
              </a>{" "}
              ·{" "}
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="underline"
                style={{ color: "var(--store-secondary)" }}
              >
                Fanpage FB
              </a>
            </p>
          </div>
        </section>
      </div>

      {/* 2-Step Confirmation Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận đã chuyển khoản"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => !busy && setModalOpen(false)}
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
              Xác nhận đã chuyển khoản?
            </h2>
            <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
              Vui lòng chỉ xác nhận sau khi ứng dụng ngân hàng đã báo chuyển{" "}
              <strong style={{ color: "var(--store-text)" }}>
                {formatVnd(order.amountVnd)}
              </strong>{" "}
              với nội dung{" "}
              <strong className="font-mono-code" style={{ color: "var(--store-text)" }}>
                {order.orderCode}
              </strong>{" "}
              thành công.
            </p>

            <div className="mt-4">
              <label htmlFor="ck-note" className="mb-1 block text-xs font-medium">
                Ghi chú người chuyển (tùy chọn, vd: Nguyen Van A - 4321)
              </label>
              <input
                id="ck-note"
                type="text"
                maxLength={200}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Tên chủ TK hoặc 4 số cuối STK"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none"
                style={{
                  backgroundColor: "var(--store-bg)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              />
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setModalOpen(false)}
                className="min-h-[44px] rounded-md border px-4 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--store-surface-subtle)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              >
                Chưa, để tôi kiểm tra lại
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirmReportPaid}
                className="min-h-[44px] rounded-md px-4 text-xs font-semibold disabled:opacity-60"
                style={{
                  backgroundColor: "var(--store-accent)",
                  color: "var(--store-on-accent)",
                }}
              >
                {busy ? "Đang gửi..." : "Đúng, tôi đã chuyển tiền"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
