import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { AppApiError } from "@/lib/api/response";
import { computeNewExpiresAt } from "@/lib/services/entitlement-math";
import type {
  ActiveSessionRecord,
  AppRepository,
  BookRecord,
  ComboRecord,
  EntitlementLogRecord,
  EntitlementRecord,
  LocalDbSchema,
  OrderRecord,
  PricingPlanRecord,
  ProductStatus,
  ProfileRecord,
  ReadingProgressRecord,
  SeriesRecord,
  UserRole,
} from "./types";

function getAdminSupabaseClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new AppApiError(
      500,
      "INTERNAL_ERROR",
      "Thiếu cấu hình NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function mapProfile(r: Record<string, unknown>): ProfileRecord {
  return {
    id: String(r.id),
    email: String(r.email),
    fullName: (r.full_name as string | null) ?? null,
    role: (r.role as UserRole) ?? "user",
    reportCooldownUntil: (r.report_cooldown_until as string | null) ?? null,
    createdAt: String(r.created_at),
  };
}

function mapBook(r: Record<string, unknown>): BookRecord {
  return {
    id: String(r.id),
    seriesId: String(r.series_id),
    slug: String(r.slug),
    title: String(r.title),
    subtitle: (r.subtitle as string | null) ?? null,
    author: String(r.author ?? "Ban Biên Tập FastDocs"),
    coverUrl: String(r.cover_url ?? "/covers/book-placeholder.webp"),
    status: r.status as ProductStatus,
    mdxVersion: String(r.mdx_version ?? "1.0.0"),
    summary: (r.summary as string | null) ?? null,
    sortOrder: Number(r.sort_order ?? 0),
  };
}

function mapPlan(r: Record<string, unknown>): PricingPlanRecord {
  return {
    id: String(r.id),
    bookId: (r.book_id as string | null) ?? null,
    comboId: (r.combo_id as string | null) ?? null,
    label: String(r.label),
    durationDays:
      r.duration_days === null || r.duration_days === undefined
        ? null
        : Number(r.duration_days),
    priceVnd: Number(r.price_vnd),
    isRecommended: Boolean(r.is_recommended),
    isActive: Boolean(r.is_active),
    sortOrder: Number(r.sort_order ?? 0),
  };
}

function mapOrder(r: Record<string, unknown>): OrderRecord {
  return {
    id: String(r.id),
    orderCode: String(r.order_code),
    userId: String(r.user_id),
    pricingPlanId: String(r.pricing_plan_id),
    targetType: r.target_type as "book" | "combo",
    bookId: (r.book_id as string | null) ?? null,
    comboId: (r.combo_id as string | null) ?? null,
    snapshotTitle: String(r.snapshot_title),
    snapshotPlanLabel: String(r.snapshot_plan_label),
    snapshotDurationDays:
      r.snapshot_duration_days === null || r.snapshot_duration_days === undefined
        ? null
        : Number(r.snapshot_duration_days),
    amountVnd: Number(r.amount_vnd),
    status: r.status as OrderRecord["status"],
    reportedPaidAt: (r.reported_paid_at as string | null) ?? null,
    reportNote: (r.report_note as string | null) ?? null,
    confirmedAt: (r.confirmed_at as string | null) ?? null,
    confirmedBy: (r.confirmed_by as string | null) ?? null,
    rejectedAt: (r.rejected_at as string | null) ?? null,
    rejectionReason: (r.rejection_reason as string | null) ?? null,
    expiresAt: String(r.expires_at),
    createdAt: String(r.created_at),
  };
}

function mapEntitlement(r: Record<string, unknown>): EntitlementRecord {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    bookId: String(r.book_id),
    expiresAt: (r.expires_at as string | null) ?? null,
    revokedAt: (r.revoked_at as string | null) ?? null,
    sourceOrderId: (r.source_order_id as string | null) ?? null,
    updatedAt: String(r.updated_at),
  };
}

function mapSession(r: Record<string, unknown>): ActiveSessionRecord {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    deviceTokenHash: String(r.device_token_hash),
    deviceLabel: (r.device_label as string | null) ?? null,
    userAgent: (r.user_agent as string | null) ?? null,
    lastSeenAt: String(r.last_seen_at),
    revokedAt: (r.revoked_at as string | null) ?? null,
    createdAt: String(r.created_at),
  };
}

/**
 * Production Supabase implementation of AppRepository using Service Role client & atomic RPC
 * Kho lưu trữ Supabase chạy Production với Service Role phía Server và RPC confirm_order_and_grant_access
 */
export class SupabaseRepository implements AppRepository {
  private get db() {
    return getAdminSupabaseClient();
  }

  async listSeries(): Promise<SeriesRecord[]> {
    const { data, error } = await this.db
      .from("series")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      title: String(r.title),
      subtitle: (r.subtitle as string | null) ?? null,
      accentHex: String(r.accent_hex ?? "#1E40AF"),
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async listBooks(options?: { includeDraft?: boolean }): Promise<BookRecord[]> {
    let q = this.db.from("books").select("*").order("sort_order", { ascending: true });
    if (!options?.includeDraft) {
      q = q.in("status", ["published", "coming_soon"]);
    }
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapBook);
  }

  async getBookById(id: string): Promise<BookRecord | null> {
    const { data, error } = await this.db
      .from("books")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapBook(data) : null;
  }

  async getBookBySlug(slug: string): Promise<BookRecord | null> {
    const { data, error } = await this.db
      .from("books")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapBook(data) : null;
  }

  async listCombos(options?: { includeDraft?: boolean }): Promise<ComboRecord[]> {
    let q = this.db
      .from("combos")
      .select("*, combo_items(book_id)")
      .order("sort_order", { ascending: true });
    if (!options?.includeDraft) {
      q = q.in("status", ["published", "coming_soon"]);
    }
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      title: String(r.title),
      description: (r.description as string | null) ?? null,
      coverUrl: (r.cover_url as string | null) ?? null,
      status: r.status as ProductStatus,
      bookIds: Array.isArray(r.combo_items)
        ? r.combo_items.map((i: { book_id: string }) => i.book_id)
        : [],
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async getComboById(id: string): Promise<ComboRecord | null> {
    const list = await this.listCombos({ includeDraft: true });
    return list.find((c) => c.id === id) ?? null;
  }

  async getComboBySlug(slug: string): Promise<ComboRecord | null> {
    const list = await this.listCombos({ includeDraft: true });
    return list.find((c) => c.slug === slug) ?? null;
  }

  async listPricingPlansForBook(bookId: string): Promise<PricingPlanRecord[]> {
    const { data, error } = await this.db
      .from("pricing_plans")
      .select("*")
      .eq("book_id", bookId)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapPlan);
  }

  async listPricingPlansForCombo(comboId: string): Promise<PricingPlanRecord[]> {
    const { data, error } = await this.db
      .from("pricing_plans")
      .select("*")
      .eq("combo_id", comboId)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapPlan);
  }

  async getPricingPlanById(id: string): Promise<PricingPlanRecord | null> {
    const { data, error } = await this.db
      .from("pricing_plans")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapPlan(data) : null;
  }

  async listOrdersByUser(userId: string): Promise<OrderRecord[]> {
    const { data, error } = await this.db
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapOrder);
  }

  async listAllOrders(): Promise<OrderRecord[]> {
    const { data, error } = await this.db
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapOrder);
  }

  async getOrderById(id: string): Promise<OrderRecord | null> {
    const { data, error } = await this.db
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapOrder(data) : null;
  }

  async getOrderByCode(orderCode: string): Promise<OrderRecord | null> {
    const { data, error } = await this.db
      .from("orders")
      .select("*")
      .eq("order_code", orderCode.trim().toUpperCase())
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapOrder(data) : null;
  }

  async createOrder(order: OrderRecord): Promise<OrderRecord> {
    const { data, error } = await this.db
      .from("orders")
      .insert({
        id: order.id,
        order_code: order.orderCode,
        user_id: order.userId,
        pricing_plan_id: order.pricingPlanId,
        target_type: order.targetType,
        book_id: order.bookId,
        combo_id: order.comboId,
        snapshot_title: order.snapshotTitle,
        snapshot_plan_label: order.snapshotPlanLabel,
        snapshot_duration_days: order.snapshotDurationDays,
        amount_vnd: order.amountVnd,
        status: order.status,
        expires_at: order.expiresAt,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapOrder(data);
  }

  async updateOrder(
    orderId: string,
    patch: Partial<OrderRecord>
  ): Promise<OrderRecord | null> {
    const dbPatch: Record<string, unknown> = {};
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.reportedPaidAt !== undefined) dbPatch.reported_paid_at = patch.reportedPaidAt;
    if (patch.reportNote !== undefined) dbPatch.report_note = patch.reportNote;
    if (patch.confirmedAt !== undefined) dbPatch.confirmed_at = patch.confirmedAt;
    if (patch.confirmedBy !== undefined) dbPatch.confirmed_by = patch.confirmedBy;
    if (patch.rejectedAt !== undefined) dbPatch.rejected_at = patch.rejectedAt;
    if (patch.rejectionReason !== undefined) dbPatch.rejection_reason = patch.rejectionReason;

    const { data, error } = await this.db
      .from("orders")
      .update(dbPatch)
      .eq("id", orderId)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapOrder(data) : null;
  }

  async expireStaleOrdersForUser(userId: string, nowIso: string): Promise<number> {
    const { data, error } = await this.db
      .from("orders")
      .update({ status: "expired" })
      .eq("user_id", userId)
      .eq("status", "pending")
      .lte("expires_at", nowIso)
      .select("id");
    if (error) throw new Error(error.message);
    return (data ?? []).length;
  }

  async countRejectedOrdersSince(userId: string, sinceIso: string): Promise<number> {
    const { count, error } = await this.db
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "rejected_unpaid")
      .gte("rejected_at", sinceIso);
    if (error) throw new Error(error.message);
    return count ?? 0;
  }

  async getProfileByEmail(email: string): Promise<ProfileRecord | null> {
    const { data, error } = await this.db
      .from("profiles")
      .select("*")
      .eq("email", email.trim().toLowerCase())
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapProfile(data) : null;
  }

  async getProfileById(id: string): Promise<ProfileRecord | null> {
    const { data, error } = await this.db
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapProfile(data) : null;
  }

  async listAllProfiles(): Promise<ProfileRecord[]> {
    const { data, error } = await this.db.from("profiles").select("*");
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapProfile);
  }

  async upsertProfile(input: {
    id: string;
    email: string;
    fullName?: string | null;
    role?: UserRole;
  }): Promise<ProfileRecord> {
    const { data, error } = await this.db
      .from("profiles")
      .upsert(
        {
          id: input.id,
          email: input.email.trim().toLowerCase(),
          full_name: input.fullName ?? null,
          ...(input.role ? { role: input.role } : {}),
        },
        { onConflict: "id" }
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapProfile(data);
  }

  async listEntitlementsByUser(
    userId: string,
    options?: { includeRevoked?: boolean }
  ): Promise<EntitlementRecord[]> {
    let q = this.db.from("entitlements").select("*").eq("user_id", userId);
    if (!options?.includeRevoked) {
      q = q.is("revoked_at", null);
    }
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapEntitlement);
  }

  async listEntitlementLogsByUser(userId: string): Promise<EntitlementLogRecord[]> {
    const { data, error } = await this.db
      .from("entitlement_logs")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({
      id: String(r.id),
      entitlementId: String(r.entitlement_id),
      userId: String(r.user_id),
      bookId: String(r.book_id),
      orderId: (r.order_id as string | null) ?? null,
      actorId: (r.actor_id as string | null) ?? null,
      action: r.action as EntitlementLogRecord["action"],
      previousExpiresAt: (r.previous_expires_at as string | null) ?? null,
      newExpiresAt: (r.new_expires_at as string | null) ?? null,
      note: (r.note as string | null) ?? null,
      createdAt: String(r.created_at),
    }));
  }

  async confirmOrderAtomic(params: {
    orderId: string;
    actorId: string | null;
    nowIso: string;
  }): Promise<{
    order: OrderRecord;
    alreadyConfirmed: boolean;
    grantedBookIds: string[];
  }> {
    const { data, error } = await this.db.rpc("confirm_order_and_grant_access", {
      p_order_id: params.orderId,
      p_actor_id: params.actorId,
    });
    if (error) throw new AppApiError(409, "INVALID_STATE_TRANSITION", error.message);

    const updatedOrder = await this.getOrderById(params.orderId);
    if (!updatedOrder) {
      throw new AppApiError(404, "NOT_FOUND", "Không tìm thấy đơn hàng sau khi duyệt.");
    }

    const rpcPayload = (data ?? {}) as {
      already_confirmed?: boolean;
      granted_book_ids?: string[];
    };
    return {
      order: updatedOrder,
      alreadyConfirmed: Boolean(rpcPayload.already_confirmed),
      grantedBookIds: rpcPayload.granted_book_ids ?? [],
    };
  }

  async adjustEntitlementManual(params: {
    userId: string;
    bookId: string;
    actorId: string;
    action: "extend" | "upgrade_lifetime" | "revoke";
    days?: number;
    note?: string;
    nowIso: string;
  }): Promise<EntitlementRecord> {
    const existingList = await this.listEntitlementsByUser(params.userId, {
      includeRevoked: true,
    });
    const existing = existingList.find((e) => e.bookId === params.bookId) ?? null;

    let nextExpiresAt: string | null = existing?.expiresAt ?? null;
    let nextRevokedAt: string | null = null;

    if (params.action === "revoke") {
      if (!existing) throw new AppApiError(404, "NOT_FOUND", "Chưa có quyền đọc.");
      nextRevokedAt = params.nowIso;
    } else if (params.action === "upgrade_lifetime") {
      nextExpiresAt = null;
    } else {
      nextExpiresAt = computeNewExpiresAt({
        hasExisting: Boolean(existing),
        previousExpiresAt: existing?.expiresAt ?? null,
        previousRevokedAt: existing?.revokedAt ?? null,
        durationDays: params.days ?? 30,
        now: new Date(params.nowIso),
      });
    }

    const { data, error } = await this.db
      .from("entitlements")
      .upsert(
        {
          user_id: params.userId,
          book_id: params.bookId,
          expires_at: nextExpiresAt,
          revoked_at: nextRevokedAt,
        },
        { onConflict: "user_id,book_id" }
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapEntitlement(data);
  }

  async upsertBookAdmin(input: {
    id?: string;
    seriesId: string;
    slug: string;
    title: string;
    subtitle?: string | null;
    author?: string;
    coverUrl?: string;
    status: ProductStatus;
    mdxVersion?: string;
    summary?: string | null;
    sortOrder?: number;
  }): Promise<BookRecord> {
    const { data, error } = await this.db
      .from("books")
      .upsert(
        {
          ...(input.id ? { id: input.id } : {}),
          series_id: input.seriesId,
          slug: input.slug,
          title: input.title,
          subtitle: input.subtitle ?? null,
          author: input.author ?? "Ban Biên Tập FastDocs",
          cover_url: input.coverUrl ?? "/covers/book-placeholder.webp",
          status: input.status,
          mdx_version: input.mdxVersion ?? "1.0.0",
          summary: input.summary ?? null,
          sort_order: input.sortOrder ?? 0,
        },
        { onConflict: "slug" }
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapBook(data);
  }

  async upsertComboAdmin(input: {
    id?: string;
    slug: string;
    title: string;
    description?: string | null;
    status: ProductStatus;
    bookIds: string[];
    sortOrder?: number;
  }): Promise<ComboRecord> {
    const { data, error } = await this.db
      .from("combos")
      .upsert(
        {
          ...(input.id ? { id: input.id } : {}),
          slug: input.slug,
          title: input.title,
          description: input.description ?? null,
          status: input.status,
          sort_order: input.sortOrder ?? 0,
        },
        { onConflict: "slug" }
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return {
      id: String(data.id),
      slug: String(data.slug),
      title: String(data.title),
      description: (data.description as string | null) ?? null,
      coverUrl: (data.cover_url as string | null) ?? null,
      status: data.status as ProductStatus,
      bookIds: input.bookIds,
      sortOrder: Number(data.sort_order ?? 0),
    };
  }

  async listActiveSessionsByUser(userId: string): Promise<ActiveSessionRecord[]> {
    const { data, error } = await this.db
      .from("active_sessions")
      .select("*")
      .eq("user_id", userId)
      .is("revoked_at", null)
      .order("last_seen_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapSession);
  }

  async getSessionByTokenHash(deviceTokenHash: string): Promise<ActiveSessionRecord | null> {
    const { data, error } = await this.db
      .from("active_sessions")
      .select("*")
      .eq("device_token_hash", deviceTokenHash)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapSession(data) : null;
  }

  async getSessionById(sessionId: string): Promise<ActiveSessionRecord | null> {
    const { data, error } = await this.db
      .from("active_sessions")
      .select("*")
      .eq("id", sessionId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapSession(data) : null;
  }

  async createActiveSession(input: {
    id?: string;
    userId: string;
    deviceTokenHash: string;
    deviceLabel: string | null;
    userAgent: string | null;
    lastSeenAt: string;
    createdAt: string;
  }): Promise<ActiveSessionRecord> {
    const { data, error } = await this.db
      .from("active_sessions")
      .insert({
        ...(input.id ? { id: input.id } : {}),
        user_id: input.userId,
        device_token_hash: input.deviceTokenHash,
        device_label: input.deviceLabel,
        user_agent: input.userAgent,
        last_seen_at: input.lastSeenAt,
        created_at: input.createdAt,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapSession(data);
  }

  async touchActiveSession(sessionId: string, lastSeenAt: string): Promise<void> {
    const { error } = await this.db
      .from("active_sessions")
      .update({ last_seen_at: lastSeenAt })
      .eq("id", sessionId);
    if (error) throw new Error(error.message);
  }

  async revokeActiveSession(sessionId: string, revokedAt: string): Promise<void> {
    const { error } = await this.db
      .from("active_sessions")
      .update({ revoked_at: revokedAt })
      .eq("id", sessionId);
    if (error) throw new Error(error.message);
  }

  async revokeOldestSessionsOverLimit(
    userId: string,
    maxDevices: number,
    revokedAt: string
  ): Promise<string[]> {
    const active = await this.listActiveSessionsByUser(userId);
    const excess = active.length - maxDevices;
    if (excess <= 0) return [];
    const oldest = [...active]
      .sort((a, b) => Date.parse(a.lastSeenAt) - Date.parse(b.lastSeenAt))
      .slice(0, excess);
    const ids = oldest.map((s) => s.id);
    const { error } = await this.db
      .from("active_sessions")
      .update({ revoked_at: revokedAt })
      .in("id", ids);
    if (error) throw new Error(error.message);
    return ids;
  }

  async getReadingProgress(
    userId: string,
    bookId: string
  ): Promise<ReadingProgressRecord | null> {
    const { data, error } = await this.db
      .from("reading_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("book_id", bookId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    return {
      userId: String(data.user_id),
      bookId: String(data.book_id),
      lastLessonSlug: String(data.last_lesson_slug),
      completedLessons: Array.isArray(data.completed_lessons)
        ? (data.completed_lessons as string[])
        : [],
      percentComplete: Number(data.percent_complete ?? 0),
      updatedAt: String(data.updated_at),
    };
  }

  async saveReadingProgress(input: {
    userId: string;
    bookId: string;
    lastLessonSlug: string;
    percentComplete: number;
    markCompleted?: boolean;
    nowIso: string;
  }): Promise<ReadingProgressRecord> {
    const existing = await this.getReadingProgress(input.userId, input.bookId);
    const completed = new Set(existing?.completedLessons ?? []);
    const clamped = Math.max(0, Math.min(100, Math.round(input.percentComplete)));
    if (input.markCompleted || clamped >= 90) {
      completed.add(input.lastLessonSlug);
    }
    const { data, error } = await this.db
      .from("reading_progress")
      .upsert(
        {
          user_id: input.userId,
          book_id: input.bookId,
          last_lesson_slug: input.lastLessonSlug,
          completed_lessons: Array.from(completed),
          percent_complete: clamped,
          updated_at: input.nowIso,
        },
        { onConflict: "user_id,book_id" }
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return {
      userId: String(data.user_id),
      bookId: String(data.book_id),
      lastLessonSlug: String(data.last_lesson_slug),
      completedLessons: (data.completed_lessons as string[]) ?? [],
      percentComplete: Number(data.percent_complete ?? 0),
      updatedAt: String(data.updated_at),
    };
  }

  async setLessonCompleted(input: {
    userId: string;
    bookId: string;
    lessonSlug: string;
    completed: boolean;
    nowIso: string;
  }): Promise<ReadingProgressRecord> {
    // Chưa kiểm với Supabase thật (M6.2). Đọc rồi ghi đè cả hàng: hai thiết bị bấm cùng lúc có thể đè nhau, chấp nhận được cho dấu đã học.
    const existing = await this.getReadingProgress(input.userId, input.bookId);
    const rest = (existing?.completedLessons ?? []).filter((slug) => slug !== input.lessonSlug);
    const { data, error } = await this.db
      .from("reading_progress")
      .upsert(
        {
          user_id: input.userId,
          book_id: input.bookId,
          last_lesson_slug: input.completed ? input.lessonSlug : (existing?.lastLessonSlug ?? input.lessonSlug),
          completed_lessons: input.completed ? [...rest, input.lessonSlug] : rest,
          percent_complete: existing?.percentComplete ?? 0,
          updated_at: input.nowIso,
        },
        { onConflict: "user_id,book_id" }
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return {
      userId: String(data.user_id),
      bookId: String(data.book_id),
      lastLessonSlug: String(data.last_lesson_slug),
      completedLessons: (data.completed_lessons as string[]) ?? [],
      percentComplete: Number(data.percent_complete ?? 0),
      updatedAt: String(data.updated_at),
    };
  }

  async seed(_data: LocalDbSchema): Promise<void> {
    throw new Error("seed() is only supported in LocalJsonRepository");
  }
}
