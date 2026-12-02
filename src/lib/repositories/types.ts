/**
 * Domain types & AppRepository interface (shared by LocalJsonRepository & SupabaseRepository)
 * Kiểu dữ liệu miền và giao diện AppRepository dùng chung cho Mock & Production
 */

export type UserRole = "user" | "admin";
export type ProductStatus = "draft" | "coming_soon" | "published" | "archived";
export type OrderStatus =
  | "pending"
  | "reported_paid"
  | "confirmed"
  | "rejected_unpaid"
  | "cancelled"
  | "expired";

export interface ProfileRecord {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  reportCooldownUntil: string | null;
  createdAt: string;
}

export interface SeriesRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  accentHex: string;
  sortOrder: number;
}

export interface BookRecord {
  id: string;
  seriesId: string;
  slug: string;
  title: string;
  subtitle: string | null;
  author: string;
  coverUrl: string;
  status: ProductStatus;
  mdxVersion: string;
  summary: string | null;
  sortOrder: number;
}

export interface ComboRecord {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  coverUrl: string | null;
  status: ProductStatus;
  bookIds: string[];
  sortOrder: number;
}

export interface PricingPlanRecord {
  id: string;
  bookId: string | null;
  comboId: string | null;
  label: string;
  durationDays: number | null; // null = Lifetime / Trọn đời
  priceVnd: number;
  isRecommended: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  userId: string;
  pricingPlanId: string;
  targetType: "book" | "combo";
  bookId: string | null;
  comboId: string | null;
  snapshotTitle: string;
  snapshotPlanLabel: string;
  snapshotDurationDays: number | null;
  amountVnd: number;
  status: OrderStatus;
  reportedPaidAt: string | null;
  reportNote?: string | null;
  confirmedAt: string | null;
  confirmedBy: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  expiresAt: string;
  createdAt: string;
}

export interface EntitlementRecord {
  id: string;
  userId: string;
  bookId: string;
  expiresAt: string | null; // null = Lifetime / Trọn đời
  revokedAt: string | null;
  sourceOrderId: string | null;
  updatedAt: string;
}

export interface ActiveSessionRecord {
  id: string;
  userId: string;
  deviceTokenHash: string;
  deviceLabel: string | null;
  userAgent: string | null;
  lastSeenAt: string;
  revokedAt: string | null;
  createdAt: string;
}

export type EntitlementLogAction =
  | "grant"
  | "extend"
  | "upgrade_lifetime"
  | "revoke"
  | "restore";

export interface EntitlementLogRecord {
  id: string;
  entitlementId: string;
  userId: string;
  bookId: string;
  orderId: string | null;
  actorId: string | null;
  action: EntitlementLogAction;
  previousExpiresAt: string | null;
  newExpiresAt: string | null;
  note: string | null;
  createdAt: string;
}

export interface ReadingProgressRecord {
  userId: string;
  bookId: string;
  lastLessonSlug: string;
  completedLessons: string[];
  percentComplete: number;
  updatedAt: string;
}

export interface LocalDbSchema {
  profiles: ProfileRecord[];
  series: SeriesRecord[];
  books: BookRecord[];
  combos: ComboRecord[];
  pricingPlans: PricingPlanRecord[];
  orders: OrderRecord[];
  entitlements: EntitlementRecord[];
  entitlementLogs?: EntitlementLogRecord[];
  activeSessions?: ActiveSessionRecord[];
  readingProgress?: ReadingProgressRecord[];
}

export interface AppRepository {
  listSeries(): Promise<SeriesRecord[]>;
  listBooks(options?: { includeDraft?: boolean }): Promise<BookRecord[]>;
  getBookById(id: string): Promise<BookRecord | null>;
  getBookBySlug(slug: string): Promise<BookRecord | null>;
  listCombos(options?: { includeDraft?: boolean }): Promise<ComboRecord[]>;
  getComboById(id: string): Promise<ComboRecord | null>;
  getComboBySlug(slug: string): Promise<ComboRecord | null>;
  listPricingPlansForBook(bookId: string): Promise<PricingPlanRecord[]>;
  listPricingPlansForCombo(comboId: string): Promise<PricingPlanRecord[]>;
  getPricingPlanById(id: string): Promise<PricingPlanRecord | null>;
  listOrdersByUser(userId: string): Promise<OrderRecord[]>;
  listAllOrders(): Promise<OrderRecord[]>;
  getOrderById(id: string): Promise<OrderRecord | null>;
  getOrderByCode(orderCode: string): Promise<OrderRecord | null>;
  createOrder(order: OrderRecord): Promise<OrderRecord>;
  updateOrder(orderId: string, patch: Partial<OrderRecord>): Promise<OrderRecord | null>;
  expireStaleOrdersForUser(userId: string, nowIso: string): Promise<number>;
  countRejectedOrdersSince(userId: string, sinceIso: string): Promise<number>;
  getProfileByEmail(email: string): Promise<ProfileRecord | null>;
  getProfileById(id: string): Promise<ProfileRecord | null>;
  listAllProfiles(): Promise<ProfileRecord[]>;
  upsertProfile(input: {
    id: string;
    email: string;
    fullName?: string | null;
    role?: UserRole;
  }): Promise<ProfileRecord>;
  listEntitlementsByUser(
    userId: string,
    options?: { includeRevoked?: boolean }
  ): Promise<EntitlementRecord[]>;
  listEntitlementLogsByUser(userId: string): Promise<EntitlementLogRecord[]>;
  confirmOrderAtomic(params: {
    orderId: string;
    actorId: string | null;
    nowIso: string;
  }): Promise<{
    order: OrderRecord;
    alreadyConfirmed: boolean;
    grantedBookIds: string[];
  }>;
  adjustEntitlementManual(params: {
    userId: string;
    bookId: string;
    actorId: string;
    action: "extend" | "upgrade_lifetime" | "revoke";
    days?: number;
    note?: string;
    nowIso: string;
  }): Promise<EntitlementRecord>;
  upsertBookAdmin(input: {
    id?: string;
    seriesId: string;
    slug: string;
    title: string;
    subtitle?: string | null;
    author?: string;
    coverUrl?: string;
    status: ProductStatus;
    mdxVersion?: string;
    summary?: string | null;
    sortOrder?: number;
  }): Promise<BookRecord>;
  upsertComboAdmin(input: {
    id?: string;
    slug: string;
    title: string;
    description?: string | null;
    status: ProductStatus;
    bookIds: string[];
    sortOrder?: number;
  }): Promise<ComboRecord>;
  listActiveSessionsByUser(userId: string): Promise<ActiveSessionRecord[]>;
  getSessionByTokenHash(deviceTokenHash: string): Promise<ActiveSessionRecord | null>;
  getSessionById(sessionId: string): Promise<ActiveSessionRecord | null>;
  createActiveSession(input: {
    id?: string;
    userId: string;
    deviceTokenHash: string;
    deviceLabel: string | null;
    userAgent: string | null;
    lastSeenAt: string;
    createdAt: string;
  }): Promise<ActiveSessionRecord>;
  touchActiveSession(sessionId: string, lastSeenAt: string): Promise<void>;
  revokeActiveSession(sessionId: string, revokedAt: string): Promise<void>;
  revokeOldestSessionsOverLimit(
    userId: string,
    maxDevices: number,
    revokedAt: string
  ): Promise<string[]>;
  getReadingProgress(
    userId: string,
    bookId: string
  ): Promise<ReadingProgressRecord | null>;
  saveReadingProgress(input: {
    userId: string;
    bookId: string;
    lastLessonSlug: string;
    percentComplete: number;
    markCompleted?: boolean;
    nowIso: string;
  }): Promise<ReadingProgressRecord>;
  /**
   * Ghi hoặc BỎ dấu "đã học" của một bài (nút "Đánh dấu đã học" của mdx-books). Không đụng dấu của sách hay người khác.
   * Ghi hai lần liên tiếp không làm trùng bài trong danh sách.
   */
  setLessonCompleted(input: {
    userId: string;
    bookId: string;
    lessonSlug: string;
    completed: boolean;
    nowIso: string;
  }): Promise<ReadingProgressRecord>;
  seed(data: LocalDbSchema): Promise<void>;
}
