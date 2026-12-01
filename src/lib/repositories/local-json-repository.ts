import fs from "node:fs/promises";
import path from "node:path";
import type {
  AppRepository,
  BookRecord,
  ComboRecord,
  EntitlementRecord,
  LocalDbSchema,
  PricingPlanRecord,
  ProfileRecord,
  SeriesRecord,
} from "./types";

const EMPTY_DB: LocalDbSchema = {
  profiles: [],
  series: [],
  books: [],
  combos: [],
  pricingPlans: [],
  orders: [],
  entitlements: [],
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
      return JSON.parse(raw) as LocalDbSchema;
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

  async getProfileByEmail(email: string): Promise<ProfileRecord | null> {
    const db = await this.readDb();
    const normalized = email.trim().toLowerCase();
    return db.profiles.find((p) => p.email.toLowerCase() === normalized) ?? null;
  }

  async getProfileById(id: string): Promise<ProfileRecord | null> {
    const db = await this.readDb();
    return db.profiles.find((p) => p.id === id) ?? null;
  }

  async listEntitlementsByUser(userId: string): Promise<EntitlementRecord[]> {
    const db = await this.readDb();
    return db.entitlements.filter((e) => e.userId === userId && e.revokedAt === null);
  }
}

export function createRepository(): AppRepository {
  return new LocalJsonRepository();
}
