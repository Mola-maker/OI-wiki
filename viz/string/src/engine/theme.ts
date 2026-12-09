import type { GraphEdge, Tone } from "./types";

export const FONT =
  "'WenQuanYi Micro Hei', 'Droid Sans Fallback', 'Noto Sans CJK SC', sans-serif";

export const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** 已结算的状态压暗，当前格用暖色和青绿从背景里浮出来。 */
export const TONE_COLOR: Record<Tone, string> = {
  idle: "#1a2330",
  base: "#24384c",
  active: "#e0a11a",
  source: "#3d7ec4",
  written: "#2f9d78",
  best: "#8d6bc4",
  bad: "#d15d6c",
  match: "#2f9d78",
  fail: "#d15d6c",
};

export const PAGE_BG = "#0c1118";
export const CARD_BG = "#161f2c";
export const INK = "#e7eef6";
export const MUTED = "#8ea0b5";
export const LINE = "#2a3848";
export const ACCENT = "#e0a11a";

const FOCUS: ReadonlySet<Tone> = new Set([
  "active",
  "source",
  "written",
  "best",
  "match",
  "bad",
  "fail",
]);

export function isFocusTone(tone: Tone | undefined): boolean {
  return tone !== undefined && FOCUS.has(tone);
}

export function edgeStroke(edge: Pick<GraphEdge, "tone" | "kind">): string {
  if (edge.tone === "active" || edge.tone === "written") {
    return "#f0d78c";
  }
  if (edge.kind === "fail") {
    return "#e08a45";
  }
  if (edge.kind === "trans") {
    return "#6aa8d4";
  }
  return "#7d8b9c";
}
