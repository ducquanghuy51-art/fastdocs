import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { AppApiError, handleApiError, jsonOk } from "@/lib/api/response";
import {
  DEVICE_COOKIE_NAME,
  MOCK_LOGIN_DISABLED_MESSAGE,
  MOCK_USER_COOKIE_NAME,
  isMockBackend,
  isMockLoginEnabled,
} from "@/lib/auth/config";
import {
  buildDeviceCookieOptions,
  registerOrRefreshDeviceSession,
} from "@/lib/auth/device";
import { requireUser } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

const sessionSyncSchema = z
  .object({
    email: z.string().trim().email("Email không hợp lệ.").optional(),
    fullName: z.string().trim().max(120, "Họ tên tối đa 120 ký tự.").optional(),
    mode: z.enum(["login", "register"]).optional(),
  })
  .optional();

/**
 * Sync authenticated user session and enforce device limit (2 user / 5 admin)
 * Đồng bộ phiên đăng nhập và thực thi giới hạn thiết bị (2 học viên / 5 admin)
 */
export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const parsedJson = rawBody ? JSON.parse(rawBody) : undefined;
    const body = sessionSyncSchema.parse(parsedJson);

    if (isMockBackend() && !isMockLoginEnabled()) {
      throw new AppApiError(404, "NOT_FOUND", MOCK_LOGIN_DISABLED_MESSAGE);
    }

    const repo = createRepository();
    let user = null;
    let shouldSetMockCookie = false;

    if (isMockBackend() && body?.email) {
      const normalizedEmail = body.email.toLowerCase();
      const existing = await repo.getProfileByEmail(normalizedEmail);

      if (body.mode === "register") {
        if (existing) {
          throw new AppApiError(
            409,
            "INVALID_STATE_TRANSITION",
            "Email này đã được đăng ký. Vui lòng chuyển sang đăng nhập."
          );
        }
        user = await repo.upsertProfile({
          id: `user-${crypto.randomUUID().slice(0, 8)}`,
          email: normalizedEmail,
          fullName: body.fullName || "Học viên mới",
          role: "user",
        });
      } else {
        if (!existing) {
          throw new AppApiError(
            401,
            "UNAUTHENTICATED",
            "Không tìm thấy tài khoản với email này. Bạn có thể đăng ký mới hoặc dùng tài khoản mẫu."
          );
        }
        user = existing;
      }
      shouldSetMockCookie = true;
    } else {
      user = await requireUser(repo);
    }

    const existingRawToken = request.cookies.get(DEVICE_COOKIE_NAME)?.value ?? null;
    const userAgent = request.headers.get("user-agent");

    const reg = await registerOrRefreshDeviceSession({
      repo,
      user,
      existingRawToken,
      userAgent,
    });

    const response = jsonOk({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      session: {
        id: reg.session.id,
        deviceLabel: reg.session.deviceLabel,
        lastSeenAt: reg.session.lastSeenAt,
      },
      maxDevices: reg.maxDevices,
      revokedCount: reg.revokedSessionIds.length,
    });

    response.cookies.set(DEVICE_COOKIE_NAME, reg.rawToken, buildDeviceCookieOptions());
    if (shouldSetMockCookie) {
      response.cookies.set(MOCK_USER_COOKIE_NAME, user.id, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      });
    }

    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
