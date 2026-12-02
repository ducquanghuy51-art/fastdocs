import { gate } from "@/lib/mdx-books/published";
import { getViewer } from "@/lib/mdx-books/viewer";

export const dynamic = "force-dynamic";

/**
 * Mô phỏng của sách đã đăng: kiểm quyền bài chứa mô phỏng rồi đặt NGUYÊN VĂN bộ tiêu đề bảo mật của thư viện
 * (chỉ thị `sandbox` giữ cách ly kể cả khi ai đó mở thẳng địa chỉ này).
 */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const { viewer } = await getViewer();
  const result = await gate.simulation(query.get("book") ?? "", query.get("lesson") ?? "", query.get("file") ?? "", viewer);
  if (result.status === "locked") return new Response("Bài này chưa mở khóa.", { status: 403 });
  if (result.status === "notfound") return new Response("Không có mô phỏng này.", { status: 404 });
  if (result.status === "error") return new Response("Không kiểm tra được quyền đọc.", { status: 500 });
  // Bộ tiêu đề của thư viện giữ nguyên; thêm X-Frame-Options để chỉ trang của FastDocs nhúng được.
  return new Response(result.bytes as BodyInit, { headers: { ...result.headers, "X-Frame-Options": "SAMEORIGIN" } });
}
