import type { FC } from "react";
import { BRACKET_BAD, BRACKET_OK, DSU, FOUR, SEGMENT } from "./algo";
import { BracketMatch, DsuConnectivity, FourRussian, SegmentTreeDivide } from "./scenes";

export const TITLE = "专题";
export const FPS = 30;
export const W = 1280;
export const H = 720;
export const HOLD = 22;

export type Item = { id: string; title: string; component: FC; steps: number };

export const catalog: Item[] = [
  { id: "FourRussian", title: "Four Russian", component: FourRussian, steps: FOUR.length },
  { id: "BracketMatch", title: "括号序列", component: BracketMatch, steps: BRACKET_OK.length + BRACKET_BAD.length },
  { id: "SegmentTreeDivide", title: "线段树分治", component: SegmentTreeDivide, steps: SEGMENT.length },
  { id: "DsuConnectivity", title: "并查集贡献", component: DsuConnectivity, steps: DSU.length },
];
