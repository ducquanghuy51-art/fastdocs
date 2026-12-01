import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as adminOrdersGet } from "@/app/api/admin/orders/route";
import { notifyAdminOrderReported } from "@/lib/notifications/telegram";
import { LocalJsonRepository } from "@/lib/repositories/local-json-repository";
import type { LocalDbSchema, ProfileRecord } from "@/lib/repositories/types";
import { computeNewExpiresAt } from "@/lib/services/entitlement-math";
import {
  cancelOrder,
  confirmOrderAndGrantAccess,
  createOrderForPlan,
  generateOrderCode,
  rejectOrderUnpaid,
  reportOrderPaid,
} from "@/lib/services/order-service";

const mockCookieGet = vi.fn();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: mockCookieGet,
  }),
}));

const tempDirs: string[] = [];

afterEach(async () => {
  mockCookieGet.mockReset();
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

async function createOrderTestEnv() {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "fastdocs-m3-"));
  tempDirs.push(tmpDir);
  const repo = new LocalJsonRepository(path.join(tmpDir, "db.json"));

  const student: ProfileRecord = {
    id: "u-stu-1",
    email: "hocvien@fastdocs.vn",
    fullName: "Học viên M3",
    role: "user",
    reportCooldownUntil: null,
    createdAt: "2026-12-01T00:00:00.000Z",
  };
  const admin: ProfileRecord = {
    id: "u-adm-1",
    email: "admin@fastdocs.vn",
    fullName: "Admin M3",
    role: "admin",
    reportCooldownUntil: null,
    createdAt: "2026-12-01T00:00:00.000Z",
  };

  const seed: LocalDbSchema = {
    profiles: [student, admin],
    series: [
      {
        id: "s1",
        slug: "to-hop",
        title: "Tổ hợp",
        subtitle: null,
        accentHex: "#1E40AF",
        sortOrder: 1,
      },
    ],
    books: [
      {
        id: "book-1",
        seriesId: "s1",
        slug: "do-thi",
        title: "Lý thuyết Đồ thị",
        subtitle: null,
        author: "FastDocs",
        coverUrl: "/covers/b1.webp",
        status: "published",
        mdxVersion: "1.0.0",
        summary: null,
        sortOrder: 1,
      },
      {
        id: "book-2",
        seriesId: "s1",
        slug: "dem-nang-cao",
        title: "Đếm nâng cao",
        subtitle: null,
        author: "FastDocs",
        coverUrl: "/covers/b2.webp",
        status: "published",
        mdxVersion: "1.0.0",
        summary: null,
        sortOrder: 2,
      },
    ],
    combos: [
      {
        id: "combo-1",
        slug: "combo-to-hop",
        title: "Combo Tổ hợp 2 cuốn",
        description: null,
        coverUrl: null,
        status: "published",
        bookIds: ["book-1", "book-2"],
        sortOrder: 1,
      },
    ],
    pricingPlans: [
      {
        id: "plan-b1-90d",
        bookId: "book-1",
        comboId: null,
        label: "90 ngày",
        durationDays: 90,
        priceVnd: 179000,
        isRecommended: true,
        isActive: true,
        sortOrder: 1,
      },
      {
        id: "plan-b1-life",
        bookId: "book-1",
        comboId: null,
        label: "Trọn đời",
        durationDays: null,
        priceVnd: 299000,
        isRecommended: false,
        isActive: true,
        sortOrder: 2,
      },
      {
        id: "plan-c1-90d",
        bookId: null,
        comboId: "combo-1",
        label: "Combo 90 ngày",
        durationDays: 90,
        priceVnd: 299000,
        isRecommended: true,
        isActive: true,
        sortOrder: 1,
      },
    ],
    orders: [],
    entitlements: [],
    entitlementLogs: [],
    activeSessions: [],
  };

  await repo.seed(seed);
  return { repo, student, admin };
}

describe("M3 VietQR, Orders, Idempotency & 3 Anti-Fraud Barriers", () => {
  it("generates FDxxxxxx order codes excluding visually ambiguous 0/O/1/I/L", () => {
    for (let i = 0; i < 30; i += 1) {
      const code = generateOrderCode();
      expect(code).toMatch(/^FD[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/);
      expect(code).not.toMatch(/[0O1IL]/);
    }
  });

  it("computes the 4-case entitlement duration matrix accurately", () => {
    const now = new Date("2026-12-01T00:00:00.000Z");

    // 1. Existing active lifetime -> stays null (Lifetime) even with 90d plan
    expect(
      computeNewExpiresAt({
        hasExisting: true,
        previousExpiresAt: null,
        previousRevokedAt: null,
        durationDays: 90,
        now,
      })
    ).toBeNull();

    // 2. Existing active 20d + new Lifetime -> upgrades to null
    expect(
      computeNewExpiresAt({
        hasExisting: true,
        previousExpiresAt: "2026-12-21T00:00:00.000Z",
        previousRevokedAt: null,
        durationDays: null,
        now,
      })
    ).toBeNull();

    // 3. Existing active 10d (2026-12-11) + 30d -> 2027-01-10
    expect(
      computeNewExpiresAt({
        hasExisting: true,
        previousExpiresAt: "2026-12-11T00:00:00.000Z",
        previousRevokedAt: null,
        durationDays: 30,
        now,
      })
    ).toBe("2027-01-10T00:00:00.000Z");

    // 4. Expired (-5d) + 30d -> now + 30d = 2026-12-31
    expect(
      computeNewExpiresAt({
        hasExisting: true,
        previousExpiresAt: "2026-11-26T00:00:00.000Z",
        previousRevokedAt: null,
        durationDays: 30,
        now,
      })
    ).toBe("2026-12-31T00:00:00.000Z");
  });

  it("confirms order idempotently (double-confirm never doubles days) & preserves lifetime on Combo", async () => {
    const { repo, student, admin } = await createOrderTestEnv();

    // Grant lifetime on book-1 first
    const lifeOrder = await createOrderForPlan({
      repo,
      user: student,
      planId: "plan-b1-life",
      now: new Date("2026-12-01T08:00:00.000Z"),
    });
    await confirmOrderAndGrantAccess({
      repo,
      orderId: lifeOrder.id,
      actorId: admin.id,
      now: new Date("2026-12-01T08:05:00.000Z"),
    });

    // Now buy Combo (book-1 + book-2) 90 days
    const comboOrder = await createOrderForPlan({
      repo,
      user: student,
      planId: "plan-c1-90d",
      now: new Date("2026-12-01T09:00:00.000Z"),
    });

    const firstConfirm = await confirmOrderAndGrantAccess({
      repo,
      orderId: comboOrder.id,
      actorId: admin.id,
      now: new Date("2026-12-01T09:10:00.000Z"),
    });
    expect(firstConfirm.alreadyConfirmed).toBe(false);

    // Double-click confirm -> must be idempotent!
    const secondConfirm = await confirmOrderAndGrantAccess({
      repo,
      orderId: comboOrder.id,
      actorId: admin.id,
      now: new Date("2026-12-01T09:10:05.000Z"),
    });
    expect(secondConfirm.alreadyConfirmed).toBe(true);

    const entitlements = await repo.listEntitlementsByUser(student.id);
    const ent1 = entitlements.find((e) => e.bookId === "book-1");
    const ent2 = entitlements.find((e) => e.bookId === "book-2");

    // book-1 stays lifetime (null); book-2 gets exactly 90 days from 2026-12-01T09:10:00Z -> 2027-03-01T09:10:00.000Z
    expect(ent1?.expiresAt).toBeNull();
    expect(ent2?.expiresAt).toBe("2027-03-01T09:10:00.000Z");
  });

  it("enforces 3 anti-fraud barriers, lazy expiration 24h, and student self-cancel", async () => {
    const { repo, student } = await createOrderTestEnv();
    const t0 = new Date("2026-12-01T10:00:00.000Z");

    // Barrier 1: max 2 pending/reported_paid orders
    const o1 = await createOrderForPlan({ repo, user: student, planId: "plan-b1-90d", now: t0 });
    const o2 = await createOrderForPlan({ repo, user: student, planId: "plan-b1-90d", now: t0 });

    await expect(
      createOrderForPlan({ repo, user: student, planId: "plan-b1-90d", now: t0 })
    ).rejects.toMatchObject({ status: 403, code: "ORDER_LIMIT_REACHED" });

    // Student cancels o1 -> frees slot for o3
    await cancelOrder({ repo, orderId: o1.id, actorId: student.id, isAdmin: false, now: t0 });
    const o3 = await createOrderForPlan({ repo, user: student, planId: "plan-b1-90d", now: t0 });
    expect(o3.status).toBe("pending");

    // Barrier 2: report once per order (o3 reported_paid at t0 + 1h -> cannot report again)
    const tPlus1h = new Date("2026-12-01T11:00:00.000Z");
    await reportOrderPaid({
      repo,
      user: student,
      orderId: o3.id,
      note: "CK 1",
      now: tPlus1h,
      telegramNotifier: async () => ({ sent: false, reason: "mock" }),
    });
    await expect(
      reportOrderPaid({ repo, user: student, orderId: o3.id, now: tPlus1h })
    ).rejects.toMatchObject({ status: 409, code: "INVALID_STATE_TRANSITION" });

    // Lazy expiration after 24h on o2
    const tAfter25h = new Date("2026-12-02T11:00:00.000Z");
    await expect(
      reportOrderPaid({ repo, user: student, orderId: o2.id, now: tAfter25h })
    ).rejects.toMatchObject({ status: 409, code: "INVALID_STATE_TRANSITION" });
    expect((await repo.getOrderById(o2.id))?.status).toBe("expired");

    // Barrier 3: 3 rejected_unpaid within 24h triggers 403 REPORT_COOLDOWN
    await rejectOrderUnpaid({ repo, orderId: o3.id, now: tPlus1h });
    for (let i = 0; i < 2; i += 1) {
      const ox = await createOrderForPlan({ repo, user: student, planId: "plan-b1-90d", now: tPlus1h });
      await reportOrderPaid({
        repo,
        user: student,
        orderId: ox.id,
        now: tPlus1h,
        telegramNotifier: async () => ({ sent: false }),
      });
      await rejectOrderUnpaid({ repo, orderId: ox.id, now: tPlus1h });
    }

    const oBlocked = await createOrderForPlan({ repo, user: student, planId: "plan-b1-90d", now: tPlus1h });
    await expect(
      reportOrderPaid({ repo, user: student, orderId: oBlocked.id, now: tPlus1h })
    ).rejects.toMatchObject({ status: 403, code: "REPORT_COOLDOWN" });
  });

  it("handles Telegram network errors gracefully without failing report-paid", async () => {
    process.env.TELEGRAM_BOT_TOKEN = "test-token";
    process.env.TELEGRAM_ADMIN_CHAT_ID = "123456";

    const result = await notifyAdminOrderReported(
      {
        orderId: "ord-1",
        orderCode: "FD7A9M2K",
        amountVnd: 179000,
        productTitle: "Sách A",
        planLabel: "90 ngày",
        userEmail: "a@fastdocs.vn",
      },
      async () => {
        throw new Error("Network timeout");
      }
    );

    expect(result.sent).toBe(false);
    expect(result.reason).toBe("network_or_timeout");
  });

  it("blocks unauthenticated callers from /api/admin/orders with 401", async () => {
    mockCookieGet.mockReturnValue(undefined);
    const req = new NextRequest("http://localhost:3000/api/admin/orders");
    const res = await adminOrdersGet(req);
    expect(res.status).toBe(401);
  });
});
