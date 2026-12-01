import { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, jsonOk } from "@/lib/api/response";
import { requireDeviceSession } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";
import { createOrderForPlan } from "@/lib/services/order-service";
import { buildVietQrUrl } from "@/lib/vietqr/vietqr";

export const dynamic = "force-dynamic";

const createOrderSchema = z.object({
  planId: z.string().trim().min(1, "Thiếu mã gói thời hạn."),
});

/**
 * Create a new VietQR order (enforces Lazy Expiration & 2-pending-order limit)
 * Tạo đơn hàng VietQR mới (kiểm tra giới hạn tối đa 2 đơn chờ)
 */
export async function POST(request: NextRequest) {
  try {
    const repo = createRepository();
    const { user } = await requireDeviceSession(repo);
    const body = createOrderSchema.parse(await request.json());

    const order = await createOrderForPlan({
      repo,
      user,
      planId: body.planId,
    });

    const vietqrUrl = buildVietQrUrl({
      amountVnd: order.amountVnd,
      orderCode: order.orderCode,
    });

    return jsonOk({ order, vietqrUrl }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
