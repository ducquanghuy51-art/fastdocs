import Link from "next/link";
import type { AccessDecision } from "@/lib/mdx-books/contracts";

interface ReaderPaywallProps {
  bookSlug: string;
  bookTitle: string;
  chapterTitle: string;
  lessonTitle: string;
  reason: AccessDecision["reason"];
  currentPath: string;
}

/**
 * Co-dien styled paywall rendered when Server canRead() returns allowed=false
 * Khung khóa bài học phong cách co-dien hiển thị khi Server canRead() từ chối
 */
export function ReaderPaywall({
  bookSlug,
  bookTitle,
  chapterTitle,
  lessonTitle,
  reason,
  currentPath,
}: ReaderPaywallProps) {
  const message =
    reason === "device_revoked"
      ? "Tài khoản đã đăng nhập trên thiết bị mới (vượt giới hạn thiết bị). Vui lòng đăng nhập lại để tiếp tục đọc."
      : reason === "expired"
      ? "Gói thời hạn đọc cuốn sách này đã hết hạn. Gia hạn ngay để giữ nguyên tiến độ học cũ."
      : reason === "revoked"
      ? "Quyền đọc sách của tài khoản này hiện đang bị tạm khóa."
      : "Đây là nội dung thuộc phần trả phí. Mở khóa sách để đọc trọn bộ lý thuyết, lời giải 2 tầng và mô phỏng tương tác.";

  const ctaHref =
    reason === "unauthenticated" || reason === "device_revoked"
      ? `/login?next=${encodeURIComponent(currentPath)}${
          reason === "device_revoked" ? "&reason=device_revoked" : ""
        }`
      : `/books/${bookSlug}`;

  const ctaLabel =
    reason === "unauthenticated" || reason === "device_revoked"
      ? "Đăng nhập để mở khóa"
      : reason === "expired"
      ? "Gia hạn để đọc tiếp"
      : "Xem gói mở khóa sách";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div
        className="rounded-md border p-6 sm:p-10"
        style={{
          backgroundColor: "var(--book-bg)",
          borderColor: "var(--book-line)",
          color: "var(--book-text)",
        }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--book-accent)" }}
        >
          {bookTitle} · {chapterTitle}
        </p>
        <h1 className="font-serif-display mt-2 text-2xl font-bold sm:text-3xl">
          {lessonTitle}
        </h1>

        <div
          className="mt-6 rounded-md border p-5"
          style={{
            borderColor: "var(--book-line)",
            backgroundColor: "color-mix(in srgb, var(--book-line) 22%, var(--book-bg))",
          }}
        >
          <p className="text-sm font-semibold">Nội dung đang khóa</p>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--book-muted)" }}>
            {message}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={ctaHref}
              className="inline-flex min-h-[44px] items-center rounded-md px-5 text-sm font-semibold"
              style={{
                backgroundColor: "var(--book-accent)",
                color: "#FFF9F2",
              }}
            >
              {ctaLabel}
            </Link>
            <Link
              href={`/books/${bookSlug}`}
              className="inline-flex min-h-[44px] items-center rounded-md border px-4 text-sm font-medium"
              style={{ borderColor: "var(--book-line)", color: "var(--book-text)" }}
            >
              ← Về trang giới thiệu sách
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
