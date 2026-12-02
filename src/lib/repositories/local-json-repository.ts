import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { AppApiError } from "@/lib/api/response";
import { computeNewExpiresAt } from "@/lib/services/entitlement-math";
import { SupabaseRepository } from "./supabase-repository";
import type {
  ActiveSessionRecord,
  AppRepository,
  BookRecord,
  ComboRecord,
  EntitlementLogAction,
  EntitlementLogRecord,
  EntitlementRecord,
  LocalDbSchema,
  OrderRecord,
  PricingPlanRecord,
  ProductStatus,
  ProfileRecord,
  ReadingProgressRecord,
  SeriesRecord,
  UserRole,
} from "./types";

const EMPTY_DB: LocalDbSchema = {
  profiles: [],
  series: [],
  books: [],
  combos: [],
  pricingPlans: [],
  orders: [],
  entitlements: [],
  entitlementLogs: [],
  activeSessions: [],
  readingProgress: [],
};

/**
 * File-backed JSON repository with in-process mutex for local/mock mode
 * Kho lưu trữ JSON trên máy với hàng đợi tuần tự (in-process mutex) cho DATA_BACKEND=mock
 */
export class LocalJsonRepository implements AppRepository {
  private readonly dbPath: string;
  private mutex: Promise<void> = Promise.resolve();

  constructor(dbPath = path.join(process.cwd(), ".local-data", "db.json")) {
    this.dbPath = dbPath;
  }

  private async runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    let release!: () => void;
    const nextLock = new Promise<void>((resolve) => {
      release = resolve;
    });
    const prev = this.mutex;
    this.mutex = nextLock;
    await prev;
    try {
      return await fn();
    } finally {
      release();
    }
  }

  private async readDb(): Promise<LocalDbSchema> {
    try {
      const raw = await fs.readFile(this.dbPath, "utf8");
      const parsed = JSON.parse(raw) as LocalDbSchema;
      return {
        ...EMPTY_DB,
        ...parsed,
        entitlementLogs: parsed.entitlementLogs ?? [],
        activeSessions: parsed.activeSessions ?? [],
        readingProgress: parsed.readingProgress ?? [],
      };
    } catch (err) {
      const nodeErr = err as NodeJS.ErrnoException;
      if (nodeErr.code === "ENOENT") {
        return structuredClone(EMPTY_DB);
      }
      throw err;
    }
  }

  private async writeDb(data: LocalDbSchema): Promise<void> {
    const dir = path.dirname(this.dbPath);
    await fs.mkdir(dir, { recursive: true });
    const tmpPath = `${this.dbPath}.tmp-${process.pid}-${Date.now()}`;
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmpPath, this.dbPath);
  }

  async seed(data: LocalDbSchema): Promise<void> {
    await this.runExclusive(async () => {
      await this.writeDb(data);
    });
  }

  async listSeries(): Promise<SeriesRecord[]> {
    const db = await this.readDb();
    return [...db.series].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async listBooks(options?: { includeDraft?: boolean }): Promise<BookRecord[]> {
    const db = await this.readDb();
    const filtered = options?.includeDraft
      ? db.books
      : db.books.filter((b) => b.status === "published" || b.status === "coming_soon");
    return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async getBookById(id: string): Promise<BookRecord | null> {
    const db = await this.readDb();
    return db.books.find((b) => b.id === id) ?? null;
  }

  async getBookBySlug(slug: string): Promise<BookRecord | null> {
    const db = await this.readDb();
    return db.books.find((b) => b.slug === slug) ?? null;
  }

  async listCombos(options?: { includeDraft?: boolean }): Promise<ComboRecord[]> {
    const db = await this.readDb();
    const filtered = options?.includeDraft
      ? db.combos
      : db.combos.filter((c) => c.status === "published" || c.status === "coming_soon");
    return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async getComboById(id: string): Promise<ComboRecord | null> {
    const db = await this.readDb();
    return db.combos.find((c) => c.id === id) ?? null;
  }

  async getComboBySlug(slug: string): Promise<ComboRecord | null> {
    const db = await this.readDb();
    return db.combos.find((c) => c.slug === slug) ?? null;
  }

  async listPricingPlansForBook(bookId: string): Promise<PricingPlanRecord[]> {
    const db = await this.readDb();
    return db.pricingPlans
      .filter((p) => p.bookId === bookId && p.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async listPricingPlansForCombo(comboId: string): Promise<PricingPlanRecord[]> {
    const db = await this.readDb();
    return db.pricingPlans
      .filter((p) => p.comboId === comboId && p.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async getPricingPlanById(id: string): Promise<PricingPlanRecord | null> {
    const db = await this.readDb();
    return db.pricingPlans.find((p) => p.id === id) ?? null;
  }

  async listOrdersByUser(userId: string): Promise<OrderRecord[]> {
    const db = await this.readDb();
    return db.orders
      .filter((o) => o.userId === userId)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }

  async listAllOrders(): Promise<OrderRecord[]> {
    const db = await this.readDb();
    return [...db.orders].sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );
  }

  async getOrderById(id: string): Promise<OrderRecord | null> {
    const db = await this.readDb();
    return db.orders.find((o) => o.id === id) ?? null;
  }

  async getOrderByCode(orderCode: string): Promise<OrderRecord | null> {
    const db = await this.readDb();
    const norm = orderCode.trim().toUpperCase();
    return db.orders.find((o) => o.orderCode.toUpperCase() === norm) ?? null;
  }

  async createOrder(order: OrderRecord): Promise<OrderRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      db.orders.push(order);
      await this.writeDb(db);
      return order;
    });
  }

  async updateOrder(
    orderId: string,
    patch: Partial<OrderRecord>
  ): Promise<OrderRecord | null> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = db.orders.findIndex((o) => o.id === orderId);
      if (idx < 0) return null;
      const updated = { ...db.orders[idx], ...patch };
      db.orders[idx] = updated;
      await this.writeDb(db);
      return updated;
    });
  }

  async expireStaleOrdersForUser(userId: string, nowIso: string): Promise<number> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const nowMs = Date.parse(nowIso);
      let changed = 0;
      for (const order of db.orders) {
        if (
          order.userId === userId &&
          order.status === "pending" &&
          Date.parse(order.expiresAt) <= nowMs
        ) {
          order.status = "expired";
          changed += 1;
        }
      }
      if (changed > 0) {
        await this.writeDb(db);
      }
      return changed;
    });
  }

  async countRejectedOrdersSince(userId: string, sinceIso: string): Promise<number> {
    const db = await this.readDb();
    const sinceMs = Date.parse(sinceIso);
    return db.orders.filter(
      (o) =>
        o.userId === userId &&
        o.status === "rejected_unpaid" &&
        o.rejectedAt !== null &&
        Date.parse(o.rejectedAt) >= sinceMs
    ).length;
  }

  async listAllProfiles(): Promise<ProfileRecord[]> {
    const db = await this.readDb();
    return [...db.profiles];
  }

  async getProfileByEmail(email: string): Promise<ProfileRecord | null> {
    const db = await this.readDb();
    const normalized = email.trim().toLowerCase();
    return db.profiles.find((p) => p.email.toLowerCase() === normalized) ?? null;
  }

  async getProfileById(id: string): Promise<ProfileRecord | null> {
    const db = await this.readDb();
    return db.profiles.find((p) => p.id === id) ?? null;
  }

  async upsertProfile(input: {
    id: string;
    email: string;
    fullName?: string | null;
    role?: UserRole;
  }): Promise<ProfileRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const normalizedEmail = input.email.trim().toLowerCase();
      const existingIdx = db.profiles.findIndex(
        (p) => p.id === input.id || p.email.toLowerCase() === normalizedEmail
      );

      if (existingIdx >= 0) {
        const existing = db.profiles[existingIdx];
        const updated: ProfileRecord = {
          ...existing,
          email: normalizedEmail,
          fullName: input.fullName !== undefined ? input.fullName : existing.fullName,
          role: input.role ?? existing.role,
        };
        db.profiles[existingIdx] = updated;
        await this.writeDb(db);
        return updated;
      }

      const created: ProfileRecord = {
        id: input.id,
        email: normalizedEmail,
        fullName: input.fullName ?? null,
        role: input.role ?? "user",
        reportCooldownUntil: null,
        createdAt: new Date().toISOString(),
      };
      db.profiles.push(created);
      await this.writeDb(db);
      return created;
    });
  }

  async listEntitlementsByUser(
    userId: string,
    options?: { includeRevoked?: boolean }
  ): Promise<EntitlementRecord[]> {
    const db = await this.readDb();
    return db.entitlements.filter(
      (e) => e.userId === userId && (options?.includeRevoked || e.revokedAt === null)
    );
  }

  async listEntitlementLogsByUser(userId: string): Promise<EntitlementLogRecord[]> {
    const db = await this.readDb();
    return (db.entitlementLogs ?? [])
      .filter((l) => l.userId === userId)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }

  async confirmOrderAtomic(params: {
    orderId: string;
    actorId: string | null;
    nowIso: string;
  }): Promise<{
    order: OrderRecord;
    alreadyConfirmed: boolean;
    grantedBookIds: string[];
  }> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const orderIdx = db.orders.findIndex((o) => o.id === params.orderId);
      if (orderIdx < 0) {
        throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy đơn hàng.");
      }

      const order = db.orders[orderIdx];
      if (order.status === "confirmed") {
        return { order, alreadyConfirmed: true, grantedBookIds: [] };
      }

      if (order.status !== "pending" && order.status !== "reported_paid") {
        throw new AppApiError(
          409,
          "INVALID_STATE_TRANSITION",
          `Không thể duyệt đơn đang ở trạng thái "${order.status}".`
        );
      }

      let targetBookIds: string[] = [];
      if (order.targetType === "book" && order.bookId) {
        targetBookIds = [order.bookId];
      } else if (order.targetType === "combo" && order.comboId) {
        const combo = db.combos.find((c) => c.id === order.comboId);
        if (!combo) {
          throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy Combo của đơn hàng.");
        }
        targetBookIds = [...combo.bookIds];
      }

      const logs = db.entitlementLogs ?? [];
      const nowDate = new Date(params.nowIso);

      for (const bookId of targetBookIds) {
        const existingIdx = db.entitlements.findIndex(
          (e) => e.userId === order.userId && e.bookId === bookId
        );
        const existing = existingIdx >= 0 ? db.entitlements[existingIdx] : null;

        const newExpiresAt = computeNewExpiresAt({
          hasExisting: Boolean(existing),
          previousExpiresAt: existing?.expiresAt ?? null,
          previousRevokedAt: existing?.revokedAt ?? null,
          durationDays: order.snapshotDurationDays,
          now: nowDate,
        });

        let action: EntitlementLogAction = "grant";
        if (existing) {
          if (existing.revokedAt !== null) {
            action = "restore";
          } else if (newExpiresAt === null && existing.expiresAt !== null) {
            action = "upgrade_lifetime";
          } else {
            action = "extend";
          }
        }

        let entitlementId: string;
        if (existingIdx >= 0) {
          entitlementId = existing!.id;
          db.entitlements[existingIdx] = {
            ...existing!,
            expiresAt: newExpiresAt,
            revokedAt: null,
            sourceOrderId: order.id,
            updatedAt: params.nowIso,
          };
        } else {
          entitlementId = crypto.randomUUID();
          db.entitlements.push({
            id: entitlementId,
            userId: order.userId,
            bookId,
            expiresAt: newExpiresAt,
            revokedAt: null,
            sourceOrderId: order.id,
            updatedAt: params.nowIso,
          });
        }

        logs.push({
          id: crypto.randomUUID(),
          entitlementId,
          userId: order.userId,
          bookId,
          orderId: order.id,
          actorId: params.actorId,
          action,
          previousExpiresAt: existing?.expiresAt ?? null,
          newExpiresAt,
          note: `Duyệt đơn ${order.orderCode}`,
          createdAt: params.nowIso,
        });
      }

      const updatedOrder: OrderRecord = {
        ...order,
        status: "confirmed",
        confirmedAt: params.nowIso,
        confirmedBy: params.actorId,
      };
      db.orders[orderIdx] = updatedOrder;
      db.entitlementLogs = logs;

      await this.writeDb(db);
      return {
        order: updatedOrder,
        alreadyConfirmed: false,
        grantedBookIds: targetBookIds,
      };
    });
  }

  async adjustEntitlementManual(params: {
    userId: string;
    bookId: string;
    actorId: string;
    action: "extend" | "upgrade_lifetime" | "revoke";
    days?: number;
    note?: string;
    nowIso: string;
  }): Promise<EntitlementRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const existingIdx = db.entitlements.findIndex(
        (e) => e.userId === params.userId && e.bookId === params.bookId
      );
      const existing = existingIdx >= 0 ? db.entitlements[existingIdx] : null;
      const logs = db.entitlementLogs ?? [];

      let nextExpiresAt: string | null = existing?.expiresAt ?? null;
      let nextRevokedAt: string | null = null;
      let logAction: EntitlementLogAction = params.action;

      if (params.action === "revoke") {
        if (!existing) {
          throw new AppApiError(404, "NOT_FOUND", "Học viên chưa có quyền đọc cuốn sách này.");
        }
        nextRevokedAt = params.nowIso;
      } else if (params.action === "upgrade_lifetime") {
        nextExpiresAt = null;
        nextRevokedAt = null;
        if (!existing) logAction = "grant";
      } else {
        const days = params.days ?? 30;
        nextExpiresAt = computeNewExpiresAt({
          hasExisting: Boolean(existing),
          previousExpiresAt: existing?.expiresAt ?? null,
          previousRevokedAt: existing?.revokedAt ?? null,
          durationDays: days,
          now: new Date(params.nowIso),
        });
        nextRevokedAt = null;
        if (!existing) logAction = "grant";
        else if (existing.revokedAt !== null) logAction = "restore";
      }

      let record: EntitlementRecord;
      if (existingIdx >= 0) {
        record = {
          ...existing!,
          expiresAt: nextExpiresAt,
          revokedAt: nextRevokedAt,
          updatedAt: params.nowIso,
        };
        db.entitlements[existingIdx] = record;
      } else {
        record = {
          id: crypto.randomUUID(),
          userId: params.userId,
          bookId: params.bookId,
          expiresAt: nextExpiresAt,
          revokedAt: null,
          sourceOrderId: null,
          updatedAt: params.nowIso,
        };
        db.entitlements.push(record);
      }

      logs.push({
        id: crypto.randomUUID(),
        entitlementId: record.id,
        userId: params.userId,
        bookId: params.bookId,
        orderId: null,
        actorId: params.actorId,
        action: logAction,
        previousExpiresAt: existing?.expiresAt ?? null,
        newExpiresAt: nextExpiresAt,
        note: params.note ?? null,
        createdAt: params.nowIso,
      });
      db.entitlementLogs = logs;

      await this.writeDb(db);
      return record;
    });
  }

  async upsertBookAdmin(input: {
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
  }): Promise<BookRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = input.id
        ? db.books.findIndex((b) => b.id === input.id)
        : db.books.findIndex((b) => b.slug === input.slug);

      if (idx >= 0) {
        const cur = db.books[idx];
        const updated: BookRecord = {
          ...cur,
          seriesId: input.seriesId,
          slug: input.slug,
          title: input.title,
          subtitle: input.subtitle !== undefined ? input.subtitle : cur.subtitle,
          author: input.author ?? cur.author,
          coverUrl: input.coverUrl ?? cur.coverUrl,
          status: input.status,
          mdxVersion: input.mdxVersion ?? cur.mdxVersion,
          summary: input.summary !== undefined ? input.summary : cur.summary,
          sortOrder: input.sortOrder ?? cur.sortOrder,
        };
        db.books[idx] = updated;
        await this.writeDb(db);
        return updated;
      }

      const created: BookRecord = {
        id: input.id ?? `book-${crypto.randomUUID().slice(0, 8)}`,
        seriesId: input.seriesId,
        slug: input.slug,
        title: input.title,
        subtitle: input.subtitle ?? null,
        author: input.author ?? "Ban Biên Tập FastDocs",
        coverUrl: input.coverUrl ?? "/covers/book-placeholder.webp",
        status: input.status,
        mdxVersion: input.mdxVersion ?? "1.0.0",
        summary: input.summary ?? null,
        sortOrder: input.sortOrder ?? db.books.length + 1,
      };
      db.books.push(created);
      await this.writeDb(db);
      return created;
    });
  }

  async upsertComboAdmin(input: {
    id?: string;
    slug: string;
    title: string;
    description?: string | null;
    status: ProductStatus;
    bookIds: string[];
    sortOrder?: number;
  }): Promise<ComboRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = input.id
        ? db.combos.findIndex((c) => c.id === input.id)
        : db.combos.findIndex((c) => c.slug === input.slug);

      if (idx >= 0) {
        const cur = db.combos[idx];
        const updated: ComboRecord = {
          ...cur,
          slug: input.slug,
          title: input.title,
          description:
            input.description !== undefined ? input.description : cur.description,
          status: input.status,
          bookIds: input.bookIds,
          sortOrder: input.sortOrder ?? cur.sortOrder,
        };
        db.combos[idx] = updated;
        await this.writeDb(db);
        return updated;
      }

      const created: ComboRecord = {
        id: input.id ?? `combo-${crypto.randomUUID().slice(0, 8)}`,
        slug: input.slug,
        title: input.title,
        description: input.description ?? null,
        coverUrl: null,
        status: input.status,
        bookIds: input.bookIds,
        sortOrder: input.sortOrder ?? db.combos.length + 1,
      };
      db.combos.push(created);
      await this.writeDb(db);
      return created;
    });
  }

  async listActiveSessionsByUser(userId: string): Promise<ActiveSessionRecord[]> {
    const db = await this.readDb();
    const sessions = db.activeSessions ?? [];
    return sessions
      .filter((s) => s.userId === userId && s.revokedAt === null)
      .sort((a, b) => Date.parse(b.lastSeenAt) - Date.parse(a.lastSeenAt));
  }

  async getSessionByTokenHash(deviceTokenHash: string): Promise<ActiveSessionRecord | null> {
    const db = await this.readDb();
    const sessions = db.activeSessions ?? [];
    return sessions.find((s) => s.deviceTokenHash === deviceTokenHash) ?? null;
  }

  async getSessionById(sessionId: string): Promise<ActiveSessionRecord | null> {
    const db = await this.readDb();
    const sessions = db.activeSessions ?? [];
    return sessions.find((s) => s.id === sessionId) ?? null;
  }

  async createActiveSession(input: {
    id?: string;
    userId: string;
    deviceTokenHash: string;
    deviceLabel: string | null;
    userAgent: string | null;
    lastSeenAt: string;
    createdAt: string;
  }): Promise<ActiveSessionRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const sessions = db.activeSessions ?? [];
      const record: ActiveSessionRecord = {
        id: input.id ?? crypto.randomUUID(),
        userId: input.userId,
        deviceTokenHash: input.deviceTokenHash,
        deviceLabel: input.deviceLabel,
        userAgent: input.userAgent,
        lastSeenAt: input.lastSeenAt,
        revokedAt: null,
        createdAt: input.createdAt,
      };
      sessions.push(record);
      db.activeSessions = sessions;
      await this.writeDb(db);
      return record;
    });
  }

  async touchActiveSession(sessionId: string, lastSeenAt: string): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const sessions = db.activeSessions ?? [];
      const target = sessions.find((s) => s.id === sessionId);
      if (!target || target.revokedAt !== null) return;
      target.lastSeenAt = lastSeenAt;
      db.activeSessions = sessions;
      await this.writeDb(db);
    });
  }

  async revokeActiveSession(sessionId: string, revokedAt: string): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const sessions = db.activeSessions ?? [];
      const target = sessions.find((s) => s.id === sessionId);
      if (!target || target.revokedAt !== null) return;
      target.revokedAt = revokedAt;
      db.activeSessions = sessions;
      await this.writeDb(db);
    });
  }

  async revokeOldestSessionsOverLimit(
    userId: string,
    maxDevices: number,
    revokedAt: string
  ): Promise<string[]> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const sessions = db.activeSessions ?? [];
      const active = sessions
        .filter((s) => s.userId === userId && s.revokedAt === null)
        .sort((a, b) => {
          const seenDiff = Date.parse(a.lastSeenAt) - Date.parse(b.lastSeenAt);
          if (seenDiff !== 0) return seenDiff;
          return Date.parse(a.createdAt) - Date.parse(b.createdAt);
        });

      const excess = active.length - maxDevices;
      if (excess <= 0) return [];

      const toRevoke = active.slice(0, excess);
      const revokedIds = toRevoke.map((s) => s.id);
      for (const s of toRevoke) {
        s.revokedAt = revokedAt;
      }
      db.activeSessions = sessions;
      await this.writeDb(db);
      return revokedIds;
    });
  }

  async getReadingProgress(
    userId: string,
    bookId: string
  ): Promise<ReadingProgressRecord | null> {
    const db = await this.readDb();
    const list = db.readingProgress ?? [];
    return list.find((p) => p.userId === userId && p.bookId === bookId) ?? null;
  }

  async saveReadingProgress(input: {
    userId: string;
    bookId: string;
    lastLessonSlug: string;
    percentComplete: number;
    markCompleted?: boolean;
    nowIso: string;
  }): Promise<ReadingProgressRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const list = db.readingProgress ?? [];
      const idx = list.findIndex(
        (p) => p.userId === input.userId && p.bookId === input.bookId
      );
      const clampedPercent = Math.max(0, Math.min(100, Math.round(input.percentComplete)));

      if (idx >= 0) {
        const cur = list[idx];
        const completed = new Set(cur.completedLessons);
        if (input.markCompleted || clampedPercent >= 90) {
          completed.add(input.lastLessonSlug);
        }
        const updated: ReadingProgressRecord = {
          userId: input.userId,
          bookId: input.bookId,
          lastLessonSlug: input.lastLessonSlug,
          completedLessons: Array.from(completed),
          percentComplete: clampedPercent,
          updatedAt: input.nowIso,
        };
        list[idx] = updated;
        db.readingProgress = list;
        await this.writeDb(db);
        return updated;
      }

      const created: ReadingProgressRecord = {
        userId: input.userId,
        bookId: input.bookId,
        lastLessonSlug: input.lastLessonSlug,
        completedLessons:
          input.markCompleted || clampedPercent >= 90
            ? [input.lastLessonSlug]
            : [],
        percentComplete: clampedPercent,
        updatedAt: input.nowIso,
      };
      list.push(created);
      db.readingProgress = list;
      await this.writeDb(db);
      return created;
    });
  }

  async setLessonCompleted(input: {
    userId: string;
    bookId: string;
    lessonSlug: string;
    completed: boolean;
    nowIso: string;
  }): Promise<ReadingProgressRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const list = db.readingProgress ?? [];
      const idx = list.findIndex((p) => p.userId === input.userId && p.bookId === input.bookId);
      const current = idx >= 0 ? list[idx] : null;
      const rest = (current?.completedLessons ?? []).filter((slug) => slug !== input.lessonSlug);
      const updated: ReadingProgressRecord = {
        userId: input.userId,
        bookId: input.bookId,
        lastLessonSlug: input.completed ? input.lessonSlug : (current?.lastLessonSlug ?? input.lessonSlug),
        completedLessons: input.completed ? [...rest, input.lessonSlug] : rest,
        percentComplete: current?.percentComplete ?? 0,
        updatedAt: input.nowIso,
      };
      if (idx >= 0) list[idx] = updated;
      else list.push(updated);
      db.readingProgress = list;
      await this.writeDb(db);
      return updated;
    });
  }
}

let defaultRepository: LocalJsonRepository | null = null;
let defaultSupabaseRepository: SupabaseRepository | null = null;

export function createRepository(): AppRepository {
  if ((process.env.DATA_BACKEND ?? "mock") === "supabase") {
    if (!defaultSupabaseRepository) {
      defaultSupabaseRepository = new SupabaseRepository();
    }
    return defaultSupabaseRepository;
  }
  if (!defaultRepository) {
    defaultRepository = new LocalJsonRepository();
  }
  return defaultRepository;
}
