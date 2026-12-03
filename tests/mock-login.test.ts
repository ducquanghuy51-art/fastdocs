import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as sessionSync } from "@/app/api/auth/session-sync/route";
import { POST as switchUser } from "@/app/api/dev/switch-user/route";
import { GET as callback } from "@/app/auth/callback/route";
import { isMockLoginEnabled } from "@/lib/auth/config";
import { getCurrentUser } from "@/lib/auth/session";

/** F1 (xem tổng thể M6): bản build chạy dữ liệu giả không được cho ai nhận danh tính bằng bất kỳ lối nào. */

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => ({ value: "user-admin-001" }) }) }));

afterEach(() => vi.unstubAllEnvs());

const admin = { id: "user-admin-001", email: "admin@fastdocs.vn", fullName: null, role: "admin", reportCooldownUntil: null, createdAt: "" };
const repo = { getProfileById: async () => admin } as never;
const post = (url: string, body: unknown) =>
  new NextRequest(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

function asBuild(backend: string) {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("DATA_BACKEND", backend);
}

describe("đăng nhập giả ở bản build", () => {
  it("chỉ bật khi mock và không phải bản build", () => {
    vi.stubEnv("DATA_BACKEND", "mock");
    vi.stubEnv("NODE_ENV", "development");
    expect(isMockLoginEnabled()).toBe(true);
    vi.stubEnv("NODE_ENV", "production");
    expect(isMockLoginEnabled()).toBe(false);
    vi.stubEnv("DATA_BACKEND", "supabase");
    vi.stubEnv("NODE_ENV", "development");
    expect(isMockLoginEnabled()).toBe(false);
  });

  it("cookie giả: bản dev nhận, bản build coi là khách", async () => {
    vi.stubEnv("DATA_BACKEND", "mock");
    expect((await getCurrentUser(repo))?.id).toBe("user-admin-001");
    asBuild("mock");
    expect(await getCurrentUser(repo)).toBeNull();
  });

  it("đổi vai trả 404, không đặt cookie", async () => {
    asBuild("mock");
    const res = await switchUser(post("http://localhost/api/dev/switch-user", { role: "admin" }));
    expect(res.status).toBe(404);
    expect(res.headers.getSetCookie()).toEqual([]);
  });

  it("đăng nhập chỉ bằng email bị từ chối, không đặt cookie", async () => {
    asBuild("mock");
    for (const mode of ["login", "register"]) {
      const res = await sessionSync(post("http://localhost/api/auth/session-sync", { email: "admin@fastdocs.vn", mode }));
      expect(res.status).toBe(404);
      expect(res.headers.getSetCookie()).toEqual([]);
    }
  });

  it("đường callback không nhận mockUserId hay email, không đặt cookie", async () => {
    asBuild("mock");
    for (const query of ["mockUserId=user-admin-001", "email=admin@fastdocs.vn"]) {
      const res = await callback(new NextRequest(`http://localhost/auth/callback?${query}`));
      expect(res.headers.get("location")).toBe("http://localhost/login");
      expect(res.headers.getSetCookie()).toEqual([]);
    }
  });
});
