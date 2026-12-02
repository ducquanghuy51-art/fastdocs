"use client";

import { browserProgressStore, type ProgressStore } from "mdx-books/reader";
import { apiFetch } from "@/lib/api/client";
import { loadWithMerge, type MergeDeps } from "./progress-merge";

const deps: MergeDeps = {
  guest: {
    load: (bookId) => browserProgressStore.load(bookId),
    remove: (bookId, lessonId) => browserProgressStore.setDone(bookId, lessonId, false),
  },
  async fetchDone(bookId) {
    const data = await apiFetch<{ done: string[] }>(`/api/mdx/progress?book=${encodeURIComponent(bookId)}`);
    return data.done;
  },
  merge: (bookId, lessons) =>
    apiFetch<{ done: string[]; accepted: string[] }>("/api/mdx/progress/merge", {
      method: "POST",
      body: JSON.stringify({ book: bookId, lessons }),
    }),
};

/**
 * Kho "bài đã học" ở máy chủ FastDocs cho người đã đăng nhập (M6.2): đổi máy vẫn còn.
 * Khách dùng kho trong trình duyệt mặc định của thư viện; dấu đó được gộp vào tài khoản ở lần đọc đầu tiên
 * sau khi đăng nhập (M6.4, gộp tự động).
 */
export const serverProgressStore: ProgressStore = {
  load: (bookId) => loadWithMerge(bookId, deps),
  async setDone(bookId, lessonId, done) {
    await apiFetch("/api/mdx/progress", {
      method: "POST",
      body: JSON.stringify({ book: bookId, lesson: lessonId, done }),
    });
  },
};
