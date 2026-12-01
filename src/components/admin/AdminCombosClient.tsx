"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ClientApiError, apiFetch } from "@/lib/api/client";
import type { BookRecord, ComboRecord, ProductStatus } from "@/lib/repositories/types";

export function AdminCombosClient({
  combos,
  books,
}: {
  combos: ComboRecord[];
  books: BookRecord[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const bookMap = new Map(books.map((b) => [b.id, b]));

  async function updateStatus(combo: ComboRecord, status: ProductStatus) {
    setBusyId(combo.id);
    setMessage(null);
    try {
      await apiFetch("/api/admin/combos", {
        method: "PATCH",
        body: JSON.stringify({
          id: combo.id,
          slug: combo.slug,
          title: combo.title,
          description: combo.description,
          status,
          bookIds: combo.bookIds,
        }),
      });
      setMessage(`Đã cập nhật Combo "${combo.title}" sang ${status}.`);
      router.refresh();
    } catch (err) {
      setMessage(
        err instanceof ClientApiError ? err.message : "Không thể cập nhật Combo."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {message && (
        <div
          role="status"
          className="rounded-md border px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          {message}
        </div>
      )}

      <div className="grid gap-3">
        {combos.map((combo) => (
          <div
            key={combo.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-md border p-4"
            style={{
              backgroundColor: "var(--store-surface)",
              borderColor: "var(--store-border)",
            }}
          >
            <div>
              <h2 className="font-serif-display text-lg font-bold">{combo.title}</h2>
              <p className="mt-1 text-xs" style={{ color: "var(--store-muted)" }}>
                Thành phần:{" "}
                {combo.bookIds
                  .map((id) => bookMap.get(id)?.title ?? id)
                  .join(" + ")}
              </p>
            </div>

            <select
              aria-label={`Trạng thái ${combo.title}`}
              disabled={busyId === combo.id}
              value={combo.status}
              onChange={(e) =>
                void updateStatus(combo, e.target.value as ProductStatus)
              }
              className="min-h-[44px] rounded-md border px-3 text-xs font-semibold"
              style={{
                backgroundColor: "var(--store-bg)",
                borderColor: "var(--store-border)",
                color: "var(--store-text)",
              }}
            >
              <option value="draft">Bản nháp (draft)</option>
              <option value="coming_soon">Sắp ra mắt (coming_soon)</option>
              <option value="published">Đang mở bán (published)</option>
              <option value="archived">Lưu trữ (archived)</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
