import { createReaderGate, openStore } from "mdx-books/server";
import type { AccessDecision, BookManifest, ManifestLesson } from "./contracts";
import { canReadBookPaidContent } from "./access";
import type { AppRepository, ProfileRecord } from "@/lib/repositories/types";

/**
 * Cầu nối FastDocs ↔ thư viện mdx-books (M6.1): nơi lưu sách đã đăng, cổng đọc và MỘT chỗ quyết quyền đọc.
 * Mọi đường lấy nội dung sách đã đăng (bài, ảnh, mô phỏng, âm thanh, tìm kiếm, mục lục) đều đi qua `gate`.
 */

/** Người đang xem. `decide` trả quyết định đọc cả cuốn, nhớ lại trong một yêu cầu để không hỏi dữ liệu nhiều lần. */
export interface Viewer {
  decide(bookSlug: string): Promise<AccessDecision>;
}

export function createViewer(params: {
  repo: AppRepository;
  user: ProfileRecord | null;
  rawDeviceToken: string | null;
}): Viewer {
  const memo = new Map<string, Promise<AccessDecision>>();
  return {
    decide(bookSlug) {
      let decision = memo.get(bookSlug);
      if (!decision) {
        decision = canReadBookPaidContent({ ...params, bookSlug });
        memo.set(bookSlug, decision);
      }
      return decision;
    },
  };
}

/** Khách chưa đăng nhập; dùng khi chỉ cần biết thông tin công khai (ví dụ mục lục có nhãn miễn phí/khóa). */
export const anonymousViewer: Viewer = {
  decide: async () => ({ allowed: false, reason: "unauthenticated" }),
};

/** Thư mục sách đã đăng (`npm run book:publish`). Nằm ngoài git của FastDocs. */
const place = process.env.MDX_PUBLISHED_DIR ?? ".published";

export const gate = createReaderGate<Viewer>({
  store: openStore(place),
  // Bài `free` thư viện tự cho đọc; chỉ bài trả phí mới hỏi đến đây. Quyết định theo cả cuốn (quyền mua, thiết bị).
  canRead: async ({ user, bookId }) => (await user.decide(bookId)).allowed,
});

/** Địa chỉ ảnh, mô phỏng, âm thanh đều đi qua đường của FastDocs để cổng kiểm quyền. */
const q = (params: Record<string, string>) => new URLSearchParams(params).toString();

export const assetUrl =
  (book: string) =>
  ({ lessonId, file }: { lessonId: string | null; file: string }) =>
    `/api/mdx/asset?${q({ book, file, ...(lessonId ? { lesson: lessonId } : {}) })}`;

export const simulationUrl =
  (book: string) =>
  ({ lessonId, file }: { lessonId: string; file: string }) =>
    `/api/mdx/simulation?${q({ book, lesson: lessonId, file })}`;

export const mediaUrl =
  (book: string) =>
  ({ lessonId, file }: { lessonId: string; file: string }) =>
    `/api/mdx/media?${q({ book, lesson: lessonId, file })}`;

/**
 * Chuyển mục lục sách đã đăng sang BookManifest 3 tầng mà cửa hàng FastDocs đang dùng.
 * Trả null nếu cuốn này chưa đăng (để dùng bộ đọc sách cũ).
 */
export async function getPublishedManifest(bookSlug: string): Promise<BookManifest | null> {
  const catalog = await gate.catalog(bookSlug, anonymousViewer);
  if (catalog.status !== "ok") return null;
  const { book, access } = catalog;
  const toLesson = (item: { id: string; title: string }): ManifestLesson => ({
    slug: item.id,
    title: item.title,
    access: access[item.id] ?? "paid",
  });
  return {
    schemaVersion: "1.0.0",
    bookSlug,
    version: catalog.revision,
    title: book.title,
    ...(book.subtitle ? { subtitle: book.subtitle } : {}),
    author: book.authors?.join(", ") || "Ban biên tập",
    seriesSlug: "mdx-books",
    frontmatter: (book.front ?? []).map(toLesson),
    chapters: book.chapters.map((chapter) => ({
      slug: chapter.id,
      title: chapter.title,
      order: chapter.number,
      lessons: chapter.lessons.map(toLesson),
    })),
    backmatter: (book.back ?? []).map(toLesson),
    interactives: [],
  };
}

/**
 * Bài này có được ghi dấu "đã học" không? Chỉ nhận bài CÓ trong sách và người đó ĐỌC ĐƯỢC
 * (bài khóa chưa mua thì từ chối, để đường lưu tiến độ không thành lối dò sách).
 */
export async function checkProgressTarget(
  bookSlug: string,
  lessonId: string,
  viewer: Viewer
): Promise<"ok" | "notfound" | "locked" | "error"> {
  const catalog = await gate.catalog(bookSlug, viewer);
  if (catalog.status === "notfound") return "notfound";
  if (catalog.status === "error") return "error";
  const { book } = catalog;
  const ids = new Set([
    ...(book.front ?? []).map((l) => l.id),
    ...book.chapters.flatMap((c) => c.lessons.map((l) => l.id)),
    ...(book.back ?? []).map((l) => l.id),
  ]);
  if (!ids.has(lessonId)) return "notfound";
  return catalog.locked.includes(lessonId) ? "locked" : "ok";
}

/**
 * Các bài CHÍNH (trong chương) mà người xem đọc được, theo thứ tự sách: dùng cho nút "Bắt đầu đọc / Đọc tiếp" ở trang sách.
 * Bài khóa chưa mua và trang phụ (đầu, cuối sách) không có trong danh sách. Trả null nếu cuốn này chưa đăng bằng mdx-books.
 * `fullAccess`: người xem đọc được mọi bài của cuốn (không còn bài khóa nào).
 */
export async function getReadableChapterLessons(
  bookSlug: string,
  viewer: Viewer
): Promise<{ lessons: { id: string; title: string }[]; fullAccess: boolean } | null> {
  const catalog = await gate.catalog(bookSlug, viewer);
  if (catalog.status !== "ok") return null;
  const locked = new Set(catalog.locked);
  const lessons = catalog.book.chapters
    .flatMap((chapter) => chapter.lessons)
    .filter((lesson) => !locked.has(lesson.id))
    .map((lesson) => ({ id: lesson.id, title: lesson.title }));
  return { lessons, fullAccess: locked.size === 0 };
}

/**
 * Lọc một danh sách bài khi gộp dấu "đã học" của khách (M6.4): chỉ giữ bài CÓ trong sách và người đó ĐỌC ĐƯỢC,
 * bỏ trùng. Cùng quy tắc với `checkProgressTarget`, nhưng chỉ hỏi danh mục một lần cho cả danh sách.
 */
export async function filterProgressTargets(
  bookSlug: string,
  lessonIds: readonly string[],
  viewer: Viewer
): Promise<string[] | "notfound" | "error"> {
  const catalog = await gate.catalog(bookSlug, viewer);
  if (catalog.status !== "ok") return catalog.status;
  const { book } = catalog;
  const locked = new Set(catalog.locked);
  const readable = new Set(
    [...(book.front ?? []), ...book.chapters.flatMap((c) => c.lessons), ...(book.back ?? [])]
      .map((l) => l.id)
      .filter((id) => !locked.has(id))
  );
  return [...new Set(lessonIds)].filter((id) => readable.has(id));
}
