import { revalidateTag } from "next/cache";
import { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, jsonOk } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

const bookUpsertSchema = z.object({
  id: z.string().optional(),
  seriesId: z.string().min(1),
  slug: z.string().min(2),
  title: z.string().min(2),
  subtitle: z.string().nullable().optional(),
  author: z.string().optional(),
  status: z.enum(["draft", "coming_soon", "published", "archived"]),
  summary: z.string().nullable().optional(),
});

export async function GET() {
  try {
    const repo = createRepository();
    await requireAdmin(repo);
    const books = await repo.listBooks({ includeDraft: true });
    return jsonOk({ books });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const repo = createRepository();
    await requireAdmin(repo);
    const body = bookUpsertSchema.parse(await request.json());
    const book = await repo.upsertBookAdmin(body);
    revalidateTag("catalog");
    return jsonOk({ book }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const repo = createRepository();
    await requireAdmin(repo);
    const body = bookUpsertSchema.parse(await request.json());
    const book = await repo.upsertBookAdmin(body);
    revalidateTag("catalog");
    return jsonOk({ book });
  } catch (err) {
    return handleApiError(err);
  }
}
