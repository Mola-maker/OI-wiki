import type { Walkthrough } from "../engine/types";
import { classicWalks } from "./classic";
import { digitWalks } from "./digit";
import { intervalWalks } from "./interval";
import { knapsackWalks } from "./knapsack";
import { treeWalks } from "./tree";

export const walkthroughs: Walkthrough[] = [
  ...classicWalks,
  ...knapsackWalks,
  ...intervalWalks,
  ...treeWalks,
  ...digitWalks,
];
