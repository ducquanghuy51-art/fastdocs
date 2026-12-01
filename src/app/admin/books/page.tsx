import { AdminBooksClient } from "@/components/admin/AdminBooksClient";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

export default async function AdminBooksPage() {
  const repo = createRepository();
  const [books, seriesList] = await Promise.all([
    repo.listBooks({ includeDraft: true }),
    repo.listSeries(),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--store-accent)" }}
        >
          Danh mục sản phẩm
        </p>
        <h1 className="font-serif-display mt-1 text-3xl font-bold">
          Quản lý Sách &amp; Manifest
        </h1>
      </header>
      <AdminBooksClient books={books} seriesList={seriesList} />
    </div>
  );
}
