import { formatVnd } from "@/lib/catalog/catalog-helpers";

export interface TelegramOrderPayload {
  orderId: string;
  orderCode: string;
  amountVnd: number;
  productTitle: string;
  planLabel: string;
  userEmail: string;
  note?: string | null;
}

/**
 * Fault-tolerant one-way Telegram Bot notification (3s timeout, never throws)
 * Thông báo Telegram Bot một chiều chịu lỗi (timeout 3 giây, không làm hỏng luồng báo CK)
 */
export async function notifyAdminOrderReported(
  payload: TelegramOrderPayload,
  fetchImpl: typeof fetch = fetch
): Promise<{ sent: boolean; reason?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!token || !chatId) {
    return { sent: false, reason: "missing_config" };
  }

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  const lines = [
    "[FastDocs] Khách báo đã chuyển khoản",
    `Mã đơn: ${payload.orderCode}`,
    `Số tiền: ${formatVnd(payload.amountVnd)}`,
    `Sản phẩm: ${payload.productTitle} (${payload.planLabel})`,
    `Học viên: ${payload.userEmail}`,
    ...(payload.note ? [`Ghi chú: ${payload.note}`] : []),
    `Duyệt nhanh: ${appUrl}/admin/orders?highlight=${payload.orderId}`,
  ];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetchImpl(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
        }),
        signal: controller.signal,
      }
    );

    if (!res.ok) {
      console.warn(`[TELEGRAM_WARN] HTTP ${res.status} when notifying order ${payload.orderCode}`);
      return { sent: false, reason: `http_${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.warn("[TELEGRAM_WARN] Failed to notify admin:", err);
    return { sent: false, reason: "network_or_timeout" };
  } finally {
    clearTimeout(timer);
  }
}
