import { NextResponse } from "next/server";
import { AppApiError, handleApiError } from "@/lib/api/response";
import { requireDeviceSession } from "@/lib/auth/guards";
import { formatVnd } from "@/lib/catalog/catalog-helpers";
import { createRepository } from "@/lib/repositories/local-json-repository";
import { buildVietQrUrl, getVietQrConfig } from "@/lib/vietqr/vietqr";

export const dynamic = "force-dynamic";

/**
 * Proxy VietQR PNG download with Content-Disposition: attachment (avoids browser CORS issues)
 * Proxy tải ảnh VietQR từ server kèm Content-Disposition: attachment
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const repo = createRepository();
    const { user } = await requireDeviceSession(repo);

    const order = await repo.getOrderById(id);
    if (!order) {
      throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy đơn hàng.");
    }
    if (order.userId !== user.id && user.role !== "admin") {
      throw new AppApiError(403, "FORBIDDEN", "Bạn không có quyền tải mã QR của đơn này.");
    }

    const qrUrl = buildVietQrUrl({
      amountVnd: order.amountVnd,
      orderCode: order.orderCode,
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const upstream = await fetch(qrUrl, { signal: controller.signal });
      if (upstream.ok) {
        const buf = await upstream.arrayBuffer();
        return new NextResponse(buf, {
          status: 200,
          headers: {
            "Content-Type": upstream.headers.get("Content-Type") || "image/png",
            "Content-Disposition": `attachment; filename="VietQR-${order.orderCode}.png"`,
            "Cache-Control": "private, no-store",
          },
        });
      }
    } catch {
      // Fallback to clean local transfer card SVG when offline / Dự phòng SVG khi offline
    } finally {
      clearTimeout(timer);
    }

    const cfg = getVietQrConfig();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="320" viewBox="0 0 520 320">
      <rect width="520" height="320" fill="#F7F5EF" stroke="#DFDAD0" stroke-width="2"/>
      <text x="32" y="48" font-family="sans-serif" font-size="14" font-weight="700" fill="#9F2B20">THÔNG TIN CHUYỂN KHOẢN VIETQR</text>
      <text x="32" y="92" font-family="sans-serif" font-size="18" font-weight="700" fill="#111318">Ngân hàng: ${cfg.bankId}</text>
      <text x="32" y="130" font-family="monospace" font-size="20" font-weight="700" fill="#111318">STK: ${cfg.accountNo}</text>
      <text x="32" y="168" font-family="sans-serif" font-size="16" fill="#525866">Chủ TK: ${cfg.accountName}</text>
      <text x="32" y="212" font-family="sans-serif" font-size="22" font-weight="700" fill="#9F2B20">Số tiền: ${formatVnd(order.amountVnd)}</text>
      <text x="32" y="252" font-family="monospace" font-size="22" font-weight="700" fill="#1E40AF">Nội dung: ${order.orderCode}</text>
    </svg>`;

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Content-Disposition": `attachment; filename="VietQR-${order.orderCode}.svg"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
