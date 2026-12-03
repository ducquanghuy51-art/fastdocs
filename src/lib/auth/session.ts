import { cookies } from "next/headers";
import { createRepository } from "@/lib/repositories/local-json-repository";
import type { AppRepository, ProfileRecord } from "@/lib/repositories/types";
import { MOCK_USER_COOKIE_NAME, isMockBackend, isMockLoginEnabled } from "./config";
import { createSupabaseServerClient } from "./supabase";

/**
 * Resolve current authenticated user profile from mock cookie or Supabase session
 * Lấy hồ sơ người dùng đang đăng nhập từ cookie mock hoặc phiên Supabase Auth
 */
export async function getCurrentUser(
  repo: AppRepository = createRepository()
): Promise<ProfileRecord | null> {
  if (isMockBackend()) {
    // Bản build không tin cookie giả: ai cũng tự đặt được.
    if (!isMockLoginEnabled()) return null;
    const cookieStore = await cookies();
    const mockUserId = cookieStore.get(MOCK_USER_COOKIE_NAME)?.value?.trim();
    if (!mockUserId || mockUserId === "guest") {
      return null;
    }
    return repo.getProfileById(mockUserId);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email) {
    return null;
  }

  const existing = await repo.getProfileById(user.id);
  if (existing) return existing;

  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null;

  return repo.upsertProfile({
    id: user.id,
    email: user.email,
    fullName,
    role: "user",
  });
}
