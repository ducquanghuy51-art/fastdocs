import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { registerOrRefreshDeviceSession } from "@/lib/auth/device";
import { canRead } from "@/lib/mdx-books/access";
import type { BookManifest, SearchIndexEntry } from "@/lib/mdx-books/contracts";
import { searchBookEntries } from "@/lib/mdx-books/search";
import { LocalJsonRepository } from "@/lib/repositories/local-json-repository";
import type { LocalDbSchema, ProfileRecord } from "@/lib/repositories/types";

const tempDirs: string[] = [];

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

const SAMPLE_MANIFEST: BookManifest = {
  schemaVersion: "1.0.0",
  bookSlug: "ly-thuyet-do-thi-olympic",
  version: "1.0.0",
  title: "Lý thuyết Đồ thị",
  author: "FastDocs",
  seriesSlug: "to-hop",
  frontmatter: [{ slug: "loi-noi-dau", title: "Lời nói đầu", access: "free" }],
  chapters: [
    {
      slug: "ch1",
      title: "Euler",
      order: 1,
      lessons: [
        { slug: "ch1-02-chu-trinh-euler", title: "Chu trình Euler", access: "free" },
      ],
    },
    {
      slug: "ch2",
      title: "Hall",
      order: 2,
      lessons: [
        { slug: "ch2-01-dinh-ly-hall", title: "Định lý Hall", access: "paid" },
      ],
    },
  ],
  backmatter: [],
  interactives: [],
};

async function createReaderSecurityEnv() {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "fastdocs-m4-"));
  tempDirs.push(tmpDir);
  const repo = new LocalJsonRepository(path.join(tmpDir, "db.json"));

  const student: ProfileRecord = {
    id: "u-stu-1",
    email: "hocvien@fastdocs.vn",
    fullName: "Học viên",
    role: "user",
    reportCooldownUntil: null,
    createdAt: "2026-12-01T00:00:00.000Z",
  };

  const seed: LocalDbSchema = {
    profiles: [student],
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
        slug: "ly-thuyet-do-thi-olympic",
        title: "Lý thuyết Đồ thị",
        subtitle: null,
        author: "FastDocs",
        coverUrl: "/covers/b1.webp",
        status: "published",
        mdxVersion: "1.0.0",
        summary: null,
        sortOrder: 1,
      },
    ],
    combos: [],
    pricingPlans: [],
    orders: [],
    entitlements: [],
    activeSessions: [],
  };

  await repo.seed(seed);
  return { repo, student };
}

describe("M4 Reader Security — canRead(), Search Masking & Iframe Sandbox", () => {
  it("covers all canRead() access branches accurately", async () => {
    const { repo, student } = await createReaderSecurityEnv();
    const now = new Date("2026-12-01T10:00:00.000Z");

    // 1. Free lesson allowed for guest (user = null)
    expect(
      await canRead({
        repo,
        user: null,
        rawDeviceToken: null,
        bookSlug: "ly-thuyet-do-thi-olympic",
        lessonSlug: "ch1-02-chu-trinh-euler",
        manifest: SAMPLE_MANIFEST,
        now,
      })
    ).toEqual({ allowed: true, reason: "free_preview" });

    // 2. Paid lesson denied for guest -> unauthenticated
    expect(
      await canRead({
        repo,
        user: null,
        rawDeviceToken: null,
        bookSlug: "ly-thuyet-do-thi-olympic",
        lessonSlug: "ch2-01-dinh-ly-hall",
        manifest: SAMPLE_MANIFEST,
        now,
      })
    ).toEqual({ allowed: false, reason: "unauthenticated" });

    // Register 3 devices -> 1st is device_revoked
    const d1 = await registerOrRefreshDeviceSession({ repo, user: student, now });
    await registerOrRefreshDeviceSession({ repo, user: student, now });
    const d3 = await registerOrRefreshDeviceSession({ repo, user: student, now });

    expect(
      await canRead({
        repo,
        user: student,
        rawDeviceToken: d1.rawToken,
        bookSlug: "ly-thuyet-do-thi-olympic",
        lessonSlug: "ch2-01-dinh-ly-hall",
        manifest: SAMPLE_MANIFEST,
        now,
      })
    ).toEqual({ allowed: false, reason: "device_revoked" });

    // 3. Valid device but no entitlement -> not_entitled
    expect(
      await canRead({
        repo,
        user: student,
        rawDeviceToken: d3.rawToken,
        bookSlug: "ly-thuyet-do-thi-olympic",
        lessonSlug: "ch2-01-dinh-ly-hall",
        manifest: SAMPLE_MANIFEST,
        now,
      })
    ).toEqual({ allowed: false, reason: "not_entitled" });

    // 4. Grant 30 days -> entitled; after 31 days -> expired; revoked -> revoked
    await repo.adjustEntitlementManual({
      userId: student.id,
      bookId: "book-1",
      actorId: "admin",
      action: "extend",
      days: 30,
      nowIso: now.toISOString(),
    });

    expect(
      await canRead({
        repo,
        user: student,
        rawDeviceToken: d3.rawToken,
        bookSlug: "ly-thuyet-do-thi-olympic",
        lessonSlug: "ch2-01-dinh-ly-hall",
        manifest: SAMPLE_MANIFEST,
        now,
      })
    ).toEqual({ allowed: true, reason: "entitled" });

    expect(
      await canRead({
        repo,
        user: student,
        rawDeviceToken: d3.rawToken,
        bookSlug: "ly-thuyet-do-thi-olympic",
        lessonSlug: "ch2-01-dinh-ly-hall",
        manifest: SAMPLE_MANIFEST,
        now: new Date("2027-01-02T10:00:00.000Z"),
      })
    ).toEqual({ allowed: false, reason: "expired" });

    await repo.adjustEntitlementManual({
      userId: student.id,
      bookId: "book-1",
      actorId: "admin",
      action: "revoke",
      nowIso: now.toISOString(),
    });
    expect(
      await canRead({
        repo,
        user: student,
        rawDeviceToken: d3.rawToken,
        bookSlug: "ly-thuyet-do-thi-olympic",
        lessonSlug: "ch2-01-dinh-ly-hall",
        manifest: SAMPLE_MANIFEST,
        now,
      })
    ).toEqual({ allowed: false, reason: "revoked" });
  });

  it("masks paid search excerpts when unpaid and supports Vietnamese diacritic-insensitive search", () => {
    const entries: SearchIndexEntry[] = [
      {
        lessonSlug: "ch1-02-chu-trinh-euler",
        chapterTitle: "Chương 1",
        title: "Chu trình Euler",
        access: "free",
        excerpt: "Mọi đỉnh đều có bậc chẵn.",
        keywords: ["euler", "bac chan"],
      },
      {
        lessonSlug: "ch2-01-dinh-ly-hall",
        chapterTitle: "Chương 2",
        title: "Định lý hôn nhân Hall",
        access: "paid",
        excerpt: "Điều kiện |N(S)| >= |S| với mọi tập con S.",
        keywords: ["hall", "ghep cap"],
      },
    ];

    const unpaidResults = searchBookEntries(entries, "dinh ly hall", false);
    expect(unpaidResults).toHaveLength(1);
    expect(unpaidResults[0].locked).toBe(true);
    expect(unpaidResults[0].excerpt).not.toContain("|N(S)|");
    expect(unpaidResults[0].excerpt).toContain("Nội dung trả phí");

    const paidResults = searchBookEntries(entries, "định lý hall", true);
    expect(paidResults).toHaveLength(1);
    expect(paidResults[0].locked).toBe(false);
    expect(paidResults[0].excerpt).toContain("|N(S)| >= |S|");
  });

  it("uses sandbox=\"allow-scripts\" without allow-same-origin on interactive iframe", async () => {
    const rendererSrc = await fs.readFile(
      path.join(process.cwd(), "src", "components", "reader", "MockLessonRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('sandbox="allow-scripts"');
    expect(rendererSrc).not.toContain("allow-same-origin");
  });
});
