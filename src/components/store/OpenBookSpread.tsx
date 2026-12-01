"use client";

import { useState } from "react";

/**
 * Open-Book Spread demonstrating 2-tier pedagogical hints before full solution
 * Khối 2 trang sách mở đôi trên Trang chủ: bấm mở Gợi ý tầng 1 -> Gợi ý tầng 2 -> Lời giải
 */
export function OpenBookSpread() {
  const [tier, setTier] = useState<0 | 1 | 2 | 3>(0);

  return (
    <section aria-label="Trải nghiệm trang sách mở đôi">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: "var(--store-accent)" }}
          >
            Cấu trúc sư phạm 2 tầng gợi ý
          </p>
          <h2 className="font-serif-display mt-1 text-2xl font-bold sm:text-3xl">
            Đọc thử ngay trên trang sách mở đôi
          </h2>
        </div>
        <span className="text-xs" style={{ color: "var(--store-muted)" }}>
          Trích Chương 1 · Lý thuyết Đồ thị
        </span>
      </div>

      <div
        className="grid overflow-hidden rounded-md border md:grid-cols-2"
        style={{
          backgroundColor: "var(--spread-bg)",
          borderColor: "var(--spread-line)",
          color: "var(--spread-text)",
        }}
      >
        {/* Left page: Statement / Trang trái: Đề bài & Định lý */}
        <div
          className="border-b p-6 md:border-b-0 md:border-r md:p-8"
          style={{ borderColor: "var(--spread-line)" }}
        >
          <p
            className="font-mono-code text-[11px] uppercase tracking-widest"
            style={{ color: "var(--store-muted)" }}
          >
            Trang 14 · Bài toán khởi động
          </p>
          <h3 className="font-serif-display mt-2 text-xl font-bold">
            Bắt tay trong phòng họp chuyên đề
          </h3>
          <p className="mt-3 text-sm leading-relaxed">
            Trong một buổi sinh hoạt đội tuyển Toán có 9 học sinh, liệu mỗi bạn có
            thể bắt tay với đúng 3 bạn khác hay không? Hãy dùng tính chẵn lẻ của
            tổng bậc đỉnh để kết luận nhanh mà không cần vẽ thử mọi trường hợp.
          </p>
          <div
            className="mt-5 rounded border p-3.5 text-xs leading-relaxed"
            style={{
              backgroundColor: "var(--spread-edge)",
              borderColor: "var(--spread-line)",
            }}
          >
            <strong>Bổ đề Bắt tay:</strong> Trong mọi đồ thị vô hướng, tổng bậc
            của tất cả các đỉnh luôn bằng 2 lần số cạnh, nên luôn là một số chẵn.
          </div>
        </div>

        {/* Right page: 2-tier hints + solution / Trang phải: Gợi ý 2 tầng */}
        <div className="p-6 md:p-8">
          <p
            className="font-mono-code text-[11px] uppercase tracking-widest"
            style={{ color: "var(--store-muted)" }}
          >
            Trang 15 · Tự giải có dẫn dắt
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTier((prev) => (prev >= 1 ? prev : 1))}
              className="min-h-[44px] rounded-md border px-3 text-xs font-semibold"
              style={{
                backgroundColor:
                  tier >= 1 ? "var(--store-accent)" : "var(--spread-edge)",
                borderColor: "var(--spread-line)",
                color:
                  tier >= 1 ? "var(--store-on-accent)" : "var(--spread-text)",
              }}
            >
              Gợi ý tầng 1
            </button>
            <button
              type="button"
              onClick={() => setTier((prev) => (prev >= 2 ? prev : 2))}
              className="min-h-[44px] rounded-md border px-3 text-xs font-semibold"
              style={{
                backgroundColor:
                  tier >= 2 ? "var(--store-accent)" : "var(--spread-edge)",
                borderColor: "var(--spread-line)",
                color:
                  tier >= 2 ? "var(--store-on-accent)" : "var(--spread-text)",
              }}
            >
              Gợi ý tầng 2
            </button>
            <button
              type="button"
              onClick={() => setTier(3)}
              className="min-h-[44px] rounded-md border px-3 text-xs font-semibold"
              style={{
                backgroundColor:
                  tier === 3 ? "var(--store-accent)" : "var(--spread-edge)",
                borderColor: "var(--spread-line)",
                color:
                  tier === 3 ? "var(--store-on-accent)" : "var(--spread-text)",
              }}
            >
              Xem lời giải
            </button>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed">
            {tier === 0 && (
              <p className="italic opacity-80">
                Hãy tự suy nghĩ 30 giây trước khi bấm mở từng tầng gợi ý bên trên.
              </p>
            )}
            {tier >= 1 && (
              <div
                className="rounded border p-3"
                style={{
                  backgroundColor: "var(--spread-edge)",
                  borderColor: "var(--spread-line)",
                }}
              >
                <strong>Gợi ý 1:</strong> Mô hình hóa mỗi học sinh là 1 đỉnh và mỗi
                cái bắt tay là 1 cạnh. Khi đó bậc của mỗi đỉnh đều bằng 3.
              </div>
            )}
            {tier >= 2 && (
              <div
                className="rounded border p-3"
                style={{
                  backgroundColor: "var(--spread-edge)",
                  borderColor: "var(--spread-line)",
                }}
              >
                <strong>Gợi ý 2:</strong> Cộng bậc của cả 9 đỉnh: 9 × 3 = 27. Con
                số này có tính chất chẵn hay lẻ?
              </div>
            )}
            {tier >= 3 && (
              <div
                className="rounded border p-3"
                style={{
                  backgroundColor: "var(--store-surface)",
                  borderColor: "var(--spread-line)",
                  color: "var(--store-text)",
                }}
              >
                <strong>Lời giải:</strong> Tổng bậc của 9 đỉnh là 9 × 3 = 27 (số
                lẻ), mâu thuẫn với Bổ đề Bắt tay (tổng bậc luôn chẵn = 2|E|). Do
                đó <strong>không thể</strong> xảy ra trường hợp này.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
