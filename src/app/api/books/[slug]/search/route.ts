import { NextRequest } from "next/server";
import { AppApiError, handleApiError, jsonOk } from "@/lib/api/response";
import { DEVICE_COOKIE_NAME } from "@/lib/auth/config";
import { getCurrentUser } from "@/lib/auth/session";
import { canReadBookPaidContent } from "@/lib/mdx-books/access";
import { createBookContentSource } from "@/lib/mdx-books/content-source";
import { searchBookEntries } from "@/lib/mdx-books/search";
import { gate } from "@/lib/mdx-books/published";
import { getViewer } from "@/lib/mdx-books/viewer";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

/**
 * Server-side book search (never leaks search-index.json or paid excerpts to unpaid users)
 * Tìm kiếm nội dung sách phía Server (che trích đoạn bài khóa khi chưa mua)
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const query = new URL(request.url).searchParams.get("q") ?? "";

    const repo = createRepository();
    const book = await repo.getBookBySlug(slug);
    if (!book) {
      throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy sách.");
    }

    // Sách đã đăng bằng mdx-books: tìm qua cổng đọc (bài khóa chỉ khớp tên bài, tên chương).
    const { viewer } = await getViewer();
    const published = await gate.search(slug, query, viewer);
    if (published.status === "ok") {
      const catalog = await gate.catalog(slug, viewer);
      const locked = new Set(catalog.status === "ok" ? catalog.locked : []);
      const seen = new Set<string>();
      const results = published.results
        .filter((row) => !seen.has(row.lessonId) && seen.add(row.lessonId))
        .map((row) => ({
          lessonSlug: row.lessonId,
          chapterTitle: row.chapterTitle,
          title: row.lessonTitle,
          access: locked.has(row.lessonId) ? ("paid" as const) : ("free" as const),
          locked: locked.has(row.lessonId),
          excerpt: row.snippet.text,
        }));
      return jsonOk({ query, hasPaidAccess: locked.size === 0, results });
    }

    const [user, source] = await Promise.all([
      getCurrentUser(repo),
      Promise.resolve(createBookContentSource()),
    ]);
    const rawToken = request.cookies.get(DEVICE_COOKIE_NAME)?.value ?? null;

    const paidCheck = await canReadBookPaidContent({
      repo,
      user,
      rawDeviceToken: rawToken,
      bookSlug: slug,
    });

    const entries = await source.getSearchIndex(slug);
    const results = searchBookEntries(entries, query, paidCheck.allowed);

    return jsonOk({
      query,
      hasPaidAccess: paidCheck.allowed,
      results,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
