import { hashDeviceToken } from "@/lib/auth/device";
import type { AppRepository, ProfileRecord } from "@/lib/repositories/types";
import type { AccessDecision, BookManifest, ManifestLesson } from "./contracts";

export interface ManifestLessonContext {
  lesson: ManifestLesson;
  chapterTitle: string;
  prevSlug: string | null;
  nextSlug: string | null;
}

/**
 * Locate lesson in 3-tier manifest and resolve previous/next lesson slugs
 * Tìm bài học trong manifest 3 tầng kèm slug bài trước / bài sau
 */
export function findLessonInManifest(
  manifest: BookManifest,
  lessonSlug: string
): ManifestLessonContext | null {
  const flat: Array<{ lesson: ManifestLesson; chapterTitle: string }> = [];

  for (const item of manifest.frontmatter) {
    flat.push({ lesson: item, chapterTitle: "Phần mở đầu" });
  }
  for (const ch of manifest.chapters) {
    for (const item of ch.lessons) {
      flat.push({
        lesson: item,
        chapterTitle: `Chương ${ch.order}. ${ch.title}`,
      });
    }
  }
  for (const item of manifest.backmatter) {
    flat.push({ lesson: item, chapterTitle: "Phụ lục & Tổng kết" });
  }

  const idx = flat.findIndex((x) => x.lesson.slug === lessonSlug);
  if (idx < 0) return null;

  return {
    lesson: flat[idx].lesson,
    chapterTitle: flat[idx].chapterTitle,
    prevSlug: idx > 0 ? flat[idx - 1].lesson.slug : null,
    nextSlug: idx < flat.length - 1 ? flat[idx + 1].lesson.slug : null,
  };
}

/**
 * Verify paid-content access for a book (authenticated + active device + valid entitlement or admin)
 * Kiểm tra quyền đọc nội dung trả phí của một cuốn sách ở phía Server
 */
export async function canReadBookPaidContent(params: {
  repo: AppRepository;
  user: ProfileRecord | null;
  rawDeviceToken: string | null;
  bookSlug: string;
  now?: Date;
}): Promise<AccessDecision> {
  const { repo, user, rawDeviceToken, bookSlug, now = new Date() } = params;

  if (!user) {
    return { allowed: false, reason: "unauthenticated" };
  }

  if (!rawDeviceToken) {
    return { allowed: false, reason: "device_revoked" };
  }

  const session = await repo.getSessionByTokenHash(hashDeviceToken(rawDeviceToken));
  if (!session || session.userId !== user.id || session.revokedAt !== null) {
    return { allowed: false, reason: "device_revoked" };
  }

  if (user.role === "admin") {
    return { allowed: true, reason: "entitled" };
  }

  const book = await repo.getBookBySlug(bookSlug);
  if (!book) {
    return { allowed: false, reason: "not_entitled" };
  }

  const entitlements = await repo.listEntitlementsByUser(user.id, {
    includeRevoked: true,
  });
  const ent = entitlements.find((e) => e.bookId === book.id);

  if (!ent) {
    return { allowed: false, reason: "not_entitled" };
  }
  if (ent.revokedAt !== null) {
    return { allowed: false, reason: "revoked" };
  }
  if (ent.expiresAt !== null && Date.parse(ent.expiresAt) <= now.getTime()) {
    return { allowed: false, reason: "expired" };
  }

  return { allowed: true, reason: "entitled" };
}

/**
 * Server-side canRead() gate: runs strictly on Server before getLesson() is ever called
 * Cổng kiểm tra canRead() chạy 100% ở Server trước khi gọi getLesson()
 */
export async function canRead(params: {
  repo: AppRepository;
  user: ProfileRecord | null;
  rawDeviceToken: string | null;
  bookSlug: string;
  lessonSlug: string;
  manifest: BookManifest;
  now?: Date;
}): Promise<AccessDecision> {
  const ctx = findLessonInManifest(params.manifest, params.lessonSlug);
  if (!ctx) {
    return { allowed: false, reason: "not_entitled" };
  }

  if (ctx.lesson.access === "free") {
    return { allowed: true, reason: "free_preview" };
  }

  return canReadBookPaidContent({
    repo: params.repo,
    user: params.user,
    rawDeviceToken: params.rawDeviceToken,
    bookSlug: params.bookSlug,
    now: params.now,
  });
}
