import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookCover } from "@/components/store/BookCover";
import { BookPurchaseProvider } from "@/components/store/BookPurchaseContext";
import { PlanSelector } from "@/components/store/PlanSelector";
import { StickyBuyBar } from "@/components/store/StickyBuyBar";
import { getCurrentUser } from "@/lib/auth/session";
import {
  calculateComboSavings,
  formatVnd,
  getLowestPlanPrice,
} from "@/lib/catalog/catalog-helpers";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const repo = createRepository();
  const combo = await repo.getComboBySlug(slug);
  if (!combo) {
    return { title: "Không tìm thấy Combo — FastDocs" };
  }
  return {
    title: `${combo.title} — FastDocs`,
    description: combo.description ?? undefined,
  };
}

export default async function ComboDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repo = createRepository();
  const combo = await repo.getComboBySlug(slug);
  if (!combo || combo.status === "draft" || combo.status === "archived") {
    notFound();
  }

  const [books, seriesList, plans, user] = await Promise.all([
    repo.listBooks({ includeDraft: true }),
    repo.listSeries(),
    repo.listPricingPlansForCombo(combo.id),
    getCurrentUser(repo),
  ]);

  const seriesMap = new Map(seriesList.map((s) => [s.id, s]));
  const memberBooks = combo.bookIds
    .map((id) => books.find((b) => b.id === id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  const individualPrices = await Promise.all(
    memberBooks.map(async (b) => {
      const bPlans = await repo.listPricingPlansForBook(b.id);
      const lifetime = bPlans.find((p) => p.durationDays === null);
      return lifetime?.priceVnd ?? bPlans[0]?.priceVnd ?? 0;
    })
  );

  const lowest = getLowestPlanPrice(plans);
  const savings =
    lowest !== null ? calculateComboSavings(lowest, individualPrices) : null;

  return (
    <BookPurchaseProvider
      plans={plans}
      isAuthenticated={Boolean(user)}
      currentPath={`/combos/${combo.slug}`}
      isComingSoon={combo.status === "coming_soon"}
      readTrialHref={null}
    >
      <div className="pb-20 lg:pb-0">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div className="grid gap-6 sm:grid-cols-12">
              <div className="mx-auto w-full max-w-[220px] sm:col-span-5 sm:max-w-none">
                <BookCover
                  title={combo.title}
                  seriesLabel={`Combo ${memberBooks.length} cuốn`}
                  accentHex="var(--s2)"
                  status={combo.status}
                  variant="combo"
                  elevated
                />
              </div>

              <div className="sm:col-span-7">
                <p
                  className="text-xs font-semibold uppercase tracking-widest"
                  style={{ color: "var(--store-accent)" }}
                >
                  Bộ sách Combo
                </p>
                <h1 className="font-serif-display mt-2 text-3xl font-bold sm:text-4xl">
                  {combo.title}
                </h1>
                {combo.description && (
                  <p className="mt-3 text-base" style={{ color: "var(--store-muted)" }}>
                    {combo.description}
                  </p>
                )}

                {savings && savings.savingsVnd > 0 && (
                  <div
                    className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-md border px-3.5 py-2 text-xs"
                    style={{
                      backgroundColor: "var(--sem-ok-bg)",
                      color: "var(--sem-ok-text)",
                      borderColor: "var(--store-border)",
                    }}
                  >
                    <span>
                      Tổng giá lẻ tham chiếu:{" "}
                      <span className="line-through tabular-nums">
                        {formatVnd(savings.totalIndividualVnd)}
                      </span>
                    </span>
                    <strong>
                      · Tiết kiệm {formatVnd(savings.savingsVnd)} ({savings.savingsPercent}%)
                    </strong>
                  </div>
                )}
              </div>
            </div>

            <section>
              <h2 className="font-serif-display mb-4 text-2xl font-bold">
                Các đầu sách trong Combo ({memberBooks.length} cuốn)
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {memberBooks.map((book) => {
                  const series = seriesMap.get(book.seriesId);
                  return (
                    <Link
                      key={book.id}
                      href={`/books/${book.slug}`}
                      className="flex gap-4 rounded-md border p-4 transition-colors hover:border-[var(--store-muted)]"
                      style={{
                        backgroundColor: "var(--store-surface)",
                        borderColor: "var(--store-border)",
                      }}
                    >
                      <div className="w-20 shrink-0">
                        <BookCover
                          title={book.title}
                          seriesLabel={series?.title ?? "Chuyên khảo"}
                          accentHex={series?.accentHex ?? "var(--s1)"}
                          status={book.status}
                        />
                      </div>
                      <div className="min-w-0">
                        <p
                          className="text-[11px] font-semibold uppercase tracking-wider"
                          style={{ color: series?.accentHex ?? "var(--store-muted)" }}
                        >
                          {series?.title}
                        </p>
                        <h3 className="font-serif-display mt-1 text-base font-bold leading-snug">
                          {book.title}
                        </h3>
                        <p className="mt-1 text-xs" style={{ color: "var(--store-muted)" }}>
                          {book.status === "coming_soon" ? "Sắp ra mắt" : "Đang phát hành"}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-20">
              <PlanSelector title="GÓI COMBO ĐANG MỞ" />
            </div>
          </aside>
        </div>
      </div>

      <StickyBuyBar />
    </BookPurchaseProvider>
  );
}
