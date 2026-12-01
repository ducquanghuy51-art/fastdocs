import { NextResponse } from "next/server";
import { ZodError } from "zod";

/**
 * Standard API error codes matching docs/specs/04-backend-api.md
 * Mã lỗi API chuẩn theo Tài liệu 04
 */
export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "DEVICE_REVOKED"
  | "FORBIDDEN"
  | "ORDER_LIMIT_REACHED"
  | "REPORT_COOLDOWN"
  | "NOT_FOUND"
  | "INVALID_STATE_TRANSITION"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export class AppApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: unknown;

  constructor(
    status: number,
    code: ApiErrorCode,
    message: string,
    details?: unknown
  ) {
    super(message);
    this.name = "AppApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
};

/**
 * Return standardized success JSON response with private, no-store header
 * Trả về JSON thành công chuẩn kèm header private, no-store
 */
export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(
    { ok: true, data },
    { status, headers: NO_STORE_HEADERS }
  );
}

/**
 * Return standardized error JSON response with Vietnamese user-facing message
 * Trả về JSON lỗi chuẩn kèm thông báo tiếng Việt
 */
export function jsonError(
  status: number,
  code: ApiErrorCode,
  message: string,
  details?: unknown
) {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status, headers: NO_STORE_HEADERS }
  );
}

/**
 * Convert thrown errors into standardized API error responses without leaking stack traces
 * Chuẩn hóa ngoại lệ thành JSON lỗi an toàn, không lộ stack trace
 */
export function handleApiError(err: unknown) {
  if (err instanceof AppApiError) {
    return jsonError(err.status, err.code, err.message, err.details);
  }
  if (err instanceof ZodError) {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Dữ liệu gửi lên chưa đúng định dạng. Vui lòng kiểm tra lại.",
      err.flatten().fieldErrors
    );
  }
  console.error("[API_INTERNAL_ERROR]", err);
  return jsonError(
    500,
    "INTERNAL_ERROR",
    "Hệ thống đang gặp sự cố tạm thời. Vui lòng thử lại sau ít phút."
  );
}
