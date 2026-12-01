"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SeriesRecord } from "@/lib/repositories/types";

interface CatalogFiltersProps {
  seriesList: SeriesRecord[];
  selectedSeriesId: string;
  selectedStatus: string;
  initialQuery: string;
}

/**
 * URL-synced catalog filters for /books (series, status, search query)
 * Bộ lọc danh mục sách đồng bộ URL searchParams trên /books
 */
export function CatalogFilters({
  seriesList,
  selectedSeriesId,
  selectedStatus,
  initialQuery,
}: CatalogFiltersProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function pushParams(next: { series?: string; status?: string; q?: string }) {
    const params = new URLSearchParams();
    const s = next.series !== undefined ? next.series : selectedSeriesId;
    const st = next.status !== undefined ? next.status : selectedStatus;
    const q = next.q !== undefined ? next.q : query;

    if (s) params.set("series", s);
    if (st) params.set("status", st);
    if (q.trim()) params.set("q", q.trim());

    const qs = params.toString();
    router.push(qs ? `/books?${qs}` : "/books");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({ q: query });
  }

  return (
    <div
      className="mb-8 rounded-md border p-4"
      style={{
        backgroundColor: "var(--store-surface)",
        borderColor: "var(--store-border)",
      }}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => pushParams({ series: "" })}
            className="min-h-[44px] rounded-md border px-3 text-xs font-semibold transition-colors"
            style={
              !selectedSeriesId
                ? {
                    backgroundColor: "var(--store-accent)",
                    borderColor: "var(--store-accent)",
                    color: "var(--store-on-accent)",
                  }
                : {
                    backgroundColor: "var(--store-surface-subtle)",
                    borderColor: "var(--store-border)",
                    color: "var(--store-text)",
                  }
            }
          >
            Tất cả bộ sách
          </button>

          {seriesList.map((series) => {
            const active = selectedSeriesId === series.id;
            return (
              <button
                key={series.id}
                type="button"
                onClick={() => pushParams({ series: series.id })}
                className="min-h-[44px] rounded-md border px-3 text-xs font-medium transition-colors"
                style={
                  active
                    ? {
                        backgroundColor: "var(--store-accent)",
                        borderColor: "var(--store-accent)",
                        color: "var(--store-on-accent)",
                      }
                    : {
                        backgroundColor: "var(--store-surface-subtle)",
                        borderColor: "var(--store-border)",
                        color: "var(--store-text)",
                      }
                }
              >
                {series.title}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Lọc theo trạng thái phát hành"
            value={selectedStatus}
            onChange={(e) => pushParams({ status: e.target.value })}
            className="min-h-[44px] rounded-md border px-3 text-xs font-medium"
            style={{
              backgroundColor: "var(--store-bg)",
              borderColor: "var(--store-border)",
              color: "var(--store-text)",
            }}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="published">Đang phát hành</option>
            <option value="coming_soon">Sắp ra mắt</option>
          </select>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên sách..."
              aria-label="Tìm tên sách"
              className="min-h-[44px] w-44 rounded-md border px-3 text-xs outline-none sm:w-56"
              style={{
                backgroundColor: "var(--store-bg)",
                borderColor: "var(--store-border)",
                color: "var(--store-text)",
              }}
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-md border px-3 text-xs font-semibold"
              style={{
                backgroundColor: "var(--store-surface-subtle)",
                borderColor: "var(--store-border)",
                color: "var(--store-text)",
              }}
            >
              Tìm
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
