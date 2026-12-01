const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Pure 4-case entitlement expiration matrix:
 * 1. Existing lifetime (expiresAt === null && revokedAt === null) -> keep null (Lifetime)
 * 2. New plan is lifetime (durationDays === null) -> upgrade to null (Lifetime)
 * 3. Existing active timed -> max(oldExpiresAt, now) + durationDays
 * 4. Expired / revoked / none -> now + durationDays
 *
 * Ma trận 4 tình huống tính thời hạn quyền đọc mới (luôn bảo toàn Trọn đời)
 */
export function computeNewExpiresAt(params: {
  hasExisting: boolean;
  previousExpiresAt: string | null;
  previousRevokedAt: string | null;
  durationDays: number | null;
  now?: Date;
}): string | null {
  const {
    hasExisting,
    previousExpiresAt,
    previousRevokedAt,
    durationDays,
    now = new Date(),
  } = params;

  // Case 1: Existing active lifetime entitlement is always preserved
  if (hasExisting && previousRevokedAt === null && previousExpiresAt === null) {
    return null;
  }

  // Case 2: New plan is lifetime -> upgrade to lifetime
  if (durationDays === null) {
    return null;
  }

  // Case 3 & 4: Timed plan -> extend from max(old, now) if active, else from now
  let baseMs = now.getTime();
  if (hasExisting && previousRevokedAt === null && previousExpiresAt !== null) {
    const oldMs = Date.parse(previousExpiresAt);
    if (Number.isFinite(oldMs) && oldMs > baseMs) {
      baseMs = oldMs;
    }
  }

  return new Date(baseMs + durationDays * MS_PER_DAY).toISOString();
}
