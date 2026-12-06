import type { Tone } from "./types";

export const FONT =
  "'WenQuanYi Micro Hei', 'Droid Sans Fallback', 'Noto Sans CJK SC', sans-serif";

export const TONE_COLOR: Record<Tone, string> = {
  idle: "#243044",
  base: "#1d4e89",
  active: "#d97706",
  source: "#2563eb",
  written: "#059669",
  best: "#7c3aed",
  bad: "#e11d48",
  match: "#059669",
  fail: "#e11d48",
};

export const PAGE_BG = "#0f1419";
export const CARD_BG = "#172033";
export const INK = "#e7eef8";
