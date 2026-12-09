import { makeGraph, panel, Tape } from "../tape";
import type { Walk } from "../types";

const IDS = ["1", "2", "3", "4", "5", "6"];
const POS = {
  "1": [-2.35, -0.15],
  "2": [-0.85, -1.35],
  "3": [-0.85, 0.85],
  "4": [0.85, -0.15],
  "5": [2.35, -1.15],
  "6": [2.35, 1.15],
};
/** 邻接顺序固定，使 Tarjan 的 dfn/low 与下面的讲解一致。 */
const EDGES: Array<[string, string]> = [
  ["1", "2"],
  ["2", "3"],
  ["2", "4"],
  ["3", "1"],
  ["4", "5"],
  ["4", "6"],
  ["5", "4"],
  ["5", "6"],
];

function partition(comp: Record<string, number>): string {
  const groups = new Map<number, string[]>();
  for (const id of IDS) {
    const c = comp[id];
    if (!groups.has(c)) groups.set(c, []);
    groups.get(c)!.push(id);
  }
  return [...groups.values()]
    .map((g) => [...g].sort().join(""))
    .sort()
    .join("|");
}

export function tarjanWalk(): Walk {
  const graph = makeGraph(true, IDS, POS, EDGES);
  const t = new Tape(graph);
  const adj: Record<string, string[]> = {};
  for (const id of IDS) adj[id] = [];
  for (const e of graph.edges) adj[e.u].push(e.v);

  const dfn: Record<string, number> = {};
  const low: Record<string, number> = {};
  const inStack = new Set<string>();
  const stack: string[] = [];
  let dfncnt = 0;
  let sc = 0;
  const comp: Record<string, number> = {};

  const tag = (u: string) => {
    t.nodeTag[u] = `${dfn[u]}/${low[u]}`;
  };
  const state = () => [
    panel("栈", [stack.join(" → ") || "（空）"]),
    panel(
      "dfn/low",
      IDS.map((id) => `${id}: ${dfn[id] ? `${dfn[id]}/${low[id]}` : "-"}`),
    ),
  ];

  const tarjan = (u: string): void => {
    dfn[u] = low[u] = ++dfncnt;
    stack.push(u);
    inStack.add(u);
    t.nodeVis[u] = "active";
    tag(u);
    t.snap(
      `访问 ${u}`,
      `low[${u}]=dfn[${u}]=${dfn[u]}，把 ${u} 压入栈。dfn 是搜索次序，low 是子树能回到的、仍在栈中的最早结点。`,
      state(),
    );
    for (const v of adj[u]) {
      const e = t.edge(u, v)!;
      if (!dfn[v]) {
        t.edgeVis[e.id] = "tree";
        t.snap(
          `树边 ${u}→${v}`,
          `${v} 还没搜索过，继续 DFS。回溯后用 low[${v}] 更新 low[${u}]。`,
          state(),
        );
        tarjan(v);
        low[u] = Math.min(low[u], low[v]);
        tag(u);
        t.nodeVis[u] = "active";
        t.snap(
          `回溯 ${u}`,
          `从 ${v} 返回。low[${u}]=min(low[${u}], low[${v}])=${low[u]}。`,
          state(),
        );
      } else if (inStack.has(v)) {
        t.edgeVis[e.id] = "back";
        low[u] = Math.min(low[u], dfn[v]);
        tag(u);
        t.snap(
          `${v} 仍在栈中`,
          `${v} 已经访问过而且在栈里，用 dfn[${v}]=${dfn[v]} 更新，low[${u}]=${low[u]}。`,
          state(),
        );
      } else {
        t.edgeVis[e.id] = "reject";
        t.snap(
          `${v} 已不在栈中`,
          `${v} 所在的强连通分量已经弹出。按文档的第 3 种情况，不对 low[${u}] 做更新。`,
          state(),
        );
      }
    }
    if (dfn[u] === low[u]) {
      sc += 1;
      const members: string[] = [];
      let x = "";
      do {
        x = stack.pop()!;
        inStack.delete(x);
        members.push(x);
        comp[x] = sc;
        t.comp[x] = sc;
        t.nodeVis[x] = "settled";
      } while (x !== u);
      t.snap(
        `弹出一个 SCC`,
        `dfn[${u}]=low[${u}]，${u} 是这个分量的根。弹出 ${members.join("、")}，编号 ${sc}。Tarjan 按逆拓扑序发现强连通分量。`,
        state(),
      );
    }
  };

  t.snap(
    "从结点 1 开始",
    "对每个还没有 dfn 的点做一次 DFS。本图从 1 就能走到所有点。边上的标记写成 dfn/low。",
    state(),
  );
  for (const id of IDS) if (!dfn[id]) tarjan(id);

  return t.finish({
    id: "tarjan",
    title: "Tarjan 强连通分量",
    group: "连通性",
    doc: "docs/graph/scc.md",
    summary: "维护 dfn、low 和栈。dfn=low 时弹出栈顶直到该点，得到一个 SCC。",
    result: { parts: partition(comp) },
  });
}

export function kosarajuWalk(): Walk {
  const graph = makeGraph(true, IDS, POS, EDGES);
  const t = new Tape(graph);
  const adj: Record<string, string[]> = {};
  const rev: Record<string, string[]> = {};
  for (const id of IDS) {
    adj[id] = [];
    rev[id] = [];
  }
  for (const e of graph.edges) {
    adj[e.u].push(e.v);
    rev[e.v].push(e.u);
  }
  const vis = new Set<string>();
  const order: string[] = [];
  const comp: Record<string, number> = {};
  let scc = 0;

  const state = (title: string, lines: string[]) => [panel(title, lines)];

  const dfs1 = (u: string): void => {
    vis.add(u);
    t.nodeVis[u] = "active";
    t.snap(
      `第一次 DFS 进入 ${u}`,
      "第一次 DFS 在原图上走。访问标记保证每个点只进一次。",
      state("后序", [order.join(" → ") || "（还没有回溯）"]),
    );
    for (const v of adj[u]) {
      if (!vis.has(v)) {
        const e = t.edge(u, v)!;
        t.edgeVis[e.id] = "tree";
        dfs1(v);
        t.nodeVis[u] = "active";
      }
    }
    order.push(u);
    t.nodeVis[u] = "visited";
    t.nodeTag[u] = `#${order.length}`;
    t.snap(
      `回溯时给 ${u} 编号`,
      `文档要求在回溯之前把顶点放进序列，也就是后序。${u} 是第 ${order.length} 个完成的点。`,
      state("后序", [order.join(" → ")]),
    );
  };

  t.snap(
    "第一次 DFS",
    "Kosaraju 做两遍 DFS。第一遍在原图上后序遍历，第二遍在反图上按完成时间从晚到早开新的 DFS。",
    state("后序", ["（空）"]),
  );
  for (const id of IDS) if (!vis.has(id)) dfs1(id);

  for (const e of graph.edges) t.edgeVis[e.id] = "idle";
  for (const id of IDS) t.nodeVis[id] = "idle";
  t.snap(
    "反图上的第二次 DFS",
    `完成后序 ${order.join(" → ")}。现在从序列末尾往前，在反图上给没颜色的点开一次 DFS，每次得到一个强连通分量。`,
    state("后序（从右往左）", [order.join(" → ")]),
  );

  const dfs2 = (u: string): void => {
    comp[u] = scc;
    t.comp[u] = scc;
    t.nodeVis[u] = "settled";
    t.snap(
      `分量 ${scc} 包含 ${u}`,
      `在反图上从这里能走到的、还没颜色的点，和 ${u} 同属一个强连通分量。`,
      state(`SCC ${scc}`, IDS.filter((id) => comp[id] === scc)),
    );
    for (const v of rev[u]) {
      if (!comp[v]) dfs2(v);
    }
  };

  for (let i = order.length - 1; i >= 0; i--) {
    const u = order[i];
    if (!comp[u]) {
      scc += 1;
      t.snap(
        `从完成最晚的未染色点 ${u} 开始`,
        `标号更晚的点都已经染过色或还没轮到。选择 ${u} 作为这一次反图 DFS 的起点。`,
        state("待染色", [u]),
      );
      dfs2(u);
    }
  }

  return t.finish({
    id: "kosaraju",
    title: "Kosaraju 强连通分量",
    group: "连通性",
    doc: "docs/graph/scc.md",
    summary: "原图后序一遍，反图按完成时间从晚到早再 DFS 一遍。",
    result: { parts: partition(comp) },
  });
}
