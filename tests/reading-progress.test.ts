import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { LocalJsonRepository } from "@/lib/repositories/local-json-repository";

/** M6.2: dấu "đã học" của sách đã đăng. Đáp án viết cứng trong test. */

const dirs: string[] = [];
afterEach(async () => {
  while (dirs.length) await fs.rm(dirs.pop()!, { recursive: true, force: true });
});

async function repo() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "fd-progress-"));
  dirs.push(dir);
  const r = new LocalJsonRepository(path.join(dir, "db.json"));
  await r.seed({ profiles: [], series: [], books: [], combos: [], pricingPlans: [], orders: [], entitlements: [], entitlementLogs: [] });
  return r;
}

const at = "2026-12-02T10:00:00.000Z";
const mark = (r: LocalJsonRepository, userId: string, bookId: string, lessonSlug: string, completed: boolean) =>
  r.setLessonCompleted({ userId, bookId, lessonSlug, completed, nowIso: at });

describe("setLessonCompleted", () => {
  it("ghi dấu một bài, ghi lại lần hai không bị trùng", async () => {
    const r = await repo();
    await mark(r, "u1", "b1", "limit-idea", true);
    const second = await mark(r, "u1", "b1", "limit-idea", true);
    expect(second.completedLessons).toEqual(["limit-idea"]);
    expect(second.lastLessonSlug).toBe("limit-idea");
  });

  it("bỏ dấu chỉ bỏ đúng bài đó", async () => {
    const r = await repo();
    await mark(r, "u1", "b1", "a", true);
    await mark(r, "u1", "b1", "b", true);
    const after = await mark(r, "u1", "b1", "a", false);
    expect(after.completedLessons).toEqual(["b"]);
    expect((await r.getReadingProgress("u1", "b1"))?.completedLessons).toEqual(["b"]);
  });

  it("bỏ dấu khi chưa có hàng nào cũng không lỗi", async () => {
    const r = await repo();
    const result = await mark(r, "u1", "b1", "a", false);
    expect(result.completedLessons).toEqual([]);
  });

  it("không đụng dấu của sách khác hay người khác", async () => {
    const r = await repo();
    await mark(r, "u1", "b1", "a", true);
    await mark(r, "u1", "b2", "a", true);
    await mark(r, "u2", "b1", "a", true);
    await mark(r, "u1", "b1", "a", false);
    expect((await r.getReadingProgress("u1", "b2"))?.completedLessons).toEqual(["a"]);
    expect((await r.getReadingProgress("u2", "b1"))?.completedLessons).toEqual(["a"]);
    expect((await r.getReadingProgress("u1", "b1"))?.completedLessons).toEqual([]);
  });

  it("giữ nguyên phần trăm cuộn của tiến độ cũ", async () => {
    const r = await repo();
    await r.saveReadingProgress({ userId: "u1", bookId: "b1", lastLessonSlug: "x", percentComplete: 40, nowIso: at });
    const after = await mark(r, "u1", "b1", "y", true);
    expect(after.percentComplete).toBe(40);
    expect(after.completedLessons).toEqual(["y"]);
  });
});
