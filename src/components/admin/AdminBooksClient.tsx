"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ClientApiError, apiFetch } from "@/lib/api/client";
import type { BookRecord, ProductStatus, SeriesRecord } from "@/lib/repositories/types";

export function AdminBooksClient({
  books,
  seriesList,
}: {
  books: BookRecord[];
  seriesList: SeriesRecord[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const seriesMap = new Map(seriesList.map((s) => [s.id, s]));

  async function updateStatus(book: BookRecord, status: ProductStatus) {
    setBusyId(book.id);
    setMessage(null);
    try {
      await apiFetch("/api/admin/books", {
        method: "PATCH",
        body: JSON.stringify({
          id: book.id,
          seriesId: book.seriesId,
          slug: book.slug,
          title: book.title,
          status,
        }),
      });
      setMessage(`Đã cập nhật trạng thái "${book.title}" sang ${status}.`);
      router.refresh();
    } catch (err) {
      setMessage(
        err instanceof ClientApiError ? err.message : "Không thể cập nhật sách."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function syncManifest(book: BookRecord) {
    setBusyId(book.id);
    setMessage(null);
    try {
      const res = await apiFetch<{
        manifestSummary: { version: string; chapters: number; lessons: number };
      }>(`/api/admin/books/${book.id}/sync-manifest`, { method: "POST" });
      setMessage(
        `Đã đồng bộ manifest v${res.manifestSummary.version} (${res.manifestSummary.chapters} chương, ${res.manifestSummary.lessons} bài).`
      );
      router.refresh();
    } catch (err) {
      setMessage(
        err instanceof ClientApiError
          ? err.message
          : "Không tìm thấy manifest.json cho sách này."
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
        {books.map((book) => {
          const series = seriesMap.get(book.seriesId);
          return (
            <div
              key={book.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-md border p-4"
              style={{
                backgroundColor: "var(--store-surface)",
                borderColor: "var(--store-border)",
              }}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold" style={{ color: series?.accentHex }}>
                  {series?.title ?? book.seriesId} · v{book.mdxVersion}
                </p>
                <h2 className="font-serif-display text-lg font-bold">{book.title}</h2>
                <p className="font-mono-code text-xs" style={{ color: "var(--store-muted)" }}>
                  /{book.slug}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Trạng thái ${book.title}`}
                  disabled={busyId === book.id}
                  value={book.status}
                  onChange={(e) =>
                    void updateStatus(book, e.target.value as ProductStatus)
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

                <button
                  type="button"
                  disabled={busyId === book.id}
                  onClick={() => void syncManifest(book)}
                  className="min-h-[44px] rounded-md border px-3 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--store-surface-subtle)",
                    borderColor: "var(--store-border)",
                    color: "var(--store-text)",
                  }}
                >
                  Đồng bộ manifest
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
