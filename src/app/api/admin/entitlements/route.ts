import { NextRequest } from "next/server";
import { z } from "zod";
import { AppApiError, handleApiError, jsonOk } from "@/lib/api/response";
import { requireAdmin } from "@/lib/auth/guards";
import { createRepository } from "@/lib/repositories/local-json-repository";

export const dynamic = "force-dynamic";

const adjustEntitlementSchema = z.object({
  userId: z.string().min(1),
  bookId: z.string().min(1),
  action: z.enum(["extend", "upgrade_lifetime", "revoke"]),
  days: z.number().int().positive().max(3650).optional(),
  note: z.string().trim().max(200).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const repo = createRepository();
    await requireAdmin(repo);

    const email = new URL(request.url).searchParams.get("email")?.trim() ?? "";
    if (!email) {
      const [profiles, books] = await Promise.all([
        repo.listAllProfiles(),
        repo.listBooks({ includeDraft: true }),
      ]);
      return jsonOk({ profile: null, entitlements: [], logs: [], profiles, books });
    }

    const profile = await repo.getProfileByEmail(email);
    if (!profile) {
      throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy học viên với email này.");
    }

    const [entitlements, logs, books] = await Promise.all([
      repo.listEntitlementsByUser(profile.id, { includeRevoked: true }),
      repo.listEntitlementLogsByUser(profile.id),
      repo.listBooks({ includeDraft: true }),
    ]);

    return jsonOk({ profile, entitlements, logs, books });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const repo = createRepository();
    const { user: admin } = await requireAdmin(repo);
    const body = adjustEntitlementSchema.parse(await request.json());

    const entitlement = await repo.adjustEntitlementManual({
      userId: body.userId,
      bookId: body.bookId,
      actorId: admin.id,
      action: body.action,
      days: body.days,
      note: body.note,
      nowIso: new Date().toISOString(),
    });

    return jsonOk({ entitlement });
  } catch (err) {
    return handleApiError(err);
  }
}
