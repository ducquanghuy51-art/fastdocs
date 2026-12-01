import { describe, expect, it } from "vitest";
import {
  calculateComboSavings,
  evaluateEntitlementStatus,
  filterBooks,
  formatVnd,
  getLowestPlanPrice,
} from "@/lib/catalog/catalog-helpers";
import type { BookRecord, PricingPlanRecord } from "@/lib/repositories/types";

const SAMPLE_BOOKS: BookRecord[] = [
  {
    id: "b1",
    seriesId: "s1",
    slug: "ly-thuyet-do-thi",
    title: "Lý thuyết Đồ thị Olympic",
    subtitle: "Chu trình Euler",
    author: "FastDocs",
    coverUrl: "/covers/b1.webp",
    status: "published",
    mdxVersion: "1.0.0",
    summary: "Tổ hợp đồ thị",
    sortOrder: 1,
  },
  {
    id: "b2",
    seriesId: "s2",
    slug: "hinh-hoc-phang",
    title: "Phép biến hình Hình học",
    subtitle: "Vị tự quay",
    author: "FastDocs",
    coverUrl: "/covers/b2.webp",
    status: "coming_soon",
    mdxVersion: "0.9.0",
    summary: "Hình học phẳng",
    sortOrder: 2,
  },
  {
    id: "b3",
    seriesId: "s1",
    slug: "ban-nhap",
    title: "Bản nháp nội bộ",
    subtitle: null,
    author: "FastDocs",
    coverUrl: "/covers/b3.webp",
    status: "draft",
    mdxVersion: "0.1.0",
    summary: null,
    sortOrder: 3,
  },
  {
    id: "b4",
    seriesId: "s1",
    slug: "luu-tru",
    title: "Sách đã ngừng bán",
    subtitle: null,
    author: "FastDocs",
    coverUrl: "/covers/b4.webp",
    status: "archived",
    mdxVersion: "1.0.0",
    summary: null,
    sortOrder: 4,
  },
];

describe("M2 Catalog & Library — Independent Domain Tests", () => {
  it("excludes draft/archived books and filters by series, status, and keyword", () => {
    const allPublic = filterBooks(SAMPLE_BOOKS, {});
    expect(allPublic.map((b) => b.id)).toEqual(["b1", "b2"]);

    const bySeries = filterBooks(SAMPLE_BOOKS, { seriesId: "s1" });
    expect(bySeries.map((b) => b.id)).toEqual(["b1"]);

    const onlyComingSoon = filterBooks(SAMPLE_BOOKS, { status: "coming_soon" });
    expect(onlyComingSoon.map((b) => b.id)).toEqual(["b2"]);

    const byKeyword = filterBooks(SAMPLE_BOOKS, { q: "hình học" });
    expect(byKeyword.map((b) => b.id)).toEqual(["b2"]);
  });

  it("evaluates entitlement states: lifetime, active (>7d), expiring_soon (<=7d), expired", () => {
    const now = new Date("2026-12-01T00:00:00.000Z");

    expect(
      evaluateEntitlementStatus({ expiresAt: null, revokedAt: null }, now)
    ).toEqual({
      state: "lifetime",
      daysRemaining: null,
      label: "Sở hữu trọn đời",
    });

    expect(
      evaluateEntitlementStatus(
        { expiresAt: "2026-12-31T00:00:00.000Z", revokedAt: null },
        now
      )
    ).toEqual({
      state: "active",
      daysRemaining: 30,
      label: "Còn 30 ngày",
    });

    expect(
      evaluateEntitlementStatus(
        { expiresAt: "2026-12-08T00:00:00.000Z", revokedAt: null },
        now
      )
    ).toEqual({
      state: "expiring_soon",
      daysRemaining: 7,
      label: "Còn 7 ngày",
    });

    expect(
      evaluateEntitlementStatus(
        { expiresAt: "2026-12-04T00:00:00.000Z", revokedAt: null },
        now
      )
    ).toEqual({
      state: "expiring_soon",
      daysRemaining: 3,
      label: "Còn 3 ngày",
    });

    expect(
      evaluateEntitlementStatus(
        { expiresAt: "2026-11-29T00:00:00.000Z", revokedAt: null },
        now
      )
    ).toEqual({
      state: "expired",
      daysRemaining: 0,
      label: "Đã hết hạn",
    });
  });

  it("formats VND, computes lowest active price and combo savings accurately", () => {
    expect(formatVnd(299000)).toBe("299.000 đ");
    expect(formatVnd(1490000)).toBe("1.490.000 đ");

    const plans: PricingPlanRecord[] = [
      {
        id: "p1",
        bookId: "b1",
        comboId: null,
        label: "30 ngày",
        durationDays: 30,
        priceVnd: 99000,
        isRecommended: false,
        isActive: true,
        sortOrder: 1,
      },
      {
        id: "p2",
        bookId: "b1",
        comboId: null,
        label: "Ẩn",
        durationDays: 7,
        priceVnd: 19000,
        isRecommended: false,
        isActive: false,
        sortOrder: 0,
      },
      {
        id: "p3",
        bookId: "b1",
        comboId: null,
        label: "Trọn đời",
        durationDays: null,
        priceVnd: 299000,
        isRecommended: true,
        isActive: true,
        sortOrder: 2,
      },
    ];
    expect(getLowestPlanPrice(plans)).toBe(99000);

    // 299.000 + 299.000 = 598.000; combo = 449.000 -> tiết kiệm 149.000 (25%)
    expect(calculateComboSavings(449000, [299000, 299000])).toEqual({
      totalIndividualVnd: 598000,
      savingsVnd: 149000,
      savingsPercent: 25,
    });
  });
});
