import { handleApiError, jsonOk } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";
import { cancelOrder } from "@/lib/services/order-service";

export const dynamic = "force-dynamic";

/**
 * Admin cancels pending or reported_paid order
 * Admin hủy đơn đang chờ thanh toán hoặc chờ duyệt
 */
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const repo = createRepository();
    const { user: admin } = await requireAdmin(repo);

    const order = await cancelOrder({
      repo,
      orderId: id,
      actorId: admin.id,
      isAdmin: true,
    });

    return jsonOk({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
