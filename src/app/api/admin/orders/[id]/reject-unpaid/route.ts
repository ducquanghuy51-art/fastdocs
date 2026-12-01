import { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, jsonOk } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";
import { rejectOrderUnpaid } from "@/lib/services/order-service";

export const dynamic = "force-dynamic";

const rejectSchema = z
  .object({
    reason: z.string().trim().max(200, "Lý do tối đa 200 ký tự.").optional(),
  })
  .optional();

/**
 * Admin rejects reported_paid order when bank transfer has not arrived
 * Admin đánh dấu đơn chưa thấy tiền (sách vẫn khóa nguyên, tính vào bộ đếm 24h)
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const rawBody = await request.text();
    const parsedJson = rawBody ? JSON.parse(rawBody) : undefined;
    const body = rejectSchema.parse(parsedJson);

    const repo = createRepository();
    await requireAdmin(repo);

    const order = await rejectOrderUnpaid({
      repo,
      orderId: id,
      reason: body?.reason,
    });

    return jsonOk({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
