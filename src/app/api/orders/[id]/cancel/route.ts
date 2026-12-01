import { handleApiError, jsonOk } from "@/lib/api/response";
import { requireDeviceSession } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";
import { cancelOrder } from "@/lib/services/order-service";

export const dynamic = "force-dynamic";

/**
 * Student cancels a pending order to free up the 2-pending-order limit
 * Học viên tự hủy đơn đang pending để giải phóng hạn mức 2 đơn chờ
 */
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const repo = createRepository();
    const { user } = await requireDeviceSession(repo);

    const order = await cancelOrder({
      repo,
      orderId: id,
      actorId: user.id,
      isAdmin: false,
    });

    return jsonOk({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
