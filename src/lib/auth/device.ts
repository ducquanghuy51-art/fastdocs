import crypto from "node:crypto";
import { AppApiError } from "@/lib/api/response";
import type {
  ActiveSessionRecord,
  AppRepository,
  ProfileRecord,
} from "@/lib/repositories/types";
import {
  DEVICE_COOKIE_MAX_AGE,
  LAST_SEEN_THROTTLE_MS,
  getMaxDevicesForRole,
} from "./config";

/**
 * Generate a 32-byte random device token encoded as base64url
 * Sinh token thiết bị ngẫu nhiên 32 bytes dạng base64url
 */
export function generateDeviceToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

/**
 * Hash raw device token with SHA-256 hex (never store raw token in DB)
 * Băm SHA-256 cho token thiết bị (tuyệt đối không lưu token gốc trong DB)
 */
export function hashDeviceToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken, "utf8").digest("hex");
}

/**
 * Derive a clean human-readable device label from User-Agent
 * Rút gọn nhãn thiết bị dễ hiểu từ chuỗi User-Agent
 */
export function parseDeviceLabel(userAgent?: string | null): string {
  const ua = (userAgent ?? "").trim();
  if (!ua) return "Trình duyệt web";

  let browser = "Trình duyệt";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = "Safari";

  let os = "";
  if (/iPhone/i.test(ua)) os = "iPhone";
  else if (/iPad/i.test(ua)) os = "iPad";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Macintosh|Mac OS X/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  if (browser === "Trình duyệt" && !os) return "Trình duyệt web";
  return os ? `${browser} · ${os}` : browser;
}

export function buildDeviceCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: DEVICE_COOKIE_MAX_AGE,
  };
}

export interface RegisterDeviceResult {
  rawToken: string;
  session: ActiveSessionRecord;
  maxDevices: number;
  revokedSessionIds: string[];
}

/**
 * Register a new device session or refresh an existing active one, revoking oldest sessions beyond role limit
 * Đăng ký mới hoặc làm mới phiên thiết bị, tự động thu hồi phiên cũ nhất nếu vượt hạn mức vai trò
 */
export async function registerOrRefreshDeviceSession(params: {
  repo: AppRepository;
  user: ProfileRecord;
  existingRawToken?: string | null;
  userAgent?: string | null;
  now?: Date;
}): Promise<RegisterDeviceResult> {
  const { repo, user, existingRawToken, userAgent, now = new Date() } = params;
  const nowIso = now.toISOString();
  const maxDevices = getMaxDevicesForRole(user.role);

  if (existingRawToken) {
    const existingHash = hashDeviceToken(existingRawToken);
    const existing = await repo.getSessionByTokenHash(existingHash);
    if (existing && existing.userId === user.id && existing.revokedAt === null) {
      await repo.touchActiveSession(existing.id, nowIso);
      const revokedSessionIds = await repo.revokeOldestSessionsOverLimit(
        user.id,
        maxDevices,
        nowIso
      );
      return {
        rawToken: existingRawToken,
        session: { ...existing, lastSeenAt: nowIso },
        maxDevices,
        revokedSessionIds,
      };
    }
  }

  const rawToken = generateDeviceToken();
  const tokenHash = hashDeviceToken(rawToken);
  const deviceLabel = parseDeviceLabel(userAgent);

  const session = await repo.createActiveSession({
    userId: user.id,
    deviceTokenHash: tokenHash,
    deviceLabel,
    userAgent: userAgent ?? null,
    lastSeenAt: nowIso,
    createdAt: nowIso,
  });

  const revokedSessionIds = await repo.revokeOldestSessionsOverLimit(
    user.id,
    maxDevices,
    nowIso
  );

  return {
    rawToken,
    session,
    maxDevices,
    revokedSessionIds,
  };
}

/**
 * Verify device token belongs to active non-revoked session and throttle lastSeenAt updates (5 min)
 * Kiểm tra phiên thiết bị còn hợp lệ và tối ưu cập nhật last_seen_at mỗi 5 phút
 */
export async function verifyDeviceSession(params: {
  repo: AppRepository;
  user: ProfileRecord;
  rawToken?: string | null;
  now?: Date;
}): Promise<ActiveSessionRecord> {
  const { repo, user, rawToken, now = new Date() } = params;
  const maxDevices = getMaxDevicesForRole(user.role);

  if (!rawToken) {
    throw new AppApiError(
      401,
      "DEVICE_REVOKED",
      `Phiên thiết bị không hợp lệ hoặc đã đăng xuất (giới hạn ${maxDevices} thiết bị). Vui lòng đăng nhập lại.`
    );
  }

  const tokenHash = hashDeviceToken(rawToken);
  const session = await repo.getSessionByTokenHash(tokenHash);

  if (!session || session.userId !== user.id || session.revokedAt !== null) {
    throw new AppApiError(
      401,
      "DEVICE_REVOKED",
      `Tài khoản đã đăng nhập trên thiết bị mới (giới hạn ${maxDevices} thiết bị). Vui lòng đăng nhập lại.`
    );
  }

  const elapsedMs = now.getTime() - Date.parse(session.lastSeenAt);
  if (!Number.isFinite(elapsedMs) || elapsedMs > LAST_SEEN_THROTTLE_MS) {
    const nowIso = now.toISOString();
    await repo.touchActiveSession(session.id, nowIso);
    return { ...session, lastSeenAt: nowIso };
  }

  return session;
}

/**
 * Allow a user to revoke one of their own active sessions
 * Cho phép người dùng tự thu hồi một phiên thiết bị của chính mình
 */
export async function revokeDeviceSessionById(params: {
  repo: AppRepository;
  actorUser: ProfileRecord;
  sessionId: string;
  now?: Date;
}): Promise<ActiveSessionRecord> {
  const { repo, actorUser, sessionId, now = new Date() } = params;
  const target = await repo.getSessionById(sessionId);

  if (!target) {
    throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy phiên thiết bị cần xóa.");
  }

  if (target.userId !== actorUser.id) {
    throw new AppApiError(
      403,
      "FORBIDDEN",
      "Bạn không có quyền đăng xuất thiết bị của tài khoản khác."
    );
  }

  const nowIso = now.toISOString();
  if (target.revokedAt === null) {
    await repo.revokeActiveSession(target.id, nowIso);
    return { ...target, revokedAt: nowIso };
  }
  return target;
}
