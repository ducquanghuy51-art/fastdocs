import { AppApiError, handleApiError, jsonOk } from "@/lib/api/response";
import { requireDeviceSession } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";
import { applyLazyExpiration } from "@/lib/services/order-service";

export const dynamic = "force-dynamic";

/**
 * Poll lightweight order status (triggers Lazy Expiration if pending > 24h)
 * Kiểm tra nhanh trạng thái đơn hàng (kích hoạt Lazy Expiration nếu quá 24h)
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const repo = createRepository();
    const { user } = await requireDeviceSession(repo);

    const raw = await repo.getOrderById(id);
    if (!raw) {
      throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy đơn hàng.");
    }
    if (raw.userId !== user.id && user.role !== "admin") {
      throw new AppApiError(403, "FORBIDDEN", "Bạn không có quyền xem đơn hàng này.");
    }

    const order = await applyLazyExpiration(repo, raw);

    return jsonOk({
      id: order.id,
      orderCode: order.orderCode,
      status: order.status,
      expiresAt: order.expiresAt,
      reportedPaidAt: order.reportedPaidAt,
      confirmedAt: order.confirmedAt,
      rejectedAt: order.rejectedAt,
      rejectionReason: order.rejectionReason,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
