import { NextRequest } from "next/server";
import { z } from "zod";
import { AppApiError, handleApiError, jsonOk } from "@/lib/api/response";
import { requireDeviceSession } from "@/lib/auth/guards";
import { createViewer, filterProgressTargets } from "@/lib/mdx-books/published";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

const mergeSchema = z.object({
  book: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  lessons: z.array(z.string().max(200)).max(500),
});

/**
 * Gộp dấu "đã học" lúc còn là khách vào tài khoản (M6.4). Chỉ CỘNG THÊM. Bắt buộc đăng nhập và thiết bị hợp lệ;
 * bài lạ hoặc bài khóa bị bỏ qua, không ghi. `accepted` là các bài đã nằm trong tài khoản: trình duyệt chỉ xóa đúng chúng.
 */
export async function POST(request: NextRequest) {
  try {
    const body = mergeSchema.parse(JSON.parse((await request.text()) || "{}"));
    const repo = createRepository();
    const { user, rawToken } = await requireDeviceSession(repo);
    const book = await repo.getBookBySlug(body.book);
    if (!book) throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy sách.");

    const viewer = createViewer({ repo, user, rawDeviceToken: rawToken });
    const accepted = await filterProgressTargets(body.book, body.lessons, viewer);
    if (accepted === "notfound") throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy sách.");
    if (accepted === "error") throw new AppApiError(500, "INTERNAL_ERROR", "Không kiểm tra được quyền đọc.");

    let done = (await repo.getReadingProgress(user.id, book.id))?.completedLessons ?? [];
    const have = new Set(done);
    for (const lessonSlug of accepted) {
      if (have.has(lessonSlug)) continue;
      const progress = await repo.setLessonCompleted({
        userId: user.id,
        bookId: book.id,
        lessonSlug,
        completed: true,
        nowIso: new Date().toISOString(),
      });
      done = progress.completedLessons;
    }
    return jsonOk({ done, accepted });
  } catch (err) {
    return handleApiError(err);
  }
}
