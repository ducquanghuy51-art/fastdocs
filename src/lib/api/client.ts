"use client";

import type { ApiErrorCode } from "./response";

export class ClientApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode | "NETWORK_ERROR";
  readonly details?: unknown;

  constructor(
    status: number,
    code: ApiErrorCode | "NETWORK_ERROR",
    message: string,
    details?: unknown
  ) {
    super(message);
    this.name = "ClientApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type ApiEnvelope<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ApiErrorCode; message: string; details?: unknown } };

/**
 * Client-side fetch wrapper handling standardized FastDocs JSON envelope
 * Hàm gọi API phía Client chuẩn hóa xử lý lỗi hệ thống tiếng Việt
 */
export async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers,
      credentials: "same-origin",
    });
  } catch {
    throw new ClientApiError(
      0,
      "NETWORK_ERROR",
      "Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử lại."
    );
  }

  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await res.json()) as ApiEnvelope<T>;
  } catch {
    throw new ClientApiError(
      res.status,
      "INTERNAL_ERROR",
      "Phản hồi từ máy chủ không hợp lệ."
    );
  }

  if (!res.ok || !payload.ok) {
    const errInfo = !payload.ok
      ? payload.error
      : { code: "INTERNAL_ERROR" as const, message: "Yêu cầu không thành công." };
    throw new ClientApiError(res.status, errInfo.code, errInfo.message, errInfo.details);
  }

  return payload.data;
}
