import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ReaderPaywall } from "@/components/reader/ReaderPaywall";
import { ReaderShell } from "@/components/reader/ReaderShell";
import { DEVICE_COOKIE_NAME } from "@/lib/auth/config";
import { getCurrentUser } from "@/lib/auth/session";
import { canRead, findLessonInManifest } from "@/lib/mdx-books/access";
import { createBookContentSource } from "@/lib/mdx-books/content-source";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

/**
 * Server Component Reader Page: enforces canRead() strictly before calling getLesson()
 * Trang Phòng đọc chạy kiểm tra quyền canRead() 100% ở Server; tuyệt đối không rò RSC payload bài khóa
 */
export default async function ReaderLessonPage({
  params,
}: {
  params: Promise<{ bookSlug: string; lessonSlug: string }>;
}) {
  const { bookSlug, lessonSlug } = await params;
  const repo = createRepository();
  const source = createBookContentSource();

  let manifest;
  try {
    manifest = await source.getManifest(bookSlug);
  } catch {
    notFound();
  }

  const lessonCtx = findLessonInManifest(manifest, lessonSlug);
  if (!lessonCtx) {
    notFound();
  }

  const [user, cookieStore] = await Promise.all([
    getCurrentUser(repo),
    cookies(),
  ]);
  const rawDeviceToken = cookieStore.get(DEVICE_COOKIE_NAME)?.value ?? null;

  const decision = await canRead({
    repo,
    user,
    rawDeviceToken,
    bookSlug,
    lessonSlug,
    manifest,
  });

  // CRITICAL SECURITY GATE: never call getLesson() when allowed === false
  if (!decision.allowed) {
    return (
      <ReaderPaywall
        bookSlug={bookSlug}
        bookTitle={manifest.title}
        chapterTitle={lessonCtx.chapterTitle}
        lessonTitle={lessonCtx.lesson.title}
        reason={decision.reason}
        currentPath={`/read/${bookSlug}/${lessonSlug}`}
      />
    );
  }

  const lesson = await source.getLesson(bookSlug, lessonSlug);

  const rawTheme = cookieStore.get("fd_reader_theme")?.value;
  const initialTheme =
    rawTheme === "sepia" || rawTheme === "dem" ? rawTheme : "giay";

  const rawFont = Number.parseInt(
    cookieStore.get("fd_reader_font_size")?.value ?? "18",
    10
  );
  const initialFontSizePx =
    Number.isFinite(rawFont) && rawFont >= 16 && rawFont <= 24 ? rawFont : 18;

  const watermark =
    lesson.access === "paid" && user
      ? { email: user.email, shortUserId: user.id.slice(-6) }
      : null;

  return (
    <ReaderShell
      manifest={manifest}
      lesson={lesson}
      initialTheme={initialTheme}
      initialFontSizePx={initialFontSizePx}
      prevSlug={lessonCtx.prevSlug}
      nextSlug={lessonCtx.nextSlug}
      isAuthenticated={Boolean(user)}
      watermark={watermark}
    />
  );
}
