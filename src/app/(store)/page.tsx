import Link from "next/link";
import { BookCard } from "@/components/store/BookCard";
import { BookCover } from "@/components/store/BookCover";
import { EulerButterflyLab } from "@/components/store/EulerButterflyLab";
import { OpenBookSpread } from "@/components/store/OpenBookSpread";
import {
  calculateComboSavings,
  formatVnd,
  getLowestPlanPrice,
} from "@/lib/catalog/catalog-helpers";
import { createBookContentSource } from "@/lib/mdx-books/content-source";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

/**
 * Editorial Spark Home Page: Monumental Hero -> Euler Lab -> Open-Book Spread -> Dark-Ink Combo Band
 * Trang chủ chuẩn Editorial Spark với 4 nhịp bố cục đặc trưng
 */
export default async function StoreHomePage() {
  const repo = createRepository();
  const contentSource = createBookContentSource();

  const [seriesList, books, combos, manifest] = await Promise.all([
    repo.listSeries(),
    repo.listBooks(),
    repo.listCombos(),
    contentSource.getManifest("ly-thuyet-do-thi-olympic").catch(() => null),
  ]);

  const seriesMap = new Map(seriesList.map((s) => [s.id, s]));

  const bookPrices = await Promise.all(
    books.map(async (b) => ({
      bookId: b.id,
      lowest: getLowestPlanPrice(await repo.listPricingPlansForBook(b.id)),
    }))
  );
  const priceMap = new Map(bookPrices.map((p) => [p.bookId, p.lowest]));

  const featuredBook = books.find((b) => b.status === "published") ?? books[0];
  const featuredSeries = featuredBook ? seriesMap.get(featuredBook.seriesId) : undefined;
  const featuredCombo = combos[0] ?? null;

  let comboSavingsText: string | null = null;
  let comboLowestPrice: number | null = null;
  if (featuredCombo) {
    const comboPlans = await repo.listPricingPlansForCombo(featuredCombo.id);
    comboLowestPrice = getLowestPlanPrice(comboPlans);
    if (comboLowestPrice !== null) {
      const individualPrices = await Promise.all(
        featuredCombo.bookIds.map(async (bid) => {
          const plans = await repo.listPricingPlansForBook(bid);
          const lifetime = plans.find((p) => p.durationDays === null);
          return lifetime?.priceVnd ?? plans[0]?.priceVnd ?? 0;
        })
      );
      const savings = calculateComboSavings(comboLowestPrice, individualPrices);
      if (savings.savingsVnd > 0) {
        comboSavingsText = `Tiết kiệm ${formatVnd(savings.savingsVnd)} (${savings.savingsPercent}%)`;
      }
    }
  }

  return (
    <div className="space-y-16">
      {/* 1. Monumental Hero (2 columns) */}
      <section
        className="grid items-center gap-10 border-b pb-12 lg:grid-cols-12"
        style={{ borderColor: "var(--store-border)" }}
      >
        <div className="lg:col-span-7">
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: "var(--store-accent)" }}
          >
            Thư viện Chuyên khảo Toán Olympic &amp; STEM
          </p>
          <h1 className="font-serif-display mt-3 text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
            Tư duy Toán học{" "}
            <em className="italic" style={{ color: "var(--store-accent)" }}>
              sống động
            </em>{" "}
            trên từng trang sách.
          </h1>
          <p
            className="mt-4 max-w-2xl text-base leading-relaxed sm:text-lg"
            style={{ color: "var(--store-muted)" }}
          >
            Sách điện tử tương tác chuẩn mực cho học sinh đội tuyển và giảng dạy
            chuyên sâu: công thức KaTeX sắc nét, gợi ý 2 tầng và mô phỏng trực
            quan ngay trong bài học.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={
                featuredBook
                  ? `/books/${featuredBook.slug}`
                  : "/books"
              }
              className="inline-flex min-h-[44px] items-center rounded-md px-5 text-sm font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--store-accent)",
                color: "var(--store-on-accent)",
              }}
            >
              Khám phá sách tiêu điểm
            </Link>
            <Link
              href="/books"
              className="inline-flex min-h-[44px] items-center rounded-md border px-5 text-sm font-semibold transition-opacity hover:opacity-85"
              style={{
                backgroundColor: "var(--store-surface)",
                borderColor: "var(--store-border)",
                color: "var(--store-text)",
              }}
            >
              Xem toàn bộ danh mục
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {seriesList.map((series) => (
              <Link
                key={series.id}
                href={`/books?series=${series.id}`}
                className="inline-flex min-h-[36px] items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors hover:border-[var(--store-muted)]"
                style={{
                  backgroundColor: "var(--store-surface)",
                  borderColor: "var(--store-border)",
                }}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: series.accentHex }}
                />
                <span>{series.title}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-[280px] lg:col-span-5 lg:max-w-[310px]">
          {featuredBook && (
            <Link href={`/books/${featuredBook.slug}`} className="block">
              <BookCover
                title={featuredBook.title}
                seriesLabel={featuredSeries?.title ?? "Series 01"}
                accentHex={featuredSeries?.accentHex ?? "var(--s1)"}
                status={featuredBook.status}
                elevated
              />
              {manifest && (
                <p
                  className="mt-3 text-center text-xs"
                  style={{ color: "var(--store-muted)" }}
                >
                  {manifest.chapters.length} chương ·{" "}
                  {manifest.chapters.reduce((s, c) => s + c.lessons.length, 0)} bài
                  chính · {manifest.interactives.length} mô phỏng tương tác
                </p>
              )}
            </Link>
          )}
        </div>
      </section>

      {/* 2. Interactive Mathematical Lab (Euler Butterfly) */}
      <EulerButterflyLab />

      {/* 3. Open-Book Spread */}
      <OpenBookSpread />

      {/* 4. Asymmetric Catalog Preview */}
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-widest"
              style={{ color: "var(--store-muted)" }}
            >
              Tủ sách chuyên khảo
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold sm:text-3xl">
              Các đầu sách trong bộ sưu tập
            </h2>
          </div>
          <Link
            href="/books"
            className="text-sm font-semibold underline"
            style={{ color: "var(--store-secondary)" }}
          >
            Xem tất cả sách →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              series={seriesMap.get(book.seriesId)}
              lowestPriceVnd={priceMap.get(book.id) ?? null}
              statsSummary={
                book.slug === "ly-thuyet-do-thi-olympic" && manifest
                  ? `${manifest.chapters.length} chương · ${manifest.interactives.length} mô phỏng`
                  : "Ấn bản chuyên khảo"
              }
            />
          ))}
        </div>
      </section>

      {/* 5. Dark-Ink Combo Band */}
      {featuredCombo && (
        <section
          className="overflow-hidden rounded-md p-6 sm:p-10"
          style={{
            backgroundColor: "var(--ink-band)",
            color: "var(--ink-band-text)",
          }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "var(--store-accent)" }}
              >
                Combo tiết kiệm trọn bộ
              </p>
              <h2 className="font-serif-display mt-2 text-3xl font-bold sm:text-4xl">
                {featuredCombo.title}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed opacity-85">
                {featuredCombo.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                {comboLowestPrice !== null && (
                  <span className="text-xl font-bold tabular-nums">
                    {formatVnd(comboLowestPrice)}
                  </span>
                )}
                {comboSavingsText && (
                  <span
                    className="rounded px-2.5 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: "var(--sem-ok-bg)",
                      color: "var(--sem-ok-text)",
                    }}
                  >
                    {comboSavingsText}
                  </span>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/combos/${featuredCombo.slug}`}
                  className="inline-flex min-h-[44px] items-center rounded-md px-5 text-sm font-semibold"
                  style={{
                    backgroundColor: "var(--store-accent)",
                    color: "var(--store-on-accent)",
                  }}
                >
                  Xem chi tiết Combo
                </Link>
                <Link
                  href="/combos"
                  className="inline-flex min-h-[44px] items-center rounded-md border border-white/25 px-5 text-sm font-medium text-white hover:bg-white/10"
                >
                  Tất cả gói Combo
                </Link>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[220px] lg:col-span-5">
              <BookCover
                title={featuredCombo.title}
                seriesLabel={`Combo ${featuredCombo.bookIds.length} cuốn`}
                accentHex="var(--s2)"
                status={featuredCombo.status}
                variant="combo"
                elevated
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
