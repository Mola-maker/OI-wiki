import type { Step } from "./kit";

export type JosState = { alive: number[]; start: number; out: number | null; order: number[]; survivor: number | null };

export function josephus(n: number, k: number): { steps: Step<JosState>[]; survivor: number } {
  const alive = Array.from({ length: n }, (_, i) => i);
  let idx = 0;
  const order: number[] = [];
  const steps: Step<JosState>[] = [
    {
      title: `${n} 个人，每次数 ${k} 个`,
      detail: "编号 0 到 n-1，从 0 开始逆时针数。数到第 k 个人出局，下一次从他的下一家开始。",
      state: { alive: alive.slice(), start: 0, out: null, order: [], survivor: null },
    },
  ];
  while (alive.length > 1) {
    idx = (idx + k - 1) % alive.length;
    const out = alive[idx];
    order.push(out);
    alive.splice(idx, 1);
    steps.push({
      title: `${out} 出局`,
      detail: `从当前的人起数 ${k} 个，出局的是 ${out}。圈里还剩 ${alive.join("、")}。`,
      state: { alive: alive.slice(), start: idx % alive.length, out, order: order.slice(), survivor: null },
    });
  }
  steps.push({
    title: `幸存者 ${alive[0]}`,
    detail: `朴素环和线性递推 J(n,k) = (J(n-1,k) + k) mod n 给出同一个人：${alive[0]}。`,
    state: { alive: alive.slice(), start: 0, out: null, order, survivor: alive[0] },
  });
  return { steps, survivor: alive[0] };
}

export function josephusFormula(n: number, k: number) {
  let res = 0;
  for (let i = 1; i <= n; i++) res = (res + k) % i;
  return res;
}

export const JOSEPHUS = josephus(8, 3);

export type TwoState = { nums: number[]; l: number; r: number; prod: number; ans: number; k: number };

export function twoPointer(): Step<TwoState>[] {
  const nums = [10, 5, 2, 6];
  const k = 100;
  let prod = 1;
  let ans = 0;
  let l = 0;
  const steps: Step<TwoState>[] = [];
  for (let r = 0; r < nums.length; r++) {
    prod *= nums[r];
    while (l <= r && prod >= k) {
      steps.push({
        title: "乘积越界，右移左指针",
        detail: `tmp = ${prod} ≥ ${k}，把 nums[${l}] = ${nums[l]} 除出去。正整数乘积单调，所以左端只会往右走。`,
        state: { nums, l, r, prod, ans, k },
      });
      prod = Math.floor(prod / nums[l]);
      l++;
    }
    ans += r - l + 1;
    steps.push({
      title: `右端点固定在 ${r}`,
      detail: `区间 [${l}, ${r}] 的乘积是 ${prod} < ${k}。以 r 为右端点的合法子数组有 ${r - l + 1} 个，答案累加到 ${ans}。`,
      state: { nums, l, r, prod, ans, k },
    });
  }
  return steps;
}

export const TWO = twoPointer();

export type MoState = {
  a: number[];
  queries: { id: number; l: number; r: number }[];
  order: number[];
  l: number;
  r: number;
  sum: number;
  active: number | null;
  answers: (number | null)[];
};

export function moSteps(): Step<MoState>[] {
  const a = [2, 1, 4, 1, 3, 2, 5, 1];
  const queries = [
    { id: 0, l: 0, r: 3 },
    { id: 1, l: 1, r: 2 },
    { id: 2, l: 4, r: 7 },
    { id: 3, l: 2, r: 6 },
    { id: 4, l: 5, r: 7 },
  ];
  const block = Math.ceil(Math.sqrt(a.length));
  const order = queries
    .map((q, i) => i)
    .sort((i, j) => {
      const bi = Math.floor(queries[i].l / block);
      const bj = Math.floor(queries[j].l / block);
      if (bi !== bj) return bi - bj;
      return queries[i].r - queries[j].r;
    });
  let l = 0;
  let r = -1;
  let sum = 0;
  const answers: (number | null)[] = queries.map(() => null);
  const steps: Step<MoState>[] = [
    {
      title: "按块排序",
      detail: `n = 8，块大小 ceil(sqrt(n)) = ${block}。询问先按左端点所在块，再按右端点排序。区间和可以 O(1) 向两侧扩一格。`,
      state: { a, queries, order, l, r, sum, active: null, answers: answers.slice() },
    },
  ];
  const shoot = (title: string, detail: string, active: number | null) => {
    steps.push({
      title,
      detail,
      state: { a, queries, order, l, r, sum, active, answers: answers.slice() },
    });
  };
  for (const qi of order) {
    const q = queries[qi];
    while (l > q.l) {
      l--;
      sum += a[l];
      shoot("左端点向左", `l 从更大的位置减到 ${l}，把 a[${l}] = ${a[l]} 加进答案。当前和 ${sum}。`, qi);
    }
    while (r < q.r) {
      r++;
      sum += a[r];
      shoot("右端点向右", `r 加到 ${r}，把 a[${r}] = ${a[r]} 加进来。当前和 ${sum}。`, qi);
    }
    while (l < q.l) {
      const dropped = a[l];
      const at = l;
      sum -= dropped;
      l++;
      shoot("左端点向右", `丢掉 a[${at}] = ${dropped}，l 变成 ${l}。当前和 ${sum}。`, qi);
    }
    while (r > q.r) {
      const dropped = a[r];
      const at = r;
      sum -= dropped;
      r--;
      shoot("右端点向左", `丢掉 a[${at}] = ${dropped}，r 变成 ${r}。当前和 ${sum}。`, qi);
    }
    answers[q.id] = sum;
    shoot("记下这个询问", `询问 ${q.id} 的区间 [${q.l}, ${q.r}] 区间和是 ${sum}。`, qi);
  }
  return steps;
}

export const MO = moSteps();

export type CdqState = {
  rows: { name: string; a: number; b: number; c: number; side: "L" | "R" | "" }[];
  bit: number[];
  inserted: string[];
  focus: string | null;
  count: number;
};

export function cdqSteps(): Step<CdqState>[] {
  const pts = [
    { name: "P1", a: 1, b: 1, c: 1 },
    { name: "P2", a: 2, b: 3, c: 2 },
    { name: "P3", a: 3, b: 2, c: 3 },
    { name: "P4", a: 4, b: 4, c: 4 },
  ];
  const steps: Step<CdqState>[] = [];
  const base = () => pts.map((p) => ({ ...p, side: "" as const }));
  steps.push({
    title: "已经按 a 排序",
    detail: "三维偏序先按 a 排序。跨过中点时，左边的 a 一定不大于右边，这一维不用再比。",
    state: { rows: base(), bit: [0, 0, 0, 0, 0], inserted: [], focus: null, count: 0 },
  });
  const mid = 2;
  const left = [pts[0], pts[1]].sort((p, q) => p.b - q.b);
  const right = [pts[2], pts[3]].sort((p, q) => p.b - q.b);
  const rows = pts.map((p) => ({
    ...p,
    side: (p.a <= pts[mid - 1].a ? "L" : "R") as "L" | "R",
  }));
  steps.push({
    title: "左右按 b 排序",
    detail: "solve(1, 4) 的中点把 P1、P2 放在左边，P3、P4 放在右边。第二类点对只统计左点配右点。",
    state: { rows, bit: [0, 0, 0, 0, 0], inserted: [], focus: null, count: 0 },
  });
  const bit = [0, 0, 0, 0, 0];
  const add = (x: number) => {
    for (let i = x; i <= 4; i += i & -i) bit[i]++;
  };
  const sum = (x: number) => {
    let s = 0;
    for (let i = x; i > 0; i -= i & -i) s += bit[i];
    return s;
  };
  let i = 0;
  let count = 0;
  const inserted: string[] = [];
  for (const j of right) {
    while (i < left.length && left[i].b <= j.b) {
      add(left[i].c);
      inserted.push(left[i].name);
      steps.push({
        title: `把 ${left[i].name} 插入树状数组`,
        detail: `${left[i].name} 的 b = ${left[i].b} ≤ ${j.name} 的 b。在 c = ${left[i].c} 的位置加一。`,
        state: { rows, bit: bit.slice(), inserted: inserted.slice(), focus: left[i].name, count },
      });
      i++;
    }
    const got = sum(j.c);
    count += got;
    steps.push({
      title: `查询 ${j.name}`,
      detail: `树状数组里 c ≤ ${j.c} 的左边点有 ${got} 个。它们同时满足 b 和 c，也已经满足 a。累计 ${count}。`,
      state: { rows, bit: bit.slice(), inserted: inserted.slice(), focus: j.name, count },
    });
  }
  return steps;
}

export const CDQ = cdqSteps();

export type MajState = { seq: number[]; seen: number; val: number | null; cnt: number };

export function majority(seq: number[]): Step<MajState>[] {
  let val: number | null = null;
  let cnt = 0;
  const steps: Step<MajState>[] = [];
  seq.forEach((x, seen) => {
    if (cnt === 0) {
      val = x;
      cnt = 1;
      steps.push({
        title: `读到 ${x}`,
        detail: "计数是 0，说明之前的候选已经被配完。把当前元素当成新的候选。",
        state: { seq, seen: seen + 1, val, cnt },
      });
      return;
    }
    if (x === val) {
      cnt++;
      steps.push({
        title: `${x} 支持候选`,
        detail: `和候选相同，cnt 加到 ${cnt}。`,
        state: { seq, seen: seen + 1, val, cnt },
      });
    } else {
      cnt--;
      steps.push({
        title: `${x} 抵消一个候选`,
        detail: `不同的元素配掉一个候选，cnt 变成 ${cnt}。主元素超过一半时，最后一定会剩下它。`,
        state: { seq, seen: seen + 1, val, cnt },
      });
    }
  });
  return steps;
}

export const MAJORITY = majority([2, 1, 2, 3, 2, 2, 1]);

export const ENERGY = [6, 4, 2, 5, 3, 1.5, 4, 0.4, 3, 5];

export type ClimbState = { x: number; trial: number | null; accept: boolean; note: string };

export function hillSteps(): Step<ClimbState>[] {
  const steps: Step<ClimbState>[] = [
    {
      title: "从左侧出发",
      detail: "能量越低越好。爬山只接受更优的邻居，否则停在原地。全局最低点在 x = 7。",
      state: { x: 0, trial: null, accept: true, note: "起点" },
    },
  ];
  let x = 0;
  const plan = [1, 2, 3, 1];
  for (const trial of plan) {
    const better = ENERGY[trial] < ENERGY[x];
    steps.push({
      title: better ? `走到 ${trial}` : `拒绝 ${trial}`,
      detail: better
        ? `E(${trial}) = ${ENERGY[trial]} 比 E(${x}) = ${ENERGY[x]} 更低，转移。`
        : `E(${trial}) = ${ENERGY[trial]} 并不更好，保持 x = ${x}。这就是局部最优把爬山困住的地方。`,
      state: { x: better ? trial : x, trial, accept: better, note: better ? "接受" : "拒绝" },
    });
    if (better) x = trial;
  }
  return steps;
}

export const HILL = hillSteps();

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type SaState = {
  x: number;
  trial: number;
  temp: number;
  accept: boolean;
  better: boolean;
  prob: number;
  best: number;
};

export function anneal(seed: number): { steps: Step<SaState>[]; best: number; sawWorse: boolean } {
  let x = 2;
  let best = 2;
  let temp = 8;
  const steps: Step<SaState>[] = [];
  let sawWorse = false;
  const rng = mulberry32(seed);
  while (temp > 0.45) {
    const dir = rng() < 0.5 ? -1 : 1;
    const jump = rng() < 0.35 ? 2 : 1;
    const trial = Math.max(0, Math.min(ENERGY.length - 1, x + dir * jump));
    const better = ENERGY[trial] < ENERGY[x];
    const delta = ENERGY[trial] - ENERGY[x];
    const prob = better ? 1 : Math.exp(-delta / temp);
    const accept = rng() < prob;
    if (accept && !better) sawWorse = true;
    const next = accept ? trial : x;
    if (ENERGY[next] < ENERGY[best]) best = next;
    steps.push({
      title: accept ? (better ? "接受更优解" : "以概率接受更差解") : "拒绝这次跳动",
      detail: better
        ? `新状态更优，概率是 1。温度 ${temp.toFixed(2)}，当前最优在 x = ${best}。`
        : `ΔE = ${delta.toFixed(2)} ≥ 0，接受概率 e^{−ΔE/T} = ${prob.toFixed(2)}。温度 ${temp.toFixed(2)}。`,
      state: { x: next, trial, temp, accept, better, prob, best },
    });
    x = next;
    temp *= 0.82;
  }
  return { steps, best, sawWorse };
}

function pickAnneal() {
  for (let seed = 1; seed < 400; seed++) {
    const run = anneal(seed);
    if (run.best === 7 && run.sawWorse) return { seed, ...run };
  }
  return { seed: 1, ...anneal(1) };
}

export const ANNEAL = pickAnneal();

export function selfCheck() {
  if (JOSEPHUS.survivor !== josephusFormula(8, 3)) throw new Error("josephus");
  for (let n = 1; n <= 12; n++) {
    for (const k of [1, 2, 3, 5]) {
      if (josephus(n, k).survivor !== josephusFormula(n, k)) throw new Error(`jos ${n} ${k}`);
    }
  }
  if (TWO.at(-1)!.state.ans !== 8) throw new Error("two pointer");
  const mo = MO.at(-1)!.state;
  for (const q of mo.queries) {
    let s = 0;
    for (let i = q.l; i <= q.r; i++) s += mo.a[i];
    if (mo.answers[q.id] !== s) throw new Error(`mo ${q.id}`);
  }
  const cdq = CDQ.at(-1)!.state.count;
  const pts = [
    [1, 1, 1],
    [2, 3, 2],
    [3, 2, 3],
    [4, 4, 4],
  ];
  let brute = 0;
  for (let i = 0; i < pts.length; i++) {
    for (let j = 0; j < pts.length; j++) {
      if (i !== j && pts[i][0] <= pts[j][0] && pts[i][1] <= pts[j][1] && pts[i][2] <= pts[j][2] && i < 2 && j >= 2) {
        brute++;
      }
    }
  }
  if (cdq !== brute) throw new Error(`cdq ${cdq} vs ${brute}`);
  if (MAJORITY.at(-1)!.state.val !== 2) throw new Error("majority");
  if (HILL.at(-1)!.state.x !== 2) throw new Error("hill");
  if (ANNEAL.best !== 7 || !ANNEAL.sawWorse) throw new Error("anneal");
}
