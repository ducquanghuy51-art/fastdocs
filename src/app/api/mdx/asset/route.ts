import { gate } from "@/lib/mdx-books/published";
import { getViewer } from "@/lib/mdx-books/viewer";

export const dynamic = "force-dynamic";

/** Ảnh của sách đã đăng: cổng đọc kiểm quyền bài chứa ảnh (ảnh bìa luôn công khai). */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const { viewer } = await getViewer();
  const result = await gate.asset(query.get("book") ?? "", query.get("lesson"), query.get("file") ?? "", viewer);
  if (result.status === "locked") return new Response("Bài này chưa mở khóa.", { status: 403 });
  if (result.status === "notfound") return new Response("Không có ảnh này.", { status: 404 });
  if (result.status === "error") return new Response("Không kiểm tra được quyền đọc.", { status: 500 });
  return new Response(result.bytes as BodyInit, {
    headers: {
      "Content-Type": result.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": result.cache === "public" ? "public, max-age=60" : "private, no-store",
    },
  });
}
