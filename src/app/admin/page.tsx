import Link from "next/link";
import { formatVnd } from "@/lib/catalog/catalog-helpers";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const repo = createRepository();
  const [orders, books, combos] = await Promise.all([
    repo.listAllOrders(),
    repo.listBooks({ includeDraft: true }),
    repo.listCombos({ includeDraft: true }),
  ]);

  const reportedCount = orders.filter((o) => o.status === "reported_paid").length;
  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const confirmedOrders = orders.filter((o) => o.status === "confirmed");
  const totalRevenue = confirmedOrders.reduce((s, o) => s + o.amountVnd, 0);

  return (
    <div className="space-y-8">
      <header>
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--store-accent)" }}
        >
          Bảng điều khiển vận hành
        </p>
        <h1 className="font-serif-display mt-1 text-3xl font-bold">
          Tổng quan FastDocs
        </h1>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className="rounded-md border p-5"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          <p className="text-xs font-semibold uppercase" style={{ color: "var(--store-muted)" }}>
            Chờ duyệt ngay
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums" style={{ color: "var(--store-accent)" }}>
            {reportedCount}
          </p>
          <Link
            href="/admin/orders?status=reported_paid"
            className="mt-3 inline-block text-xs font-semibold underline"
            style={{ color: "var(--store-secondary)" }}
          >
            Mở danh sách duyệt đơn →
          </Link>
        </div>

        <div
          className="rounded-md border p-5"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          <p className="text-xs font-semibold uppercase" style={{ color: "var(--store-muted)" }}>
            Đơn chờ chuyển khoản
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{pendingCount}</p>
        </div>

        <div
          className="rounded-md border p-5"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          <p className="text-xs font-semibold uppercase" style={{ color: "var(--store-muted)" }}>
            Doanh thu đã duyệt ({confirmedOrders.length} đơn)
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {formatVnd(totalRevenue)}
          </p>
        </div>

        <div
          className="rounded-md border p-5"
          style={{
            backgroundColor: "var(--store-surface)",
            borderColor: "var(--store-border)",
          }}
        >
          <p className="text-xs font-semibold uppercase" style={{ color: "var(--store-muted)" }}>
            Sản phẩm
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {books.length} sách · {combos.length} combo
          </p>
        </div>
      </section>
    </div>
  );
}
