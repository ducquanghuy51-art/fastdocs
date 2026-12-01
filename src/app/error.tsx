"use client";

import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { useEffect } from "react";

export default function AppErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      Sentry.captureException(error);
    }
  }, [error]);

  return (
    <div
      className="flex min-h-[60vh] items-center justify-center px-4"
      style={{ backgroundColor: "var(--store-bg)", color: "var(--store-text)" }}
    >
      <div
        className="w-full max-w-md rounded-md border p-6 text-center"
        style={{
          backgroundColor: "var(--store-surface)",
          borderColor: "var(--store-border)",
        }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--store-accent)" }}
        >
          Sự cố tạm thời
        </p>
        <h1 className="font-serif-display mt-2 text-2xl font-bold">
          Đã có lỗi xảy ra khi tải trang
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--store-muted)" }}>
          Vui lòng thử tải lại trang hoặc quay về trang chủ.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="min-h-[44px] rounded-md px-4 text-xs font-semibold"
            style={{
              backgroundColor: "var(--store-accent)",
              color: "var(--store-on-accent)",
            }}
          >
            Thử lại
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-md border px-4 text-xs font-semibold"
            style={{
              backgroundColor: "var(--store-surface-subtle)",
              borderColor: "var(--store-border)",
              color: "var(--store-text)",
            }}
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
