import { isMockLoginEnabled } from "@/lib/auth/config";
import { getCurrentUser } from "@/lib/auth/session";
import { MockRoleSwitcher } from "./MockRoleSwitcher";

/**
 * Server wrapper rendering MockRoleSwitcher only when DATA_BACKEND=mock
 * Thành phần bọc phía Server, chỉ hiển thị MockRoleSwitcher khi DATA_BACKEND=mock
 */
export async function MockRoleSwitcherHost() {
  if (!isMockLoginEnabled()) {
    return null;
  }

  const user = await getCurrentUser();
  const currentRole = user ? user.role : "guest";

  return (
    <MockRoleSwitcher
      currentRole={currentRole}
      currentEmail={user?.email ?? null}
    />
  );
}
