import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { scrubSensitiveEventData } from "@/lib/monitoring/sentry-scrub";

const root = process.cwd();

function collectFiles(dir: string, matcher: (name: string) => boolean): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFiles(full, matcher));
    } else if (matcher(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

describe("M5 Production Readiness — Security Headers, Region & Secret Hygiene", () => {
  it("pins Vercel deployment region to sin1 (Singapore)", () => {
    const vercelCfg = JSON.parse(
      fs.readFileSync(path.join(root, "vercel.json"), "utf8")
    ) as { regions?: string[] };
    expect(vercelCfg.regions).toEqual(["sin1"]);
  });

  it("configures mandatory HTTP security headers in next.config.ts", () => {
    const nextCfg = fs.readFileSync(path.join(root, "next.config.ts"), "utf8");
    expect(nextCfg).toContain("Content-Security-Policy");
    expect(nextCfg).toContain("X-Content-Type-Options");
    expect(nextCfg).toContain("Referrer-Policy");
    expect(nextCfg).toContain("Permissions-Policy");
  });

  it("never exposes server-only secrets via NEXT_PUBLIC_ prefix", () => {
    const forbiddenPublicNames = [
      "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY",
      "NEXT_PUBLIC_TELEGRAM_BOT_TOKEN",
      "NEXT_PUBLIC_RESEND_API_KEY",
      "NEXT_PUBLIC_SENTRY_AUTH_TOKEN",
    ];
    const filesToScan = [
      path.join(root, ".env.example"),
      ...collectFiles(path.join(root, "src"), (name) => /\.(ts|tsx)$/.test(name)),
    ];

    for (const file of filesToScan) {
      const content = fs.readFileSync(file, "utf8");
      for (const forbidden of forbiddenPublicNames) {
        expect(content).not.toContain(forbidden);
      }
    }
  });

  it("scrubs session cookies and auth headers before Sentry reporting", () => {
    const rawEvent = {
      request: {
        cookies: { mb_device_token: "secret-raw-token", fd_store_theme: "dark" },
        headers: {
          cookie: "mb_device_token=secret-raw-token",
          authorization: "Bearer secret-jwt",
          "user-agent": "Chrome",
        },
      },
      extra: {
        mb_device_token: "secret-raw-token",
        orderCode: "FD7A9M2K",
      },
    };

    const scrubbed = scrubSensitiveEventData(rawEvent);
    expect(scrubbed.request?.cookies).toEqual({});
    expect(scrubbed.request?.headers?.cookie).toBe("[Filtered]");
    expect(scrubbed.request?.headers?.authorization).toBe("[Filtered]");
    expect(scrubbed.request?.headers?.["user-agent"]).toBe("Chrome");
    expect(scrubbed.extra?.mb_device_token).toBe("[Filtered]");
    expect(scrubbed.extra?.orderCode).toBe("FD7A9M2K");
  });

  it("enforces dynamic = 'force-dynamic' on all sensitive pages and API routes", () => {
    const sensitivePages = [
      path.join(root, "src", "app", "(store)", "library", "page.tsx"),
      path.join(root, "src", "app", "(checkout)", "checkout", "[orderId]", "page.tsx"),
      path.join(root, "src", "app", "(reader)", "read", "[bookSlug]", "[lessonSlug]", "page.tsx"),
      path.join(root, "src", "app", "admin", "layout.tsx"),
    ];

    const apiRoutes = collectFiles(
      path.join(root, "src", "app", "api"),
      (name) => name === "route.ts"
    );
    expect(apiRoutes.length).toBeGreaterThanOrEqual(15);

    for (const file of [...sensitivePages, ...apiRoutes]) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).toContain('export const dynamic = "force-dynamic"');
    }
  });
});
