"use client";

import type { ProgressStore } from "mdx-books/reader";
import { apiFetch } from "@/lib/api/client";

/**
 * Kho "bài đã học" ở máy chủ FastDocs cho người đã đăng nhập (M6.2): đổi máy vẫn còn.
 * Khách dùng kho trong trình duyệt mặc định của thư viện.
 */
export const serverProgressStore: ProgressStore = {
  async load(bookId) {
    const data = await apiFetch<{ done: string[] }>(`/api/mdx/progress?book=${encodeURIComponent(bookId)}`);
    return data.done;
  },
  async setDone(bookId, lessonId, done) {
    await apiFetch("/api/mdx/progress", {
      method: "POST",
      body: JSON.stringify({ book: bookId, lesson: lessonId, done }),
    });
  },
};
