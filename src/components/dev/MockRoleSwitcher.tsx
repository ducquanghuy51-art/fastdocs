"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ClientApiError, apiFetch } from "@/lib/api/client";

interface MockRoleSwitcherProps {
  currentRole: "guest" | "user" | "admin";
  currentEmail: string | null;
}

/**
 * Floating developer role switcher rendered ONLY when DATA_BACKEND=mock
 * Thanh chuyển nhanh vai trò test (chỉ hiển thị khi DATA_BACKEND=mock)
 */
export function MockRoleSwitcher({
  currentRole,
  currentEmail,
}: MockRoleSwitcherProps) {
  const router = useRouter();
  const [busyRole, setBusyRole] = useState<"guest" | "user" | "admin" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function switchRole(role: "guest" | "user" | "admin") {
    setBusyRole(role);
    setErrorMsg(null);
    try {
      await apiFetch("/api/dev/switch-user", {
        method: "POST",
        body: JSON.stringify({ role }),
      });
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof ClientApiError
          ? err.message
          : "Không thể chuyển vai trò kiểm thử."
      );
    } finally {
      setBusyRole(null);
    }
  }

  const options: Array<{ role: "guest" | "user" | "admin"; label: string }> = [
    { role: "guest", label: "Khách" },
    { role: "user", label: "Học viên" },
    { role: "admin", label: "Admin" },
  ];

  return (
    <aside
      aria-label="Thanh chuyển vai trò kiểm thử"
      className="fixed bottom-3 right-3 z-50 max-w-[calc(100vw-24px)] rounded-md border px-3 py-2 text-xs shadow-sm"
      style={{
        backgroundColor: "var(--store-surface)",
        borderColor: "var(--store-border)",
        color: "var(--store-text)",
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="font-mono text-[11px] font-semibold"
          style={{ color: "var(--store-muted)" }}
        >
          MOCK: {currentEmail ?? "Khách"}
        </span>
        <div className="flex items-center gap-1">
          {options.map((opt) => {
            const active = currentRole === opt.role;
            return (
              <button
                key={opt.role}
                type="button"
                disabled={busyRole !== null}
                onClick={() => switchRole(opt.role)}
                className="rounded border px-2 py-1 font-medium transition-opacity disabled:opacity-60"
                style={
                  active
                    ? {
                        backgroundColor: "var(--store-accent)",
                        borderColor: "var(--store-accent)",
                        color: "var(--store-on-accent)",
                      }
                    : {
                        backgroundColor: "var(--store-surface-subtle)",
                        borderColor: "var(--store-border)",
                        color: "var(--store-text)",
                      }
                }
              >
                {busyRole === opt.role ? "..." : opt.label}
              </button>
            );
          })}
        </div>
      </div>
      {errorMsg && (
        <p className="mt-1 text-[11px]" style={{ color: "var(--sem-err-text)" }}>
          {errorMsg}
        </p>
      )}
    </aside>
  );
}
