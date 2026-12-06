import type { FC } from "react";
import { ANNEAL, CDQ, HILL, JOSEPHUS, MAJORITY, MO, TWO } from "./algo";
import { CdqDivide, HillClimbing, Josephus, Majority, MoAlgorithm, SimulatedAnnealing, TwoPointers } from "./scenes";

export const TITLE = "杂项";
export const FPS = 30;
export const W = 1280;
export const H = 720;
export const HOLD = 28;

export type Item = { id: string; title: string; component: FC; steps: number };

export const catalog: Item[] = [
  { id: "Josephus", title: "约瑟夫问题", component: Josephus, steps: JOSEPHUS.steps.length },
  { id: "TwoPointers", title: "双指针", component: TwoPointers, steps: TWO.length },
  { id: "MoAlgorithm", title: "莫队", component: MoAlgorithm, steps: MO.length },
  { id: "CDQ", title: "CDQ 分治", component: CdqDivide, steps: CDQ.length },
  { id: "Majority", title: "主元素", component: Majority, steps: MAJORITY.length },
  { id: "HillClimbing", title: "爬山", component: HillClimbing, steps: HILL.length },
  { id: "SimulatedAnnealing", title: "模拟退火", component: SimulatedAnnealing, steps: ANNEAL.steps.length },
];
