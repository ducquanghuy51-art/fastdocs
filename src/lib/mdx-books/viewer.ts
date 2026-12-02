import { cookies } from "next/headers";
import { DEVICE_COOKIE_NAME } from "@/lib/auth/config";
import { getCurrentUser } from "@/lib/auth/session";
import { createRepository } from "@/lib/repositories/local-json-repository";
import { createViewer, type Viewer } from "./published";

/** Người đang xem theo cookie của yêu cầu hiện tại (chỉ dùng ở máy chủ). */
export async function getViewer(): Promise<{ viewer: Viewer; user: Awaited<ReturnType<typeof getCurrentUser>> }> {
  const repo = createRepository();
  const [user, cookieStore] = await Promise.all([getCurrentUser(repo), cookies()]);
  const rawDeviceToken = cookieStore.get(DEVICE_COOKIE_NAME)?.value ?? null;
  return { viewer: createViewer({ repo, user, rawDeviceToken }), user };
}
