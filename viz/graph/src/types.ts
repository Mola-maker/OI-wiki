export type NodeId = string;

export type NodeVis =
  | "idle"
  | "source"
  | "queued"
  | "active"
  | "visited"
  | "settled"
  | "matched"
  | "conflict"
  | "cut";

export type EdgeVis =
  | "idle"
  | "scan"
  | "tree"
  | "relax"
  | "reject"
  | "match"
  | "augment"
  | "reverse"
  | "saturated"
  | "bridge"
  | "back"
  | "hidden";

export interface GEdge {
  id: string;
  u: NodeId;
  v: NodeId;
  /** 边权。流量网络不使用该字段。 */
  w?: number;
}

export interface Graph {
  directed: boolean;
  nodes: { id: NodeId }[];
  edges: GEdge[];
  /** 地面坐标，x 向右，z 向屏幕内。 */
  pos: Record<NodeId, readonly [number, number] | readonly number[]>;
}

export interface Panel {
  title: string;
  lines: string[];
}

export interface Step {
  title: string;
  narration: string;
  nodeVis: Record<NodeId, NodeVis>;
  nodeTag: Record<NodeId, string>;
  edgeVis: Record<string, EdgeVis>;
  edgeTag: Record<string, string>;
  comp: Record<NodeId, number>;
  panels: Panel[];
}

export interface Walk {
  id: string;
  title: string;
  group: string;
  /** 仓库内文档路径 */
  doc: string;
  summary: string;
  graph: Graph;
  steps: Step[];
  result: Record<string, string>;
}

export const INF = 1_000_000_000;

export function fmtNum(v: number): string {
  if (v >= INF / 2) return "∞";
  return String(v);
}
