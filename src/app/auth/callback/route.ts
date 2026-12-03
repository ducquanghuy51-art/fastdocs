import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  DEVICE_COOKIE_NAME,
  MOCK_USER_COOKIE_NAME,
  isMockBackend,
  isMockLoginEnabled,
} from "@/lib/auth/config";
import {
  buildDeviceCookieOptions,
  registerOrRefreshDeviceSession,
} from "@/lib/auth/device";
import { createSupabaseServerClient } from "@/lib/auth/supabase";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

function sanitizeNextPath(rawNext: string | null): string {
  if (!rawNext) return "/";
  if (!rawNext.startsWith("/") || rawNext.startsWith("//")) return "/";
  return rawNext;
}

/**
 * OAuth / Magic Link callback handler with device session registration
 * Xử lý callback OAuth / Magic Link và đăng ký phiên thiết bị
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const nextPath = sanitizeNextPath(url.searchParams.get("next"));
  const repo = createRepository();
  const existingRawToken = request.cookies.get(DEVICE_COOKIE_NAME)?.value ?? null;
  const userAgent = request.headers.get("user-agent");

  if (isMockBackend()) {
    if (!isMockLoginEnabled()) {
      return NextResponse.redirect(new URL("/login", url.origin));
    }
    const mockUserId = url.searchParams.get("mockUserId")?.trim();
    const email = url.searchParams.get("email")?.trim().toLowerCase();

    let profile = mockUserId ? await repo.getProfileById(mockUserId) : null;
    if (!profile && email) {
      profile =
        (await repo.getProfileByEmail(email)) ??
        (await repo.upsertProfile({
          id: `user-${crypto.randomUUID().slice(0, 8)}`,
          email,
          fullName: url.searchParams.get("fullName")?.trim() || null,
          role: "user",
        }));
    }

    if (!profile) {
      return NextResponse.redirect(new URL("/login?error=missing_mock_user", url.origin));
    }

    const reg = await registerOrRefreshDeviceSession({
      repo,
      user: profile,
      existingRawToken,
      userAgent,
    });

    const response = NextResponse.redirect(new URL(nextPath, url.origin));
    response.headers.set("Cache-Control", "private, no-store");
    response.cookies.set(MOCK_USER_COOKIE_NAME, profile.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    response.cookies.set(DEVICE_COOKIE_NAME, reg.rawToken, buildDeviceCookieOptions());
    return response;
  }

  const code = url.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(new URL("/login?error=missing_code", url.origin));
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user || !data.user.email) {
    return NextResponse.redirect(new URL("/login?error=oauth_failed", url.origin));
  }

  const fullName =
    typeof data.user.user_metadata?.full_name === "string"
      ? data.user.user_metadata.full_name
      : null;

  const profile = await repo.upsertProfile({
    id: data.user.id,
    email: data.user.email,
    fullName,
  });

  const reg = await registerOrRefreshDeviceSession({
    repo,
    user: profile,
    existingRawToken,
    userAgent,
  });

  const response = NextResponse.redirect(new URL(nextPath, url.origin));
  response.headers.set("Cache-Control", "private, no-store");
  response.cookies.set(DEVICE_COOKIE_NAME, reg.rawToken, buildDeviceCookieOptions());
  return response;
}
