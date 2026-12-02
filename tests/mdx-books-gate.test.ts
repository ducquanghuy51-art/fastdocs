import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Viewer } from "@/lib/mdx-books/published";

/**
 * M6.1: cổng đọc mdx-books nối với quyền đọc của FastDocs.
 * Dùng một cuốn sách nhỏ dựng tay trong thư mục tạm (cấu trúc theo docs/technical/publish-format.md của mdx-books),
 * câu chữ bài khóa viết cứng trong test, không lấy từ kết quả của mã đang kiểm.
 */

const SECRET_SENTENCE = "Câu bí mật chỉ nằm trong bài khóa số một.";
const FREE_SENTENCE = "Câu mở đầu ai cũng đọc được.";

let dir: string;
let published: typeof import("@/lib/mdx-books/published");

function lesson(id: string, title: string, sentence: string, index: number) {
  return {
    formatVersion: 11,
    bookId: "mini",
    chapterId: "ch-one",
    chapterNumber: 1,
    chapterTitle: "Chương một",
    lessonIndex: index,
    id,
    title,
    blocks: [{ type: "paragraph", children: [{ type: "text", value: sentence }] }],
  };
}

function write(root: string, rel: string, content: unknown) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const text = typeof content === "string" ? content : `${JSON.stringify(content, null, 2)}\n`;
  fs.writeFileSync(full, text, "utf8");
  return { path: rel.replace(/\\/g, "/"), bytes: Buffer.byteLength(text), sha256: createHash("sha256").update(text).digest("hex") };
}

beforeAll(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "fd-mdx-"));
  const rev = path.join(dir, "mini", "versions", "r1");
  const files = [
    write(rev, "book.json", {
      formatVersion: 11,
      id: "mini",
      title: "Sách thử nhỏ",
      front: [{ id: "intro", title: "Mở đầu" }],
      chapters: [{ id: "ch-one", title: "Chương một", number: 1, lessons: [{ id: "opening", title: "Bài đầu" }, { id: "secret", title: "Bài khóa" }, { id: "closing", title: "Bài cuối" }] }],
    }),
    write(rev, "lessons/intro.json", lesson("intro", "Mở đầu", FREE_SENTENCE, 0)),
    write(rev, "lessons/opening.json", lesson("opening", "Bài đầu", FREE_SENTENCE, 1)),
    write(rev, "lessons/secret.json", lesson("secret", "Bài khóa", SECRET_SENTENCE, 2)),
    write(rev, "lessons/closing.json", lesson("closing", "Bài cuối", FREE_SENTENCE, 3)),
  ];
  write(rev, "manifest.json", {
    publishFormat: 1,
    formatVersion: 11,
    bookId: "mini",
    revision: "r1",
    publishedAt: "2026-12-02T00:00:00.000Z",
    title: "Sách thử nhỏ",
    front: [{ id: "intro", title: "Mở đầu", access: "free" }],
    chapters: [{ id: "ch-one", number: 1, title: "Chương một", lessons: [{ id: "opening", title: "Bài đầu", access: "free" }, { id: "secret", title: "Bài khóa", access: "paid" }, { id: "closing", title: "Bài cuối", access: "free" }] }],
    stats: { chapterCount: 1, lessonCount: 3, extraPageCount: 1, exerciseCount: 0, figureCount: 0 },
    files,
  });
  write(path.join(dir, "mini"), "current.json", { publishFormat: 1, revision: "r1" });

  process.env.MDX_PUBLISHED_DIR = dir;
  published = await import("@/lib/mdx-books/published");
});

afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  delete process.env.MDX_PUBLISHED_DIR;
});

const guest: Viewer = { decide: async () => ({ allowed: false, reason: "unauthenticated" }) };
const buyer: Viewer = { decide: async () => ({ allowed: true, reason: "entitled" }) };
const notBought: Viewer = { decide: async () => ({ allowed: false, reason: "not_entitled" }) };
const broken: Viewer = { decide: async () => { throw new Error("hỏng cơ sở dữ liệu"); } };

describe("cổng đọc mdx-books nối quyền FastDocs", () => {
  it("khách đọc được bài miễn phí", async () => {
    const result = await published.gate.lesson("mini", "intro", guest);
    expect(result.status).toBe("ok");
    expect(JSON.stringify(result)).toContain(FREE_SENTENCE);
  });

  it("khách và người chưa mua nhận 'locked', không có chữ nào của bài khóa", async () => {
    for (const viewer of [guest, notBought]) {
      const result = await published.gate.lesson("mini", "secret", viewer);
      expect(result.status).toBe("locked");
      expect(JSON.stringify(result)).not.toContain("bí mật");
    }
  });

  it("người đã mua đọc được bài khóa", async () => {
    const result = await published.gate.lesson("mini", "secret", buyer);
    expect(result.status).toBe("ok");
    expect(JSON.stringify(result)).toContain(SECRET_SENTENCE);
  });

  it("kiểm quyền bị lỗi thì trả error, không trả nội dung", async () => {
    const result = await published.gate.lesson("mini", "secret", broken);
    expect(result.status).toBe("error");
    expect(JSON.stringify(result)).not.toContain("bí mật");
  });

  it("sách không có và mã dò đường trả notfound", async () => {
    expect((await published.gate.lesson("khong-co", "intro", buyer)).status).toBe("notfound");
    expect((await published.gate.lesson("mini", "../secret", buyer)).status).toBe("notfound");
  });

  it("mục lục cho cửa hàng: đúng tầng và nhãn miễn phí/trả phí", async () => {
    const manifest = await published.getPublishedManifest("mini");
    expect(manifest).not.toBeNull();
    expect(manifest?.title).toBe("Sách thử nhỏ");
    expect(manifest?.frontmatter.map((l) => [l.slug, l.access])).toEqual([["intro", "free"]]);
    expect(manifest?.chapters[0]?.lessons.map((l) => [l.slug, l.access])).toEqual([["opening", "free"], ["secret", "paid"], ["closing", "free"]]);
    expect(await published.getPublishedManifest("khong-co")).toBeNull();
  });

  it("địa chỉ ảnh, mô phỏng, âm thanh đi qua đường của FastDocs", () => {
    expect(published.assetUrl("mini")({ lessonId: "secret", file: "a.png" })).toBe("/api/mdx/asset?book=mini&file=a.png&lesson=secret");
    expect(published.simulationUrl("mini")({ lessonId: "secret", file: "s.html" })).toBe("/api/mdx/simulation?book=mini&lesson=secret&file=s.html");
    expect(published.mediaUrl("mini")({ lessonId: "secret", file: "m.wav" })).toBe("/api/mdx/media?book=mini&lesson=secret&file=m.wav");
  });

  it("quyết định đọc cả cuốn chỉ được hỏi một lần cho mỗi yêu cầu", async () => {
    let calls = 0;
    const counting = published.createViewer({
      repo: {
        getSessionByTokenHash: async () => (calls++, null),
      } as never,
      user: { id: "u", email: "u@x", fullName: null, role: "user", reportCooldownUntil: null, createdAt: "" },
      rawDeviceToken: "token",
    });
    await counting.decide("mini");
    await counting.decide("mini");
    expect(calls).toBe(1);
  });
});

describe("checkProgressTarget (đường lưu dấu đã học)", () => {
  it("nhận bài đọc được, từ chối bài khóa chưa mua và bài lạ", async () => {
    expect(await published.checkProgressTarget("mini", "intro", guest)).toBe("ok");
    expect(await published.checkProgressTarget("mini", "secret", guest)).toBe("locked");
    expect(await published.checkProgressTarget("mini", "secret", notBought)).toBe("locked");
    expect(await published.checkProgressTarget("mini", "secret", buyer)).toBe("ok");
    expect(await published.checkProgressTarget("mini", "khong-co", buyer)).toBe("notfound");
    expect(await published.checkProgressTarget("khong-co", "intro", buyer)).toBe("notfound");
  });

  it("kiểm quyền hỏng thì coi như khóa (không ghi), tuyệt đối không trả ok", async () => {
    // Danh mục của thư viện xử lý lỗi theo hướng an toàn: bài không kiểm được quyền bị tính là khóa.
    expect(await published.checkProgressTarget("mini", "secret", broken)).toBe("locked");
  });
});

describe("getReadableChapterLessons (nút Bắt đầu đọc / Đọc tiếp ở trang sách)", () => {
  it("khách và người chưa mua chỉ có bài chính miễn phí, đúng thứ tự sách, không có trang phụ", async () => {
    for (const viewer of [guest, notBought]) {
      const result = await published.getReadableChapterLessons("mini", viewer);
      expect(result?.lessons.map((l) => l.id)).toEqual(["opening", "closing"]);
      expect(result?.fullAccess).toBe(false);
    }
  });

  it("người đã mua có đủ bài chính theo thứ tự sách và có quyền cả cuốn", async () => {
    const result = await published.getReadableChapterLessons("mini", buyer);
    expect(result?.lessons).toEqual([
      { id: "opening", title: "Bài đầu" },
      { id: "secret", title: "Bài khóa" },
      { id: "closing", title: "Bài cuối" },
    ]);
    expect(result?.fullAccess).toBe(true);
  });

  it("kiểm quyền hỏng thì bài khóa bị loại (an toàn); sách chưa đăng trả null", async () => {
    expect((await published.getReadableChapterLessons("mini", broken))?.lessons.map((l) => l.id)).toEqual(["opening", "closing"]);
    expect(await published.getReadableChapterLessons("khong-co", buyer)).toBeNull();
  });
});

describe("filterProgressTargets (gộp dấu của khách)", () => {
  it("bỏ bài lạ, bài khóa chưa mua và bài trùng", async () => {
    const input = ["opening", "secret", "khong-co", "opening", "intro"];
    expect(await published.filterProgressTargets("mini", input, notBought)).toEqual(["opening", "intro"]);
    expect(await published.filterProgressTargets("mini", input, buyer)).toEqual(["opening", "secret", "intro"]);
  });

  it("sách không có trả notfound; kiểm quyền hỏng thì không nhận bài khóa", async () => {
    expect(await published.filterProgressTargets("khong-co", ["intro"], buyer)).toBe("notfound");
    expect(await published.filterProgressTargets("mini", ["secret"], broken)).toEqual([]);
  });
});
