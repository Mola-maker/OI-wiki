import type { Walkthrough } from "../engine/types";
import { automataWalks } from "./automata";
import { hashWalks } from "./hash";
import { kmpWalks } from "./kmp";
import { manacherWalks } from "./manacher";
import { saWalks } from "./sa";
import { samWalks } from "./sam";
import { zWalks } from "./z-func";

export const walkthroughs: Walkthrough[] = [
  ...kmpWalks,
  ...zWalks,
  ...hashWalks,
  ...automataWalks,
  ...samWalks,
  ...saWalks,
  ...manacherWalks,
];
