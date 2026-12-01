import { revalidateTag } from "next/cache";
import { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, jsonOk } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

const comboUpsertSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(2),
  title: z.string().min(2),
  description: z.string().nullable().optional(),
  status: z.enum(["draft", "coming_soon", "published", "archived"]),
  bookIds: z.array(z.string()).min(1, "Combo phải có ít nhất 1 cuốn sách."),
});

export async function GET() {
  try {
    const repo = createRepository();
    await requireAdmin(repo);
    const combos = await repo.listCombos({ includeDraft: true });
    return jsonOk({ combos });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const repo = createRepository();
    await requireAdmin(repo);
    const body = comboUpsertSchema.parse(await request.json());
    const combo = await repo.upsertComboAdmin(body);
    revalidateTag("catalog");
    return jsonOk({ combo }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const repo = createRepository();
    await requireAdmin(repo);
    const body = comboUpsertSchema.parse(await request.json());
    const combo = await repo.upsertComboAdmin(body);
    revalidateTag("catalog");
    return jsonOk({ combo });
  } catch (err) {
    return handleApiError(err);
  }
}
