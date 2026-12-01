/**
 * Scrub session cookies, auth headers, and secret tokens from Sentry events before sending
 * Lọc sạch cookie phiên (mb_device_token), header xác thực và token bí mật trước khi gửi về Sentry
 */
export interface ScrubbableEvent {
  request?: {
    cookies?: Record<string, unknown>;
    headers?: Record<string, unknown>;
  };
  extra?: Record<string, unknown>;
}

const SENSITIVE_HEADER_KEYS = new Set([
  "cookie",
  "set-cookie",
  "authorization",
  "x-supabase-auth",
]);

const SENSITIVE_EXTRA_KEYS = [
  "mb_device_token",
  "fd_mock_user_id",
  "service_role",
  "telegram_bot_token",
  "resend_api_key",
];

export function scrubSensitiveEventData<T extends ScrubbableEvent>(event: T): T {
  const cloned = structuredClone(event);

  if (cloned.request) {
    if (cloned.request.cookies) {
      cloned.request.cookies = {};
    }
    if (cloned.request.headers) {
      for (const key of Object.keys(cloned.request.headers)) {
        if (SENSITIVE_HEADER_KEYS.has(key.toLowerCase())) {
          cloned.request.headers[key] = "[Filtered]";
        }
      }
    }
  }

  if (cloned.extra) {
    for (const key of Object.keys(cloned.extra)) {
      const lower = key.toLowerCase();
      if (SENSITIVE_EXTRA_KEYS.some((s) => lower.includes(s))) {
        cloned.extra[key] = "[Filtered]";
      }
    }
  }

  return cloned;
}
