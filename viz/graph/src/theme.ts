import type { EdgeVis, NodeVis } from "./types";

export const NODE_COLOR: Record<NodeVis, string> = {
  idle: "#64748b",
  source: "#059669",
  queued: "#d97706",
  active: "#dc2626",
  visited: "#2563eb",
  settled: "#1d4ed8",
  matched: "#7c3aed",
  conflict: "#e11d48",
  cut: "#be123c",
};

export const EDGE_COLOR: Record<EdgeVis, string> = {
  idle: "#94a3b8",
  scan: "#f59e0b",
  tree: "#16a34a",
  relax: "#2563eb",
  reject: "#fca5a5",
  match: "#7c3aed",
  augment: "#ea580c",
  reverse: "#db2777",
  saturated: "#475569",
  bridge: "#dc2626",
  back: "#9333ea",
  hidden: "#000000",
};

export const COMP_COLORS = [
  "#7c3aed",
  "#db2777",
  "#ea580c",
  "#0d9488",
  "#2563eb",
  "#ca8a04",
];

export function nodeColor(vis: NodeVis, comp: number): string {
  if (
    vis === "active" ||
    vis === "queued" ||
    vis === "conflict" ||
    vis === "cut" ||
    vis === "source"
  ) {
    return NODE_COLOR[vis];
  }
  if (comp > 0) return COMP_COLORS[(comp - 1) % COMP_COLORS.length];
  return NODE_COLOR[vis];
}

export const FPS = 30;
export const STEP_FRAMES = 42;
