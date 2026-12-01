import { NextRequest } from "next/server";
import { handleApiError, jsonOk } from "@/lib/api/response";
import {
  DEVICE_COOKIE_NAME,
  MOCK_USER_COOKIE_NAME,
  isMockBackend,
} from "@/lib/auth/config";
import { hashDeviceToken } from "@/lib/auth/device";
import { createSupabaseServerClient } from "@/lib/auth/supabase";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

/**
 * Revoke current device session and clear auth cookies
 * Thu hồi phiên thiết bị hiện tại và đăng xuất
 */
export async function POST(request: NextRequest) {
  try {
    const repo = createRepository();
    const rawToken = request.cookies.get(DEVICE_COOKIE_NAME)?.value;

    if (rawToken) {
      const tokenHash = hashDeviceToken(rawToken);
      const session = await repo.getSessionByTokenHash(tokenHash);
      if (session && session.revokedAt === null) {
        await repo.revokeActiveSession(session.id, new Date().toISOString());
      }
    }

    if (!isMockBackend()) {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    }

    const response = jsonOk({ loggedOut: true });
    response.cookies.delete(DEVICE_COOKIE_NAME);
    response.cookies.delete(MOCK_USER_COOKIE_NAME);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
