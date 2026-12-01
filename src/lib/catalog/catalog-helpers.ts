import type {
  BookRecord,
  EntitlementRecord,
  OrderStatus,
  PricingPlanRecord,
} from "@/lib/repositories/types";

/**
 * Format integer VND amount cleanly for Vietnamese UI (e.g. "299.000 đ")
 * Định dạng tiền Việt Nam đồng gọn gàng (vd: "299.000 đ")
 */
export function formatVnd(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  const formatted = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${formatted} đ`;
}

export interface BookFilterInput {
  seriesId?: string;
  status?: "published" | "coming_soon";
  q?: string;
}

/**
 * Filter public catalog books (always excludes draft/archived)
 * Lọc danh sách sách công khai (luôn loại bỏ draft và archived)
 */
export function filterBooks(
  books: BookRecord[],
  filters: BookFilterInput
): BookRecord[] {
  const query = filters.q?.trim().toLowerCase() ?? "";

  return books.filter((book) => {
    if (book.status !== "published" && book.status !== "coming_soon") {
      return false;
    }
    if (filters.seriesId && book.seriesId !== filters.seriesId) {
      return false;
    }
    if (filters.status && book.status !== filters.status) {
      return false;
    }
    if (query) {
      const haystack = [book.title, book.subtitle ?? "", book.summary ?? "", book.author]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Return lowest active plan price or null if no active plans exist
 * Lấy mức giá thấp nhất trong các gói đang mở bán
 */
export function getLowestPlanPrice(plans: PricingPlanRecord[]): number | null {
  const active = plans.filter((p) => p.isActive);
  if (active.length === 0) return null;
  return active.reduce((min, p) => (p.priceVnd < min ? p.priceVnd : min), active[0].priceVnd);
}

export type EntitlementState = "lifetime" | "active" | "expiring_soon" | "expired";

export interface EntitlementEvaluation {
  state: EntitlementState;
  daysRemaining: number | null;
  label: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Evaluate book entitlement status and remaining days (<= 7 days is expiring_soon)
 * Đánh giá trạng thái quyền đọc sách và số ngày còn lại (<= 7 ngày là sắp hết hạn)
 */
export function evaluateEntitlementStatus(
  entitlement: Pick<EntitlementRecord, "expiresAt" | "revokedAt">,
  now: Date = new Date()
): EntitlementEvaluation {
  if (entitlement.revokedAt !== null) {
    return {
      state: "expired",
      daysRemaining: 0,
      label: "Đã thu hồi quyền đọc",
    };
  }

  if (entitlement.expiresAt === null) {
    return {
      state: "lifetime",
      daysRemaining: null,
      label: "Sở hữu trọn đời",
    };
  }

  const diffMs = Date.parse(entitlement.expiresAt) - now.getTime();
  if (!Number.isFinite(diffMs) || diffMs <= 0) {
    return {
      state: "expired",
      daysRemaining: 0,
      label: "Đã hết hạn",
    };
  }

  const daysRemaining = Math.ceil(diffMs / MS_PER_DAY);
  if (daysRemaining <= 7) {
    return {
      state: "expiring_soon",
      daysRemaining,
      label: `Còn ${daysRemaining} ngày`,
    };
  }

  return {
    state: "active",
    daysRemaining,
    label: `Còn ${daysRemaining} ngày`,
  };
}

/**
 * Compute combo savings against total individual book prices
 * Tính số tiền và tỷ lệ phần trăm tiết kiệm khi mua Combo so với mua lẻ
 */
export function calculateComboSavings(
  comboPriceVnd: number,
  individualPrices: number[]
): {
  totalIndividualVnd: number;
  savingsVnd: number;
  savingsPercent: number;
} {
  const totalIndividualVnd = individualPrices.reduce((sum, p) => sum + Math.max(0, p), 0);
  const savingsVnd = Math.max(0, totalIndividualVnd - comboPriceVnd);
  const savingsPercent =
    totalIndividualVnd > 0 ? Math.round((savingsVnd / totalIndividualVnd) * 100) : 0;

  return {
    totalIndividualVnd,
    savingsVnd,
    savingsPercent,
  };
}

export function getOrderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case "pending":
      return "Chờ thanh toán";
    case "reported_paid":
      return "Chờ duyệt";
    case "confirmed":
      return "Đã kích hoạt";
    case "rejected_unpaid":
      return "Chưa thấy tiền";
    case "cancelled":
      return "Đã hủy";
    case "expired":
      return "Hết hạn 24h";
  }
}
