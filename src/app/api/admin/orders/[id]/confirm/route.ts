import { handleApiError, jsonOk } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";
import { confirmOrderAndGrantAccess } from "@/lib/services/order-service";

export const dynamic = "force-dynamic";

/**
 * Admin confirms bank transfer and grants/extends book access (atomic + idempotent)
 * Admin duyệt đơn và mở khóa / cộng dồn thời hạn sách (nguyên tử & idempotent)
 */
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const repo = createRepository();
    const { user: admin } = await requireAdmin(repo);

    const result = await confirmOrderAndGrantAccess({
      repo,
      orderId: id,
      actorId: admin.id,
    });

    return jsonOk(result);
  } catch (err) {
    return handleApiError(err);
  }
}
