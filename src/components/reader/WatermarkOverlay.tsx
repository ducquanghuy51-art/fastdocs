"use client";

interface WatermarkOverlayProps {
  email: string;
  shortUserId: string;
}

/**
 * Subtle repeating watermark overlay for paid lessons (pointer-events: none)
 * Lớp phủ thủy vân mờ cho bài học trả phí (không cản trở thao tác đọc/bài tập)
 */
export function WatermarkOverlay({ email, shortUserId }: WatermarkOverlayProps) {
  const label = `${email} · #${shortUserId}`;
  const stamps = Array.from({ length: 8 });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
    >
      <div className="grid h-full w-full grid-cols-2 gap-12 p-8 opacity-[0.05] sm:grid-cols-3">
        {stamps.map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-center -rotate-12 font-mono-code text-xs"
            style={{ color: "var(--book-text)" }}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
