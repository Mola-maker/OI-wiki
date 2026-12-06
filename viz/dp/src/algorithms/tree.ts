import { check } from "../engine/check";
import { cloneTable, makeTable, paint, settle } from "../engine/table";
import type { GraphView, Step, Walkthrough } from "../engine/types";

export const PARTY_POS: Record<number, [number, number, number]> = {
  1: [0, 2.2, 0],
  2: [-1.8, 0.4, 0.2],
  3: [1.8, 0.4, -0.2],
  4: [-2.6, -1.5, 0.5],
  5: [-0.9, -1.5, -0.3],
  6: [1.8, -1.5, 0.2],
};

const PARTY_HAPPY: Record<number, number> = { 1: 10, 2: 1, 3: 8, 4: 4, 5: 5, 6: 2 };
const PARTY_CHILDREN: Record<number, number[]> = {
  1: [2, 3],
  2: [4, 5],
  3: [6],
  4: [],
  5: [],
  6: [],
};

function partyGraph(
  f0: Record<number, number | undefined>,
  f1: Record<number, number | undefined>,
  active: number,
  sources: number[],
): GraphView {
  const edges = Object.entries(PARTY_CHILDREN).flatMap(([parent, children]) =>
    children.map((child) => ({
      from: parent,
      to: String(child),
      kind: "tree" as const,
      tone: Number(parent) === active && sources.includes(child) ? ("active" as const) : undefined,
    })),
  );
  return {
    mode: "3d",
    edges,
    nodes: Object.keys(PARTY_POS).map((id) => {
      const node = Number(id);
      const left = f0[node];
      const right = f1[node];
      return {
        id,
        label: id,
        sub: left === undefined ? `a=${PARTY_HAPPY[node]}` : `${left}/${right}`,
        x: PARTY_POS[node][0],
        y: PARTY_POS[node][1],
        z: PARTY_POS[node][2],
        tone: node === active ? "active" : sources.includes(node) ? "source" : left === undefined ? "idle" : "base",
      };
    }),
  };
}

function party(): Walkthrough {
  const f0: Record<number, number> = {};
  const f1: Record<number, number> = {};
  const labels = ["1", "2", "3", "4", "5", "6"];
  const table = makeTable(labels, ["f(·,0)", "f(·,1)"]);
  const steps: Step[] = [
    {
      title: "没有上司的舞会",
      formula: "f(i,0)=Σ max(f(x,0),f(x,1))；f(i,1)=Σ f(x,0)+a[i]",
      caption: "结点上的 a 是快乐指数。标签在求出后写成 f(i,0)/f(i,1)。DFS 先走到叶子，返回时再更新父亲。",
      table: cloneTable(table),
      graph: partyGraph({}, {}, 0, []),
    },
  ];
  const visit = (u: number): void => {
    for (const child of PARTY_CHILDREN[u]) {
      visit(child);
    }
    let stay = 0;
    let go = 0;
    for (const child of PARTY_CHILDREN[u]) {
      stay += Math.max(f0[child], f1[child]);
      go += f0[child];
    }
    f0[u] = stay;
    f1[u] = go + PARTY_HAPPY[u];
    settle(table);
    paint(table, u - 1, 0, String(f0[u]), "written");
    paint(table, u - 1, 1, String(f1[u]), "written");
    const childText =
      PARTY_CHILDREN[u].length === 0
        ? "没有下属。"
        : `下属 ${PARTY_CHILDREN[u].join("、")} 已经求完。`;
    steps.push({
      title: `返回结点 ${u}`,
      formula: `f(${u},0)=${f0[u]}，f(${u},1)=${f1[u]}`,
      caption: `${childText}不参加时下属可来可不来，和为 ${f0[u]}；参加时下属都不来，再加上 a=${PARTY_HAPPY[u]}，得到 ${f1[u]}。`,
      table: cloneTable(table),
      graph: partyGraph(f0, f1, u, PARTY_CHILDREN[u]),
    });
  };
  visit(1);
  const answer = Math.max(f0[1], f1[1]);
  check(answer === 21, "舞会最大快乐指数应为 21");
  check(f0[1] === 17 && f1[1] === 21, "根的两个状态应为 17 和 21");
  steps.push({
    title: "根的两个决策取最大",
    formula: "ans = max(f(1,0), f(1,1))",
    caption: "校长参加、职员 2 和 3 不参加、再带走 4、5、6，快乐指数 10+4+5+2=21。不请校长只有 17。",
    table: cloneTable(table),
    graph: partyGraph(f0, f1, 1, []),
  });
  return {
    id: "TreeParty",
    title: "树形 DP · 没有上司的舞会",
    doc: "docs/dp/tree.md",
    steps,
  };
}

export const REROOT_POS: Record<number, [number, number, number]> = {
  1: [0, 1.7, 0],
  2: [-1.6, 0, 0.25],
  3: [1.6, 0, -0.2],
  4: [-2.5, -1.7, 0.15],
};

function reroot(): Walkthrough {
  const adj: Record<number, number[]> = { 1: [2, 3], 2: [1, 4], 3: [1], 4: [2] };
  const n = 4;
  const parent: Record<number, number> = { 1: 0 };
  const size: Record<number, number> = {};
  const depth: Record<number, number> = { 1: 0 };
  const order: number[] = [];
  const dfsSize = (u: number, p: number, d: number): void => {
    parent[u] = p;
    depth[u] = d;
    size[u] = 1;
    for (const v of adj[u]) {
      if (v !== p) {
        dfsSize(v, u, d + 1);
        size[u] += size[v];
      }
    }
    order.push(u);
  };
  dfsSize(1, 0, 0);
  const f: Record<number, number | undefined> = {};
  f[1] = [1, 2, 3, 4].reduce((sum, node) => sum + depth[node], 0);
  const labels = ["1", "2", "3", "4"];
  const table = makeTable(labels, ["size", "f"]);
  for (const node of order) {
    paint(table, node - 1, 0, String(size[node]), "base");
  }
  paint(table, 0, 1, String(f[1]), "base");

  const graph = (active: number, focus: number): GraphView => ({
    mode: "3d",
    nodes: [1, 2, 3, 4].map((id) => ({
      id: String(id),
      label: String(id),
      sub: `s${size[id]} f${f[id] ?? "-"}`,
      x: REROOT_POS[id][0],
      y: REROOT_POS[id][1],
      z: REROOT_POS[id][2],
      tone: id === active ? "active" : id === focus ? "written" : "base",
    })),
    edges: [
      { from: "1", to: "2", kind: "tree" },
      { from: "1", to: "3", kind: "tree" },
      { from: "2", to: "4", kind: "tree" },
    ],
  });

  const steps: Step[] = [
    {
      title: "第一次 DFS：子树大小与以 1 为根的深度和",
      formula: "s[u]=1+Σ s[v]，f[1]=Σ depth(u)",
      caption: `子树大小 s = 1:4, 2:2, 3:1, 4:1。以 1 为根时深度和 f[1] = ${f[1]}。`,
      table: cloneTable(table),
      graph: graph(1, 0),
    },
  ];
  const dfsMove = (u: number, p: number): void => {
    for (const v of adj[u]) {
      if (v === p) {
        continue;
      }
      f[v] = (f[u] as number) + n - 2 * size[v];
      settle(table);
      for (const node of [1, 2, 3, 4]) {
        if (f[node] !== undefined) {
          paint(table, node - 1, 1, String(f[node]), node === v ? "written" : "base");
        }
      }
      steps.push({
        title: `换根：${u} → ${v}`,
        formula: `f[${v}] = f[${u}] + n - 2·s[${v}] = ${f[u]} + ${n} - 2·${size[v]} = ${f[v]}`,
        caption: `${v} 子树里的点深度减 1，子树外的点深度加 1，深度和的变化是 n - 2·s[${v}]。`,
        table: cloneTable(table),
        graph: graph(u, v),
      });
      dfsMove(v, u);
    }
  };
  dfsMove(1, 0);
  check(size[1] === 4 && size[2] === 2 && size[4] === 1, "子树大小");
  check(f[1] === 4 && f[2] === 4 && f[3] === 6 && f[4] === 6, `换根深度和 ${JSON.stringify(f)}`);
  steps.push({
    title: "所有根的深度和",
    formula: "答案 = max f[u]",
    caption: "f = 1:4, 2:4, 3:6, 4:6。以叶子 3 或 4 为根时，深度和最大。",
    table: cloneTable(table),
    graph: graph(4, 3),
  });
  return {
    id: "TreeReroot",
    title: "换根 DP · 深度和",
    doc: "docs/dp/tree.md",
    steps,
  };
}

export const treeWalks: Walkthrough[] = [party(), reroot()];
