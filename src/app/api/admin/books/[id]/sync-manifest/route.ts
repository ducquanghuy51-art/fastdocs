import { revalidateTag } from "next/cache";
import { AppApiError, handleApiError, jsonOk } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guards";
import { createBookContentSource } from "@/lib/mdx-books/content-source";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

/**
 * Sync book edition & quantitative stats from manifest.json
 * Đồng bộ phiên bản và thông số từ manifest.json vào DB
 */
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const repo = createRepository();
    await requireAdmin(repo);

    const book = await repo.getBookById(id);
    if (!book) {
      throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy sách.");
    }

    const source = createBookContentSource();
    const manifest = await source.getManifest(book.slug);

    const updated = await repo.upsertBookAdmin({
      id: book.id,
      seriesId: book.seriesId,
      slug: book.slug,
      title: book.title,
      status: book.status,
      mdxVersion: manifest.version,
    });

    revalidateTag("catalog");
    return jsonOk({
      book: updated,
      manifestSummary: {
        version: manifest.version,
        chapters: manifest.chapters.length,
        lessons: manifest.chapters.reduce((s, c) => s + c.lessons.length, 0),
        interactives: manifest.interactives.length,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
