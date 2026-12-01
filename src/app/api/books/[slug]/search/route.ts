import { NextRequest } from "next/server";
import { AppApiError, handleApiError, jsonOk } from "@/lib/api/response";
import { DEVICE_COOKIE_NAME } from "@/lib/auth/config";
import { getCurrentUser } from "@/lib/auth/session";
import { canReadBookPaidContent } from "@/lib/mdx-books/access";
import { createBookContentSource } from "@/lib/mdx-books/content-source";
import { searchBookEntries } from "@/lib/mdx-books/search";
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
