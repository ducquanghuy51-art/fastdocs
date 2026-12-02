import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookCover } from "@/components/store/BookCover";
import { BookPurchaseProvider } from "@/components/store/BookPurchaseContext";
import { PlanSelector } from "@/components/store/PlanSelector";
import { StickyBuyBar } from "@/components/store/StickyBuyBar";
import { MdxStartReading } from "@/components/store/MdxStartReading";
import { TocTree } from "@/components/store/TocTree";
import { getCurrentUser } from "@/lib/auth/session";
import { formatVnd, getLowestPlanPrice } from "@/lib/catalog/catalog-helpers";
import { createBookContentSource } from "@/lib/mdx-books/content-source";
import { getReadableChapterLessons } from "@/lib/mdx-books/published";
import { getViewer } from "@/lib/mdx-books/viewer";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const repo = createRepository();
  const book = await repo.getBookBySlug(slug);
  if (!book) {
    return { title: "Không tìm thấy sách — FastDocs" };
  }
  return {
    title: `${book.title} — FastDocs`,
    description: book.summary ?? book.subtitle ?? undefined,
    openGraph: {
      title: book.title,
      description: book.summary ?? book.subtitle ?? undefined,
      images: [{ url: book.coverUrl, width: 1020, height: 1440 }],
    },
  };
}

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repo = createRepository();
  const book = await repo.getBookBySlug(slug);
  if (!book || book.status === "draft" || book.status === "archived") {
    notFound();
  }

  const contentSource = createBookContentSource();
  const [seriesList, plans, combos, user, manifest] = await Promise.all([
    repo.listSeries(),
    repo.listPricingPlansForBook(book.id),
    repo.listCombos(),
    getCurrentUser(repo),
    book.status === "published"
      ? contentSource.getManifest(book.slug).catch(() => null)
      : Promise.resolve(null),
  ]);

  // Sách đã đăng bằng mdx-books: nút "Bắt đầu đọc / Đọc tiếp" (M6.3). Sách cũ: null, giữ nút đọc thử cũ.
  const mdxReadable =
    book.status === "published"
      ? await getReadableChapterLessons(book.slug, (await getViewer()).viewer)
      : null;

  const series = seriesList.find((s) => s.id === book.seriesId);
  const relatedCombo = combos.find((c) => c.bookIds.includes(book.id)) ?? null;
  const relatedComboPrice = relatedCombo
    ? getLowestPlanPrice(await repo.listPricingPlansForCombo(relatedCombo.id))
    : null;

  const firstFreeLessonSlug =
    manifest?.chapters
      .flatMap((c) => c.lessons)
      .find((l) => l.access === "free")?.slug ??
    manifest?.frontmatter.find((f) => f.access === "free")?.slug ??
    null;

  const readTrialHref = firstFreeLessonSlug
    ? `/read/${book.slug}/${firstFreeLessonSlug}`
    : null;

  const totalChapters = manifest?.chapters.length ?? 0;
  const totalLessons =
    manifest?.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0) ?? 0;
  const totalInteractives = manifest?.interactives.length ?? 0;

  return (
    <BookPurchaseProvider
      plans={plans}
      isAuthenticated={Boolean(user)}
      currentPath={`/books/${book.slug}`}
      isComingSoon={book.status === "coming_soon"}
      readTrialHref={readTrialHref}
    >
      <div className="pb-20 lg:pb-0">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left column (65%): Cover + Metadata + Quant Stats + TOC */}
          <div className="space-y-8 lg:col-span-8">
            <div className="grid gap-6 sm:grid-cols-12">
              <div className="mx-auto w-full max-w-[220px] sm:col-span-5 sm:max-w-none">
                <BookCover
                  title={book.title}
                  seriesLabel={series?.title ?? "Chuyên khảo"}
                  accentHex={series?.accentHex ?? "var(--s1)"}
                  status={book.status}
                  elevated
                />
              </div>

              <div className="sm:col-span-7">
                <p
                  className="text-xs font-semibold uppercase tracking-widest"
                  style={{ color: series?.accentHex ?? "var(--store-accent)" }}
                >
                  {series?.title ?? "Chuyên khảo Toán Olympic"}
                </p>
                <h1 className="font-serif-display mt-2 text-3xl font-bold leading-tight sm:text-4xl">
                  {book.title}
                </h1>
                {book.subtitle && (
                  <p className="mt-2 text-base" style={{ color: "var(--store-muted)" }}>
                    {book.subtitle}
                  </p>
                )}
                <p className="mt-3 text-xs" style={{ color: "var(--store-muted)" }}>
                  Tác giả: <strong style={{ color: "var(--store-text)" }}>{book.author}</strong> ·
                  Ấn bản <span className="font-mono-code">{book.mdxVersion}</span>
                </p>

                {mdxReadable ? (
                  <MdxStartReading
                    bookSlug={book.slug}
                    lessons={mdxReadable.lessons}
                    fullAccess={mdxReadable.fullAccess}
                    progress={user ? "server" : "browser"}
                  />
                ) : readTrialHref && (
                  <Link
                    href={readTrialHref}
                    className="mt-5 inline-flex min-h-[44px] items-center rounded-md border px-4 text-sm font-semibold transition-opacity hover:opacity-85"
                    style={{
                      backgroundColor: "var(--store-surface)",
                      borderColor: "var(--store-border)",
                      color: "var(--store-secondary)",
                    }}
                  >
                    Đọc thử Chương 1 miễn phí →
                  </Link>
                )}
              </div>
            </div>

            {/* Quantitative Stats */}
            <section
              className="rounded-md border p-5"
              style={{
                backgroundColor: "var(--store-surface)",
                borderColor: "var(--store-border)",
              }}
            >
              <h2
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "var(--store-muted)" }}
              >
                Thông số định lượng
              </h2>
              {manifest ? (
                <div className="mt-3 grid grid-cols-3 gap-4 text-center sm:text-left">
                  <div>
                    <p className="text-2xl font-bold tabular-nums">{totalChapters}</p>
                    <p className="text-xs" style={{ color: "var(--store-muted)" }}>
                      Chương chuyên đề
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold tabular-nums">{totalLessons}</p>
                    <p className="text-xs" style={{ color: "var(--store-muted)" }}>
                      Bài học trọng tâm
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold tabular-nums">{totalInteractives}</p>
                    <p className="text-xs" style={{ color: "var(--store-muted)" }}>
                      Mô phỏng tương tác
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
                  Thông số chi tiết đang được cập nhật đồng bộ từ bản thảo.
                </p>
              )}
            </section>

            {/* Target audience */}
            <section
              className="rounded-md border p-5"
              style={{
                backgroundColor: "var(--store-surface)",
                borderColor: "var(--store-border)",
              }}
            >
              <h2
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "var(--store-muted)" }}
              >
                Đối tượng &amp; Kiến thức đầu vào
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed">
                {book.summary ??
                  "Dành cho học sinh THPT chuyên Toán, đội tuyển HSG Quốc gia và giáo viên bồi dưỡng chuyên đề."}
              </p>
            </section>

            {/* 3-Tier Table of Contents */}
            <section>
              <h2 className="font-serif-display mb-3 text-2xl font-bold">
                Mục lục chi tiết (3 tầng)
              </h2>
              {manifest ? (
                <TocTree manifest={manifest} />
              ) : (
                <div
                  className="rounded-md border p-5 text-sm"
                  style={{
                    backgroundColor: "var(--store-surface)",
                    borderColor: "var(--store-border)",
                    color: "var(--store-muted)",
                  }}
                >
                  Mục lục sẽ được công bố khi ấn bản phát hành chính thức.
                </div>
              )}
            </section>
          </div>

          {/* Right column (35% sticky): PlanSelector + Combo + Support */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="lg:sticky lg:top-20 space-y-5">
              <PlanSelector />

              {relatedCombo && (
                <div
                  className="rounded-md border p-5"
                  style={{
                    backgroundColor: "var(--store-surface)",
                    borderColor: "var(--store-border)",
                  }}
                >
                  <p
                    className="text-xs font-semibold uppercase tracking-widest"
                    style={{ color: "var(--store-accent)" }}
                  >
                    Tiết kiệm hơn với Combo
                  </p>
                  <p className="font-serif-display mt-1.5 text-lg font-bold">
                    {relatedCombo.title}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: "var(--store-muted)" }}>
                    Gồm {relatedCombo.bookIds.length} cuốn chuyên khảo
                    {relatedComboPrice !== null
                      ? ` · Chỉ từ ${formatVnd(relatedComboPrice)}`
                      : ""}
                  </p>
                  <Link
                    href={`/combos/${relatedCombo.slug}`}
                    className="mt-3 inline-flex text-xs font-semibold underline"
                    style={{ color: "var(--store-secondary)" }}
                  >
                    Xem Combo tiết kiệm →
                  </Link>
                </div>
              )}

              <div
                className="rounded-md border p-4 text-xs"
                style={{
                  backgroundColor: "var(--store-surface-subtle)",
                  borderColor: "var(--store-border)",
                }}
              >
                <p className="font-semibold">Cần tư vấn trước khi mua?</p>
                <div className="mt-2 flex gap-4" style={{ color: "var(--store-secondary)" }}>
                  <a href="https://zalo.me" target="_blank" rel="noreferrer" className="underline">
                    Zalo Ban Biên Tập
                  </a>
                  <a href="https://facebook.com" target="_blank" rel="noreferrer" className="underline">
                    Fanpage FB
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <StickyBuyBar />
    </BookPurchaseProvider>
  );
}
