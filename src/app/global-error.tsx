"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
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
    <html lang="vi">
      <body
        style={{
          backgroundColor: "#F7F5EF",
          color: "#111318",
          fontFamily: "system-ui, sans-serif",
          padding: "2rem",
        }}
      >
        <div style={{ maxWidth: "460px", margin: "4rem auto", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>
            Hệ thống FastDocs đang gặp sự cố tạm thời
          </h1>
          <p style={{ marginTop: "0.75rem", color: "#525866" }}>
            Vui lòng bấm Thử lại để tiếp tục.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.25rem",
              backgroundColor: "#9F2B20",
              color: "#FFF9F2",
              border: "none",
              borderRadius: "6px",
              padding: "0.75rem 1.25rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Thử lại
          </button>
        </div>
      </body>
    </html>
  );
}
