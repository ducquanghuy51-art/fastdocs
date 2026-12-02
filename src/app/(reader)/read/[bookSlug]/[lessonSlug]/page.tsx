import { cookies } from "next/headers";
import { LessonView } from "mdx-books/reader";
import { notFound } from "next/navigation";
import { ReaderPaywall } from "@/components/reader/ReaderPaywall";
import { MdxReaderShell, type MdxTocGroup } from "@/components/reader/MdxReaderShell";
import { ReaderShell } from "@/components/reader/ReaderShell";
import { DEVICE_COOKIE_NAME } from "@/lib/auth/config";
import { getCurrentUser } from "@/lib/auth/session";
import { canRead, findLessonInManifest } from "@/lib/mdx-books/access";
import { createBookContentSource } from "@/lib/mdx-books/content-source";
import { assetUrl, gate, mediaUrl, simulationUrl } from "@/lib/mdx-books/published";
import { getViewer } from "@/lib/mdx-books/viewer";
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

  // Sách đã đăng bằng mdx-books (M6.1): mọi thứ đi qua cổng đọc; sách cũ chạy tiếp ở nhánh bên dưới.
  const { viewer, user: viewerUser } = await getViewer();
  const [catalog, result] = await Promise.all([
    gate.catalog(bookSlug, viewer),
    gate.lesson(bookSlug, lessonSlug, viewer),
  ]);
  if (catalog.status === "error" || result.status === "error") {
    throw new Error("Không kiểm tra được quyền đọc sách.");
  }
  if (catalog.status === "ok") {
    if (result.status === "notfound") notFound();
    const { book } = catalog;
    const lessonHref = (id: string) => `/read/${bookSlug}/${id}`;
    const locked = new Set(catalog.locked);
    const groups: MdxTocGroup[] = [
      { title: "Phần mở đầu", markable: false, lessons: book.front ?? [] },
      ...book.chapters.map((chapter) => ({ title: `Chương ${chapter.number}: ${chapter.title}`, markable: true, lessons: chapter.lessons })),
      { title: "Phụ lục & Tổng kết", markable: false, lessons: book.back ?? [] },
    ]
      .filter((group) => group.lessons.length > 0)
      .map((group) => ({
        title: group.title,
        markable: group.markable,
        lessons: group.lessons.map((l) => ({ id: l.id, title: l.title, locked: locked.has(l.id) })),
      }));
    const order = groups.flatMap((group) => group.lessons);
    const at = order.findIndex((l) => l.id === lessonSlug);
    const prev = at > 0 ? order[at - 1]! : null;
    const next = at >= 0 && at < order.length - 1 ? order[at + 1]! : null;

    if (result.status === "locked") {
      const decision = await viewer.decide(bookSlug);
      return (
        <ReaderPaywall
          bookSlug={bookSlug}
          bookTitle={book.title}
          chapterTitle={result.page.chapterTitle}
          lessonTitle={result.page.title}
          reason={decision.reason}
          currentPath={lessonHref(lessonSlug)}
        />
      );
    }

    const store = await cookies();
    const rawTheme = store.get("fd_reader_theme")?.value;
    const rawFont = Number.parseInt(store.get("fd_reader_font_size")?.value ?? "18", 10);
    const isPaid = catalog.access[lessonSlug] === "paid";
    return (
      <MdxReaderShell
        bookSlug={bookSlug}
        lessonId={lessonSlug}
        toc={groups}
        isPaidLesson={isPaid}
        progress={viewerUser ? "server" : "browser"}
        showDone={groups.some((g) => g.markable && g.lessons.some((l) => l.id === lessonSlug))}
        initialTheme={rawTheme === "sepia" || rawTheme === "dem" ? rawTheme : "giay"}
        initialFontSizePx={Number.isFinite(rawFont) && rawFont >= 16 && rawFont <= 24 ? rawFont : 18}
        prev={prev}
        next={next}
        watermark={isPaid && viewerUser ? { email: viewerUser.email, shortUserId: viewerUser.id.slice(-6) } : null}
      >
        <LessonView
          lesson={result.lesson}
          lessonHref={lessonHref}
          assetUrl={assetUrl(bookSlug)}
          simulationUrl={simulationUrl(bookSlug)}
          mediaUrl={mediaUrl(bookSlug)}
        />
      </MdxReaderShell>
    );
  }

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
