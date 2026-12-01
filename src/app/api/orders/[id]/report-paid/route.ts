import { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, jsonOk } from "@/lib/api/response";
import { requireDeviceSession } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";
import { reportOrderPaid } from "@/lib/services/order-service";

export const dynamic = "force-dynamic";

const reportPaidSchema = z
  .object({
    note: z.string().trim().max(200, "Ghi chú tối đa 200 ký tự.").optional(),
  })
  .optional();

/**
 * Report that bank transfer was completed (enforces 3 anti-fraud barriers)
 * Khách báo đã chuyển khoản (thực thi đủ 3 hàng rào chống báo giả)
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const rawBody = await request.text();
    const parsedJson = rawBody ? JSON.parse(rawBody) : undefined;
    const body = reportPaidSchema.parse(parsedJson);

    const repo = createRepository();
    const { user } = await requireDeviceSession(repo);

    const order = await reportOrderPaid({
      repo,
      user,
      orderId: id,
      note: body?.note,
    });

    return jsonOk({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
