import {
  Catalan,
  Crt,
  Eratosthenes,
  Euclid,
  EulerPhi,
  FastPow,
  Fft,
  Gauss,
  GrayCode,
  InclusionExclusion,
  LinearSieve,
  Nim,
  Pascal,
  PollardRho,
  SternBrocot,
} from "./scenes";
import {
  CATALAN,
  CRT,
  ERATOSTHENES,
  EUCLID,
  FAST,
  FFT,
  GAUSS,
  GRAY,
  INCLUSION,
  LINEAR,
  NIM,
  PASCAL,
  PHI,
  POLLARD,
  STERN,
} from "./algo";
import type { FC } from "react";

export const TITLE = "数学";
export const FPS = 30;
export const W = 1280;
export const H = 720;
export const HOLD = 22;

export type Item = { id: string; title: string; component: FC; steps: number };

export const catalog: Item[] = [
  { id: "Eratosthenes", title: "埃拉托斯特尼筛", component: Eratosthenes, steps: ERATOSTHENES.length },
  { id: "LinearSieve", title: "线性筛", component: LinearSieve, steps: LINEAR.length },
  { id: "Euclid", title: "欧几里得算法", component: Euclid, steps: EUCLID.length },
  { id: "FastPow", title: "二进制取幂", component: FastPow, steps: FAST.length },
  { id: "CRT", title: "中国剩余定理", component: Crt, steps: CRT.length },
  { id: "EulerPhi", title: "欧拉函数", component: EulerPhi, steps: PHI.length },
  { id: "PollardRho", title: "Pollard Rho", component: PollardRho, steps: POLLARD.length },
  { id: "SternBrocot", title: "Stern–Brocot 树", component: SternBrocot, steps: STERN.length },
  { id: "Catalan", title: "Catalan 路径", component: Catalan, steps: CATALAN.length },
  { id: "Pascal", title: "杨辉三角", component: Pascal, steps: PASCAL.length },
  { id: "InclusionExclusion", title: "容斥原理", component: InclusionExclusion, steps: INCLUSION.length },
  { id: "GrayCode", title: "格雷码", component: GrayCode, steps: GRAY.length },
  { id: "FFT", title: "快速傅里叶变换", component: Fft, steps: FFT.length },
  { id: "Gauss", title: "高斯消元", component: Gauss, steps: GAUSS.length },
  { id: "Nim", title: "Nim 和", component: Nim, steps: NIM.length },
];
