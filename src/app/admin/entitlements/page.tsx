import { AdminEntitlementsClient } from "@/components/admin/AdminEntitlementsClient";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

export default async function AdminEntitlementsPage() {
  const repo = createRepository();
  const books = await repo.listBooks({ includeDraft: true });

  return (
    <div className="space-y-6">
      <header>
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--store-accent)" }}
        >
          Hỗ trợ học viên
        </p>
        <h1 className="font-serif-display mt-1 text-3xl font-bold">
          Tra cứu &amp; Điều chỉnh Quyền đọc
        </h1>
      </header>
      <AdminEntitlementsClient books={books} />
    </div>
  );
}
