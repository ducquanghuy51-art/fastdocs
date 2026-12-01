import { NextRequest, NextResponse } from "next/server";
import { AppApiError, handleApiError } from "@/lib/api/response";
import { DEVICE_COOKIE_NAME } from "@/lib/auth/config";
import { getCurrentUser } from "@/lib/auth/session";
import { canReadBookPaidContent } from "@/lib/mdx-books/access";
import { createBookContentSource } from "@/lib/mdx-books/content-source";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

/**
 * Serve self-contained interactive HTML asset for sandbox="allow-scripts" iframe
 * Phục vụ tệp HTML mô phỏng tương tác cho iframe sandbox="allow-scripts"
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ bookSlug: string; interactiveSlug: string }> }
) {
  try {
    const { bookSlug, interactiveSlug } = await context.params;
    const repo = createRepository();
    const source = createBookContentSource();
    const manifest = await source.getManifest(bookSlug);

    const asset = manifest.interactives.find(
      (i) => i.id === interactiveSlug || i.file === interactiveSlug
    );
    if (!asset) {
      throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy mô phỏng tương tác.");
    }

    if (asset.access === "paid") {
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
          throw new AppApiError(401, "UNAUTHENTICATED", "Vui lòng đăng nhập để xem mô phỏng này.");
        }
        if (decision.reason === "device_revoked") {
          throw new AppApiError(401, "DEVICE_REVOKED", "Phiên thiết bị đã hết hiệu lực.");
        }
        throw new AppApiError(403, "FORBIDDEN", "Bạn cần mở khóa sách để sử dụng mô phỏng này.");
      }
    }

    const html = await source.getInteractiveHtml(bookSlug, asset.file);
    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
