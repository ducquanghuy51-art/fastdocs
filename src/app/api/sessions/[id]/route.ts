import { handleApiError, jsonOk } from "@/lib/api/response";
import { DEVICE_COOKIE_NAME } from "@/lib/auth/config";
import { revokeDeviceSessionById } from "@/lib/auth/device";
import { requireDeviceSession } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

/**
 * Revoke a specific device session owned by the current user
 * Đăng xuất một thiết bị cụ thể thuộc sở hữu của người dùng hiện tại
 */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const repo = createRepository();
    const { user, session: currentSession } = await requireDeviceSession(repo);

    const revoked = await revokeDeviceSessionById({
      repo,
      actorUser: user,
      sessionId: id,
    });

    const revokedCurrent = revoked.id === currentSession.id;
    const response = jsonOk({
      revokedSessionId: revoked.id,
      revokedCurrent,
    });

    if (revokedCurrent) {
      response.cookies.delete(DEVICE_COOKIE_NAME);
    }

    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
