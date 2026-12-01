import { AdminCombosClient } from "@/components/admin/AdminCombosClient";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

export default async function AdminCombosPage() {
  const repo = createRepository();
  const [combos, books] = await Promise.all([
    repo.listCombos({ includeDraft: true }),
    repo.listBooks({ includeDraft: true }),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--store-accent)" }}
        >
          Gói kết hợp
        </p>
        <h1 className="font-serif-display mt-1 text-3xl font-bold">
          Quản lý Combo
        </h1>
      </header>
      <AdminCombosClient combos={combos} books={books} />
    </div>
  );
}
