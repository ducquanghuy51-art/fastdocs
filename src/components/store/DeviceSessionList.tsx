"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ClientApiError, apiFetch } from "@/lib/api/client";

export interface SessionViewItem {
  id: string;
  deviceLabel: string;
  lastSeenAt: string;
  isCurrent: boolean;
}

/**
 * Interactive active device list inside /library?tab=devices
 * Danh sách thiết bị đang hoạt động trong Tủ sách (/library?tab=devices)
 */
export function DeviceSessionList({
  sessions,
  maxDevices,
}: {
  sessions: SessionViewItem[];
  maxDevices: number;
}) {
  const router = useRouter();
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleRevoke(sessionId: string) {
    setRevokingId(sessionId);
    setErrorMsg(null);
    try {
      const res = await apiFetch<{ revokedCurrent: boolean }>(
        `/api/sessions/${sessionId}`,
        { method: "DELETE" }
      );
      if (res.revokedCurrent) {
        router.push("/login");
      }
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof ClientApiError
          ? err.message
          : "Không thể đăng xuất thiết bị này."
      );
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm" style={{ color: "var(--store-muted)" }}>
          Đang sử dụng{" "}
          <strong style={{ color: "var(--store-text)" }}>
            {sessions.length}/{maxDevices}
          </strong>{" "}
          thiết bị được phép đăng nhập đồng thời.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-md border px-3.5 py-2.5 text-sm"
          style={{
            backgroundColor: "var(--sem-err-bg)",
            color: "var(--sem-err-text)",
            borderColor: "var(--store-border)",
          }}
        >
          {errorMsg}
        </div>
      )}

      {sessions.length === 0 ? (
        <div
          className="rounded-md border p-6 text-center text-sm"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
            color: "var(--store-muted)",
          }}
        >
          Chưa ghi nhận thiết bị nào đang hoạt động cho phiên hiện tại.
        </div>
      ) : (
        <div className="space-y-2.5">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-4"
              style={{
                backgroundColor: "var(--store-surface)",
                borderColor: "var(--store-border)",
              }}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold">{s.deviceLabel}</p>
                  {s.isCurrent && (
                    <span
                      className="rounded px-2 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: "var(--sem-ok-bg)",
                        color: "var(--sem-ok-text)",
                      }}
                    >
                      Thiết bị này
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs" style={{ color: "var(--store-muted)" }}>
                  Hoạt động gần nhất:{" "}
                  {new Date(s.lastSeenAt).toLocaleString("vi-VN")}
                </p>
              </div>

              <button
                type="button"
                disabled={revokingId === s.id}
                onClick={() => handleRevoke(s.id)}
                className="min-h-[44px] rounded-md border px-3 text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-60"
                style={{
                  backgroundColor: "var(--store-surface-subtle)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              >
                {revokingId === s.id ? "Đang xử lý..." : "Đăng xuất thiết bị"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
