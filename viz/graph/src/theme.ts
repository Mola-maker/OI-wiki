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

/** 1 表示这一步正在看它，越小越退后。 */
export function nodeFocus(vis: NodeVis): number {
  switch (vis) {
    case "active":
    case "cut":
    case "conflict":
      return 1;
    case "source":
    case "queued":
      return 0.88;
    case "matched":
      return 0.72;
    case "settled":
      return 0.58;
    case "visited":
      return 0.5;
    default:
      return 0.34;
  }
}

export function edgeFocus(vis: EdgeVis): number {
  switch (vis) {
    case "scan":
    case "augment":
    case "bridge":
      return 1;
    case "relax":
    case "reverse":
      return 0.94;
    case "match":
      return 0.84;
    case "tree":
      return 0.7;
    case "back":
      return 0.64;
    case "saturated":
      return 0.4;
    case "reject":
      return 0.48;
    case "hidden":
      return 0;
    default:
      return 0.28;
  }
}

export function easeOutCubic(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return 1 - (1 - x) ** 3;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function mixHex(a: string, b: string, t: number): string {
  const pa = parseColor(a);
  const pb = parseColor(b);
  const r = Math.round(lerp(pa[0], pb[0], t));
  const g = Math.round(lerp(pa[1], pb[1], t));
  const bl = Math.round(lerp(pa[2], pb[2], t));
  return `rgb(${r},${g},${bl})`;
}

/** 把颜色轻轻往纸色拉，focus 越低越淡，色相还留得住。 */
export function toneDown(color: string, focus: number): string {
  return mixHex(color, "#d5dee8", (1 - focus) * 0.42);
}

export function parseColor(input: string): [number, number, number] {
  const matched = input.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/);
  if (matched) return [Number(matched[1]), Number(matched[2]), Number(matched[3])];
  const h = input.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export const PAPER = "#eef2f6";
export const INK = "#0f172a";
export const MUTED = "#64748b";
export const FPS = 30;
/** 每步约 1.6 秒：前 0.4 秒完成高亮过渡，其余时间留给阅读。 */
export const STEP_FRAMES = 48;
export const BLEND_FRAMES = 12;
