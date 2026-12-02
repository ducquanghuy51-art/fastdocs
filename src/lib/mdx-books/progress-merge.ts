/**
 * Gộp dấu "đã học" của khách (nằm trong trình duyệt) vào tài khoản rồi trả danh sách của tài khoản (M6.4).
 * Không phụ thuộc trình duyệt hay React để test được. Chỉ xóa khỏi trình duyệt những dấu máy chủ đã nhận;
 * gộp lỗi thì giữ nguyên, lần sau thử lại.
 */
export interface MergeDeps {
  guest: {
    load(bookId: string): readonly string[] | Promise<readonly string[]>;
    remove(bookId: string, lessonId: string): void | Promise<void>;
  };
  fetchDone(bookId: string): Promise<string[]>;
  merge(bookId: string, lessons: string[]): Promise<{ done: string[]; accepted: string[] }>;
}

/** Máy chủ nhận tối đa chừng này bài một lần. */
export const MERGE_LIMIT = 500;

export async function loadWithMerge(bookId: string, deps: MergeDeps): Promise<string[]> {
  const pending = await deps.guest.load(bookId);
  if (pending.length === 0) return deps.fetchDone(bookId);

  let result: { done: string[]; accepted: string[] };
  try {
    result = await deps.merge(bookId, pending.slice(0, MERGE_LIMIT));
  } catch {
    return deps.fetchDone(bookId);
  }
  for (const lessonId of result.accepted) {
    try {
      await deps.guest.remove(bookId, lessonId);
    } catch {
      // Trình duyệt chặn ghi: dấu còn lại, lần sau gộp lại cũng không bị trùng.
    }
  }
  return result.done;
}
