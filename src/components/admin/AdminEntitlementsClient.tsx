"use client";

import { useState } from "react";
import { ClientApiError, apiFetch } from "@/lib/api/client";
import { evaluateEntitlementStatus } from "@/lib/catalog/catalog-helpers";
import type {
  BookRecord,
  EntitlementLogRecord,
  EntitlementRecord,
  ProfileRecord,
} from "@/lib/repositories/types";

export function AdminEntitlementsClient({ books }: { books: BookRecord[] }) {
  const [email, setEmail] = useState("hocvien@fastdocs.vn");
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [entitlements, setEntitlements] = useState<EntitlementRecord[]>([]);
  const [logs, setLogs] = useState<EntitlementLogRecord[]>([]);
  const [selectedBookId, setSelectedBookId] = useState(books[0]?.id ?? "");
  const [days, setDays] = useState("30");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const bookMap = new Map(books.map((b) => [b.id, b]));

  async function lookupEmail(targetEmail: string) {
    setBusy(true);
    setFeedback(null);
    try {
      const data = await apiFetch<{
        profile: ProfileRecord | null;
        entitlements: EntitlementRecord[];
        logs: EntitlementLogRecord[];
      }>(`/api/admin/entitlements?email=${encodeURIComponent(targetEmail.trim())}`);
      setProfile(data.profile);
      setEntitlements(data.entitlements);
      setLogs(data.logs);
    } catch (err) {
      setProfile(null);
      setEntitlements([]);
      setLogs([]);
      setFeedback({
        ok: false,
        text: err instanceof ClientApiError ? err.message : "Không thể tra cứu học viên.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function adjust(action: "extend" | "upgrade_lifetime" | "revoke", bookId: string) {
    if (!profile) return;
    setBusy(true);
    setFeedback(null);
    try {
      await apiFetch("/api/admin/entitlements", {
        method: "POST",
        body: JSON.stringify({
          userId: profile.id,
          bookId,
          action,
          days: action === "extend" ? Number.parseInt(days, 10) || 30 : undefined,
          note: note.trim() || undefined,
        }),
      });
      setFeedback({ ok: true, text: "Đã cập nhật quyền đọc và ghi nhật ký." });
      await lookupEmail(profile.email);
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof ClientApiError ? err.message : "Không thể cập nhật quyền đọc.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookupEmail(email);
        }}
        className="flex flex-wrap gap-2 rounded-md border p-4"
        style={{
          backgroundColor: "var(--store-surface)",
          borderColor: "var(--store-border)",
        }}
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Nhập email học viên..."
          aria-label="Email học viên"
          className="min-h-[44px] flex-1 rounded-md border px-3 text-sm outline-none"
          style={{
            backgroundColor: "var(--store-bg)",
            borderColor: "var(--store-border)",
            color: "var(--store-text)",
          }}
        />
        <button
          type="submit"
          disabled={busy}
          className="min-h-[44px] rounded-md px-5 text-xs font-semibold"
          style={{
            backgroundColor: "var(--store-accent)",
            color: "var(--store-on-accent)",
          }}
        >
          {busy ? "Đang tìm..." : "Tra cứu học viên"}
        </button>
      </form>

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

      {profile && (
        <div className="space-y-6">
          {/* Manual grant / extend form */}
          <section
            className="rounded-md border p-5 space-y-4"
            style={{
              backgroundColor: "var(--store-surface)",
              borderColor: "var(--store-border)",
            }}
          >
            <div>
              <h2 className="font-serif-display text-xl font-bold">
                Cấp / Gia hạn quyền thủ công cho {profile.email}
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <select
                aria-label="Chọn sách"
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="min-h-[44px] rounded-md border px-3 text-xs"
                style={{
                  backgroundColor: "var(--store-bg)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              >
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                max={3650}
                value={days}
                onChange={(e) => setDays(e.target.value)}
                placeholder="Số ngày cộng thêm"
                aria-label="Số ngày"
                className="min-h-[44px] rounded-md border px-3 text-xs"
                style={{
                  backgroundColor: "var(--store-bg)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              />

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú lý do..."
                aria-label="Ghi chú"
                className="min-h-[44px] rounded-md border px-3 text-xs"
                style={{
                  backgroundColor: "var(--store-bg)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void adjust("extend", selectedBookId)}
                className="min-h-[44px] rounded-md px-4 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--store-accent)",
                  color: "var(--store-on-accent)",
                }}
              >
                Cộng {days} ngày
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void adjust("upgrade_lifetime", selectedBookId)}
                className="min-h-[44px] rounded-md border px-4 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--store-surface-subtle)",
                  borderColor: "var(--store-border)",
                  color: "var(--store-text)",
                }}
              >
                Nâng Trọn đời
              </button>
            </div>
          </section>

          {/* Current entitlements */}
          <section className="space-y-3">
            <h3 className="font-serif-display text-xl font-bold">
              Sách đang sở hữu ({entitlements.length})
            </h3>
            {entitlements.map((ent) => {
              const status = evaluateEntitlementStatus(ent);
              return (
                <div
                  key={ent.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-4"
                  style={{
                    backgroundColor: "var(--store-surface)",
                    borderColor: "var(--store-border)",
                  }}
                >
                  <div>
                    <p className="font-semibold">
                      {bookMap.get(ent.bookId)?.title ?? ent.bookId}
                    </p>
                    <p className="text-xs" style={{ color: "var(--store-muted)" }}>
                      Trạng thái: {status.label}
                    </p>
                  </div>
                  {ent.revokedAt === null && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void adjust("revoke", ent.bookId)}
                      className="min-h-[44px] rounded-md border px-3 text-xs font-semibold"
                      style={{
                        backgroundColor: "var(--sem-err-bg)",
                        color: "var(--sem-err-text)",
                        borderColor: "var(--store-border)",
                      }}
                    >
                      Thu hồi quyền
                    </button>
                  )}
                </div>
              );
            })}
          </section>

          {/* Audit logs */}
          <section className="space-y-2">
            <h3 className="font-serif-display text-xl font-bold">
              Nhật ký thay đổi quyền ({logs.length})
            </h3>
            {logs.map((log) => (
              <div
                key={log.id}
                className="rounded-md border p-3 text-xs"
                style={{
                  backgroundColor: "var(--store-surface)",
                  borderColor: "var(--store-border)",
                }}
              >
                <span className="font-mono-code font-bold">{log.action}</span> ·{" "}
                {bookMap.get(log.bookId)?.title ?? log.bookId} ·{" "}
                <span style={{ color: "var(--store-muted)" }}>
                  {new Date(log.createdAt).toLocaleString("vi-VN")}
                </span>
                {log.note && <p className="mt-1">Ghi chú: {log.note}</p>}
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
