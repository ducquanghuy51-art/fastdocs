import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it } from "vitest";
import { POST as switchUserPost } from "@/app/api/dev/switch-user/route";
import { AppApiError } from "@/lib/api/response";
import {
  hashDeviceToken,
  parseDeviceLabel,
  registerOrRefreshDeviceSession,
  revokeDeviceSessionById,
  verifyDeviceSession,
} from "@/lib/auth/device";
import { LocalJsonRepository } from "@/lib/repositories/local-json-repository";
import type { LocalDbSchema, ProfileRecord } from "@/lib/repositories/types";

const tempDirs: string[] = [];
const originalDataBackend = process.env.DATA_BACKEND;

afterEach(async () => {
  process.env.DATA_BACKEND = originalDataBackend;
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

async function createIsolatedRepo(): Promise<{
  repo: LocalJsonRepository;
  student: ProfileRecord;
  otherStudent: ProfileRecord;
  admin: ProfileRecord;
}> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "fastdocs-m1-"));
  tempDirs.push(tmpDir);
  const repo = new LocalJsonRepository(path.join(tmpDir, "db.json"));

  const student: ProfileRecord = {
    id: "u-student-1",
    email: "student1@fastdocs.vn",
    fullName: "Học viên 1",
    role: "user",
    reportCooldownUntil: null,
    createdAt: "2026-12-01T00:00:00.000Z",
  };
  const otherStudent: ProfileRecord = {
    id: "u-student-2",
    email: "student2@fastdocs.vn",
    fullName: "Học viên 2",
    role: "user",
    reportCooldownUntil: null,
    createdAt: "2026-12-01T00:00:00.000Z",
  };
  const admin: ProfileRecord = {
    id: "u-admin-1",
    email: "admin1@fastdocs.vn",
    fullName: "Admin 1",
    role: "admin",
    reportCooldownUntil: null,
    createdAt: "2026-12-01T00:00:00.000Z",
  };

  const seed: LocalDbSchema = {
    profiles: [student, otherStudent, admin],
    series: [],
    books: [],
    combos: [],
    pricingPlans: [],
    orders: [],
    entitlements: [],
    activeSessions: [],
  };
  await repo.seed(seed);

  return { repo, student, otherStudent, admin };
}

describe("M1 Auth & Device Limit — Unit & Integration Tests", () => {
  it("parses User-Agent strings into clean Vietnamese/technical labels", () => {
    expect(
      parseDeviceLabel(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
      )
    ).toBe("Chrome · Windows");

    expect(
      parseDeviceLabel(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
      )
    ).toBe("Safari · iPhone");

    expect(
      parseDeviceLabel(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0"
      )
    ).toBe("Edge · Windows");

    expect(parseDeviceLabel("")).toBe("Trình duyệt web");
  });

  it("hashes device token deterministically with SHA-256 (known test vector)", () => {
    const digest = hashDeviceToken("abc");
    // Known standard SHA-256("abc")
    expect(digest).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
    expect(hashDeviceToken("fastdocs-test-token")).toMatch(/^[0-9a-f]{64}$/);
  });

  it("enforces 2-device limit for student: 3rd device revokes 1st with DEVICE_REVOKED", async () => {
    const { repo, student } = await createIsolatedRepo();

    const d1 = await registerOrRefreshDeviceSession({
      repo,
      user: student,
      userAgent: "Chrome/131 Windows",
      now: new Date("2026-12-01T10:00:00.000Z"),
    });
    const d2 = await registerOrRefreshDeviceSession({
      repo,
      user: student,
      userAgent: "Safari/18 iPhone",
      now: new Date("2026-12-01T10:01:00.000Z"),
    });
    expect(d1.revokedSessionIds).toEqual([]);
    expect(d2.revokedSessionIds).toEqual([]);

    const d3 = await registerOrRefreshDeviceSession({
      repo,
      user: student,
      userAgent: "Firefox/132 Linux",
      now: new Date("2026-12-01T10:02:00.000Z"),
    });

    expect(d3.maxDevices).toBe(2);
    expect(d3.revokedSessionIds).toEqual([d1.session.id]);

    const active = await repo.listActiveSessionsByUser(student.id);
    expect(active).toHaveLength(2);
    expect(active.map((s) => s.id).sort()).toEqual(
      [d2.session.id, d3.session.id].sort()
    );

    await expect(
      verifyDeviceSession({
        repo,
        user: student,
        rawToken: d1.rawToken,
        now: new Date("2026-12-01T10:03:00.000Z"),
      })
    ).rejects.toMatchObject({
      status: 401,
      code: "DEVICE_REVOKED",
    });

    const verified2 = await verifyDeviceSession({
      repo,
      user: student,
      rawToken: d2.rawToken,
      now: new Date("2026-12-01T10:03:00.000Z"),
    });
    expect(verified2.id).toBe(d2.session.id);
  });

  it("enforces 5-device limit for admin: 5 devices stay active, 6th revokes 1st", async () => {
    const { repo, admin } = await createIsolatedRepo();
    const tokens: Array<{ id: string; rawToken: string }> = [];

    for (let i = 0; i < 5; i += 1) {
      const reg = await registerOrRefreshDeviceSession({
        repo,
        user: admin,
        userAgent: `Device-${i + 1}`,
        now: new Date(`2026-12-01T10:0${i}:00.000Z`),
      });
      expect(reg.revokedSessionIds).toEqual([]);
      tokens.push({ id: reg.session.id, rawToken: reg.rawToken });
    }

    expect(await repo.listActiveSessionsByUser(admin.id)).toHaveLength(5);

    const sixth = await registerOrRefreshDeviceSession({
      repo,
      user: admin,
      userAgent: "Device-6",
      now: new Date("2026-12-01T10:10:00.000Z"),
    });
    expect(sixth.maxDevices).toBe(5);
    expect(sixth.revokedSessionIds).toEqual([tokens[0].id]);
    expect(await repo.listActiveSessionsByUser(admin.id)).toHaveLength(5);
  });

  it("throttles lastSeenAt updates to once per 5 minutes", async () => {
    const { repo, student } = await createIsolatedRepo();
    const reg = await registerOrRefreshDeviceSession({
      repo,
      user: student,
      now: new Date("2026-12-01T10:00:00.000Z"),
    });

    // After 2 minutes: should NOT update DB
    const after2Min = await verifyDeviceSession({
      repo,
      user: student,
      rawToken: reg.rawToken,
      now: new Date("2026-12-01T10:02:00.000Z"),
    });
    expect(after2Min.lastSeenAt).toBe("2026-12-01T10:00:00.000Z");

    // After 6 minutes: SHOULD update DB
    const after6Min = await verifyDeviceSession({
      repo,
      user: student,
      rawToken: reg.rawToken,
      now: new Date("2026-12-01T10:06:00.000Z"),
    });
    expect(after6Min.lastSeenAt).toBe("2026-12-01T10:06:00.000Z");
    const persisted = await repo.getSessionById(reg.session.id);
    expect(persisted?.lastSeenAt).toBe("2026-12-01T10:06:00.000Z");
  });

  it("allows user to revoke own session and forbids revoking another user's session", async () => {
    const { repo, student, otherStudent } = await createIsolatedRepo();
    const s1 = await registerOrRefreshDeviceSession({ repo, user: student });
    const otherSession = await registerOrRefreshDeviceSession({
      repo,
      user: otherStudent,
    });

    await expect(
      revokeDeviceSessionById({
        repo,
        actorUser: student,
        sessionId: otherSession.session.id,
      })
    ).rejects.toThrowError(AppApiError);

    await expect(
      revokeDeviceSessionById({
        repo,
        actorUser: student,
        sessionId: otherSession.session.id,
      })
    ).rejects.toMatchObject({
      status: 403,
      code: "FORBIDDEN",
    });

    const revoked = await revokeDeviceSessionById({
      repo,
      actorUser: student,
      sessionId: s1.session.id,
      now: new Date("2026-12-01T11:00:00.000Z"),
    });
    expect(revoked.revokedAt).toBe("2026-12-01T11:00:00.000Z");
  });

  it("disables /api/dev/switch-user with 404 when DATA_BACKEND is supabase", async () => {
    process.env.DATA_BACKEND = "supabase";
    const req = new NextRequest("http://localhost:3000/api/dev/switch-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "admin" }),
    });

    const res = await switchUserPost(req);
    expect(res.status).toBe(404);
    const body = (await res.json()) as {
      ok: boolean;
      error: { code: string };
    };
    expect(body.ok).toBe(false);
    expect(body.error.code).toBe("NOT_FOUND");
  });
});
