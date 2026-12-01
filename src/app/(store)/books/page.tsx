import Link from "next/link";
import { BookCard } from "@/components/store/BookCard";
import { CatalogFilters } from "@/components/store/CatalogFilters";
import { filterBooks, getLowestPlanPrice } from "@/lib/catalog/catalog-helpers";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

export default async function BooksCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ series?: string; status?: string; q?: string }>;
}) {
  const params = await searchParams;
  const repo = createRepository();

  const [seriesList, allBooks] = await Promise.all([
    repo.listSeries(),
    repo.listBooks(),
  ]);

  const statusFilter =
    params.status === "published" || params.status === "coming_soon"
      ? params.status
      : undefined;

  const filteredBooks = filterBooks(allBooks, {
    seriesId: params.series || undefined,
    status: statusFilter,
    q: params.q || undefined,
  });

  const seriesMap = new Map(seriesList.map((s) => [s.id, s]));
  const lowestPriceEntries = await Promise.all(
    filteredBooks.map(async (b) => ({
      bookId: b.id,
      lowest: getLowestPlanPrice(await repo.listPricingPlansForBook(b.id)),
    }))
  );
  const priceMap = new Map(lowestPriceEntries.map((e) => [e.bookId, e.lowest]));

  return (
    <div>
      <header className="mb-8">
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--store-accent)" }}
        >
          Danh mục chuyên khảo
        </p>
        <h1 className="font-serif-display mt-2 text-3xl font-bold sm:text-4xl">
          Sách lẻ &amp; Tài liệu học thuật
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
          Lọc theo bộ sách, trạng thái phát hành hoặc tìm kiếm theo tên chuyên đề.
        </p>
      </header>

      <CatalogFilters
        seriesList={seriesList}
        selectedSeriesId={params.series ?? ""}
        selectedStatus={params.status ?? ""}
        initialQuery={params.q ?? ""}
      />

      {filteredBooks.length === 0 ? (
        <div
          className="rounded-md border p-10 text-center"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          <p className="text-base font-semibold">
            Không tìm thấy cuốn sách phù hợp bộ lọc
          </p>
          <p className="mt-1 text-sm" style={{ color: "var(--store-muted)" }}>
            Thử xóa bộ lọc hoặc tìm bằng từ khóa ngắn hơn.
          </p>
          <Link
            href="/books"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-md px-4 text-sm font-semibold"
            style={{
              backgroundColor: "var(--store-accent)",
              color: "var(--store-on-accent)",
            }}
          >
            Xóa bộ lọc
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              series={seriesMap.get(book.seriesId)}
              lowestPriceVnd={priceMap.get(book.id) ?? null}
            />
          ))}
        </div>
      )}
    </div>
  );
}
