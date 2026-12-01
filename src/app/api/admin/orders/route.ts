import { NextRequest } from "next/server";
import { handleApiError, jsonOk } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

/**
 * List orders for Admin dashboard with status & search query filtering
 * Lấy danh sách đơn hàng cho Admin kèm bộ lọc trạng thái và từ khóa
 */
export async function GET(request: NextRequest) {
  try {
    const repo = createRepository();
    await requireAdmin(repo);

    const url = new URL(request.url);
    const statusFilter = url.searchParams.get("status")?.trim() || "";
    const query = url.searchParams.get("q")?.trim().toLowerCase() || "";

    const [orders, profiles] = await Promise.all([
      repo.listAllOrders(),
      repo.listAllProfiles(),
    ]);
    const profileMap = new Map(profiles.map((p) => [p.id, p]));

    const enriched = orders
      .map((order) => {
        const owner = profileMap.get(order.userId);
        return {
          ...order,
          userEmail: owner?.email ?? "unknown@fastdocs.vn",
          userFullName: owner?.fullName ?? null,
        };
      })
      .filter((item) => {
        if (statusFilter && statusFilter !== "all" && item.status !== statusFilter) {
          return false;
        }
        if (query) {
          const hay = [
            item.orderCode,
            item.userEmail,
            item.userFullName ?? "",
            item.snapshotTitle,
            item.reportNote ?? "",
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });

    return jsonOk({ orders: enriched });
  } catch (err) {
    return handleApiError(err);
  }
}
