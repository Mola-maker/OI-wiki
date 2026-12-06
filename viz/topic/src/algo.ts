import type { Step } from "./kit";

export type FrState = {
  a: number[];
  blocks: number[][];
  mins: number[];
  query: [number, number] | null;
  parts: { label: string; value: number }[];
  answer: number | null;
};

const FR_A = [4, 2, 5, 1, 7, 3, 8, 2, 6, 4, 1, 9];

export const FOUR: Step<FrState>[] = (() => {
  const S = 3;
  const blocks: number[][] = [];
  for (let i = 0; i < FR_A.length; i += S) blocks.push(FR_A.slice(i, i + S));
  const mins = blocks.map((b) => Math.min(...b));
  const L = 1;
  const R = 10;
  const left = Math.min(...FR_A.slice(L, S));
  const midBlocks = [mins[1], mins[2]];
  const mid = Math.min(...midBlocks);
  const right = Math.min(...FR_A.slice(9, R + 1));
  const answer = Math.min(left, mid, right);
  return [
    {
      title: "按块切开",
      detail: "Four Russian 把原数组每 S = 3 个分成一块。块内最小值做成数组 B。",
      state: { a: FR_A, blocks, mins, query: null, parts: [], answer: null },
    },
    {
      title: "块上的最小值",
      detail: `B = [${mins.join(", ")}]。连续整块的 RMQ 可以再对 B 做 ST 表，这里四块可以直接看出来。`,
      state: { a: FR_A, blocks, mins, query: null, parts: [], answer: null },
    },
    {
      title: "询问拆成三段",
      detail: `询问下标 [1, 10]。左端落在第 0 块的后缀，中间是第 1、2 两整块，右端是第 3 块的前缀。`,
      state: {
        a: FR_A,
        blocks,
        mins,
        query: [L, R],
        parts: [
          { label: "左后缀", value: left },
          { label: "整块", value: mid },
          { label: "右前缀", value: right },
        ],
        answer,
      },
    },
    {
      title: "三段取最小",
      detail: `答案是 min(${left}, ${mid}, ${right}) = ${answer}。原数组这一段的最小值确实是 ${answer}。`,
      state: {
        a: FR_A,
        blocks,
        mins,
        query: [L, R],
        parts: [
          { label: "左后缀", value: left },
          { label: "整块", value: mid },
          { label: "右前缀", value: right },
        ],
        answer,
      },
    },
  ];
})();

export type BrState = { text: string; stack: string[]; i: number; ok: boolean | null };

const PAIRS: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

export function bracket(text: string): Step<BrState>[] {
  const stack: string[] = [];
  const steps: Step<BrState>[] = [
    {
      title: "空栈",
      detail: `从左到右扫描 ${text}。右括号只有在栈顶正好是对应左括号时才弹出，否则压栈。`,
      state: { text, stack: [], i: -1, ok: null },
    },
  ];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const open = PAIRS[ch];
    if (open && stack.length && stack[stack.length - 1] === open) {
      stack.pop();
      steps.push({
        title: `弹出 ${open}`,
        detail: `${ch} 和栈顶的 ${open} 配对，弹出栈顶。`,
        state: { text, stack: stack.slice(), i, ok: null },
      });
    } else {
      stack.push(ch);
      steps.push({
        title: `压入 ${ch}`,
        detail: open
          ? `栈顶不是 ${open}，按页面的规则把这个右括号也压进去，而不是立刻判失败。`
          : `${ch} 是左括号，压栈。`,
        state: { text, stack: stack.slice(), i, ok: null },
      });
    }
  }
  steps.push({
    title: stack.length === 0 ? "栈空，合法" : "栈不空，不合法",
    detail: stack.length === 0 ? "扫描结束时栈是空的，所以这是合法括号序列。" : `栈里还剩 ${stack.join(" ")}，所以不合法。`,
    state: { text, stack: stack.slice(), i: text.length - 1, ok: stack.length === 0 },
  });
  return steps;
}

export const BRACKET_OK = bracket("([]){}");
export const BRACKET_BAD = bracket("([)]");

export type SegState = {
  nodes: { l: number; r: number; bag: string[] }[];
  active: string[];
  focus: string;
  leaf: number | null;
};

type Obj = { name: string; l: number; r: number };

export function segmentSteps(): Step<SegState>[] {
  const objs: Obj[] = [
    { name: "A", l: 1, r: 3 },
    { name: "B", l: 2, r: 4 },
    { name: "C", l: 4, r: 4 },
  ];
  const nodes: { l: number; r: number; bag: string[] }[] = [];
  const ensure = (l: number, r: number) => {
    let node = nodes.find((n) => n.l === l && n.r === r);
    if (!node) {
      node = { l, r, bag: [] };
      nodes.push(node);
    }
    return node;
  };
  const update = (ql: number, qr: number, name: string, l: number, r: number) => {
    const mid = (l + r) >> 1;
    if (ql <= l && r <= qr) {
      ensure(l, r).bag.push(name);
      return;
    }
    if (ql <= mid) update(ql, qr, name, l, mid);
    if (qr > mid) update(ql, qr, name, mid + 1, r);
  };
  for (const o of objs) update(o.l, o.r, o.name, 1, 4);
  nodes.sort((a, b) => a.l - b.l || b.r - a.r);
  const steps: Step<SegState>[] = [
    {
      title: "区间挂到线段树上",
      detail: "时刻 1 到 4。A 存在 [1,3]，B 存在 [2,4]，C 只在时刻 4。完全覆盖的节点才收下这个对象。",
      state: { nodes: nodes.map((n) => ({ ...n, bag: n.bag.slice() })), active: [], focus: "1-4", leaf: null },
    },
  ];
  const active: string[] = [];
  const snap = (focus: string, leaf: number | null, title: string, detail: string) => {
    steps.push({
      title,
      detail,
      state: {
        nodes: nodes.map((n) => ({ ...n, bag: n.bag.slice() })),
        active: active.slice(),
        focus,
        leaf,
      },
    });
  };
  const solve = (l: number, r: number) => {
    const node = ensure(l, r);
    const lvl = active.length;
    for (const name of node.bag) active.push(name);
    if (node.bag.length) {
      snap(`${l}-${r}`, null, `合并 [${l}, ${r}]`, `这个节点上的 ${node.bag.join("、")} 并进当前信息。现在有效的是 ${active.join("、") || "空"}。`);
    }
    if (l === r) {
      snap(`${l}-${r}`, l, `时刻 ${l}`, `叶子上的信息并就是这一刻的答案：${active.join("、") || "空"}。`);
    } else {
      const mid = (l + r) >> 1;
      solve(l, mid);
      solve(mid + 1, r);
    }
    if (active.length !== lvl) {
      active.length = lvl;
      snap(`${l}-${r}`, null, `撤销 [${l}, ${r}]`, "回溯时弹栈，把这个节点合并进去的对象撤销掉。撤销不维持均摊。");
    }
  };
  solve(1, 4);
  return steps;
}

export const SEGMENT = segmentSteps();

export type DsuState = {
  parent: number[];
  size: number[];
  edge: [number, number] | null;
  merged: boolean;
  contrib: number;
  sum: number;
  time: number;
};

export function dsuSteps(): Step<DsuState>[] {
  const parent = [0, 1, 2, 3, 4];
  const size = [0, 1, 1, 1, 1];
  const edges: [number, number][] = [
    [1, 2],
    [2, 3],
    [1, 2],
    [3, 4],
  ];
  const find = (x: number) => {
    while (parent[x] !== x) x = parent[x];
    return x;
  };
  let sum = 0;
  const steps: Step<DsuState>[] = [
    {
      title: "四个孤立点",
      detail: "每对点的贡献是它们最早连通的那次操作编号。并查集用子树大小来算这一次合并了多少对点。",
      state: { parent: parent.slice(), size: size.slice(), edge: null, merged: false, contrib: 0, sum, time: 0 },
    },
  ];
  edges.forEach(([a, b], idx) => {
    const time = idx + 1;
    const ra = find(a);
    const rb = find(b);
    let contrib = 0;
    let merged = false;
    if (ra !== rb) {
      contrib = size[ra] * size[rb] * time;
      sum += contrib;
      parent[rb] = ra;
      size[ra] += size[rb];
      merged = true;
    }
    steps.push({
      title: merged ? `第 ${time} 次合并 ${a}-${b}` : `第 ${time} 次边已经连通`,
      detail: merged
        ? `两棵子树大小相乘再乘操作编号：${contrib / time} × ${time} = ${contrib}。答案累加到 ${sum}。`
        : `${a} 和 ${b} 已经在同一棵子树里，这次贡献是 0。`,
      state: { parent: parent.slice(), size: size.slice(), edge: [a, b], merged, contrib, sum, time },
    });
  });
  return steps;
}

export const DSU = dsuSteps();

export function selfCheck() {
  const a = FOUR[0].state.a;
  const [L, R] = FOUR.at(-1)!.state.query!;
  let brute = Infinity;
  for (let i = L; i <= R; i++) brute = Math.min(brute, a[i]);
  if (FOUR.at(-1)!.state.answer !== brute) throw new Error("four russian");
  if (BRACKET_OK.at(-1)!.state.ok !== true) throw new Error("bracket ok");
  if (BRACKET_BAD.at(-1)!.state.ok !== false) throw new Error("bracket bad");
  const leafAns = new Map<number, string>();
  for (const step of SEGMENT) {
    if (step.state.leaf) leafAns.set(step.state.leaf, step.state.active.join(","));
  }
  if (leafAns.get(1) !== "A" || leafAns.get(2) !== "A,B" || leafAns.get(3) !== "B,A" || leafAns.get(4) !== "B,C") {
    throw new Error(`seg ${[1, 2, 3, 4].map((i) => leafAns.get(i)).join(" | ")}`);
  }
  if (DSU.at(-1)!.state.sum !== 17) throw new Error(`dsu ${DSU.at(-1)!.state.sum}`);
}
