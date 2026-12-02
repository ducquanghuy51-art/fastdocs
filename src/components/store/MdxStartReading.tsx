"use client";

import Link from "next/link";
import { browserProgressStore, ProgressProvider, StartReading } from "mdx-books/reader";
import { serverProgressStore } from "@/lib/mdx-books/progress-store";

const style = {
  backgroundColor: "var(--store-surface)",
  borderColor: "var(--store-border)",
  color: "var(--store-secondary)",
};
const className =
  "mt-5 inline-flex min-h-[44px] items-center rounded-md border px-4 text-sm font-semibold transition-opacity hover:opacity-85";

/**
 * Nút đọc ở trang sách đã đăng bằng mdx-books (M6.3): "Bắt đầu đọc" / "Đọc thử miễn phí" / "Đọc tiếp: <bài>".
 * `lessons` chỉ gồm bài chính người xem đọc được; dấu đã học lấy từ máy chủ (đã đăng nhập) hoặc trình duyệt (khách).
 */
export function MdxStartReading({
  bookSlug,
  lessons,
  fullAccess,
  progress,
}: {
  bookSlug: string;
  lessons: { id: string; title: string }[];
  fullAccess: boolean;
  progress: "server" | "browser";
}) {
  const first = lessons[0];
  if (!first) return null;
  const href = (id: string) => `/read/${bookSlug}/${id}`;
  return (
    <ProgressProvider store={progress === "server" ? serverProgressStore : browserProgressStore}>
      <StartReading
        bookId={bookSlug}
        lessonIds={lessons.map((l) => l.id)}
        start={
          <Link href={href(first.id)} className={className} style={style}>
            {fullAccess ? "Bắt đầu đọc →" : "Đọc thử miễn phí →"}
          </Link>
        }
        resume={lessons.map((l) => (
          <Link key={l.id} href={href(l.id)} className={className} style={style}>
            Đọc tiếp: {l.title} →
          </Link>
        ))}
      />
    </ProgressProvider>
  );
}
