/**
 * Pure mathematical model for the 5-vertex, 6-edge Eulerian Butterfly Graph
 * Mô hình toán học thuần cho Đồ thị Euler cánh bướm (5 đỉnh, 6 cạnh, bậc chẵn)
 */

export interface EulerVertex {
  id: "A" | "B" | "C" | "D" | "E";
  x: number;
  y: number;
  label: string;
}

export interface EulerEdge {
  id: string;
  from: EulerVertex["id"];
  to: EulerVertex["id"];
}

export const EULER_BUTTERFLY_VERTICES: readonly EulerVertex[] = [
  { id: "A", x: 56, y: 46, label: "A" },
  { id: "B", x: 56, y: 174, label: "B" },
  { id: "C", x: 170, y: 110, label: "C" },
  { id: "D", x: 284, y: 46, label: "D" },
  { id: "E", x: 284, y: 174, label: "E" },
] as const;

export const EULER_BUTTERFLY_EDGES: readonly EulerEdge[] = [
  { id: "AB", from: "A", to: "B" },
  { id: "BC", from: "B", to: "C" },
  { id: "CA", from: "C", to: "A" },
  { id: "CD", from: "C", to: "D" },
  { id: "DE", from: "D", to: "E" },
  { id: "EC", from: "E", to: "C" },
] as const;

/**
 * Compute degree for each vertex in an undirected graph
 * Tính bậc của từng đỉnh trong đồ thị vô hướng
 */
export function getVertexDegrees(
  vertices: readonly EulerVertex[],
  edges: readonly EulerEdge[]
): Record<string, number> {
  const degrees: Record<string, number> = {};
  for (const v of vertices) {
    degrees[v.id] = 0;
  }
  for (const e of edges) {
    degrees[e.from] = (degrees[e.from] ?? 0) + 1;
    degrees[e.to] = (degrees[e.to] ?? 0) + 1;
  }
  return degrees;
}

/**
 * Check Eulerian circuit necessary condition (every vertex has non-zero even degree)
 * Kiểm tra điều kiện chu trình Euler (mọi đỉnh có bậc chẵn > 0)
 */
export function hasEulerianCircuit(
  vertices: readonly EulerVertex[],
  edges: readonly EulerEdge[]
): boolean {
  if (vertices.length === 0 || edges.length === 0) return false;
  const degrees = getVertexDegrees(vertices, edges);
  return vertices.every((v) => {
    const deg = degrees[v.id] ?? 0;
    return deg > 0 && deg % 2 === 0;
  });
}

export interface TrailEvaluation {
  isConnectedWalk: boolean;
  isCompleteCircuit: boolean;
  traversedCount: number;
  totalEdges: number;
  startVertex: EulerVertex["id"] | null;
  currentVertex: EulerVertex["id"] | null;
}

/**
 * Evaluate whether a sequence of edge IDs forms a valid walk or complete Eulerian circuit
 * Kiểm tra chuỗi cạnh đã chọn có tạo thành đường đi liên tiếp hay chu trình Euler khép kín
 */
export function evaluateEulerTrail(selectedEdgeIds: string[]): TrailEvaluation {
  const totalEdges = EULER_BUTTERFLY_EDGES.length;
  if (selectedEdgeIds.length === 0) {
    return {
      isConnectedWalk: true,
      isCompleteCircuit: false,
      traversedCount: 0,
      totalEdges,
      startVertex: null,
      currentVertex: null,
    };
  }

  const edgeMap = new Map(EULER_BUTTERFLY_EDGES.map((e) => [e.id, e]));
  const first = edgeMap.get(selectedEdgeIds[0]);
  if (!first) {
    return {
      isConnectedWalk: false,
      isCompleteCircuit: false,
      traversedCount: 0,
      totalEdges,
      startVertex: null,
      currentVertex: null,
    };
  }

  if (selectedEdgeIds.length === 1) {
    return {
      isConnectedWalk: true,
      isCompleteCircuit: false,
      traversedCount: 1,
      totalEdges,
      startVertex: first.from,
      currentVertex: first.to,
    };
  }

  // Try both orientations of the first edge / Thử cả 2 chiều xuất phát của cạnh đầu tiên
  const candidates: Array<EulerVertex["id"]> = [first.from, first.to];
  for (const startVertex of candidates) {
    let current: EulerVertex["id"] = startVertex === first.from ? first.to : first.from;
    const seen = new Set<string>([first.id]);
    let valid = true;

    for (let i = 1; i < selectedEdgeIds.length; i += 1) {
      const edge = edgeMap.get(selectedEdgeIds[i]);
      if (!edge || seen.has(edge.id)) {
        valid = false;
        break;
      }
      if (edge.from === current) {
        current = edge.to;
      } else if (edge.to === current) {
        current = edge.from;
      } else {
        valid = false;
        break;
      }
      seen.add(edge.id);
    }

    if (valid) {
      return {
        isConnectedWalk: true,
        isCompleteCircuit: seen.size === totalEdges && current === startVertex,
        traversedCount: seen.size,
        totalEdges,
        startVertex,
        currentVertex: current,
      };
    }
  }

  return {
    isConnectedWalk: false,
    isCompleteCircuit: false,
    traversedCount: selectedEdgeIds.length,
    totalEdges,
    startVertex: null,
    currentVertex: null,
  };
}
