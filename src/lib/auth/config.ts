import type { UserRole } from "@/lib/repositories/types";

export const DEVICE_COOKIE_NAME = "mb_device_token";
export const MOCK_USER_COOKIE_NAME = "fd_mock_user_id";
export const DEVICE_COOKIE_MAX_AGE = 90 * 24 * 60 * 60; // 90 days / 90 ngày
export const LAST_SEEN_THROTTLE_MS = 5 * 60 * 1000; // 5 minutes / 5 phút

/**
 * Determine whether the app runs in local mock mode
 * Kiểm tra ứng dụng đang chạy ở chế độ mock hay Supabase thật
 */
export function isMockBackend(): boolean {
  return (process.env.DATA_BACKEND ?? "mock") === "mock";
}

/** Thông báo khi bản chạy thật chưa có đăng nhập thật. */
export const MOCK_LOGIN_DISABLED_MESSAGE = "Đăng nhập chưa được cấu hình trên máy chủ này.";

/**
 * MỘT chỗ quyết được dùng đăng nhập giả hay không: chỉ ở chế độ mock VÀ không phải bản build.
 * Đăng nhập giả không có mật khẩu, nên ở bản build (kể cả khi quên khai `DATA_BACKEND`) phải tắt hẳn:
 * mọi người đều là khách.
 */
export function isMockLoginEnabled(): boolean {
  return isMockBackend() && process.env.NODE_ENV !== "production";
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Resolve concurrent device limit by role (2 for user, 5 for admin)
 * Lấy giới hạn thiết bị đồng thời theo vai trò (2 cho học viên, 5 cho admin)
 */
export function getMaxDevicesForRole(role: UserRole): number {
  if (role === "admin") {
    return parsePositiveInt(process.env.MAX_ACTIVE_DEVICES_ADMIN, 5);
  }
  return parsePositiveInt(process.env.MAX_ACTIVE_DEVICES_USER, 2);
}
