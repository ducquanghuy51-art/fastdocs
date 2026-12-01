import crypto from "node:crypto";
import { AppApiError } from "@/lib/api/response";
import { notifyAdminOrderReported } from "@/lib/notifications/telegram";
import type {
  AppRepository,
  OrderRecord,
  ProfileRecord,
} from "@/lib/repositories/types";

// Exclude visually ambiguous characters (0/O, 1/I/L)
// Loại bỏ các ký tự dễ nhìn nhầm (0/O, 1/I/L) khi đối chiếu sao kê trên điện thoại
export const ORDER_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const MAX_PENDING_ORDERS = 2;
export const MAX_REJECTED_BEFORE_COOLDOWN = 3;
export const ORDER_EXPIRATION_MS = 24 * 60 * 60 * 1000;
export const COOLDOWN_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * Generate unambiguous order code: FD + 6 characters
 * Sinh mã đơn hàng chuẩn FDxxxxxx không chứa ký tự dễ nhầm
 */
export function generateOrderCode(): string {
  const bytes = crypto.randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += ORDER_CODE_ALPHABET[bytes[i] % ORDER_CODE_ALPHABET.length];
  }
  return `FD${suffix}`;
}

async function generateUniqueOrderCode(repo: AppRepository): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = generateOrderCode();
    const existing = await repo.getOrderByCode(code);
    if (!existing) return code;
  }
  throw new AppApiError(
    500,
    "INTERNAL_ERROR",
    "Không thể khởi tạo mã đơn hàng duy nhất. Vui lòng thử lại."
  );
}

/**
 * Lazy expiration for a single pending order (24 hours)
 * Hết hạn lười (Lazy Expiration) 24 giờ cho đơn đang chờ thanh toán
 */
export async function applyLazyExpiration(
  repo: AppRepository,
  order: OrderRecord,
  now: Date = new Date()
): Promise<OrderRecord> {
  if (order.status === "pending" && Date.parse(order.expiresAt) <= now.getTime()) {
    const updated = await repo.updateOrder(order.id, { status: "expired" });
    return updated ?? { ...order, status: "expired" };
  }
  return order;
}

/**
 * Create a new VietQR order after running lazy expiration & 2-pending-order limit check
 * Tạo đơn hàng mới sau khi chạy Lazy Expiration và kiểm tra giới hạn 2 đơn chờ
 */
export async function createOrderForPlan(params: {
  repo: AppRepository;
  user: ProfileRecord;
  planId: string;
  now?: Date;
}): Promise<OrderRecord> {
  const { repo, user, planId, now = new Date() } = params;
  const nowIso = now.toISOString();

  await repo.expireStaleOrdersForUser(user.id, nowIso);

  const userOrders = await repo.listOrdersByUser(user.id);
  const activePendingCount = userOrders.filter(
    (o) => o.status === "pending" || o.status === "reported_paid"
  ).length;

  if (activePendingCount >= MAX_PENDING_ORDERS) {
    throw new AppApiError(
      403,
      "ORDER_LIMIT_REACHED",
      "Bạn đang có 2 đơn hàng chờ xử lý. Vui lòng hoàn tất hoặc hủy bớt đơn cũ trước khi tạo đơn mới."
    );
  }

  const plan = await repo.getPricingPlanById(planId);
  if (!plan || !plan.isActive) {
    throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy gói thời hạn đang mở bán.");
  }

  let targetType: "book" | "combo";
  let snapshotTitle: string;

  if (plan.bookId) {
    const book = await repo.getBookById(plan.bookId);
    if (!book || book.status !== "published") {
      throw new AppApiError(
        409,
        "INVALID_STATE_TRANSITION",
        "Cuốn sách này hiện chưa mở bán."
      );
    }
    targetType = "book";
    snapshotTitle = book.title;
  } else if (plan.comboId) {
    const combo = await repo.getComboById(plan.comboId);
    if (!combo || combo.status !== "published") {
      throw new AppApiError(
        409,
        "INVALID_STATE_TRANSITION",
        "Gói Combo này hiện chưa mở bán."
      );
    }
    targetType = "combo";
    snapshotTitle = combo.title;
  } else {
    throw new AppApiError(404, "NOT_FOUND", "Gói giá không hợp lệ.");
  }

  const orderCode = await generateUniqueOrderCode(repo);
  const expiresAt = new Date(now.getTime() + ORDER_EXPIRATION_MS).toISOString();

  const order: OrderRecord = {
    id: crypto.randomUUID(),
    orderCode,
    userId: user.id,
    pricingPlanId: plan.id,
    targetType,
    bookId: plan.bookId,
    comboId: plan.comboId,
    snapshotTitle,
    snapshotPlanLabel: plan.label,
    snapshotDurationDays: plan.durationDays,
    amountVnd: plan.priceVnd,
    status: "pending",
    reportedPaidAt: null,
    reportNote: null,
    confirmedAt: null,
    confirmedBy: null,
    rejectedAt: null,
    rejectionReason: null,
    expiresAt,
    createdAt: nowIso,
  };

  return repo.createOrder(order);
}

/**
 * Customer reports bank transfer completed (enforces 3 anti-fraud barriers + fault-tolerant Telegram)
 * Khách báo đã chuyển khoản (thực thi 3 hàng rào chống báo giả + Telegram chịu lỗi)
 */
export async function reportOrderPaid(params: {
  repo: AppRepository;
  user: ProfileRecord;
  orderId: string;
  note?: string;
  now?: Date;
  telegramNotifier?: typeof notifyAdminOrderReported;
}): Promise<OrderRecord> {
  const {
    repo,
    user,
    orderId,
    note,
    now = new Date(),
    telegramNotifier = notifyAdminOrderReported,
  } = params;
  const nowIso = now.toISOString();

  const rawOrder = await repo.getOrderById(orderId);
  if (!rawOrder) {
    throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy đơn hàng.");
  }
  if (rawOrder.userId !== user.id) {
    throw new AppApiError(403, "FORBIDDEN", "Bạn không có quyền thao tác đơn hàng này.");
  }

  // Barrier 3: Check 24h cooldown from >= 3 rejected_unpaid in last 24h
  const sinceIso = new Date(now.getTime() - COOLDOWN_WINDOW_MS).toISOString();
  const rejectedCount24h = await repo.countRejectedOrdersSince(user.id, sinceIso);
  if (rejectedCount24h >= MAX_REJECTED_BEFORE_COOLDOWN) {
    throw new AppApiError(
      403,
      "REPORT_COOLDOWN",
      "Chức năng tự báo chuyển khoản tạm khóa 24 giờ do có nhiều lần báo chưa thấy tiền. Vui lòng nhắn Zalo hoặc Fanpage kèm ảnh biên lai để được hỗ trợ."
    );
  }

  // Run Lazy Expiration before checking status
  const order = await applyLazyExpiration(repo, rawOrder, now);

  // Barrier 2: Must be pending & not expired (1 report per order)
  if (order.status !== "pending") {
    const message =
      order.status === "expired"
        ? "Đơn hàng đã hết hạn sau 24 giờ. Vui lòng tạo đơn mới."
        : order.status === "reported_paid"
        ? "Đơn hàng này đã được báo chuyển khoản và đang chờ duyệt."
        : "Không thể báo chuyển khoản cho đơn hàng ở trạng thái hiện tại.";
    throw new AppApiError(409, "INVALID_STATE_TRANSITION", message);
  }

  const cleanNote = note?.trim() ? note.trim().slice(0, 200) : null;
  const updated = await repo.updateOrder(order.id, {
    status: "reported_paid",
    reportedPaidAt: nowIso,
    reportNote: cleanNote,
  });

  const finalOrder = updated!;
  await telegramNotifier({
    orderId: finalOrder.id,
    orderCode: finalOrder.orderCode,
    amountVnd: finalOrder.amountVnd,
    productTitle: finalOrder.snapshotTitle,
    planLabel: finalOrder.snapshotPlanLabel,
    userEmail: user.email,
    note: cleanNote,
  });

  return finalOrder;
}

/**
 * Cancel an order (customer can cancel only 'pending'; admin can cancel 'pending' or 'reported_paid')
 * Hủy đơn hàng (học viên chỉ hủy đơn pending; Admin hủy được pending hoặc reported_paid)
 */
export async function cancelOrder(params: {
  repo: AppRepository;
  orderId: string;
  actorId: string;
  isAdmin: boolean;
  now?: Date;
}): Promise<OrderRecord> {
  const { repo, orderId, actorId, isAdmin, now = new Date() } = params;
  const rawOrder = await repo.getOrderById(orderId);
  if (!rawOrder) {
    throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy đơn hàng.");
  }
  if (!isAdmin && rawOrder.userId !== actorId) {
    throw new AppApiError(403, "FORBIDDEN", "Bạn không có quyền hủy đơn hàng này.");
  }

  const order = await applyLazyExpiration(repo, rawOrder, now);
  const allowedStatuses = isAdmin ? ["pending", "reported_paid"] : ["pending"];
  if (!allowedStatuses.includes(order.status)) {
    throw new AppApiError(
      409,
      "INVALID_STATE_TRANSITION",
      "Chỉ có thể hủy đơn hàng đang ở trạng thái chờ."
    );
  }

  return (await repo.updateOrder(order.id, { status: "cancelled" }))!;
}

/**
 * Admin marks reported_paid order as rejected_unpaid (books remain locked)
 * Admin từ chối đơn chưa thấy tiền (sách vẫn khóa nguyên, tăng bộ đếm 24h)
 */
export async function rejectOrderUnpaid(params: {
  repo: AppRepository;
  orderId: string;
  reason?: string;
  now?: Date;
}): Promise<OrderRecord> {
  const { repo, orderId, reason, now = new Date() } = params;
  const order = await repo.getOrderById(orderId);
  if (!order) {
    throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy đơn hàng.");
  }
  if (order.status !== "reported_paid") {
    throw new AppApiError(
      409,
      "INVALID_STATE_TRANSITION",
      "Chỉ từ chối được đơn hàng đang ở trạng thái chờ duyệt (reported_paid)."
    );
  }

  const updated = await repo.updateOrder(order.id, {
    status: "rejected_unpaid",
    rejectedAt: now.toISOString(),
    rejectionReason:
      reason?.trim() || "Chưa ghi nhận giao dịch chuyển khoản trên tài khoản ngân hàng.",
  });
  return updated!;
}

/**
 * Atomic + Idempotent core confirmation function (shared by Admin UI & future v2 webhooks)
 * Hàm lõi duyệt đơn nguyên tử & idempotent dùng chung cho Admin và Webhook v2
 */
export async function confirmOrderAndGrantAccess(params: {
  repo: AppRepository;
  orderId: string;
  actorId: string | null;
  now?: Date;
}) {
  const { repo, orderId, actorId, now = new Date() } = params;
  return repo.confirmOrderAtomic({
    orderId,
    actorId,
    nowIso: now.toISOString(),
  });
}
