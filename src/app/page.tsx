import Link from "next/link";
import { getMaxDevicesForRole } from "@/lib/auth/config";
import { getCurrentUser } from "@/lib/auth/session";
import { createBookContentSource } from "@/lib/mdx-books/content-source";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

// Temporary M0/M1 foundation page verifying Editorial Spark tokens, local mock data & auth session
// Trang chủ tạm kiểm chứng token Editorial Spark, dữ liệu mock và phiên thiết bị M1
export default async function HomePage() {
  const repo = createRepository();
  const contentSource = createBookContentSource();

  const [seriesList, books, manifest, currentUser] = await Promise.all([
    repo.listSeries(),
    repo.listBooks(),
    contentSource.getManifest("ly-thuyet-do-thi-olympic"),
    getCurrentUser(repo),
  ]);

  const activeSessions = currentUser
    ? await repo.listActiveSessionsByUser(currentUser.id)
    : [];
  const maxDevices = currentUser ? getMaxDevicesForRole(currentUser.role) : 2;

  return (
    <main
      className="mx-auto max-w-5xl px-6 py-12"
      style={{ backgroundColor: "var(--store-bg)", color: "var(--store-text)" }}
    >
      <header
        className="mb-10 border-b pb-6"
        style={{ borderColor: "var(--store-border)" }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--store-accent)" }}
        >
          FastDocs · Editorial Spark (M0 Foundation)
        </p>
        <h1 className="font-serif-display mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
          Thư viện Chuyên khảo Toán Olympic &amp; STEM
        </h1>
        <p className="mt-3 max-w-2xl text-base" style={{ color: "var(--store-muted)" }}>
          Nền móng Next.js trên ổ D: (exFAT), hệ biến Editorial Spark và kho dữ liệu mock
          đã sẵn sàng.
        </p>
      </header>

      <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {seriesList.map((series) => (
          <div
            key={series.id}
            className="rounded-md border p-4"
            style={{
              backgroundColor: "var(--store-surface)",
              borderColor: "var(--store-border)",
            }}
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: series.accentHex }}
            />
            <h2 className="font-serif-display mt-2 text-lg font-semibold">
              {series.title}
            </h2>
            <p className="mt-1 text-xs" style={{ color: "var(--store-muted)" }}>
              {series.subtitle}
            </p>
          </div>
        ))}
      </section>

      <section
        className="mb-8 rounded-md border p-5"
        style={{
          backgroundColor: "var(--store-surface)",
          borderColor: "var(--store-border)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--store-muted)" }}>
              Trạng thái phiên &amp; Thiết bị (M1)
            </p>
            <p className="mt-1 text-base font-semibold">
              {currentUser
                ? `${currentUser.fullName ?? currentUser.email} (${currentUser.role === "admin" ? "Quản trị viên" : "Học viên"})`
                : "Khách đọc thử (Chưa đăng nhập)"}
            </p>
            <p className="mt-0.5 text-xs" style={{ color: "var(--store-muted)" }}>
              {currentUser
                ? `Thiết bị đang hoạt động: ${activeSessions.length}/${maxDevices}`
                : "Đăng nhập để kiểm tra giới hạn thiết bị (2 học viên / 5 admin)."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/login"
              className="rounded-md px-3.5 py-2 text-xs font-semibold"
              style={{
                backgroundColor: "var(--store-accent)",
                color: "var(--store-on-accent)",
              }}
            >
              Đăng nhập
            </Link>
            <Link
              href="/register"
              className="rounded-md border px-3.5 py-2 text-xs font-semibold"
              style={{
                backgroundColor: "var(--store-surface-subtle)",
                borderColor: "var(--store-border)",
                color: "var(--store-text)",
              }}
            >
              Đăng ký
            </Link>
          </div>
        </div>
      </section>

      <section
        className="rounded-md border p-6"
        style={{
          backgroundColor: "var(--store-surface)",
          borderColor: "var(--store-border)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: "var(--sem-ok-bg)",
                color: "var(--sem-ok-text)",
              }}
            >
              Sách mẫu đã nạp ({books.length} đầu sách trong DB)
            </span>
            <h2 className="font-serif-display mt-2 text-2xl font-bold">
              {manifest.title}
            </h2>
            <p className="mt-1 text-sm" style={{ color: "var(--store-muted)" }}>
              {manifest.chapters.length} chương ·{" "}
              {manifest.chapters.reduce((acc, ch) => acc + ch.lessons.length, 0)} bài học ·{" "}
              {manifest.interactives.length} mô phỏng HTML
            </p>
          </div>
          <span
            className="rounded-md px-4 py-2 text-sm font-semibold tabular-nums"
            style={{
              backgroundColor: "var(--store-accent)",
              color: "var(--store-on-accent)",
            }}
          >
            Trọn đời 299.000 đ
          </span>
        </div>
      </section>
    </main>
  );
}
