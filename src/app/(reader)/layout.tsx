import "katex/dist/katex.min.css";
import "mdx-books/themes/classic.css";
import { cookies } from "next/headers";

/**
 * Isolated Reader Route Group Layout: loads ONLY --book-* (giay/sepia/dem) tokens, FOUC = 0
 * Khung phòng đọc độc lập hoàn toàn với Cửa hàng (chỉ dùng biến --book-* và không có StoreHeader/StoreFooter)
 */
export default async function ReaderGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const rawTheme = cookieStore.get("fd_reader_theme")?.value;
  const bookTheme =
    rawTheme === "sepia" || rawTheme === "dem" ? rawTheme : "giay";

  return (
    <div
      id="reader-theme-root"
      data-book-theme={bookTheme}
      className="min-h-screen"
      style={{
        backgroundColor: "var(--book-bg)",
        color: "var(--book-text)",
      }}
    >
      {children}
    </div>
  );
}
