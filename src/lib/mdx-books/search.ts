import type { SearchIndexEntry } from "./contracts";

export interface SecureSearchResultItem {
  lessonSlug: string;
  chapterTitle: string;
  title: string;
  access: "free" | "paid";
  locked: boolean;
  excerpt: string;
}

/**
 * Normalize Vietnamese text (diacritic-insensitive) for search matching
 * Chuẩn hóa tiếng Việt không dấu để tìm kiếm chính xác cả có dấu và không dấu
 */
export function normalizeVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

/**
 * Server-side search masking paid excerpts when user has not purchased the book
 * Tìm kiếm phía Server, tuyệt đối che trích đoạn bài khóa nếu học viên chưa mua sách
 */
export function searchBookEntries(
  entries: SearchIndexEntry[],
  rawQuery: string,
  hasPaidAccess: boolean
): SecureSearchResultItem[] {
  const queryNorm = normalizeVietnamese(rawQuery);
  if (!queryNorm) return [];
  const tokens = queryNorm.split(/\s+/).filter(Boolean);

  const results: SecureSearchResultItem[] = [];

  for (const entry of entries) {
    const searchable = normalizeVietnamese(
      [
        entry.title,
        entry.chapterTitle,
        entry.excerpt,
        ...entry.keywords,
      ].join(" ")
    );

    if (!tokens.every((token) => searchable.includes(token))) continue;

    const locked = entry.access === "paid" && !hasPaidAccess;
    results.push({
      lessonSlug: entry.lessonSlug,
      chapterTitle: entry.chapterTitle,
      title: entry.title,
      access: entry.access,
      locked,
      excerpt: locked
        ? "Nội dung trả phí — Mở khóa để xem trích đoạn chi tiết"
        : entry.excerpt,
    });
  }

  return results;
}
