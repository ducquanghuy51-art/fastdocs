import Link from "next/link";
import { BookCover } from "@/components/store/BookCover";
import {
  calculateComboSavings,
  formatVnd,
  getLowestPlanPrice,
} from "@/lib/catalog/catalog-helpers";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

export default async function CombosCatalogPage() {
  const repo = createRepository();
  const [combos, books] = await Promise.all([
    repo.listCombos(),
    repo.listBooks({ includeDraft: true }),
  ]);

  const bookMap = new Map(books.map((b) => [b.id, b]));

  const comboViews = await Promise.all(
    combos.map(async (combo) => {
      const plans = await repo.listPricingPlansForCombo(combo.id);
      const lowest = getLowestPlanPrice(plans);
      const individualPrices = await Promise.all(
        combo.bookIds.map(async (bid) => {
          const bPlans = await repo.listPricingPlansForBook(bid);
          const lifetime = bPlans.find((p) => p.durationDays === null);
          return lifetime?.priceVnd ?? bPlans[0]?.priceVnd ?? 0;
        })
      );
      const savings =
        lowest !== null ? calculateComboSavings(lowest, individualPrices) : null;
      return { combo, lowest, savings };
    })
  );

  return (
    <div>
      <header className="mb-8">
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--store-accent)" }}
        >
          Gói kết hợp tiết kiệm
        </p>
        <h1 className="font-serif-display mt-2 text-3xl font-bold sm:text-4xl">
          Combo Chuyên khảo Trọn bộ
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
          Tiết kiệm chi phí khi sở hữu đồng thời nhiều chuyên đề bổ trợ cho nhau.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {comboViews.map(({ combo, lowest, savings }) => (
          <Link
            key={combo.id}
            href={`/combos/${combo.slug}`}
            className="group grid gap-5 rounded-md border p-5 transition-colors hover:border-[var(--store-muted)] sm:grid-cols-12"
            style={{
              backgroundColor: "var(--store-surface)",
              borderColor: "var(--store-border)",
            }}
          >
            <div className="mx-auto w-full max-w-[160px] sm:col-span-4 sm:max-w-none">
              <BookCover
                title={combo.title}
                seriesLabel={`Combo ${combo.bookIds.length} cuốn`}
                accentHex="var(--s2)"
                status={combo.status}
                variant="combo"
              />
            </div>

            <div className="flex flex-col justify-between sm:col-span-8">
              <div>
                <h2 className="font-serif-display text-2xl font-bold group-hover:underline">
                  {combo.title}
                </h2>
                {combo.description && (
                  <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
                    {combo.description}
                  </p>
                )}

                <ul className="mt-3 space-y-1 text-xs" style={{ color: "var(--store-text)" }}>
                  {combo.bookIds.map((bid) => {
                    const b = bookMap.get(bid);
                    return b ? <li key={bid}>• {b.title}</li> : null;
                  })}
                </ul>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 pt-2">
                {combo.status === "coming_soon" ? (
                  <span
                    className="rounded px-2.5 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: "var(--sem-warn-bg)",
                      color: "var(--sem-warn-text)",
                    }}
                  >
                    Sắp ra mắt
                  </span>
                ) : lowest !== null ? (
                  <>
                    <span
                      className="text-lg font-bold tabular-nums"
                      style={{ color: "var(--store-accent)" }}
                    >
                      {formatVnd(lowest)}
                    </span>
                    {savings && savings.savingsVnd > 0 && (
                      <span
                        className="rounded px-2 py-0.5 text-xs font-semibold"
                        style={{
                          backgroundColor: "var(--sem-ok-bg)",
                          color: "var(--sem-ok-text)",
                        }}
                      >
                        Tiết kiệm {formatVnd(savings.savingsVnd)}
                      </span>
                    )}
                  </>
                ) : null}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
