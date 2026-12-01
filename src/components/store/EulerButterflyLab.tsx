"use client";

import { useMemo, useState } from "react";
import {
  EULER_BUTTERFLY_EDGES,
  EULER_BUTTERFLY_VERTICES,
  evaluateEulerTrail,
  getVertexDegrees,
} from "@/lib/math/euler-graph";

/**
 * Interactive 5-vertex, 6-edge Eulerian Butterfly Graph Lab on the Home Page
 * Phòng thí nghiệm Toán học tương tác trên Trang chủ: Đồ thị Euler cánh bướm 5 đỉnh, 6 cạnh
 */
export function EulerButterflyLab() {
  const [selectedEdges, setSelectedEdges] = useState<string[]>([]);
  const [hintMsg, setHintMsg] = useState<string | null>(null);

  const vertexMap = useMemo(
    () => new Map(EULER_BUTTERFLY_VERTICES.map((v) => [v.id, v])),
    []
  );

  const fullDegrees = useMemo(
    () => getVertexDegrees(EULER_BUTTERFLY_VERTICES, EULER_BUTTERFLY_EDGES),
    []
  );

  const remainingEdges = useMemo(
    () => EULER_BUTTERFLY_EDGES.filter((e) => !selectedEdges.includes(e.id)),
    [selectedEdges]
  );

  const remainingDegrees = useMemo(
    () => getVertexDegrees(EULER_BUTTERFLY_VERTICES, remainingEdges),
    [remainingEdges]
  );

  const evaluation = useMemo(
    () => evaluateEulerTrail(selectedEdges),
    [selectedEdges]
  );

  function handleEdgeClick(edgeId: string) {
    if (selectedEdges.includes(edgeId)) {
      setHintMsg("Cạnh này đã đi qua. Hãy chọn cạnh tiếp theo nối liền với đỉnh hiện tại.");
      return;
    }

    const candidate = [...selectedEdges, edgeId];
    const check = evaluateEulerTrail(candidate);
    if (!check.isConnectedWalk) {
      setHintMsg(
        `Nét vẽ cần đi liên tiếp từ đỉnh ${evaluation.currentVertex ?? "hiện tại"}.`
      );
      return;
    }

    setHintMsg(null);
    setSelectedEdges(candidate);
  }

  function handleReset() {
    setSelectedEdges([]);
    setHintMsg(null);
  }

  return (
    <section
      className="rounded-md border p-5 sm:p-8"
      style={{
        backgroundColor: "var(--store-surface)",
        borderColor: "var(--store-border)",
      }}
    >
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: "var(--s1)" }}
          >
            Phòng thí nghiệm Toán học · Chương 1
          </p>
          <h2 className="font-serif-display mt-2 text-2xl font-bold sm:text-3xl">
            Chu trình Euler trên đồ thị cánh bướm
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--store-muted)" }}>
            Đồ thị gồm <strong>5 đỉnh</strong> (A, B, C, D, E) và <strong>6 cạnh</strong> với
            bậc từng đỉnh là 2, 2, 4, 2, 2 (đều chẵn). Hãy bấm lần lượt 6 cạnh để đi
            hết đồ thị chỉ bằng một nét và quay về điểm xuất phát.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span
              className="font-mono-code rounded px-2.5 py-1 text-xs font-semibold tabular-nums"
              style={{
                backgroundColor: evaluation.isCompleteCircuit
                  ? "var(--sem-ok-bg)"
                  : "var(--store-surface-subtle)",
                color: evaluation.isCompleteCircuit
                  ? "var(--sem-ok-text)"
                  : "var(--store-text)",
              }}
            >
              Đã đi: {evaluation.traversedCount}/{evaluation.totalEdges} cạnh
            </span>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] rounded-md border px-3 text-xs font-semibold transition-opacity hover:opacity-80"
              style={{
                backgroundColor: "var(--store-surface-subtle)",
                borderColor: "var(--store-border)",
                color: "var(--store-text)",
              }}
            >
              Làm lại nét vẽ
            </button>
          </div>

          {evaluation.isCompleteCircuit && (
            <p
              role="status"
              className="mt-3 rounded-md border px-3 py-2 text-xs font-medium"
              style={{
                backgroundColor: "var(--sem-ok-bg)",
                color: "var(--sem-ok-text)",
                borderColor: "var(--store-border)",
              }}
            >
              Chính xác! Bạn đã hoàn thành chu trình Euler khép kín qua đủ 6 cạnh và
              quay về đỉnh {evaluation.startVertex}.
            </p>
          )}

          {hintMsg && !evaluation.isCompleteCircuit && (
            <p
              className="mt-3 rounded-md border px-3 py-2 text-xs"
              style={{
                backgroundColor: "var(--sem-warn-bg)",
                color: "var(--sem-warn-text)",
                borderColor: "var(--store-border)",
              }}
            >
              {hintMsg}
            </p>
          )}
        </div>

        <div className="lg:col-span-7">
          <div
            className="rounded-md border p-3 sm:p-4"
            style={{
              backgroundColor: "var(--store-bg)",
              borderColor: "var(--store-border)",
            }}
          >
            <svg
              viewBox="0 0 340 220"
              role="img"
              aria-label="Đồ thị Euler cánh bướm 5 đỉnh 6 cạnh"
              className="mx-auto h-auto w-full max-w-md"
            >
              {EULER_BUTTERFLY_EDGES.map((edge) => {
                const v1 = vertexMap.get(edge.from);
                const v2 = vertexMap.get(edge.to);
                if (!v1 || !v2) return null;
                const active = selectedEdges.includes(edge.id);

                return (
                  <g
                    key={edge.id}
                    onClick={() => handleEdgeClick(edge.id)}
                    className="cursor-pointer"
                  >
                    {/* Wide transparent hit target / Vùng chạm rộng dễ bấm trên mobile */}
                    <line
                      x1={v1.x}
                      y1={v1.y}
                      x2={v2.x}
                      y2={v2.y}
                      stroke="transparent"
                      strokeWidth={22}
                    />
                    <line
                      x1={v1.x}
                      y1={v1.y}
                      x2={v2.x}
                      y2={v2.y}
                      stroke={active ? "var(--store-accent)" : "var(--store-border)"}
                      strokeWidth={active ? 4 : 3}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {EULER_BUTTERFLY_VERTICES.map((v) => {
                const remDeg = remainingDegrees[v.id] ?? 0;
                const isEven = remDeg % 2 === 0;
                const isCurrent = evaluation.currentVertex === v.id;

                return (
                  <g key={v.id}>
                    <circle
                      cx={v.x}
                      cy={v.y}
                      r={18}
                      fill={
                        isCurrent
                          ? "var(--store-accent)"
                          : "var(--store-surface)"
                      }
                      stroke={
                        isEven ? "var(--store-secondary)" : "var(--s2)"
                      }
                      strokeWidth={isCurrent ? 3 : 2}
                    />
                    <text
                      x={v.x}
                      y={v.y + 4}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="700"
                      fill={
                        isCurrent
                          ? "var(--store-on-accent)"
                          : "var(--store-text)"
                      }
                    >
                      {v.label}
                    </text>
                    <text
                      x={v.x}
                      y={v.y + 32}
                      textAnchor="middle"
                      fontSize="10"
                      fill="var(--store-muted)"
                    >
                      bậc {fullDegrees[v.id]} (còn {remDeg})
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
