import {
  AdminOrdersClient,
  type AdminOrderRow,
} from "@/components/admin/AdminOrdersClient";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; highlight?: string }>;
}) {
  const params = await searchParams;
  const repo = createRepository();
  const [orders, profiles] = await Promise.all([
    repo.listAllOrders(),
    repo.listAllProfiles(),
  ]);
  const profileMap = new Map(profiles.map((p) => [p.id, p]));

  const rows: AdminOrderRow[] = orders.map((o) => {
    const owner = profileMap.get(o.userId);
    return {
      ...o,
      userEmail: owner?.email ?? "unknown@fastdocs.vn",
      userFullName: owner?.fullName ?? null,
    };
  });

  return (
    <div className="space-y-6">
      <header>
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--store-accent)" }}
        >
          Đối soát VietQR
        </p>
        <h1 className="font-serif-display mt-1 text-3xl font-bold">
          Duyệt đơn hàng
        </h1>
      </header>

      <AdminOrdersClient
        orders={rows}
        initialStatus={params.status ?? "reported_paid"}
        highlightId={params.highlight}
      />
    </div>
  );
}
