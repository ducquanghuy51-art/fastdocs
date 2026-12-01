import { LocalJsonRepository } from "../src/lib/repositories/local-json-repository";
import type { LocalDbSchema } from "../src/lib/repositories/types";

/**
 * Build deterministic mock dataset for FastDocs M0
 * Tạo bộ dữ liệu mock chuẩn cho FastDocs (4 series, book-01 published, 3 sách coming_soon, 2 combo, 3 tài khoản)
 */
export function buildMockSeedData(nowIso = new Date().toISOString()): LocalDbSchema {
  const baseMs = Date.parse(nowIso);
  const fiveDaysLaterIso = new Date(baseMs + 5 * 24 * 60 * 60 * 1000).toISOString();
  const oneDayAgoIso = new Date(baseMs - 24 * 60 * 60 * 1000).toISOString();
  const expiresAtSampleIso = new Date(baseMs - 60 * 60 * 1000).toISOString();

  return {
    profiles: [
      {
        id: "user-guest-000",
        email: "guest@fastdocs.vn",
        fullName: "Khách đọc thử",
        role: "user",
        reportCooldownUntil: null,
        createdAt: nowIso,
      },
      {
        id: "user-student-001",
        email: "hocvien@fastdocs.vn",
        fullName: "Nguyễn Minh Anh",
        role: "user",
        reportCooldownUntil: null,
        createdAt: nowIso,
      },
      {
        id: "user-admin-001",
        email: "admin@fastdocs.vn",
        fullName: "Quản trị viên FastDocs",
        role: "admin",
        reportCooldownUntil: null,
        createdAt: nowIso,
      },
    ],
    series: [
      {
        id: "series-01",
        slug: "to-hop-va-ly-thuyet-do-thi",
        title: "Tổ hợp & Lý thuyết Đồ thị",
        subtitle: "Series 01 · Tư duy rời rạc & Thuật toán",
        accentHex: "#1E40AF",
        sortOrder: 1,
      },
      {
        id: "series-02",
        slug: "hinh-hoc-va-xa-anh",
        title: "Hình học & Xạ ảnh",
        subtitle: "Series 02 · Phép biến hình & Cực đối cực",
        accentHex: "#C26A1B",
        sortOrder: 2,
      },
      {
        id: "series-03",
        slug: "so-hoc-olympic",
        title: "Số học Olympic",
        subtitle: "Series 03 · Đồng dư, Cấp & Thặng dư bậc cao",
        accentHex: "#0D7A56",
        sortOrder: 3,
      },
      {
        id: "series-04",
        slug: "dai-so-va-giai-tich",
        title: "Đại số & Giải tích",
        subtitle: "Series 04 · Đa thức, Dãy số & Bất đẳng thức",
        accentHex: "#6B3FA0",
        sortOrder: 4,
      },
    ],
    books: [
      {
        id: "book-01",
        seriesId: "series-01",
        slug: "ly-thuyet-do-thi-olympic",
        title: "Lý thuyết Đồ thị ứng dụng trong Olympic",
        subtitle: "Từ bậc đỉnh, chu trình Euler đến định lý Hall và tô màu đồ thị",
        author: "Ban Biên Tập FastDocs",
        coverUrl: "/covers/book-01.webp",
        status: "published",
        mdxVersion: "1.0.0",
        summary: "Chuyên khảo trọng tâm cho kỳ thi HSG Quốc gia và Olympic Toán học.",
        sortOrder: 1,
      },
      {
        id: "book-02",
        seriesId: "series-02",
        slug: "phep-bien-hinh-hinh-hoc-phang",
        title: "Phép biến hình trong Hình học Phẳng",
        subtitle: "Vị tự, nghịch đảo và ứng dụng trong bài toán đồng quy",
        author: "Ban Biên Tập FastDocs",
        coverUrl: "/covers/book-02.webp",
        status: "coming_soon",
        mdxVersion: "0.9.0",
        summary: "Đang hoàn thiện bộ hình vẽ tương tác SVG.",
        sortOrder: 2,
      },
      {
        id: "book-03",
        seriesId: "series-03",
        slug: "so-hoc-dong-du-va-thang-du",
        title: "Số học Đồng dư & Thặng dư Bậc cao",
        subtitle: "Bổ đề LTE, cấp của số nguyên và định lý thặng dư Trung Hoa",
        author: "Ban Biên Tập FastDocs",
        coverUrl: "/covers/book-03.webp",
        status: "coming_soon",
        mdxVersion: "0.9.0",
        summary: "Chuyên đề Số học dành cho đội tuyển THPT Chuyên.",
        sortOrder: 3,
      },
      {
        id: "book-04",
        seriesId: "series-04",
        slug: "bat-dang-thuc-va-ham-loi",
        title: "Bất đẳng thức & Phương pháp Hàm lồi",
        subtitle: "Kỹ thuật tiếp tuyến, Jensen và dồn biến nâng cao",
        author: "Ban Biên Tập FastDocs",
        coverUrl: "/covers/book-04.webp",
        status: "coming_soon",
        mdxVersion: "0.9.0",
        summary: "Hệ thống hóa kỹ thuật giải bất đẳng thức Olympic.",
        sortOrder: 4,
      },
    ],
    combos: [
      {
        id: "combo-01",
        slug: "combo-to-hop-va-hinh-hoc",
        title: "Combo Nền tảng Olympic (Đồ thị + Hình học)",
        description: "Mở khóa đồng thời Lý thuyết Đồ thị và Phép biến hình.",
        coverUrl: "/covers/combo-01.webp",
        status: "published",
        bookIds: ["book-01", "book-02"],
        sortOrder: 1,
      },
      {
        id: "combo-02",
        slug: "combo-toan-tap-4-series",
        title: "Combo Toàn tập 4 Series Chuyên khảo",
        description: "Sở hữu trọn bộ 4 đầu sách nền tảng của 4 Series Olympic.",
        coverUrl: "/covers/combo-02.webp",
        status: "coming_soon",
        bookIds: ["book-01", "book-02", "book-03", "book-04"],
        sortOrder: 2,
      },
    ],
    pricingPlans: [
      {
        id: "plan-b01-30d",
        bookId: "book-01",
        comboId: null,
        label: "30 ngày",
        durationDays: 30,
        priceVnd: 99000,
        isRecommended: false,
        isActive: true,
        sortOrder: 1,
      },
      {
        id: "plan-b01-90d",
        bookId: "book-01",
        comboId: null,
        label: "90 ngày",
        durationDays: 90,
        priceVnd: 179000,
        isRecommended: true,
        isActive: true,
        sortOrder: 2,
      },
      {
        id: "plan-b01-lifetime",
        bookId: "book-01",
        comboId: null,
        label: "Trọn đời",
        durationDays: null,
        priceVnd: 299000,
        isRecommended: false,
        isActive: true,
        sortOrder: 3,
      },
      {
        id: "plan-c01-lifetime",
        bookId: null,
        comboId: "combo-01",
        label: "Trọn đời Combo",
        durationDays: null,
        priceVnd: 449000,
        isRecommended: true,
        isActive: true,
        sortOrder: 1,
      },
    ],
    orders: [
      {
        id: "order-sample-001",
        orderCode: "FD7A9M2K",
        userId: "user-student-001",
        pricingPlanId: "plan-b01-90d",
        targetType: "book",
        bookId: "book-01",
        comboId: null,
        snapshotTitle: "Lý thuyết Đồ thị ứng dụng trong Olympic",
        snapshotPlanLabel: "90 ngày",
        snapshotDurationDays: 90,
        amountVnd: 179000,
        status: "confirmed",
        reportedPaidAt: oneDayAgoIso,
        confirmedAt: oneDayAgoIso,
        confirmedBy: "user-admin-001",
        rejectedAt: null,
        rejectionReason: null,
        expiresAt: expiresAtSampleIso,
        createdAt: oneDayAgoIso,
      },
    ],
    entitlements: [
      {
        id: "ent-sample-001",
        userId: "user-student-001",
        bookId: "book-01",
        expiresAt: fiveDaysLaterIso,
        revokedAt: null,
        sourceOrderId: "order-sample-001",
        updatedAt: nowIso,
      },
    ],
    entitlementLogs: [],
    activeSessions: [],
    readingProgress: [],
  };
}

async function main() {
  const repo = new LocalJsonRepository();
  await repo.seed(buildMockSeedData());
  console.log("[PASS] Đã khởi tạo dữ liệu mock thành công tại .local-data/db.json");
}

// Run only when executed directly / Chỉ chạy khi gọi trực tiếp bằng tsx
if (process.argv[1]?.endsWith("seed-mock.ts")) {
  main().catch((err) => {
    console.error("[FAIL] Lỗi seed-mock:", err);
    process.exit(1);
  });
}
