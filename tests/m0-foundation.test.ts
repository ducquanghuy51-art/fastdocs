import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { LocalBookContentSource } from "@/lib/mdx-books/content-source";
import { validateBookManifest } from "@/lib/mdx-books/contracts";
import { LocalJsonRepository } from "@/lib/repositories/local-json-repository";
import type { LocalDbSchema } from "@/lib/repositories/types";

const tempDirs: string[] = [];

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

describe("M0 Foundation — BookManifest & LocalBookContentSource", () => {
  it("validates a 3-tier BookManifest and rejects malformed input", () => {
    const validSample = {
      schemaVersion: "1.0.0",
      bookSlug: "test-book",
      version: "1.0.0",
      title: "Sách kiểm thử độc lập",
      author: "FastDocs",
      seriesSlug: "to-hop",
      frontmatter: [{ slug: "intro", title: "Giới thiệu", access: "free" }],
      chapters: [
        {
          slug: "ch-1",
          title: "Chương 1",
          order: 1,
          lessons: [{ slug: "l-1", title: "Bài 1", access: "free" }],
        },
      ],
      backmatter: [{ slug: "appendix", title: "Phụ lục", access: "free" }],
      interactives: [],
    };

    const parsed = validateBookManifest(validSample);
    expect(parsed.bookSlug).toBe("test-book");
    expect(parsed.chapters).toHaveLength(1);

    const invalidMissingChapters = {
      schemaVersion: "1.0.0",
      bookSlug: "broken-book",
      version: "1.0.0",
      title: "Thiếu chương",
      author: "FastDocs",
      seriesSlug: "to-hop",
      frontmatter: [],
      chapters: [],
      backmatter: [],
      interactives: [],
    };

    expect(() => validateBookManifest(invalidMissingChapters)).toThrow();
  });

  it("reads book-01 manifest, free/paid lessons, search index and interactives from mock-books/", async () => {
    const source = new LocalBookContentSource(path.join(process.cwd(), "mock-books"));

    const manifest = await source.getManifest("ly-thuyet-do-thi-olympic");
    expect(manifest.title).toBe("Lý thuyết Đồ thị ứng dụng trong Olympic");
    expect(manifest.frontmatter).toHaveLength(1);
    expect(manifest.chapters).toHaveLength(2);
    expect(manifest.backmatter).toHaveLength(1);
    expect(manifest.interactives).toHaveLength(2);

    const freeLesson = await source.getLesson("ly-thuyet-do-thi-olympic", "ch1-02-chu-trinh-euler");
    expect(freeLesson.access).toBe("free");

    const paidLesson = await source.getLesson("ly-thuyet-do-thi-olympic", "ch2-01-dinh-ly-hall");
    expect(paidLesson.access).toBe("paid");

    const searchEntries = await source.getSearchIndex("ly-thuyet-do-thi-olympic");
    expect(searchEntries.map((e) => e.access)).toEqual(["free", "free", "paid"]);

    const eulerHtml = await source.getInteractiveHtml("ly-thuyet-do-thi-olympic", "euler.html");
    expect(eulerHtml).toContain("5 đỉnh 6 cạnh");
  });
});

describe("M0 Foundation — LocalJsonRepository", () => {
  it("seeds and queries independent records without leaking draft books by default", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "fastdocs-m0-"));
    tempDirs.push(tmpDir);
    const dbFile = path.join(tmpDir, "db.json");
    const repo = new LocalJsonRepository(dbFile);

    const fixture: LocalDbSchema = {
      profiles: [
        {
          id: "u1",
          email: "HocVien@FastDocs.vn",
          fullName: "Học viên A",
          role: "user",
          reportCooldownUntil: null,
          createdAt: "2026-12-01T00:00:00.000Z",
        },
      ],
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
          id: "b1",
          seriesId: "s1",
          slug: "do-thi",
          title: "Đồ thị",
          subtitle: null,
          author: "FastDocs",
          coverUrl: "/covers/b1.webp",
          status: "published",
          mdxVersion: "1.0.0",
          summary: null,
          sortOrder: 1,
        },
        {
          id: "b2",
          seriesId: "s1",
          slug: "ban-nhap",
          title: "Bản nháp",
          subtitle: null,
          author: "FastDocs",
          coverUrl: "/covers/b2.webp",
          status: "draft",
          mdxVersion: "0.1.0",
          summary: null,
          sortOrder: 2,
        },
      ],
      combos: [],
      pricingPlans: [
        {
          id: "p1",
          bookId: "b1",
          comboId: null,
          label: "Trọn đời",
          durationDays: null,
          priceVnd: 299000,
          isRecommended: true,
          isActive: true,
          sortOrder: 1,
        },
      ],
      orders: [],
      entitlements: [],
    };

    await repo.seed(fixture);

    const publicBooks = await repo.listBooks();
    expect(publicBooks.map((b) => b.slug)).toEqual(["do-thi"]);

    const allBooks = await repo.listBooks({ includeDraft: true });
    expect(allBooks).toHaveLength(2);

    const plans = await repo.listPricingPlansForBook("b1");
    expect(plans[0].durationDays).toBeNull();
    expect(plans[0].priceVnd).toBe(299000);

    const profile = await repo.getProfileByEmail("hocvien@fastdocs.vn");
    expect(profile?.id).toBe("u1");
  });
});
