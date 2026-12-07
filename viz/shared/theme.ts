import type {Role} from "./types";

/** Shared visual system. Later chapters should reuse these tokens instead of picking new colors. */
export const theme = {
  bg: "#0c1220",
  bgElevated: "#141c2e",
  panel: "rgba(12, 18, 32, 0.94)",
  ink: "#f8fafc",
  muted: "#94a3b8",
  line: "rgba(148, 163, 184, 0.22)",
  accent: "#5eead4",
  font: '"WenQuanYi Micro Hei", "Droid Sans Fallback", "Noto Sans CJK SC", sans-serif',
  radius: 12,
};

export const cameras = {
  bars: {position: [0, 2.45, 8.6] as [number, number, number], fov: 30, look: [0, 1.05, 0] as [number, number, number]},
  rows: {position: [0, 2.15, 7.8] as [number, number, number], fov: 30, look: [0, 0.85, 0] as [number, number, number]},
  /** Slightly elevated three-quarter view. Stable across steps; do not animate it. */
  grid: {position: [2.6, 7.4, 6.4] as [number, number, number], fov: 34, look: [0, 0, 0] as [number, number, number]},
  tree: {position: [0, 0.15, 10.6] as [number, number, number], fov: 33, look: [0, 0.15, 0] as [number, number, number]},
};

export const materials = {
  roughness: 0.58,
  metalness: 0.04,
  focusEmissive: 0.18,
  restEmissive: 0.03,
};

/** How much a role should compete for attention. 1 is the current action. */
export function roleWeight(role: Role): number {
  switch (role) {
    case "compare":
    case "swap":
    case "pivot":
    case "key":
    case "write":
    case "active":
    case "found":
    case "current":
    case "take":
    case "collision":
    case "open":
    case "goal":
    case "start":
    case "credit":
    case "path":
      return 1;
    case "sorted":
    case "range":
    case "queue":
      return 0.84;
    case "idle":
      return 0.62;
    case "wall":
      return 0.5;
    case "visited":
    case "closed":
    case "skip":
    case "prune":
      return 0.4;
    case "dead":
      return 0.32;
    default:
      return 0.62;
  }
}

export const ROLE_COLOR: Record<Role, string> = {
  idle: "#7dd3fc",
  compare: "#fb7185",
  swap: "#fbbf24",
  sorted: "#34d399",
  pivot: "#c4b5fd",
  key: "#22d3ee",
  write: "#67e8f9",
  active: "#f59e0b",
  range: "#93c5fd",
  found: "#4ade80",
  dead: "#64748b",
  wall: "#334155",
  start: "#34d399",
  goal: "#f472b6",
  queue: "#fbbf24",
  visited: "#64748b",
  current: "#fb7185",
  path: "#a3e635",
  prune: "#94a3b8",
  open: "#fbbf24",
  closed: "#64748b",
  collision: "#f472b6",
  take: "#34d399",
  skip: "#94a3b8",
  credit: "#c4b5fd",
};

export const ROLE_LABEL: Record<Role, string> = {
  idle: "普通",
  compare: "比较",
  swap: "交换",
  sorted: "已定位",
  pivot: "主元",
  key: "key",
  write: "写入",
  active: "当前",
  range: "区间",
  found: "命中",
  dead: "舍弃",
  wall: "障碍",
  start: "起点",
  goal: "终点",
  queue: "队列",
  visited: "已访问",
  current: "正在扩展",
  path: "路径",
  prune: "剪枝",
  open: "优先队列",
  closed: "已弹出",
  collision: "相遇",
  take: "选取",
  skip: "不选",
  credit: "预存费用",
};

function channel(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function mixHex(from: string, to: string, t: number): string {
  const a = channel(from);
  const b = channel(to);
  const clamped = Math.min(1, Math.max(0, t));
  const mixed = a.map((value, index) => Math.round(value + (b[index] - value) * clamped));
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

/** Role color pulled toward the background when it is not the focus of the step. */
export function displayColor(role: Role): string {
  const weight = roleWeight(role);
  return mixHex(theme.bg, ROLE_COLOR[role], 0.28 + 0.72 * weight);
}
