import type {ArrayStep, Cell, Role, RowsStep} from "../../shared/types";
import {fill, paint, pushArray} from "../../shared/trace";

/** Binary search on a 1-based ascending array, matching binary.md. */
export function binarySearchTrace(a1: number[], x: number): {steps: ArrayStep[]; index: number} {
  const A = a1;
  const n = A.length;
  const steps: ArrayStep[] = [];
  let l = 1;
  let r = n;
  let ret = -1;
  const roles = (mid: number, lo: number, hi: number, hit = false): ArrayStep["roles"] => {
    const out = fill(n, "dead");
    for (let i = lo; i <= hi && i >= 1 && i <= n; i++) out[i - 1] = "range";
    if (mid >= 1 && mid <= n) out[mid - 1] = hit ? "found" : "active";
    return out;
  };
  pushArray(steps, A, "初始", `在升序数组里查找 ${x}。令 l = 1，r = n = ${n}。`, roles(0, 1, n), {
    indexBase: 1,
    note: "mid = floor((l + r) / 2)，代码里写成 (l + r) >> 1",
  });
  while (l <= r) {
    const mid = (l + r) >> 1;
    if (A[mid - 1] < x) {
      pushArray(steps, A, "中间偏小", `a[${mid}] = ${A[mid - 1]} < ${x}，左侧到 mid 都更小，令 l = ${mid + 1}。`, roles(mid, l, r), {
        indexBase: 1,
        pointers: [{name: "l", index: l - 1}, {name: "mid", index: mid - 1}, {name: "r", index: r - 1}],
      });
      l = mid + 1;
    } else if (A[mid - 1] > x) {
      pushArray(steps, A, "中间偏大", `a[${mid}] = ${A[mid - 1]} > ${x}，右侧从 mid 起都更大，令 r = ${mid - 1}。`, roles(mid, l, r), {
        indexBase: 1,
        pointers: [{name: "l", index: l - 1}, {name: "mid", index: mid - 1}, {name: "r", index: r - 1}],
      });
      r = mid - 1;
    } else {
      ret = mid;
      pushArray(steps, A, "找到", `a[${mid}] = ${x}，返回下标 ${mid}。`, roles(mid, l, r, true), {
        indexBase: 1,
        note: "未找到时返回 -1",
      });
      break;
    }
  }
  if (ret === -1) {
    pushArray(steps, A, "查找失败", `l = ${l} 已经大于 r = ${r}，范围内没有 ${x}。`, fill(n, "dead"), {
      indexBase: 1,
      note: "返回 -1",
    });
  }
  return {steps, index: ret};
}

/** Minimum integer in [L, R] with check(x), the first monotonicity on binary.md. */
export function binaryAnswerTrace(
  L: number,
  R: number,
  check: (x: number) => boolean,
  describe: string,
): {steps: RowsStep[]; answer: number} {
  let l = L;
  let r = R;
  const steps: RowsStep[] = [];
  const snap = (title: string, caption: string, mid?: number) => {
    const cells = [];
    for (let x = L; x <= R; x++) {
      let role: RowsStep["rows"][number]["cells"][number]["role"] = "dead";
      if (x >= l && x <= r) role = "range";
      if (x === mid) role = check(x) ? "found" : "compare";
      if (l === r && x === l) role = "found";
      cells.push({text: String(x), role});
    }
    steps.push({
      title,
      caption,
      rows: [{label: "[l, r]", cells}],
      bars: cells.map((item) => ({value: Number(item.text), role: item.role})),
      note: describe,
    });
  };
  snap("上下界", `求最小的 x，使 check(x) 为真。初始 l = ${L}，r = ${R}。`);
  while (l < r) {
    const mid = (l + r) >> 1;
    if (check(mid)) {
      snap("check 为真", `mid = ${mid} 满足条件。比它大的数不用再看，令 r = mid。`, mid);
      r = mid;
    } else {
      snap("check 为假", `mid = ${mid} 不满足条件。小于等于它的数都不用再看，令 l = mid + 1。`, mid);
      l = mid + 1;
    }
  }
  const answer = check(l) ? l : -1;
  snap(answer === -1 ? "无解" : "答案", answer === -1 ? "l = r 但 check(l) 仍为假，按实现返回 -1。" : `l = r = ${l}，并且 check 为真，最小答案是 ${l}。`, l);
  return {steps, answer};
}

/** Ternary search for a unimodal maximum, matching the pseudocode on binary.md. */
export function ternarySearchTrace(
  f: (x: number) => number,
  l0: number,
  r0: number,
  eps: number,
): {steps: RowsStep[]; x: number; value: number} {
  let l = l0;
  let r = r0;
  const steps: RowsStep[] = [];
  const snap = (title: string, caption: string) => {
    const cells: Cell[] = [];
    for (let x = l0; x <= r0; x++) {
      const inside = x + 1e-9 >= l && x <= r + 1e-9;
      cells.push({text: String(x), role: inside ? "range" : "dead"});
    }
    steps.push({
      title,
      caption,
      rows: [{label: "定义域", cells}],
      bars: cells.map((item) => ({value: Math.round(f(Number(item.text)) + 80), role: item.role})),
      note: "柱高是整数点上的 f。分点按页面伪代码取 mid ± ε/3。",
    });
  };
  snap("单峰函数", `在 [${l0}, ${r0}] 上求最大值点，ε = ${eps}。`);
  while (r - l > eps) {
    const mid = (l + r) / 2;
    const lmid = mid - eps / 3;
    const rmid = mid + eps / 3;
    const fl = f(lmid);
    const fr = f(rmid);
    if (fl < fr) {
      snap(
        "舍去左侧",
        `lmid = ${lmid.toFixed(3)}，rmid = ${rmid.toFixed(3)}。f(lmid) = ${fl.toFixed(3)} < f(rmid) = ${fr.toFixed(3)}，令 l = lmid。`,
      );
      l = lmid;
    } else {
      snap(
        "舍去右侧",
        `lmid = ${lmid.toFixed(3)}，rmid = ${rmid.toFixed(3)}。f(lmid) 不小于 f(rmid)，令 r = rmid。`,
      );
      r = rmid;
    }
  }
  const x = (l + r) / 2;
  snap("返回", `区间长度不超过 ε，取 x* = (l + r) / 2 = ${x.toFixed(3)}，f(x*) = ${f(x).toFixed(3)}。`);
  return {steps, x, value: f(x)};
}

export function prefixSumTrace(input: number[], queryL: number, queryR: number): {steps: RowsStep[]; sum: number} {
  const n = input.length;
  const S = [0];
  const steps: RowsStep[] = [];
  const snap = (title: string, caption: string, focus = -1) => {
    steps.push({
      title,
      caption,
      rows: [
        {
          label: "a",
          cells: [
            {text: "a0=0", role: "idle" as Role},
            ...input.map((value, index) => ({text: String(value), role: (index + 1 === focus ? "active" : "idle") as Role})),
          ],
        },
        {label: "S", cells: S.map((value, index) => ({text: String(value), role: (index === focus ? "write" : "sorted") as Role}))},
      ],
      bars: input.map((value, index) => ({value, role: (index + 1 === focus ? "active" : "idle") as Role})),
      note: "规定 a0 = 0，S0 = 0，Si = S(i-1) + ai。区间 [l, r] 的和是 Sr - S(l-1)。",
    });
  };
  snap("起点", "S0 = 0。");
  for (let i = 1; i <= n; i++) {
    S[i] = S[i - 1] + input[i - 1];
    snap("递推", `S${i} = S${i - 1} + a${i} = ${S[i - 1]} + ${input[i - 1]} = ${S[i]}。`, i);
  }
  const sum = S[queryR] - S[queryL - 1];
  steps.push({
    title: "区间查询",
    caption: `S[${queryL}, ${queryR}] = S${queryR} - S${queryL - 1} = ${S[queryR]} - ${S[queryL - 1]} = ${sum}。`,
    rows: [
      {label: "a", cells: input.map((value, index) => ({text: String(value), role: index + 1 >= queryL && index + 1 <= queryR ? "range" : "dead"}))},
      {label: "S", cells: S.map((value, index) => ({text: String(value), role: index === queryR || index === queryL - 1 ? "found" : "idle"}))},
    ],
    bars: input.map((value, index) => ({
      value,
      role: index + 1 >= queryL && index + 1 <= queryR ? "range" : "dead",
    })),
    note: "预处理 O(n) 之后，单次区间和是 O(1)。",
  });
  return {steps, sum};
}

export function enumeratePairsTrace(input: number[]): {steps: RowsStep[]; answer: number} {
  const n = input.length;
  const steps: RowsStep[] = [];
  let pairs = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      const hit = input[i] + input[j] === 0;
      if (hit) pairs += 1;
      steps.push({
        title: hit ? "命中" : "枚举",
        caption: hit
          ? `a[${j}] + a[${i}] = 0。只枚举 j < i，每个无序对记一次。`
          : `检查 j = ${j}、i = ${i}：${input[j]} + ${input[i]} ≠ 0。`,
        rows: [{label: "a", cells: input.map((value, index) => ({text: String(value), role: index === i || index === j ? (hit ? "found" : "compare") : "idle"}))}],
        bars: input.map((value) => ({value: Math.abs(value), role: "idle"})),
        note: `目前无序对 ${pairs} 个。元素互异且非 0，所以有序对个数是它的 2 倍。`,
      });
    }
  }
  const ordered = pairs * 2;
  const MAXN = 10;
  const met = Array.from({length: MAXN * 2 + 1}, () => false);
  let bucketAns = 0;
  steps.push({
    title: "乘二",
    caption: `无序对 ${pairs} 个，有序对 ans = ${ordered}。接下来用桶判断相反数是否已经出现，避免再枚举第二个下标。`,
    rows: [{label: "a", cells: input.map((value) => ({text: String(value), role: "sorted"}))}],
    bars: input.map((value) => ({value: Math.abs(value), role: "sorted"})),
    note: "桶的下标平移 MAXN，使负数也能落进数组。这里 MAXN 取 10，只为放下本例。",
  });
  for (let i = 0; i < n; i++) {
    const seen = met[MAXN - input[i]];
    if (seen) bucketAns += 1;
    met[MAXN + input[i]] = true;
    steps.push({
      title: seen ? "桶里已有相反数" : "放入桶",
      caption: seen
        ? `met[MAXN - a[${i}]] 为真，说明 -${input[i]} 已经出现过，答案加 1。`
        : `把 a[${i}] = ${input[i]} 记入 met[MAXN + a[i]]。`,
      rows: [{label: "a", cells: input.map((value, index) => ({text: String(value), role: index === i ? (seen ? "found" : "active") : "idle"}))}],
      bars: input.map((value, index) => ({value: Math.abs(value), role: index === i ? "active" : "idle"})),
      note: `桶计数 ${bucketAns}，最后再乘 2 得到 ${bucketAns * 2}。`,
    });
  }
  return {steps, answer: ordered};
}

export function greedyOrderTrace(items: {a: number; b: number}[]): RowsStep[] {
  const arr = items.map((item) => ({...item}));
  const steps: RowsStep[] = [];
  const show = (title: string, caption: string, i = -1) => {
    steps.push({
      title,
      caption,
      rows: [
        {label: "a", cells: arr.map((item, index) => ({text: String(item.a), role: index === i || index === i + 1 ? "compare" : "idle"}))},
        {label: "b", cells: arr.map((item, index) => ({text: String(item.b), role: index === i || index === i + 1 ? "compare" : "idle"}))},
        {label: "a·b", cells: arr.map((item, index) => ({text: String(item.a * item.b), role: index === i || index === i + 1 ? "active" : "sorted"}))},
      ],
      bars: arr.map((item, index) => ({value: item.a * item.b, role: index === i || index === i + 1 ? "compare" : "idle"})),
      note: "国王游戏：按 a·b 升序排列大臣。邻项若 a_i b_i > a_{i+1} b_{i+1}，交换后最大奖赏不会变大。",
    });
  };
  show("大臣", "比较相邻大臣的 a·b。国王固定在队首，不参与这个排序。");
  let swapped = true;
  while (swapped) {
    swapped = false;
    for (let i = 0; i < arr.length - 1; i++) {
      const left = arr[i].a * arr[i].b;
      const right = arr[i + 1].a * arr[i + 1].b;
      if (left > right) {
        show("需要交换", `a·b 为 ${left} 和 ${right}，左边更大，交换这两位大臣。`, i);
        const tmp = arr[i];
        arr[i] = arr[i + 1];
        arr[i + 1] = tmp;
        swapped = true;
        show("交换后", "这一对已经按乘积非降序排好。", i);
      } else {
        show("已经有序", `${left} ≤ ${right}，这一对保持不动。`, i);
      }
    }
  }
  show("贪心顺序", "相邻都不逆序时，序列按 a·b 升序，这就是页面证明的最优排列。");
  return steps;
}

export function binaryLiftingTrace(weights: number[], k: number, m: number): {steps: RowsStep[]; sum: number} {
  const n = weights.length;
  const vi = [0, ...weights];
  const layers = Math.ceil(Math.log2(m + 1));
  const go: number[][] = [];
  const sum: number[][] = [];
  const steps: RowsStep[] = [];
  go[0] = [0];
  sum[0] = [0];
  for (let i = 1; i <= n; i++) {
    go[0][i] = ((i + k) % n) + 1;
    sum[0][i] = vi[i];
  }
  const showLayer = (layer: number, caption: string) => {
    steps.push({
      title: layer === 0 ? "跳 1 步" : `跳 ${1 << layer} 步`,
      caption,
      rows: [
        {label: "点", cells: weights.map((_, index) => ({text: String(index + 1), role: "idle"}))},
        {label: "go", cells: go[layer].slice(1).map((value) => ({text: String(value), role: "active"}))},
        {label: "sum", cells: sum[layer].slice(1).map((value) => ({text: String(value), role: "write"}))},
      ],
      bars: sum[layer].slice(1).map((value) => ({value, role: "range"})),
      note: "sum 是左闭右开的点权和：跳 1 步只记起点，不把终点再加一次。",
    });
  };
  showLayer(0, `go[0][i] = (i + ${k}) mod ${n} + 1，sum[0][i] = a[i]。`);
  for (let layer = 1; layer < layers; layer++) {
    go[layer] = [0];
    sum[layer] = [0];
    for (let j = 1; j <= n; j++) {
      go[layer][j] = go[layer - 1][go[layer - 1][j]];
      sum[layer][j] = sum[layer - 1][j] + sum[layer - 1][go[layer - 1][j]];
    }
    showLayer(layer, `go[${layer}][x] = go[${layer - 1}][go[${layer - 1}][x]]，两段点权直接相加。`);
  }
  let ans = 0;
  let cur = 1;
  let left = m;
  const bits: string[] = [];
  for (let i = 0; left; i++) {
    if (left & (1 << i)) {
      const add = sum[i][cur];
      const next = go[i][cur];
      bits.push(String(1 << i));
      steps.push({
        title: `跳 ${1 << i} 步`,
        caption: `m 的这一位是 1。从点 ${cur} 加上 sum[${i}][${cur}] = ${add}，落到 ${next}。`,
        rows: [
          {label: "二进制", cells: bits.map((bit) => ({text: bit, role: "active"}))},
          {label: "当前点", cells: [{text: String(cur), role: "start"}, {text: "→", role: "idle"}, {text: String(next), role: "goal"}]},
        ],
        bars: [{value: ans + add, role: "write"}],
        note: `累计点权 ${ans + add}。本例不取模；页面实现会对 10^9+7 取模。`,
      });
      ans += add;
      cur = next;
      left ^= 1 << i;
    }
  }
  return {steps, sum: ans};
}

export function climbingWormTrace(u: number, d: number, n: number): {steps: RowsStep[]; time: number} {
  let dist = 0;
  let time = 0;
  const steps: RowsStep[] = [];
  const snap = (title: string, caption: string) => {
    const cells: Cell[] = [];
    for (let inch = 1; inch <= n; inch++) {
      cells.push({text: String(inch), role: inch <= dist ? "path" : "idle"});
    }
    steps.push({
      title,
      caption,
      rows: [{label: "井壁", cells}],
      bars: [{value: Math.min(dist, n), role: "active"}],
      note: `读入顺序与参考代码一致：u = ${u}，d = ${d}，n = ${n}。先向上爬，到达井口就不再滑落。`,
    });
  };
  snap("井底", "距离从 0 开始。循环里先加上 u，再判断是否出井。");
  while (true) {
    dist += u;
    time += 1;
    if (dist >= n) {
      snap("爬出", `第 ${time} 次向上后高度 ${dist}，已经不小于井深 ${n}，跳出循环。`);
      break;
    }
    snap("向上", `第 ${time} 次爬到 ${dist}，还没出井。`);
    dist -= d;
    snap("滑落", `休息时滑下 ${d}，高度变成 ${dist}。`);
  }
  return {steps, time};
}

export function amortizedVectorTrace(count: number): RowsStep[] {
  let cap = 1;
  const arr: number[] = [];
  const credit: number[] = [];
  let copies = 0;
  const steps: RowsStep[] = [];
  const snap = (title: string, caption: string) => {
    const cells: Cell[] = [];
    for (let i = 0; i < cap; i++) {
      cells.push({
        text: i < arr.length ? String(arr[i]) : "·",
        role: i < arr.length ? "credit" : "dead",
      });
    }
    steps.push({
      title,
      caption,
      rows: [
        {label: "数组", cells},
        {label: "预存", cells: credit.map((value) => ({text: String(value), role: "credit" as const}))},
      ],
      bars: [{value: Math.max(copies, 1), role: "write"}],
      note: `容量 ${cap}，已复制 ${copies} 个元素。聚合分析里 n 次插入的复制总成本小于 2n。记账法每次插入预存 3：1 付给本次，2 留给以后复制。`,
    });
  };
  snap("容量 1", "空的动态数组，容量 m = 1。未满时插入是 O(1)；已满时先把容量加倍并复制。");
  for (let value = 1; value <= count; value++) {
    if (arr.length === cap) {
      const old = arr.slice();
      copies += old.length;
      cap *= 2;
      snap("扩容", `插入 ${value} 之前数组已满，容量加倍到 ${cap}，复制 ${old.length} 个旧元素。`);
    }
    arr.push(value);
    credit.push(2);
    snap("插入", `写入 ${value}。实际写入成本记 1，另外预存 2，留给以后把这个元素复制走。`);
  }
  snap("结束", `${count} 次插入共复制 ${copies} 个元素，复制成本 ${copies} < ${2 * count}。均摊到每次仍是常数。`);
  return steps;
}

export const BINARY_ARRAY = [1, 3, 5, 7, 9, 11];
export const PREFIX_ARRAY = [2, 4, 1, 5, 3];
export const ENUMERATE_ARRAY = [1, -2, 3, 2, -1];
export const GREEDY_ITEMS = [
  {a: 2, b: 3},
  {a: 4, b: 1},
  {a: 3, b: 3},
  {a: 1, b: 5},
];
export const LIFT_WEIGHTS = [2, 1, 4, 3, 5];
export const LIFT_K = 2;
export const LIFT_M = 5;
