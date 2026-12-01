import { cookies } from "next/headers";
import { AppApiError } from "@/lib/api/response";
import { createRepository } from "@/lib/repositories/local-json-repository";
import type {
  ActiveSessionRecord,
  AppRepository,
  ProfileRecord,
} from "@/lib/repositories/types";
import { DEVICE_COOKIE_NAME } from "./config";
import { verifyDeviceSession } from "./device";
import { getCurrentUser } from "./session";

/**
 * Require authenticated user; throws 401 UNAUTHENTICATED if missing
 * Bắt buộc đã đăng nhập; trả 401 UNAUTHENTICATED nếu chưa có phiên
 */
export async function requireUser(
  repo: AppRepository = createRepository()
): Promise<ProfileRecord> {
  const user = await getCurrentUser(repo);
  if (!user) {
    throw new AppApiError(
      401,
      "UNAUTHENTICATED",
      "Vui lòng đăng nhập để tiếp tục thao tác."
    );
  }
  return user;
}

/**
 * Require authenticated user AND non-revoked mb_device_token
 * Bắt buộc đã đăng nhập và thiết bị còn hiệu lực (chưa bị thu hồi)
 */
export async function requireDeviceSession(
  repo: AppRepository = createRepository()
): Promise<{
  user: ProfileRecord;
  session: ActiveSessionRecord;
  rawToken: string;
}> {
  const user = await requireUser(repo);
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(DEVICE_COOKIE_NAME)?.value ?? null;

  const session = await verifyDeviceSession({
    repo,
    user,
    rawToken,
  });

  return {
    user,
    session,
    rawToken: rawToken as string,
  };
}

/**
 * Require admin role AND valid device session
 * Bắt buộc quyền quản trị viên (role === 'admin') cùng phiên thiết bị hợp lệ
 */
export async function requireAdmin(
  repo: AppRepository = createRepository()
): Promise<{
  user: ProfileRecord;
  session: ActiveSessionRecord;
  rawToken: string;
}> {
  const ctx = await requireDeviceSession(repo);
  if (ctx.user.role !== "admin") {
    throw new AppApiError(
      403,
      "FORBIDDEN",
      "Bạn không có quyền truy cập khu vực quản trị."
    );
  }
  return ctx;
}
