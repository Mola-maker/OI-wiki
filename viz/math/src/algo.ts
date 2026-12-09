import type { Step } from "./kit";

export type SieveState = {
  n: number;
  kind: ("off" | "cand" | "prime" | "comp")[];
  current: number;
  struck: number[];
  primes: number[];
};

export function eratosthenes(n: number): Step<SieveState>[] {
  const prime = Array(n + 1).fill(true);
  prime[0] = prime[1] = false;
  const steps: Step<SieveState>[] = [];
  const kindOf = (): SieveState["kind"] =>
    prime.map((ok, i) => (i === 0 ? "off" : ok ? "cand" : i === 1 ? "off" : "comp"));
  steps.push({
    title: "初始化",
    detail: "0 和 1 不是素数。2 到 n 先全部看成素数候选。这里 n = 36，外层只跑到 i² ≤ n。",
    state: { n, kind: kindOf(), current: -1, struck: [], primes: [] },
  });
  for (let i = 2; i * i <= n; i++) {
    const struck: number[] = [];
    if (prime[i]) {
      for (let j = i * i; j <= n; j += i) {
        if (prime[j]) struck.push(j);
        prime[j] = false;
      }
    }
    steps.push({
      title: prime[i] || struck.length ? `用 ${i} 筛选` : `${i} 已被划掉`,
      detail: struck.length
        ? `i = ${i} 仍是素数，从 i² = ${i * i} 起，步长 ${i}，划掉 ${struck.join("、")}。`
        : `i = ${i} 已经是合数，内层不执行。`,
      state: { n, kind: kindOf().map((k, idx) => (prime[idx] ? "prime" : k)), current: i, struck, primes: [] },
    });
  }
  const primes: number[] = [];
  for (let i = 2; i <= n; i++) if (prime[i]) primes.push(i);
  const kind = kindOf().map((k, i) => (prime[i] ? "prime" : k));
  steps.push({
    title: "收集素数",
    detail: `没有被划掉的数就是素数：${primes.join("、")}。`,
    state: { n, kind, current: -1, struck: [], primes },
  });
  return steps;
}

export const ERATOSTHENES = eratosthenes(36);

export type LinearState = {
  n: number;
  notPrime: boolean[];
  primes: number[];
  i: number;
  marked: number[];
  broke: number | null;
  added: boolean;
};

export function linearSieve(n: number): Step<LinearState>[] {
  const notPrime = Array(n + 1).fill(false);
  const pri: number[] = [];
  const steps: Step<LinearState>[] = [];
  for (let i = 2; i <= n; i++) {
    const added = !notPrime[i];
    if (added) pri.push(i);
    const marked: number[] = [];
    let broke: number | null = null;
    for (const p of pri) {
      if (i * p > n) break;
      notPrime[i * p] = true;
      marked.push(i * p);
      if (i % p === 0) {
        broke = p;
        break;
      }
    }
    steps.push({
      title: added ? `${i} 是素数` : `检查 ${i}`,
      detail: broke
        ? `${i} % ${broke} = 0，说明 ${broke} 是 ${i} 的最小质因子。这一轮标记 ${marked.join("、")} 后立刻 break，避免合数被更大的质因子重复标记。`
        : marked.length
          ? `用当前质数表把 ${marked.join("、")} 标成合数。每个合数只在最小质因子处被标记一次。`
          : "没有不超过 n 的新倍数。",
      state: { n, notPrime: notPrime.slice(), primes: pri.slice(), i, marked, broke, added },
    });
  }
  return steps;
}

export const LINEAR = linearSieve(20);

export type EuclidState = { a: number; b: number; q: number; r: number; done: boolean };

export function euclid(a0: number, b0: number): Step<EuclidState>[] {
  let a = a0;
  let b = b0;
  const steps: Step<EuclidState>[] = [];
  while (b !== 0) {
    const q = Math.floor(a / b);
    const r = a % b;
    steps.push({
      title: `gcd(${a}, ${b})`,
      detail: `${a} = ${b} × ${q} + ${r}，所以 gcd(${a}, ${b}) = gcd(${b}, ${r})。`,
      state: { a, b, q, r, done: false },
    });
    a = b;
    b = r;
  }
  steps.push({
    title: `gcd = ${a}`,
    detail: "余数变成 0，除数就是最大公约数。页面里的递归式 gcd(a, b) = gcd(b, a mod b) 在这里停止。",
    state: { a, b: 0, q: 0, r: 0, done: true },
  });
  return steps;
}

export const EUCLID = euclid(48, 18);

export type PowState = {
  result: number;
  base: number;
  exp: number;
  bit: number;
  multiplied: boolean;
};

export function fastPow(a0: number, n0: number): Step<PowState>[] {
  let result = 1;
  let a = a0;
  let n = n0;
  const steps: Step<PowState>[] = [
    {
      title: "FastPow(3, 13)",
      detail: "13 的二进制是 1101。迭代版从低位开始：这一位是 1 就把当前的 a 乘进 result，然后无论哪一位都把 a 平方，指数除以 2。",
      state: { result, base: a, exp: n, bit: n % 2, multiplied: false },
    },
  ];
  while (n > 0) {
    const bit = n % 2;
    const multiplied = bit === 1;
    if (multiplied) result *= a;
    const shownResult = result;
    const shownBase = a;
    const nextBase = a * a;
    const next = Math.floor(n / 2);
    steps.push({
      title: multiplied ? "这一位是 1，乘进结果" : "这一位是 0，只平方",
      detail: multiplied
        ? `n = ${n}，result ← result × a = ${shownResult}。随后 a ← a² = ${nextBase}，n ← ⌊n/2⌋ = ${next}。`
        : `n = ${n} 是偶数，result 保持 ${shownResult}。a ← ${shownBase}² = ${nextBase}，n ← ${next}。`,
      state: { result: shownResult, base: nextBase, exp: next, bit, multiplied },
    });
    a = nextBase;
    n = next;
  }
  return steps;
}

export const FAST = fastPow(3, 13);

export type CrtState = { lines: string[] };

export const CRT: Step<CrtState>[] = [
  {
    title: "物不知数",
    detail: "求 x ≡ 2 (mod 3)，x ≡ 3 (mod 5)，x ≡ 2 (mod 7)。模数两两互质。",
    state: { lines: ["x ≡ 2 (mod 3)", "x ≡ 3 (mod 5)", "x ≡ 2 (mod 7)"] },
  },
  {
    title: "模数之积",
    detail: "n = 3 × 5 × 7 = 105。每个方程用 mᵢ = n / nᵢ。",
    state: { lines: ["n = 105", "m1 = 35", "m2 = 21", "m3 = 15"] },
  },
  {
    title: "三人同行七十希",
    detail: "m1 = 35，35 ≡ 2 (mod 3)，逆元是 2，因为 2 × 2 ≡ 1 (mod 3)。c1 = 35 × 2 = 70。",
    state: { lines: ["m1⁻¹ ≡ 2 (mod 3)", "c1 = 70"] },
  },
  {
    title: "五树梅花廿一支",
    detail: "m2 = 21 ≡ 1 (mod 5)，逆元是 1。c2 = 21。",
    state: { lines: ["m2⁻¹ ≡ 1 (mod 5)", "c2 = 21"] },
  },
  {
    title: "七子团圆正半月",
    detail: "m3 = 15 ≡ 1 (mod 7)，逆元是 1。c3 = 15。",
    state: { lines: ["m3⁻¹ ≡ 1 (mod 7)", "c3 = 15"] },
  },
  {
    title: "除百零五便得知",
    detail: "x = 2×70 + 3×21 + 2×15 = 233 ≡ 23 (mod 105)。23 就是不超过 105 的解。",
    state: { lines: ["2×70 + 3×21 + 2×15 = 233", "233 − 2×105 = 23"] },
  },
];

export type PhiState = { n: number; ans: number; i: number; note: string };

export function phiSteps(n0: number): Step<PhiState>[] {
  let n = n0;
  let ans = n;
  const steps: Step<PhiState>[] = [
    {
      title: "按定义分解",
      detail: "只求一个数时，边试除边把每个质因子 p 的贡献 ans = ans / p × (p − 1) 乘进去。例子是 φ(12)。",
      state: { n, ans, i: 2, note: "ans = 12" },
    },
  ];
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) {
      ans = Math.floor(ans / i) * (i - 1);
      const p = i;
      while (n % i === 0) n = Math.floor(n / i);
      steps.push({
        title: `去掉质因子 ${p}`,
        detail: `12 能被 ${p} 整除。ans ← ans / ${p} × ${p - 1}，并把 ${p} 的幂全部除干净。现在 n = ${n}，ans = ${ans}。`,
        state: { n, ans, i: p, note: `ans = ${ans}` },
      });
    }
  }
  if (n > 1) {
    ans = Math.floor(ans / n) * (n - 1);
    steps.push({
      title: "剩下一个质因子",
      detail: `循环结束后 n = ${n} > 1，它自己是素数。ans ← ans / n × (n − 1) = ${ans}。`,
      state: { n: 1, ans, i: n, note: `φ(12) = ${ans}` },
    });
  }
  return steps;
}

export const PHI = phiSteps(12);

export type RhoState = {
  seq: number[];
  mark: number[];
  gcd: number | null;
  tortoise: number | null;
  hare: number | null;
};

function rhoF(x: number) {
  return (x * x + 6) % 50;
}

const rhoSeq = [1];
for (let x = 1, k = 0; k < 8; k++) {
  x = rhoF(x);
  rhoSeq.push(x);
}

export const POLLARD: Step<RhoState>[] = [
  {
    title: "伪随机序列",
    detail: "页面的例子：N = 50，c = 6，x1 = 1，f(x) = (x² + 6) mod 50。",
    state: { seq: rhoSeq.slice(0, 1), mark: [], gcd: null, tortoise: null, hare: null },
  },
  {
    title: "走出一条 ρ",
    detail: `序列 ${rhoSeq.slice(0, 7).join(" → ")}。从 31 开始在 31、17、45 之间循环，形状像希腊字母 ρ。`,
    state: { seq: rhoSeq.slice(0, 7), mark: [3, 4, 5], gcd: null, tortoise: null, hare: null },
  },
  {
    title: "用 gcd 找因子",
    detail: "gcd(|31 − 17|, 50) = gcd(14, 50) = 2。差和 N 的最大公约数给出非平凡因子。",
    state: { seq: rhoSeq.slice(0, 7), mark: [3, 4], gcd: 2, tortoise: null, hare: null },
  },
  {
    title: "Floyd 判环",
    detail: "代码从 f(0) 出发：乌龟 t = f(0) = 6，兔子 r = f(f(0)) = 42。gcd(|6 − 42|, 50) = 2，直接返回因子 2。",
    state: { seq: [0, 6, 42], mark: [], gcd: 2, tortoise: 6, hare: 42 },
  },
];

export type Fr = { a: number; b: number };
export type SternState = { seq: Fr[]; fresh: boolean[] };

function mediant(x: Fr, y: Fr): Fr {
  return { a: x.a + y.a, b: x.b + y.b };
}

export function sternSteps(): Step<SternState>[] {
  let seq: Fr[] = [
    { a: 0, b: 1 },
    { a: 1, b: 0 },
  ];
  const steps: Step<SternState>[] = [
    {
      title: "第 0 阶",
      detail: "序列两端是 0/1 和 1/0。1/0 表示无穷大，不参与约分。",
      state: { seq, fresh: [false, false] },
    },
  ];
  for (let k = 0; k < 3; k++) {
    const next: Fr[] = [];
    const fresh: boolean[] = [];
    for (let i = 0; i < seq.length - 1; i++) {
      next.push(seq[i]);
      fresh.push(false);
      next.push(mediant(seq[i], seq[i + 1]));
      fresh.push(true);
    }
    next.push(seq[seq.length - 1]);
    fresh.push(false);
    seq = next;
    steps.push({
      title: `插入第 ${k + 1} 阶中位分数`,
      detail: "相邻分数 a/b 与 c/d 中间插入 (a+c)/(b+d)。Stern–Brocot 树里不做约分，分子分母直接相加。",
      state: { seq, fresh },
    });
  }
  return steps;
}

export const STERN = sternSteps();

export type CatState = { path: { x: number; y: number }[]; ghost: { x: number; y: number } | null; split: boolean };

const catMoves = ["R", "R", "U", "U", "R", "U", "R", "U"] as const;
function buildCatalan(): Step<CatState>[] {
  const steps: Step<CatState>[] = [
    {
      title: "不越过对角线",
      detail: "从 (0,0) 到 (4,4)，向右是 (1,0)，向上是 (0,1)。路径不能走到 y = x 的上方。",
      state: { path: [{ x: 0, y: 0 }], ghost: null, split: false },
    },
    {
      title: "第一步不能向上",
      detail: "若第一步向上到达 (0,1)，则 y > x，这条路不计入 Catalan 数。",
      state: { path: [{ x: 0, y: 0 }], ghost: { x: 0, y: 1 }, split: false },
    },
  ];
  const path = [{ x: 0, y: 0 }];
  for (const m of catMoves) {
    const last = path[path.length - 1];
    const nxt = m === "R" ? { x: last.x + 1, y: last.y } : { x: last.x, y: last.y + 1 };
    path.push(nxt);
    const touch = nxt.x === nxt.y && !(nxt.x === 0 && nxt.y === 0);
    steps.push({
      title: m === "R" ? "向右" : "向上",
      detail: touch
        ? `到达 (${nxt.x}, ${nxt.y})，这是第一次回到对角线。左侧是规模 1 的子路径，右侧继续规模 2。`
        : `当前在 (${nxt.x}, ${nxt.y})，仍满足 y ≤ x。`,
      state: { path: path.map((p) => ({ ...p })), ghost: null, split: nxt.x === 2 && nxt.y === 2 },
    });
  }
  return steps;
}

export const CATALAN = buildCatalan();

export type PascalState = { rows: number[][]; hi: [number, number] | null; parents: [number, number][] };

export function pascalSteps(n: number): Step<PascalState>[] {
  const rows: number[][] = [];
  const steps: Step<PascalState>[] = [];
  for (let i = 0; i <= n; i++) {
    const row: number[] = [];
    for (let j = 0; j <= i; j++) {
      row.push(j === 0 || j === i ? 1 : rows[i - 1][j - 1] + rows[i - 1][j]);
    }
    rows.push(row);
    steps.push({
      title: `第 ${i} 行`,
      detail:
        i === 0
          ? "C(0,0) = 1。递推式是 C(n, m) = C(n-1, m) + C(n-1, m-1)。"
          : `两端是 1，中间每一格是左上方与正上方之和。`,
      state: { rows: rows.map((r) => r.slice()), hi: null, parents: [] },
    });
  }
  steps.push({
    title: "看 C(5, 2)",
    detail: "C(5, 2) = C(4, 1) + C(4, 2) = 4 + 6 = 10。这就是杨辉三角那条 O(n²) 递推。",
    state: {
      rows: rows.map((r) => r.slice()),
      hi: [5, 2],
      parents: [
        [4, 1],
        [4, 2],
      ],
    },
  });
  return steps;
}

export const PASCAL = pascalSteps(5);

export type IncState = { phase: number; formula: string; value: number };

export const INCLUSION: Step<IncState>[] = [
  {
    title: "三个集合",
    detail: "用页面同一条公式的小例子：数学 A={1,2,3,4}，语文 B={3,4,5,6,7}，编程 C={4,7,8,9}。",
    state: { phase: 0, formula: "|A∪B∪C|", value: 0 },
  },
  {
    title: "先把三个集合加起来",
    detail: "|A| + |B| + |C| = 4 + 5 + 4 = 13。交集里的人被算了不止一次。",
    state: { phase: 1, formula: "4 + 5 + 4 = 13", value: 13 },
  },
  {
    title: "扣掉两两交集",
    detail: "|A∩B| = 2，|B∩C| = 2，|A∩C| = 1。13 − 2 − 2 − 1 = 8。三个人的交集被多扣了。",
    state: { phase: 2, formula: "13 − 2 − 2 − 1 = 8", value: 8 },
  },
  {
    title: "把三重交集加回来",
    detail: "|A∩B∩C| = 1，所以并集是 8 + 1 = 9。九个学生至少喜欢一门。",
    state: { phase: 3, formula: "8 + 1 = 9", value: 9 },
  },
];

export type GrayState = { rows: string[]; fresh: boolean[] };

export const GRAY: Step<GrayState>[] = [
  {
    title: "1 位",
    detail: "从 0、1 开始。镜像构造：先抄一份，再把这份上下翻转，最后在前面加新的一位。",
    state: { rows: ["0", "1"], fresh: [false, false] },
  },
  {
    title: "镜像",
    detail: "上下翻转得到 0、1、1、0。上半准备加 0，下半准备加 1。",
    state: { rows: ["0", "1", "1", "0"], fresh: [false, false, true, true] },
  },
  {
    title: "2 位格雷码",
    detail: "加上新位：00、01、11、10。相邻码恰好一位不同。",
    state: { rows: ["00", "01", "11", "10"], fresh: [true, true, true, true] },
  },
  {
    title: "再镜像一次",
    detail: "把 2 位码抄一份并翻转，准备生成 3 位。",
    state: {
      rows: ["00", "01", "11", "10", "10", "11", "01", "00"],
      fresh: [false, false, false, false, true, true, true, true],
    },
  },
  {
    title: "3 位格雷码",
    detail: "000、001、011、010、110、111、101、100。它也等于 n xor ⌊n/2⌋。",
    state: {
      rows: ["000", "001", "011", "010", "110", "111", "101", "100"],
      fresh: [true, true, true, true, true, true, true, true],
    },
  },
];

export type Cplx = { re: number; im: number };
export type FftState = {
  labels: string[];
  values: Cplx[];
  groups: number[][];
  active: [number, number] | null;
};

function cadd(a: Cplx, b: Cplx): Cplx {
  return { re: a.re + b.re, im: a.im + b.im };
}
function csub(a: Cplx, b: Cplx): Cplx {
  return { re: a.re - b.re, im: a.im - b.im };
}
function cmul(a: Cplx, b: Cplx): Cplx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}

export function fftSteps(coeff: number[]): Step<FftState>[] {
  const n = coeff.length;
  let groups: number[][] = [coeff.map((_, i) => i)];
  const steps: Step<FftState>[] = [
    {
      title: "补成 2 的幂",
      detail: "多项式 1 + 2x + 3x² + 4x³ 高次补 0，长度 8，才能不断把偶次项和奇次项拆开。",
      state: {
        labels: coeff.map((_, i) => `a${i}`),
        values: coeff.map((re) => ({ re, im: 0 })),
        groups,
        active: null,
      },
    },
  ];
  for (let depth = 1; depth <= 3; depth++) {
    const next: number[][] = [];
    for (const g of groups) {
      const even: number[] = [];
      const odd: number[] = [];
      g.forEach((v, i) => (i % 2 === 0 ? even : odd).push(v));
      if (even.length) next.push(even);
      if (odd.length) next.push(odd);
    }
    groups = next;
    steps.push({
      title: depth === 3 ? "位逆序" : `第 ${depth} 次奇偶拆分`,
      detail:
        depth === 3
          ? "拆成单项后的顺序是 0,4,2,6,1,5,3,7。下标二进制翻转之后正好落在这个位置。"
          : "每一段按位置的奇偶拆开：偶数项留在左边，奇数项放到右边。",
      state: {
        labels: groups.flat().map((i) => `a${i}`),
        values: groups.flat().map((i) => ({ re: coeff[i], im: 0 })),
        groups: groups.map((g) => g.slice()),
        active: null,
      },
    });
  }
  const order = groups.flat();
  let values = order.map((i) => ({ re: coeff[i], im: 0 }));
  const labels = order.map((i) => `a${i}`);
  for (let len = 2; len <= n; len *= 2) {
    const ang = (-2 * Math.PI) / len;
    const wm = { re: Math.cos(ang), im: Math.sin(ang) };
    for (let i = 0; i < n; i += len) {
      let w = { re: 1, im: 0 };
      for (let k = 0; k < len / 2; k++) {
        const u = values[i + k];
        const v = cmul(w, values[i + k + len / 2]);
        values = values.slice();
        values[i + k] = cadd(u, v);
        values[i + k + len / 2] = csub(u, v);
        steps.push({
          title: `蝶形，段长 ${len}`,
          detail: `下标 ${i + k} 与 ${i + k + len / 2}：F(ω^k) = G + ωH，F(ω^{k+n/2}) = G − ωH。ω 的辐角是 −2π·${k}/${len}。`,
          state: {
            labels,
            values,
            groups: [],
            active: [i + k, i + k + len / 2],
          },
        });
        w = cmul(w, wm);
      }
    }
  }
  return steps;
}

export const FFT = fftSteps([1, 2, 3, 4, 0, 0, 0, 0]);

export function naiveDft(coeff: number[]): Cplx[] {
  const n = coeff.length;
  const out: Cplx[] = [];
  for (let k = 0; k < n; k++) {
    let s = { re: 0, im: 0 };
    for (let j = 0; j < n; j++) {
      const ang = (-2 * Math.PI * k * j) / n;
      s = cadd(s, cmul({ re: coeff[j], im: 0 }, { re: Math.cos(ang), im: Math.sin(ang) }));
    }
    out.push(s);
  }
  return out;
}

export type GaussState = { rows: number[][]; note: string };

export const GAUSS: Step<GaussState>[] = [
  {
    title: "写出增广矩阵",
    detail: "页面的方程组：4x + y = 100，x − y = 100。未知数不参与运算，变的是系数。",
    state: {
      rows: [
        [4, 1, 100],
        [1, -1, 100],
      ],
      note: "4x + y = 100；x − y = 100",
    },
  },
  {
    title: "两式相加",
    detail: "把两个方程相加消去 y，得到 5x = 200。这是初等行变换：一行乘 1 加到另一行。",
    state: {
      rows: [
        [5, 0, 200],
        [1, -1, 100],
      ],
      note: "5x = 200",
    },
  },
  {
    title: "求出 x",
    detail: "第一行除以 5，得到 x = 40。非零倍数不会改变解。",
    state: {
      rows: [
        [1, 0, 40],
        [1, -1, 100],
      ],
      note: "x = 40",
    },
  },
  {
    title: "回代 y",
    detail: "把 x = 40 代入第二式：40 − y = 100，所以 y = −60。",
    state: {
      rows: [
        [1, 0, 40],
        [0, 1, -60],
      ],
      note: "x = 40，y = −60",
    },
  },
];

export type NimState = { piles: number[]; bits: string[]; xor: number; moved: boolean };

function xorOf(xs: number[]) {
  return xs.reduce((a, b) => a ^ b, 0);
}
function bits(n: number) {
  return n.toString(2).padStart(3, "0");
}

export const NIM: Step<NimState>[] = [
  {
    title: "三堆石子",
    detail: "页面的例子是 2、5、4。一次只能动一堆，而且至少拿走一枚。取走最后一枚的人获胜。",
    state: { piles: [2, 5, 4], bits: [2, 5, 4].map(bits), xor: 2 ^ 5 ^ 4, moved: false },
  },
  {
    title: "Nim 和",
    detail: "Nim 和就是异或。2 ⊕ 5 ⊕ 4 = 3，不等于 0，所以这是先手必胜的 N 局面。",
    state: { piles: [2, 5, 4], bits: [2, 5, 4].map(bits), xor: 3, moved: false },
  },
  {
    title: "找到可以变小的一堆",
    detail: "证明里要找 aᵢ > aᵢ ⊕ k 的那一堆。2 ⊕ 3 = 1 < 2，所以第一堆可以变成 1。",
    state: { piles: [2, 5, 4], bits: ["010", "101", "100"], xor: 3, moved: false },
  },
  {
    title: "走到必败局面",
    detail: "第一堆留下 1 枚。1 ⊕ 5 ⊕ 4 = 0，后手面对的是 P 局面。",
    state: { piles: [1, 5, 4], bits: [1, 5, 4].map(bits), xor: 0, moved: true },
  },
];

export function selfCheck() {
  const primes = ERATOSTHENES.at(-1)!.state.primes;
  const expect = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
  if (primes.join() !== expect.join()) throw new Error(`埃氏筛 ${primes}`);
  const lin = LINEAR.at(-1)!.state;
  const got: number[] = [];
  for (let i = 2; i < lin.notPrime.length; i++) if (!lin.notPrime[i]) got.push(i);
  if (got.join() !== lin.primes.join()) throw new Error("线性筛质数表不一致");
  const marks = new Map<number, number>();
  for (const step of LINEAR) for (const m of step.state.marked) marks.set(m, (marks.get(m) ?? 0) + 1);
  for (const [m, c] of marks) if (c !== 1) throw new Error(`${m} 被标记 ${c} 次`);
  if (EUCLID.at(-1)!.state.a !== 6) throw new Error("gcd");
  if (FAST.at(-1)!.state.result !== 1594323) throw new Error("fastpow");
  if (PHI.at(-1)!.state.ans !== 4) throw new Error("phi");
  const naive = naiveDft([1, 2, 3, 4, 0, 0, 0, 0]);
  const gotF = FFT.at(-1)!.state.values;
  for (let i = 0; i < naive.length; i++) {
    if (Math.abs(naive[i].re - gotF[i].re) > 1e-6 || Math.abs(naive[i].im - gotF[i].im) > 1e-6) {
      throw new Error(`FFT ${i}`);
    }
  }
  const mirror = GRAY.at(-1)!.state.rows;
  for (let n = 0; n < 8; n++) {
    const g = (n ^ (n >> 1)).toString(2).padStart(3, "0");
    if (g !== mirror[n]) throw new Error(`gray ${n}`);
  }
  if ((2 ^ 5 ^ 4) !== 3 || (1 ^ 5 ^ 4) !== 0) throw new Error("nim");
  const row = PASCAL.at(-2)!.state.rows[5];
  if (row[2] !== 10) throw new Error("pascal");
  if (STERN.at(-1)!.state.seq.map((f) => `${f.a}/${f.b}`).join(",") !== "0/1,1/3,1/2,2/3,1/1,3/2,2/1,3/1,1/0") {
    throw new Error("stern");
  }
  if (rhoF(1) !== 7 || gcdAbs(14, 50) !== 2 || gcdAbs(36, 50) !== 2) throw new Error("rho");
}

function gcdAbs(a: number, b: number) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}
