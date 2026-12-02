import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { POST as mergePost } from "@/app/api/mdx/progress/merge/route";
import { loadWithMerge, type MergeDeps } from "@/lib/mdx-books/progress-merge";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));

/** M6.4: gộp dấu của khách. Kho trình duyệt và máy chủ giả viết tay trong test. */
function fake(options: { guest: string[]; account: string[]; accepts?: (id: string) => boolean; failMerge?: boolean; failRemove?: boolean }) {
  const guest = new Set(options.guest);
  const account = new Set(options.account);
  const calls: string[][] = [];
  const deps: MergeDeps = {
    guest: {
      load: () => [...guest],
      remove: (_book, id) => {
        if (options.failRemove) throw new Error("trình duyệt chặn");
        guest.delete(id);
      },
    },
    fetchDone: async () => [...account],
    merge: async (_book, lessons) => {
      calls.push(lessons);
      if (options.failMerge) throw new Error("mất mạng");
      const accepted = lessons.filter(options.accepts ?? (() => true));
      accepted.forEach((id) => account.add(id));
      return { done: [...account], accepted };
    },
  };
  return { deps, guest, account, calls };
}

describe("loadWithMerge", () => {
  it("không có dấu khách thì chỉ đọc tài khoản, không gọi đường gộp", async () => {
    const f = fake({ guest: [], account: ["a"] });
    expect(await loadWithMerge("b", f.deps)).toEqual(["a"]);
    expect(f.calls).toEqual([]);
  });

  it("cộng dấu khách vào tài khoản, giữ dấu cũ, xóa khỏi trình duyệt", async () => {
    const f = fake({ guest: ["x", "a"], account: ["a"] });
    expect(await loadWithMerge("b", f.deps)).toEqual(["a", "x"]);
    expect([...f.guest]).toEqual([]);
  });

  it("bài máy chủ không nhận thì vẫn nằm trong trình duyệt", async () => {
    const f = fake({ guest: ["x", "locked"], account: [], accepts: (id) => id !== "locked" });
    expect(await loadWithMerge("b", f.deps)).toEqual(["x"]);
    expect([...f.guest]).toEqual(["locked"]);
  });

  it("gộp lỗi thì giữ nguyên dấu khách và vẫn trả dấu của tài khoản", async () => {
    const f = fake({ guest: ["x"], account: ["a"], failMerge: true });
    expect(await loadWithMerge("b", f.deps)).toEqual(["a"]);
    expect([...f.guest]).toEqual(["x"]);
  });

  it("không xóa được trong trình duyệt thì vẫn trả kết quả đã gộp", async () => {
    const f = fake({ guest: ["x"], account: [], failRemove: true });
    expect(await loadWithMerge("b", f.deps)).toEqual(["x"]);
  });
});

describe("đường /api/mdx/progress/merge", () => {
  it("khách (không có phiên) nhận 401", async () => {
    const request = new NextRequest("http://localhost/api/mdx/progress/merge", {
      method: "POST",
      body: JSON.stringify({ book: "calculus-intro", lessons: ["limit-idea"] }),
    });
    expect((await mergePost(request)).status).toBe(401);
  });
});
