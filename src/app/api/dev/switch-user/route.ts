import { NextRequest } from "next/server";
import { z } from "zod";
import { AppApiError, handleApiError, jsonOk } from "@/lib/api/response";
import {
  DEVICE_COOKIE_NAME,
  MOCK_USER_COOKIE_NAME,
  isMockLoginEnabled,
} from "@/lib/auth/config";
import {
  buildDeviceCookieOptions,
  hashDeviceToken,
  registerOrRefreshDeviceSession,
} from "@/lib/auth/device";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

const switchUserSchema = z.object({
  role: z.enum(["guest", "user", "admin"]),
});

const ROLE_TO_MOCK_USER_ID: Record<"user" | "admin", string> = {
  user: "user-student-001",
  admin: "user-admin-001",
};

/**
 * Switch mock role in DATA_BACKEND=mock mode (disabled with 404 in production)
 * Chuyển nhanh vai trò kiểm thử trong chế độ mock (trả 404 ở môi trường thật)
 */
export async function POST(request: NextRequest) {
  try {
    if (!isMockLoginEnabled()) {
      throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy tài nguyên yêu cầu.");
    }

    const body = switchUserSchema.parse(await request.json());
    const repo = createRepository();
    const existingRawToken = request.cookies.get(DEVICE_COOKIE_NAME)?.value ?? null;

    if (body.role === "guest") {
      if (existingRawToken) {
        const existingSession = await repo.getSessionByTokenHash(
          hashDeviceToken(existingRawToken)
        );
        if (existingSession && existingSession.revokedAt === null) {
          await repo.revokeActiveSession(
            existingSession.id,
            new Date().toISOString()
          );
        }
      }

      const response = jsonOk({
        role: "guest",
        user: null,
      });
      response.cookies.delete(MOCK_USER_COOKIE_NAME);
      response.cookies.delete(DEVICE_COOKIE_NAME);
      return response;
    }

    const mockUserId = ROLE_TO_MOCK_USER_ID[body.role];
    const user = await repo.getProfileById(mockUserId);
    if (!user) {
      throw new AppApiError(
        404,
        "NOT_FOUND",
        "Chưa có dữ liệu tài khoản mẫu. Hãy chạy npm run seed:mock trước."
      );
    }

    const reg = await registerOrRefreshDeviceSession({
      repo,
      user,
      existingRawToken,
      userAgent: request.headers.get("user-agent"),
    });

    const response = jsonOk({
      role: body.role,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      maxDevices: reg.maxDevices,
    });

    response.cookies.set(MOCK_USER_COOKIE_NAME, user.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    response.cookies.set(DEVICE_COOKIE_NAME, reg.rawToken, buildDeviceCookieOptions());
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
