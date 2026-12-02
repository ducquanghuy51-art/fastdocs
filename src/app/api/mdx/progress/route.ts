import { NextRequest } from "next/server";
import { z } from "zod";
import { AppApiError, handleApiError, jsonOk } from "@/lib/api/response";
import { requireDeviceSession } from "@/lib/auth/guards";
import { checkProgressTarget, createViewer } from "@/lib/mdx-books/published";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

const setSchema = z.object({
  book: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  lesson: z.string().regex(/^[a-z][a-z0-9-]*$/),
  done: z.boolean(),
});

/** Danh sách bài đã học của người đang đăng nhập trong một cuốn sách đã đăng. */
export async function GET(request: NextRequest) {
  try {
    const bookSlug = new URL(request.url).searchParams.get("book") ?? "";
    const repo = createRepository();
    const { user } = await requireDeviceSession(repo);
    const book = await repo.getBookBySlug(bookSlug);
    if (!book) throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy sách.");
    const progress = await repo.getReadingProgress(user.id, book.id);
    return jsonOk({ done: progress?.completedLessons ?? [] });
  } catch (err) {
    return handleApiError(err);
  }
}

/** Ghi hoặc bỏ dấu "đã học" của một bài. Bắt buộc đăng nhập, thiết bị hợp lệ và bài phải đọc được. */
export async function POST(request: NextRequest) {
  try {
    const body = setSchema.parse(JSON.parse((await request.text()) || "{}"));
    const repo = createRepository();
    const { user, rawToken } = await requireDeviceSession(repo);
    const book = await repo.getBookBySlug(body.book);
    if (!book) throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy sách.");

    const viewer = createViewer({ repo, user, rawDeviceToken: rawToken });
    const target = await checkProgressTarget(body.book, body.lesson, viewer);
    if (target === "notfound") throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy bài này trong sách.");
    if (target === "locked") throw new AppApiError(403, "FORBIDDEN", "Bạn chưa có quyền với bài học này.");
    if (target === "error") throw new AppApiError(500, "INTERNAL_ERROR", "Không kiểm tra được quyền đọc.");

    const progress = await repo.setLessonCompleted({
      userId: user.id,
      bookId: book.id,
      lessonSlug: body.lesson,
      completed: body.done,
      nowIso: new Date().toISOString(),
    });
    return jsonOk({ done: progress.completedLessons });
  } catch (err) {
    return handleApiError(err);
  }
}
