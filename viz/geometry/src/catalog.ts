import type { FC } from "react";
import {
  ANDREW,
  CALIPERS,
  CLOSEST,
  DELAUNAY,
  GRAHAM,
  HALF,
  MEC,
  PICK,
  PLANE,
  SWEEP,
} from "./algo";
import {
  Andrew,
  ClosestPair,
  Delaunay,
  Graham,
  HalfPlane,
  MinimumCircle,
  PickTheorem,
  Plane,
  RotatingCalipers,
  SweepLine,
} from "./scenes";

export const TITLE = "几何";
export const FPS = 30;
export const W = 1280;
export const H = 720;
export const HOLD = 22;

export type Item = { id: string; title: string; component: FC; steps: number };

export const catalog: Item[] = [
  { id: "Andrew", title: "Andrew 凸包", component: Andrew, steps: ANDREW.length },
  { id: "Graham", title: "Graham 扫描", component: Graham, steps: GRAHAM.length },
  { id: "RotatingCalipers", title: "旋转卡壳", component: RotatingCalipers, steps: CALIPERS.length },
  { id: "SweepLine", title: "扫描线面积并", component: SweepLine, steps: SWEEP.length },
  { id: "ClosestPair", title: "平面最近点对", component: ClosestPair, steps: CLOSEST.steps.length },
  { id: "HalfPlane", title: "半平面交", component: HalfPlane, steps: HALF.length },
  { id: "MinimumCircle", title: "最小覆盖圆", component: MinimumCircle, steps: MEC.length },
  { id: "Delaunay", title: "Delaunay 分治", component: Delaunay, steps: DELAUNAY.length },
  { id: "Pick", title: "Pick 定理", component: PickTheorem, steps: PICK.length },
  { id: "Plane", title: "三维平面", component: Plane, steps: PLANE.length },
];
