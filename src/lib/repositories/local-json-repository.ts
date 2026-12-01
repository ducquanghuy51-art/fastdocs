import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type {
  ActiveSessionRecord,
  AppRepository,
  BookRecord,
  ComboRecord,
  EntitlementRecord,
  LocalDbSchema,
  OrderRecord,
  PricingPlanRecord,
  ProfileRecord,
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
  activeSessions: [],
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
        activeSessions: parsed.activeSessions ?? [],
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

  async listOrdersByUser(userId: string): Promise<OrderRecord[]> {
    const db = await this.readDb();
    return db.orders
      .filter((o) => o.userId === userId)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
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

  async listEntitlementsByUser(userId: string): Promise<EntitlementRecord[]> {
    const db = await this.readDb();
    return db.entitlements.filter((e) => e.userId === userId && e.revokedAt === null);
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
}

let defaultRepository: LocalJsonRepository | null = null;

export function createRepository(): AppRepository {
  if (!defaultRepository) {
    defaultRepository = new LocalJsonRepository();
  }
  return defaultRepository;
}
