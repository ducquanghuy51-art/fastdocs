import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { AppApiError, handleApiError } from "@/lib/api/response";
import { DEVICE_COOKIE_NAME } from "@/lib/auth/config";
import { getCurrentUser } from "@/lib/auth/session";
import { canReadBookPaidContent } from "@/lib/mdx-books/access";
import { createSignedBookMediaUrl } from "@/lib/mdx-books/content-source";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

const MIME_MAP: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".json": "application/json; charset=utf-8",
};

/**
 * Protected media proxy: checks free vs paid access, issues 15-min Signed URL in Supabase mode
 * Bảo vệ tài nguyên media bài học: kiểm tra quyền trước khi cấp Signed URL 15 phút hoặc đọc local
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ bookSlug: string; path: string[] }> }
) {
  try {
    const { bookSlug, path: pathSegments } = await context.params;
    const relPath = pathSegments.join("/");

    if (!relPath || relPath.includes("..")) {
      throw new AppApiError(400, "VALIDATION_ERROR", "Đường dẫn tài nguyên không hợp lệ.");
    }

    const isFreeAsset = relPath.startsWith("free/");
    if (!isFreeAsset) {
      const repo = createRepository();
      const user = await getCurrentUser(repo);
      const rawToken = request.cookies.get(DEVICE_COOKIE_NAME)?.value ?? null;
      const decision = await canReadBookPaidContent({
        repo,
        user,
        rawDeviceToken: rawToken,
        bookSlug,
      });

      if (!decision.allowed) {
        if (decision.reason === "unauthenticated") {
          throw new AppApiError(401, "UNAUTHENTICATED", "Vui lòng đăng nhập.");
        }
        if (decision.reason === "device_revoked") {
          throw new AppApiError(401, "DEVICE_REVOKED", "Phiên thiết bị đã bị thu hồi.");
        }
        throw new AppApiError(403, "FORBIDDEN", "Nội dung yêu cầu mở khóa sách.");
      }
    }

    if ((process.env.CONTENT_SOURCE ?? "local") === "supabase") {
      const signedUrl = await createSignedBookMediaUrl(bookSlug, relPath, 900);
      return NextResponse.redirect(signedUrl, {
        status: 302,
        headers: { "Cache-Control": "private, no-store" },
      });
    }

    const baseDir = path.resolve(process.cwd(), "mock-books", bookSlug, "media");
    const targetFile = path.resolve(baseDir, ...pathSegments);
    if (!targetFile.startsWith(baseDir + path.sep)) {
      throw new AppApiError(400, "VALIDATION_ERROR", "Đường dẫn vượt phạm vi cho phép.");
    }

    let fileBuf: Buffer;
    try {
      fileBuf = await fs.readFile(targetFile);
    } catch {
      throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy tài nguyên media.");
    }

    const ext = path.extname(targetFile).toLowerCase();
    return new NextResponse(new Uint8Array(fileBuf), {
      status: 200,
      headers: {
        "Content-Type": MIME_MAP[ext] ?? "application/octet-stream",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
