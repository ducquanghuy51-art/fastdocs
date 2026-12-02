import { serveRange } from "mdx-books/core";
import { gate } from "@/lib/mdx-books/published";
import { getViewer } from "@/lib/mdx-books/viewer";

export const dynamic = "force-dynamic";

/** Âm thanh của sách đã đăng: kiểm quyền bài chứa âm thanh rồi trả từng đoạn (Range) để người nghe tua được. */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const { viewer } = await getViewer();
  const result = await gate.media(query.get("book") ?? "", query.get("lesson") ?? "", query.get("file") ?? "", viewer);
  if (result.status === "locked") return new Response("Bài này chưa mở khóa.", { status: 403 });
  if (result.status === "notfound") return new Response("Không có âm thanh này.", { status: 404 });
  if (result.status === "error") return new Response("Không kiểm tra được quyền đọc.", { status: 500 });
  const serving = serveRange(result.bytes.length, request.headers.get("range"), result.headers);
  if (serving.status === 416) return new Response(null, { status: 416, headers: serving.headers });
  const { range } = serving;
  return new Response((range ? result.bytes.slice(range.start, range.end + 1) : result.bytes) as BodyInit, {
    status: serving.status,
    headers: serving.headers,
  });
}
