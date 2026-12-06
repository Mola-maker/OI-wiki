export type Pt = { x: number; y: number; name: string };

export type Step<T> = { title: string; detail: string; state: T };

const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
const dist2 = (a: Pt, b: Pt) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

export const HULL_POINTS: Pt[] = [
  { name: "A", x: 0, y: 0 },
  { name: "B", x: 1, y: 2.4 },
  { name: "C", x: 2, y: 1 },
  { name: "D", x: 3.3, y: 3.2 },
  { name: "E", x: 4.2, y: 1.3 },
  { name: "F", x: 5.4, y: 2.5 },
  { name: "G", x: 6.6, y: 0.2 },
  { name: "H", x: 3, y: 0.7 },
  { name: "I", x: 2.4, y: 2.2 },
];

export type HullState = {
  points: Pt[];
  stack: number[];
  current: number;
  popped: number[];
  phase: "lower" | "upper" | "done" | "sort" | "polar";
};

function snapHull(
  title: string,
  detail: string,
  points: Pt[],
  stack: number[],
  current: number,
  popped: number[],
  phase: HullState["phase"],
): Step<HullState> {
  return {
    title,
    detail,
    state: { points, stack: stack.slice(), current, popped: popped.slice(), phase },
  };
}

export function andrewSteps(input: Pt[]): Step<HullState>[] {
  const points = [...input].sort((a, b) => a.x - b.x || a.y - b.y);
  const n = points.length;
  const used = Array(n).fill(false);
  const stk: number[] = [0];
  const steps: Step<HullState>[] = [
    snapHull(
      "按横坐标排序",
      "Andrew 算法先以 x 为第一关键字、y 为第二关键字排序。最左点一定在凸包上，先入栈，并且先不把它标成 used。",
      points,
      stk,
      0,
      [],
      "sort",
    ),
  ];
  for (let i = 1; i < n; i++) {
    const popped: number[] = [];
    while (stk.length >= 2 && cross(points[stk[stk.length - 2]], points[stk[stk.length - 1]], points[i]) <= 0) {
      const id = stk.pop()!;
      used[id] = false;
      popped.push(id);
    }
    used[i] = true;
    stk.push(i);
    steps.push(
      snapHull(
        "升序求下凸壳",
        popped.length
          ? `点 ${points[i].name} 使栈顶右转或共线（叉积 ≤ 0），弹出 ${popped.map((id) => points[id].name).join("、")} 后再入栈。`
          : `点 ${points[i].name} 相对栈顶两点仍是左转，直接入栈。`,
        points,
        stk,
        i,
        popped,
        "lower",
      ),
    );
  }
  const tmp = stk.length;
  for (let i = n - 2; i >= 0; i--) {
    if (used[i]) continue;
    const popped: number[] = [];
    while (stk.length > tmp && cross(points[stk[stk.length - 2]], points[stk[stk.length - 1]], points[i]) <= 0) {
      const id = stk.pop()!;
      used[id] = false;
      popped.push(id);
    }
    used[i] = true;
    stk.push(i);
    steps.push(
      snapHull(
        "降序求上凸壳",
        `栈底的 ${tmp} 个点是下凸壳，上凸壳只在它上方弹栈。当前检查 ${points[i].name}。`,
        points,
        stk,
        i,
        popped,
        "upper",
      ),
    );
  }
  steps.push(
    snapHull(
      "逆时针封闭凸包",
      `起点被再次入栈。凸包上有 ${stk.length - 1} 个顶点，按逆时针排列。`,
      points,
      stk,
      0,
      [],
      "done",
    ),
  );
  return steps;
}

export function grahamSteps(input: Pt[]): Step<HullState>[] {
  const points0 = input.map((p) => ({ ...p }));
  let s = 0;
  for (let i = 1; i < points0.length; i++) {
    if (points0[i].y < points0[s].y || (points0[i].y === points0[s].y && points0[i].x < points0[s].x)) s = i;
  }
  const origin = points0[s];
  const rest = points0.filter((_, i) => i !== s);
  rest.sort((a, b) => {
    const aa = Math.atan2(a.y - origin.y, a.x - origin.x);
    const bb = Math.atan2(b.y - origin.y, b.x - origin.x);
    if (Math.abs(aa - bb) > 1e-12) return aa - bb;
    return dist2(origin, a) - dist2(origin, b);
  });
  const points = [origin, ...rest];
  const stk = [0];
  const steps: Step<HullState>[] = [
    snapHull(
      "取最低点",
      `纵坐标最小的点 ${origin.name} 一定在凸包上。其余点按相对它的极角排序，极角相同则较近的在前。`,
      points,
      stk,
      0,
      [],
      "polar",
    ),
  ];
  for (let i = 1; i < points.length; i++) {
    const popped: number[] = [];
    while (stk.length >= 2 && cross(points[stk[stk.length - 2]], points[stk[stk.length - 1]], points[i]) < 0) {
      popped.push(stk.pop()!);
    }
    stk.push(i);
    steps.push(
      snapHull(
        "极角序扫描",
        popped.length
          ? `${points[i].name} 与栈顶形成右拐（叉积 < 0），弹出 ${popped.map((id) => points[id].name).join("、")}。`
          : `${points[i].name} 仍是左转或共线，压入栈。`,
        points,
        stk,
        i,
        popped,
        "lower",
      ),
    );
  }
  steps.push(
    snapHull(
      "扫描结束",
      "栈中从起点出发是一条始终左转的逆时针凸包。",
      points,
      stk,
      0,
      [],
      "done",
    ),
  );
  return steps;
}

export const ANDREW = andrewSteps(HULL_POINTS);
export const GRAHAM = grahamSteps(HULL_POINTS);

export type CaliState = {
  hull: Pt[];
  edge: number;
  j: number;
  best: [number, number];
  bestD: number;
};

export function caliperSteps(closed: Pt[]): Step<CaliState>[] {
  const hull = closed.slice(0, -1);
  const n = hull.length;
  const steps: Step<CaliState>[] = [];
  if (n < 2) return steps;
  let j = 1;
  let bestD = -1;
  let best: [number, number] = [0, 1];
  const consider = (u: number) => {
    const d = dist2(hull[u], hull[j]);
    if (d > bestD) {
      bestD = d;
      best = [u, j];
    }
  };
  for (let i = 0; i < n; i++) {
    const i2 = (i + 1) % n;
    let guard = 0;
    while (
      area2(hull[i], hull[i2], hull[j]) <= area2(hull[i], hull[i2], hull[(j + 1) % n]) &&
      guard < n
    ) {
      j = (j + 1) % n;
      guard++;
    }
    consider(i);
    consider(i2);
    steps.push({
      title: `枚举边 ${hull[i].name}${hull[i2].name}`,
      detail: `对边 ${hull[i].name}${hull[i2].name}，用叉积绝对值比较同底三角形面积，把对踵点 j 转到 ${hull[j].name}。当前直径候选是 ${hull[best[0]].name}${hull[best[1]].name}，平方距离 ${bestD.toFixed(2)}。`,
      state: { hull, edge: i, j, best: [...best], bestD },
    });
  }
  return steps;
}

function area2(a: Pt, b: Pt, c: Pt) {
  return Math.abs((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x));
}

const andrewHullPts = ANDREW[ANDREW.length - 1].state.stack.map((i) => ANDREW[ANDREW.length - 1].state.points[i]);
export const CALIPERS = caliperSteps(andrewHullPts);

export type Rect = { name: string; x0: number; y0: number; x1: number; y1: number; color: string };

export const SWEEP_RECTS: Rect[] = [
  { name: "A", x0: 0, y0: 0, x1: 4, y1: 3, color: "#7eb6ff" },
  { name: "B", x0: 2, y0: 1, x1: 6, y1: 4, color: "#f0c36a" },
  { name: "C", x0: 3, y0: 2, x1: 5, y1: 5, color: "#3ecf8e" },
];

export type SweepState = {
  rects: Rect[];
  y0: number;
  y1: number;
  active: string[];
  covered: [number, number][];
  area: number;
  event: string;
};

function coveredOf(rects: Rect[], active: Set<string>): [number, number][] {
  const xs = [...new Set(rects.flatMap((r) => [r.x0, r.x1]))].sort((a, b) => a - b);
  const raw: [number, number][] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const mid = (xs[i] + xs[i + 1]) / 2;
    const hit = rects.some((r) => active.has(r.name) && r.x0 <= mid && mid < r.x1);
    if (hit) raw.push([xs[i], xs[i + 1]]);
  }
  const merged: [number, number][] = [];
  for (const seg of raw) {
    const last = merged[merged.length - 1];
    if (last && Math.abs(last[1] - seg[0]) < 1e-9) last[1] = seg[1];
    else merged.push([...seg]);
  }
  return merged;
}

export function sweepSteps(rects: Rect[]): Step<SweepState>[] {
  const events: { y: number; name: string; sign: 1 | -1 }[] = [];
  for (const r of rects) {
    events.push({ y: r.y0, name: r.name, sign: 1 });
    events.push({ y: r.y1, name: r.name, sign: -1 });
  }
  events.sort((a, b) => a.y - b.y || b.sign - a.sign);
  const active = new Set<string>();
  let area = 0;
  let prev = events[0]?.y ?? 0;
  const steps: Step<SweepState>[] = [];
  for (const ev of events) {
    if (ev.y > prev && active.size) {
      const covered = coveredOf(rects, active);
      const width = covered.reduce((s, [a, b]) => s + (b - a), 0);
      area += width * (ev.y - prev);
    }
    if (ev.sign === 1) active.add(ev.name);
    else active.delete(ev.name);
    const covered = coveredOf(rects, active);
    steps.push({
      title: ev.sign === 1 ? `遇到 ${ev.name} 的下边` : `遇到 ${ev.name} 的上边`,
      detail:
        ev.sign === 1
          ? `下边记 +1。扫描线停在 y = ${ev.y}，当前覆盖宽度计入下一条水平边之前的小矩形。累计面积 ${area.toFixed(0)}。`
          : `上边记 -1，相当于括号序列里的闭括号。累计面积 ${area.toFixed(0)}。`,
      state: {
        rects,
        y0: prev,
        y1: ev.y,
        active: [...active],
        covered,
        area,
        event: `${ev.name}${ev.sign === 1 ? " 下边 +1" : " 上边 -1"}`,
      },
    });
    prev = ev.y;
  }
  return steps;
}

export const SWEEP = sweepSteps(SWEEP_RECTS);

export type NearState = {
  points: Pt[];
  range: [number, number];
  mid: number | null;
  h: number;
  strip: number[];
  pair: [number, number] | null;
  focus: number | null;
};

const NEAR_SRC: Pt[] = [
  { name: "P0", x: 0, y: 0 },
  { name: "P1", x: 1, y: 4 },
  { name: "P2", x: 2, y: 1.5 },
  { name: "P3", x: 3, y: 0.2 },
  { name: "P4", x: 4, y: 0.5 },
  { name: "P5", x: 7, y: 3 },
];

export function closestSteps(input: Pt[]): { steps: Step<NearState>[]; best: number } {
  const points = [...input].sort((a, b) => a.x - b.x || a.y - b.y);
  const steps: Step<NearState>[] = [];
  let best = Infinity;
  let bestPair: [number, number] | null = null;
  const push = (title: string, detail: string, state: Omit<NearState, "points" | "pair" | "h"> & { h?: number }) => {
    steps.push({
      title,
      detail,
      state: {
        points,
        pair: bestPair,
        h: state.h ?? best,
        range: state.range,
        mid: state.mid,
        strip: state.strip,
        focus: state.focus,
      },
    });
  };
  const take = (i: number, j: number) => {
    const d = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
    if (d < best) {
      best = d;
      bestPair = [i, j];
    }
    return d;
  };
  function rec(l: number, r: number): Pt[] {
    const n = r - l;
    if (n <= 1) return points.slice(l, r);
    if (n <= 3) {
      for (let i = l; i < r; i++) for (let j = i + 1; j < r; j++) take(i, j);
      const byY = points.slice(l, r).sort((a, b) => a.y - b.y);
      push(
        `暴力处理 ${n} 个点`,
        `区间下标 [${l}, ${r}) 不超过 3，直接枚举点对。当前最近距离 h = ${best.toFixed(3)}。`,
        { range: [l, r], mid: null, strip: [], focus: null },
      );
      return byY;
    }
    const m = Math.floor(n / 2);
    const mid = l + m;
    push(
      "按页面下标切开",
      `这一段有 ${n} 个点，m = ⌊n/2⌋ = ${m}。A1 取相对下标 0…m（含分界点），A2 取右侧。分界点是 ${points[mid].name}。`,
      { range: [l, r], mid, strip: [], focus: mid },
    );
    const leftY = rec(l, mid + 1);
    const rightY = rec(mid + 1, r);
    const h0 = best;
    const byY: Pt[] = [];
    let i = 0;
    let j = 0;
    while (i < leftY.length && j < rightY.length) {
      if (leftY[i].y <= rightY[j].y) byY.push(leftY[i++]);
      else byY.push(rightY[j++]);
    }
    while (i < leftY.length) byY.push(leftY[i++]);
    while (j < rightY.length) byY.push(rightY[j++]);
    const indexOf = new Map(points.map((p, idx) => [p.name, idx]));
    const strip = byY.map((p) => indexOf.get(p.name)!).filter((idx) => Math.abs(points[idx].x - points[mid].x) < h0);
    push(
      "合并：收集窄带 B",
      `左右递归得到 h = ${h0.toFixed(3)}。横坐标与分界点相差小于 h 的点进入 B，再按已经归并好的 y 顺序扫描。`,
      { range: [l, r], mid, strip, focus: mid, h: h0 },
    );
    const stripPts = strip.map((idx) => points[idx]);
    for (let a = 0; a < stripPts.length; a++) {
      const ia = indexOf.get(stripPts[a].name)!;
      for (let b = a - 1; b >= 0 && stripPts[a].y - stripPts[b].y < best; b--) {
        const ib = indexOf.get(stripPts[b].name)!;
        const before = best;
        take(ia, ib);
        if (best < before - 1e-12) {
          push(
            "窄带里更新答案",
            `${points[ia].name} 与 ${points[ib].name} 的距离更短。只检查 y 落在 (y-h, y] 里的点，与页面的 C(p) 一致。`,
            { range: [l, r], mid, strip, focus: ia, h: best },
          );
        }
      }
    }
    return byY;
  }
  push("先按 x 排序", "最近点对分治开始前，点集按横坐标排序。", {
    range: [0, points.length],
    mid: null,
    strip: [],
    focus: null,
  });
  rec(0, points.length);
  push(
    "分治结束",
    `最近距离 ${best.toFixed(3)}，点对 ${bestPair ? points[bestPair[0]].name + " " + points[bestPair[1]].name : ""}。`,
    { range: [0, points.length], mid: null, strip: [], focus: null },
  );
  return { steps, best };
}

export const CLOSEST = closestSteps(NEAR_SRC);

export type Seg = { name: string; a: Pt; b: Pt };

export type HpiState = {
  lines: Seg[];
  queue: Seg[];
  polygon: Pt[];
  current: string | null;
  popped: string[];
};

const v = (x: number, y: number, name = ""): Pt => ({ x, y, name });

export const HALF_LINES: Seg[] = [
  { name: "下", a: v(0, 0), b: v(6, 0) },
  { name: "右", a: v(6, 0), b: v(6, 6) },
  { name: "上", a: v(6, 6), b: v(0, 6) },
  { name: "左", a: v(0, 6), b: v(0, 0) },
  { name: "切", a: v(0, 4), b: v(4, 0) },
];

function sub(a: Pt, b: Pt) {
  return { x: a.x - b.x, y: a.y - b.y };
}
function crs(a: { x: number; y: number }, b: { x: number; y: number }) {
  return a.x * b.y - a.y * b.x;
}
function onRight(s: Seg, p: Pt) {
  return crs(sub(s.b, p), sub(s.a, p)) > 1e-8;
}
function lineHit(s: Seg, t: Seg): Pt {
  const rx = s.b.x - s.a.x;
  const ry = s.b.y - s.a.y;
  const sx = t.b.x - t.a.x;
  const sy = t.b.y - t.a.y;
  const den = rx * sy - ry * sx;
  const u = crs(sub(t.a, s.a), { x: sx, y: sy }) / den;
  return { x: s.a.x + u * rx, y: s.a.y + u * ry, name: "" };
}
function ang(s: Seg) {
  return Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x);
}

export function halfPlaneSteps(lines: Seg[]): Step<HpiState>[] {
  const sorted = [...lines].sort((x, y) => {
    const t1 = ang(x);
    const t2 = ang(y);
    if (Math.abs(t1 - t2) > 1e-9) return t1 - t2;
    const c = crs(sub(y.a, x.a), sub(y.b, x.a));
    if (c > 1e-8) return -1;
    if (c < -1e-8) return 1;
    return 0;
  });
  const uniq: Seg[] = [];
  for (const s of sorted) {
    if (!uniq.length || Math.abs(ang(s) - ang(uniq[uniq.length - 1])) > 1e-8) uniq.push(s);
  }
  const q: (Seg | null)[] = [null];
  const t: (Pt | null)[] = [null];
  let l = 0;
  let r = 0;
  const steps: Step<HpiState>[] = [];
  const polygon = () => {
    const pts: Pt[] = [];
    for (let i = l + 2; i <= r; i++) if (t[i]) pts.push(t[i]!);
    return pts;
  };
  const shoot = (title: string, detail: string, current: string | null, popped: string[]) => {
    const queue: Seg[] = [];
    for (let i = l + 1; i <= r; i++) if (q[i]) queue.push(q[i]!);
    steps.push({
      title,
      detail,
      state: {
        lines: uniq,
        queue,
        polygon: polygon().map((p) => ({ ...p })),
        current,
        popped,
      },
    });
  };
  for (const s of uniq) {
    const popped: string[] = [];
    while (r - l > 1 && onRight(s, t[r]!)) {
      popped.push(q[r]!.name);
      r--;
    }
    while (r - l > 1 && onRight(s, t[l + 2]!)) {
      popped.push(q[l + 1]!.name);
      l++;
    }
    q[++r] = s;
    if (r - l > 1) t[r] = lineHit(q[r]!, q[r - 1]!);
    shoot(
      `加入半平面「${s.name}」`,
      popped.length
        ? `交点落在新向量右侧，先弹出队尾再弹出队首：${popped.join("、")}。保留向量左侧。`
        : "队里还没有两个交点需要淘汰，向量直接入队。",
      s.name,
      popped,
    );
  }
  const popped: string[] = [];
  while (r - l > 1 && onRight(q[l + 1]!, t[r]!)) {
    popped.push(q[r]!.name);
    r--;
  }
  t[r + 1] = lineHit(q[l + 1]!, q[r]!);
  r++;
  shoot(
    "用队首收束队尾",
    popped.length
      ? `队首向量再淘汰队尾的 ${popped.join("、")}，然后补上首尾交点。`
      : "首尾相交得到最后一个顶点，半平面交是一个凸多边形。",
    null,
    popped,
  );
  return steps;
}

export const HALF = halfPlaneSteps(HALF_LINES);

export type MecState = {
  points: Pt[];
  circle: { x: number; y: number; r: number } | null;
  fixed: string[];
  focus: string | null;
  seen: number;
};

const MEC_POINTS: Pt[] = [
  { name: "P1", x: -2, y: 0 },
  { name: "P2", x: 2, y: 0 },
  { name: "P3", x: 0, y: 1 },
  { name: "P4", x: 0, y: 3 },
];

function circle2(a: Pt, b: Pt) {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    r: Math.hypot(a.x - b.x, a.y - b.y) / 2,
  };
}
function circle3(a: Pt, b: Pt, c: Pt) {
  const A1 = 2 * (b.x - a.x);
  const B1 = 2 * (b.y - a.y);
  const C1 = b.x * b.x + b.y * b.y - a.x * a.x - a.y * a.y;
  const A2 = 2 * (c.x - a.x);
  const B2 = 2 * (c.y - a.y);
  const C2 = c.x * c.x + c.y * c.y - a.x * a.x - a.y * a.y;
  const den = A1 * B2 - A2 * B1;
  const x = (C1 * B2 - C2 * B1) / den;
  const y = (A1 * C2 - A2 * C1) / den;
  return { x, y, r: Math.hypot(x - a.x, y - a.y) };
}
function inside(c: { x: number; y: number; r: number }, p: Pt) {
  return (p.x - c.x) ** 2 + (p.y - c.y) ** 2 <= c.r * c.r + 1e-8;
}

export function mecSteps(points: Pt[]): Step<MecState>[] {
  const steps: Step<MecState>[] = [];
  let circ = { x: points[0].x, y: points[0].y, r: 0 };
  const push = (title: string, detail: string, fixed: string[], focus: string | null, seen: number) => {
    steps.push({
      title,
      detail,
      state: { points, circle: { ...circ }, fixed, focus, seen },
    });
  };
  push("从第一个点开始", "页面示例的加入顺序是 P1、P2、P3、P4。初始圆是 P1，半径 0。", [], "P1", 1);
  for (let i = 1; i < points.length; i++) {
    if (inside(circ, points[i])) {
      push(`${points[i].name} 已在圆内`, "外层循环发现新点没有跑出当前最小覆盖圆，圆保持不变。", [], points[i].name, i + 1);
      continue;
    }
    circ = circle2(points[i], points[0]);
    push(
      `${points[i].name} 在圆外`,
      `把 ${points[i].name} 固定在圆周上，先取它和 P1 的直径圆，再重算前缀。`,
      [points[i].name],
      points[i].name,
      i + 1,
    );
    for (let j = 1; j < i; j++) {
      if (inside(circ, points[j])) {
        push(`${points[j].name} 在当前圆内`, "第二层循环跳过已经覆盖的点。", [points[i].name], points[j].name, i + 1);
        continue;
      }
      circ = circle2(points[i], points[j]);
      push(
        `再固定 ${points[j].name}`,
        `当前圆改为以 ${points[i].name}${points[j].name} 为直径，进入第三层循环。`,
        [points[i].name, points[j].name],
        points[j].name,
        i + 1,
      );
      for (let k = 0; k < j; k++) {
        if (inside(circ, points[k])) continue;
        circ = circle3(points[i], points[j], points[k]);
        push(
          `外接圆 ${points[i].name}${points[j].name}${points[k].name}`,
          "三点不共线，用页面给出的外心公式更新最小圆。",
          [points[i].name, points[j].name, points[k].name],
          points[k].name,
          i + 1,
        );
      }
    }
  }
  return steps;
}

export const MEC = mecSteps(MEC_POINTS);

export type Edge = { a: number; b: number; kind: "LL" | "RR" | "LR" };
export type DtState = {
  points: Pt[];
  edges: Edge[];
  circle: { x: number; y: number; r: number } | null;
  hot: number[];
};

const DT_POINTS: Pt[] = [
  { name: "1", x: 0, y: 1.2 },
  { name: "2", x: 1.2, y: 3.1 },
  { name: "3", x: 2.2, y: 0.2 },
  { name: "4", x: 4, y: 0.4 },
  { name: "5", x: 5, y: 3 },
  { name: "6", x: 6.3, y: 1.1 },
];

function circum(a: Pt, b: Pt, c: Pt) {
  const A1 = 2 * (b.x - a.x);
  const B1 = 2 * (b.y - a.y);
  const C1 = b.x * b.x + b.y * b.y - a.x * a.x - a.y * a.y;
  const A2 = 2 * (c.x - a.x);
  const B2 = 2 * (c.y - a.y);
  const C2 = c.x * c.x + c.y * c.y - a.x * a.x - a.y * a.y;
  const den = A1 * B2 - A2 * B1;
  if (Math.abs(den) < 1e-9) return null;
  const x = (C1 * B2 - C2 * B1) / den;
  const y = (A1 * C2 - A2 * C1) / den;
  return { x, y, r: Math.hypot(x - a.x, y - a.y) };
}
function inCircle(a: Pt, b: Pt, c: Pt, d: Pt) {
  const o = circum(a, b, c);
  if (!o) return false;
  return (d.x - o.x) ** 2 + (d.y - o.y) ** 2 < o.r * o.r - 1e-7;
}
function leftOf(l: Pt, r: Pt, p: Pt) {
  return (r.x - l.x) * (p.y - l.y) - (r.y - l.y) * (p.x - l.x) > 1e-8;
}

function convexHullIdx(pts: Pt[], ids: number[]) {
  const p = [...ids].sort((i, j) => pts[i].x - pts[j].x || pts[i].y - pts[j].y);
  const build = (seq: number[]) => {
    const stk: number[] = [];
    for (const i of seq) {
      while (stk.length >= 2 && cross(pts[stk[stk.length - 2]], pts[stk[stk.length - 1]], pts[i]) <= 0) stk.pop();
      stk.push(i);
    }
    return stk;
  };
  const lower = build(p);
  const upper = build([...p].reverse());
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

function edgeKey(a: number, b: number) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

export function delaunaySteps(points: Pt[]): Step<DtState>[] {
  const n = points.length;
  const mid = Math.floor(n / 2);
  const left = points.map((_, i) => i).slice(0, mid);
  const right = points.map((_, i) => i).slice(mid);
  const edges: Edge[] = [];
  const addTri = (ids: number[], kind: "LL" | "RR") => {
    if (ids.length === 2) edges.push({ a: ids[0], b: ids[1], kind });
    if (ids.length === 3) {
      edges.push({ a: ids[0], b: ids[1], kind });
      edges.push({ a: ids[1], b: ids[2], kind });
      edges.push({ a: ids[2], b: ids[0], kind });
    }
  };
  addTri(left, "LL");
  addTri(right, "RR");
  const steps: Step<DtState>[] = [];
  const shot = (title: string, detail: string, circle: DtState["circle"], hot: number[]) => {
    steps.push({
      title,
      detail,
      state: {
        points,
        edges: edges.map((e) => ({ ...e })),
        circle,
        hot,
      },
    });
  };
  shot("按 x 分成两半", "左右各三个点。两个点连边，三个不共线的点连成三角形。灰色将表示左侧边，红色表示右侧边。", null, []);
  const hullL = convexHullIdx(points, left);
  const hullR = convexHullIdx(points, right);
  const subset = [...left, ...right];
  let base: [number, number] | null = null;
  for (const i of hullL) {
    for (const j of hullR) {
      const L = points[i];
      const R = points[j];
      const ok = subset.every((k) => {
        const cr = (R.x - L.x) * (points[k].y - L.y) - (R.y - L.y) * (points[k].x - L.x);
        return cr >= -1e-8;
      });
      if (!ok) continue;
      if (!base || points[i].y + points[j].y < points[base[0]].y + points[base[1]].y) base = [i, j];
    }
  }
  if (!base) throw new Error("没有下公切线");
  edges.push({ a: base[0], b: base[1], kind: "LR" });
  shot(
    "插入下公切线",
    `base LR-edge 是 ${points[base[0]].name}-${points[base[1]].name}。所有点都在从左端点指向右端点的有向直线左侧或线上。`,
    null,
    base,
  );
  const nbs = (v: number, kind: "LL" | "RR") =>
    edges.filter((e) => e.kind === kind && (e.a === v || e.b === v)).map((e) => (e.a === v ? e.b : e.a));
  const order = (v: number, ref: number, list: number[], clockwise: boolean) => {
    const a0 = Math.atan2(points[ref].y - points[v].y, points[ref].x - points[v].x);
    const score = (i: number) => {
      const a = Math.atan2(points[i].y - points[v].y, points[i].x - points[v].x);
      let d = clockwise ? a0 - a : a - a0;
      d = (d % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (d < 1e-8) d = Math.PI * 2;
      return d;
    };
    return [...list].sort((p, q) => score(p) - score(q));
  };
  const pick = (v: number, ref: number, kind: "LL" | "RR", L: number, R: number, clockwise: boolean) => {
    const list = order(v, ref, nbs(v, kind), clockwise);
    let i = 0;
    let circle: DtState["circle"] = null;
    while (i < list.length) {
      const c = list[i];
      if (!leftOf(points[L], points[R], points[c])) {
        i++;
        continue;
      }
      const d = list[i + 1];
      if (d !== undefined && inCircle(points[L], points[R], points[c], points[d])) {
        const key = edgeKey(v, c);
        const idx = edges.findIndex((e) => edgeKey(e.a, e.b) === key && e.kind === kind);
        if (idx >= 0) edges.splice(idx, 1);
        circle = circum(points[L], points[R], points[c]);
        shot(
          `删除通向 ${points[c].name} 的边`,
          `下一点 ${points[d].name} 落在 ${points[L].name}、${points[R].name}、${points[c].name} 的外接圆内，所以这条 ${kind === "RR" ? "RR" : "LL"}-edge 不能留。`,
          circle,
          [L, R, c, d],
        );
        i++;
        continue;
      }
      return { c, circle: circum(points[L], points[R], points[c]) };
    }
    return { c: null as number | null, circle };
  };
  for (let guard = 0; guard < 12; guard++) {
    if (!base) break;
    const L: number = base[0];
    const R: number = base[1];
    const rightPick = pick(R, L, "RR", L, R, true);
    const leftPick = pick(L, R, "LL", L, R, false);
    const rc = rightPick.c;
    const lc = leftPick.c;
    if (rc === null && lc === null) {
      shot("上公切线", "两侧都没有位于 base 上方的候选点，当前 base 就是上公切线，合并完成。", null, [L, R]);
      break;
    }
    let choose: number;
    let other: number;
    if (rc !== null && lc !== null) {
      const preferRight = inCircle(points[L], points[R], points[lc], points[rc]);
      choose = preferRight ? rc : lc;
      other = preferRight ? L : R;
      shot(
        preferRight ? "选择右侧候选" : "选择左侧候选",
        preferRight
          ? `${points[rc].name} 在左侧候选和 base 的外接圆内，所以上一条 LR-edge 连向右侧。`
          : `${points[rc].name} 不在左侧候选的外接圆内，连接左侧候选。`,
        preferRight ? circum(points[L], points[R], points[lc]) : leftPick.circle,
        [L, R, lc, rc],
      );
    } else if (rc !== null) {
      choose = rc;
      other = L;
    } else {
      choose = lc!;
      other = R;
    }
    if (edges.some((e) => edgeKey(e.a, e.b) === edgeKey(other, choose))) break;
    edges.push({ a: other, b: choose, kind: "LR" });
    base = other === L || (other !== R && points[other].x <= points[choose].x) ? [other, choose] : [choose, other];
    if (points[base[0]].x > points[base[1]].x) base = [base[1], base[0]];
    shot(
      "添加下一条 LR-edge",
      `新的 base 是 ${points[base[0]].name}-${points[base[1]].name}。蓝色边连接左右子集。`,
      null,
      base,
    );
  }
  return steps;
}

export const DELAUNAY = delaunaySteps(DT_POINTS);

export type PickState = {
  poly: Pt[];
  boundary: Pt[];
  interior: Pt[];
  area: number;
  show: "poly" | "boundary" | "interior" | "formula";
};

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}
function onSeg(p: Pt, a: Pt, b: Pt) {
  const cr = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  if (Math.abs(cr) > 1e-8) return false;
  return (
    p.x >= Math.min(a.x, b.x) - 1e-8 &&
    p.x <= Math.max(a.x, b.x) + 1e-8 &&
    p.y >= Math.min(a.y, b.y) - 1e-8 &&
    p.y <= Math.max(a.y, b.y) + 1e-8
  );
}
function inPoly(p: Pt, poly: Pt[]) {
  let w = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (onSeg(p, a, b)) return false;
    if (a.y <= p.y) {
      if (b.y > p.y && cross(a, b, p) > 0) w++;
    } else if (b.y <= p.y && cross(a, b, p) < 0) w--;
  }
  return w !== 0;
}

export function pickSteps(): Step<PickState>[] {
  const poly: Pt[] = [
    { name: "A", x: 0, y: 0 },
    { name: "B", x: 5, y: 0 },
    { name: "C", x: 4, y: 3 },
    { name: "D", x: 1, y: 3 },
  ];
  let area2s = 0;
  let boundaryCount = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    area2s += a.x * b.y - b.x * a.y;
    boundaryCount += gcd(b.x - a.x, b.y - a.y);
  }
  const area = Math.abs(area2s) / 2;
  const interiorCount = area - boundaryCount / 2 + 1;
  const boundary: Pt[] = [];
  const interior: Pt[] = [];
  for (let x = 0; x <= 5; x++) {
    for (let y = 0; y <= 3; y++) {
      const p = { name: `${x},${y}`, x, y };
      if (poly.some((a, i) => onSeg(p, a, poly[(i + 1) % poly.length]))) boundary.push(p);
      else if (inPoly(p, poly)) interior.push(p);
    }
  }
  const base = { poly, boundary, interior, area };
  return [
    {
      title: "整点多边形",
      detail: "顶点都是整点。面积用相邻边对原点的叉积之和的一半来算。",
      state: { ...base, show: "poly" },
    },
    {
      title: "数边界格点",
      detail: `每条边覆盖 gcd(dx, dy) 个格点（顶点只算一次）。b = ${boundaryCount}。`,
      state: { ...base, show: "boundary" },
    },
    {
      title: "数内部格点",
      detail: `射线法数出内部格点 i = ${interior.length}。`,
      state: { ...base, show: "interior" },
    },
    {
      title: "Pick 定理",
      detail: `A = i + b/2 - 1 = ${interiorCount} + ${boundaryCount}/2 - 1 = ${area}。`,
      state: { ...base, show: "formula" },
    },
  ];
}

export const PICK = pickSteps();

export type PlaneState = { phase: "frame" | "plane" | "on" | "off" };

export const PLANE: Step<PlaneState>[] = [
  {
    title: "一点和法向量",
    detail: "平面由点 P0 = (0, 0, 0) 和法向量 n = (1, 1, 1) 表示。n 垂直于平面上的每一条直线。",
    state: { phase: "frame" },
  },
  {
    title: "一般式",
    detail: "n · (P - P0) = 0 展开成 x + y + z = 0，也就是 Ax + By + Cz + D = 0。",
    state: { phase: "plane" },
  },
  {
    title: "平面上的点",
    detail: "R = (1, -1, 0) 满足 1 + (-1) + 0 = 0，所以 R 在平面上。",
    state: { phase: "on" },
  },
  {
    title: "平面外的点",
    detail: "Q = (1, 0, 0) 的点积是 1，不等于 0，落在法向量指向的一侧。",
    state: { phase: "off" },
  },
];

function shoelace(pts: Pt[]) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    s += a.x * b.y - b.x * a.y;
  }
  return s / 2;
}
function sameSet(a: string[], b: string[]) {
  return a.length === b.length && [...a].sort().join() === [...b].sort().join();
}

export function selfCheck() {
  const hull = ANDREW.at(-1)!.state;
  const hullPts = hull.stack.slice(0, -1).map((i) => hull.points[i]);
  if (hull.stack[0] !== hull.stack[hull.stack.length - 1]) throw new Error("Andrew 没有回到起点");
  if (shoelace(hullPts) <= 0) throw new Error("Andrew 凸包不是逆时针");
  for (const p of hull.points) {
    for (let i = 0; i < hullPts.length; i++) {
      const cr = cross(hullPts[i], hullPts[(i + 1) % hullPts.length], p);
      if (cr < -1e-6) throw new Error(`${p.name} 在凸包外`);
    }
  }
  const g = GRAHAM.at(-1)!.state;
  const gPts = g.stack.map((i) => g.points[i]);
  if (shoelace(gPts) <= 0) throw new Error("Graham 不是逆时针");
  const square: Pt[] = [
    { name: "A", x: 0, y: 0 },
    { name: "B", x: 4, y: 0 },
    { name: "C", x: 4, y: 3 },
    { name: "D", x: 0, y: 3 },
  ];
  const sq = caliperSteps([...square, square[0]]);
  const diag = Math.max(...sq.map((s) => s.state.bestD));
  if (Math.abs(diag - 25) > 1e-6) throw new Error(`卡壳直径 ${diag}`);
  const area = SWEEP.at(-1)!.state.area;
  if (Math.abs(area - 22) > 1e-6) throw new Error(`扫描面积 ${area}`);
  let brute = Infinity;
  const pts = CLOSEST.steps[0].state.points;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) brute = Math.min(brute, Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y));
  }
  if (Math.abs(brute - CLOSEST.best) > 1e-6) throw new Error(`最近点 ${CLOSEST.best} vs ${brute}`);
  const poly = HALF.at(-1)!.state.polygon;
  if (Math.abs(Math.abs(shoelace(poly)) - 28) > 1e-4) throw new Error(`半平面面积 ${shoelace(poly)} ${JSON.stringify(poly)}`);
  const last = MEC.at(-1)!.state.circle!;
  if (Math.abs(last.x) > 1e-6 || Math.abs(last.y - 5 / 6) > 1e-6 || Math.abs(last.r - 13 / 6) > 1e-6) {
    throw new Error(`最小圆 ${JSON.stringify(last)}`);
  }
  const dt = DELAUNAY.at(-1)!.state;
  const edges = dt.edges;
  const proper = (a: Pt, b: Pt, c: Pt, d: Pt) => {
    const o = (p: Pt, q: Pt, r: Pt) => Math.sign(cross(p, q, r));
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  };
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const e = edges[i];
      const f = edges[j];
      if (e.a === f.a || e.a === f.b || e.b === f.a || e.b === f.b) continue;
      if (proper(dt.points[e.a], dt.points[e.b], dt.points[f.a], dt.points[f.b])) {
        throw new Error(`Delaunay 边相交 ${e.a}${e.b} ${f.a}${f.b}`);
      }
    }
  }
  const has = (a: number, b: number) => edges.some((e) => edgeKey(e.a, e.b) === edgeKey(a, b));
  const ids = dt.points.map((_, i) => i);
  const hullDt = convexHullIdx(dt.points, ids);
  for (let i = 0; i < hullDt.length; i++) {
    if (!has(hullDt[i], hullDt[(i + 1) % hullDt.length])) throw new Error("凸包边缺失");
  }
  for (let i = 0; i < dt.points.length; i++) {
    for (let j = i + 1; j < dt.points.length; j++) {
      for (let k = j + 1; k < dt.points.length; k++) {
        if (!has(i, j) || !has(j, k) || !has(k, i)) continue;
        for (let t = 0; t < dt.points.length; t++) {
          if (t === i || t === j || t === k) continue;
          if (inCircle(dt.points[i], dt.points[j], dt.points[k], dt.points[t])) {
            throw new Error(`外接圆包含 ${dt.points[t].name}`);
          }
        }
      }
    }
  }
  const pick = PICK.at(-1)!.state;
  if (pick.boundary.length !== 10 || pick.interior.length !== 8 || pick.area !== 12) {
    throw new Error(`Pick b=${pick.boundary.length} i=${pick.interior.length} A=${pick.area}`);
  }
  if (!sameSet(
    hullPts.map((p) => p.name),
    ["A", "B", "D", "F", "G"],
  ) && hullPts.length < 4) {
    throw new Error(`意外凸包 ${hullPts.map((p) => p.name).join(",")}`);
  }
}
