import { handleApiError, jsonOk } from "@/lib/api/response";
import { getMaxDevicesForRole } from "@/lib/auth/config";
import { requireDeviceSession } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

/**
 * List active device sessions for the current authenticated user
 * Lấy danh sách thiết bị đang hoạt động và hạn mức thiết bị của tài khoản
 */
export async function GET() {
  try {
    const repo = createRepository();
    const { user, session: currentSession } = await requireDeviceSession(repo);
    const sessions = await repo.listActiveSessionsByUser(user.id);
    const maxDevices = getMaxDevicesForRole(user.role);

    return jsonOk({
      maxDevices,
      activeCount: sessions.length,
      sessions: sessions.map((s) => ({
        id: s.id,
        deviceLabel: s.deviceLabel ?? "Trình duyệt web",
        lastSeenAt: s.lastSeenAt,
        createdAt: s.createdAt,
        isCurrent: s.id === currentSession.id,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
