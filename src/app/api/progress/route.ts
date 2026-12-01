import { NextRequest } from "next/server";
import { z } from "zod";
import { AppApiError, handleApiError, jsonOk } from "@/lib/api/response";
import { requireDeviceSession } from "@/lib/auth/guards";
import { canRead } from "@/lib/mdx-books/access";
import { createBookContentSource } from "@/lib/mdx-books/content-source";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

const progressSchema = z.object({
  bookSlug: z.string().min(1),
  lessonSlug: z.string().min(1),
  blockId: z.string().optional(),
  percent: z.number().min(0).max(100),
});

/**
 * Save reading progress (supports both fetch JSON and navigator.sendBeacon)
 * Lưu tiến độ đọc sách (hỗ trợ cả fetch JSON và navigator.sendBeacon khi rời trang)
 */
export async function POST(request: NextRequest) {
  try {
    const rawText = await request.text();
    const parsedJson = rawText ? JSON.parse(rawText) : {};
    const body = progressSchema.parse(parsedJson);

    const repo = createRepository();
    const { user, rawToken } = await requireDeviceSession(repo);
    const book = await repo.getBookBySlug(body.bookSlug);
    if (!book) {
      throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy sách.");
    }

    const source = createBookContentSource();
    const manifest = await source.getManifest(body.bookSlug);
    const decision = await canRead({
      repo,
      user,
      rawDeviceToken: rawToken,
      bookSlug: body.bookSlug,
      lessonSlug: body.lessonSlug,
      manifest,
    });

    if (!decision.allowed) {
      throw new AppApiError(
        403,
        "FORBIDDEN",
        "Bạn chưa có quyền lưu tiến độ cho bài học này."
      );
    }

    const progress = await repo.saveReadingProgress({
      userId: user.id,
      bookId: book.id,
      lastLessonSlug: body.lessonSlug,
      percentComplete: body.percent,
      nowIso: new Date().toISOString(),
    });

    return jsonOk({ progress });
  } catch (err) {
    return handleApiError(err);
  }
}
