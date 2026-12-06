import { makeGraph, panel, Tape } from "../tape";
import { fmtNum, INF, type Walk } from "../types";

const IDS = ["A", "B", "C", "D"];
const POS = {
  A: [-1.6, -1.25],
  B: [1.6, -1.25],
  C: [1.6, 1.25],
  D: [-1.6, 1.25],
} as const;
const EDGES: Array<[string, string, number]> = [
  ["A", "B", 1],
  ["B", "C", 2],
  ["C", "D", 3],
  ["A", "C", 4],
  ["B", "D", 5],
  ["A", "D", 6],
];

function undirectedKey(u: string, v: string): string {
  return u < v ? `${u}-${v}` : `${v}-${u}`;
}

/** Kruskal：边权从小到大，并查集不连通才加入。 */
export function kruskalWalk(): Walk {
  const graph = makeGraph(false, IDS, { ...POS }, EDGES);
  const t = new Tape(graph);
  const parent = new Map(IDS.map((id) => [id, id]));
  const find = (x: string): string => {
    while (parent.get(x) !== x) x = parent.get(x)!;
    return x;
  };
  const sorted = [...graph.edges].sort((a, b) => (a.w ?? 0) - (b.w ?? 0));
  const taken: string[] = [];
  let weight = 0;

  const state = () => [
    panel(
      "并查集代表",
      IDS.map((id) => `${id} → ${find(id)}`),
    ),
    panel("已选边", [taken.join("，") || "∅", `权和 ${weight}`]),
  ];

  t.snap(
    "按边权排序",
    `Kruskal 从小到大考虑边：${sorted.map((e) => `${e.u}${e.v}:${e.w}`).join("，")}。并查集一开始每个点各自成组。`,
    state(),
  );

  for (const e of sorted) {
    const fu = find(e.u);
    const fv = find(e.v);
    t.edgeVis[e.id] = "scan";
    t.nodeVis[e.u] = "active";
    t.nodeVis[e.v] = "active";
    if (fu !== fv) {
      parent.set(fu, fv);
      taken.push(`${e.u}-${e.v}`);
      weight += e.w ?? 0;
      t.edgeVis[e.id] = "tree";
      const compOf = new Map<string, number>();
      let cid = 1;
      for (const id of IDS) {
        const r = find(id);
        if (!compOf.has(r)) compOf.set(r, cid++);
        t.comp[id] = compOf.get(r)!;
        t.nodeVis[id] = "visited";
      }
      t.snap(
        `加入 ${e.u}-${e.v}`,
        `${e.u} 与 ${e.v} 不在同一集合，合并它们，并把权 ${e.w} 的边放入生成森林。`,
        state(),
      );
    } else {
      t.edgeVis[e.id] = "reject";
      t.nodeVis[e.u] = "visited";
      t.nodeVis[e.v] = "visited";
      t.snap(
        `丢掉 ${e.u}-${e.v}`,
        `${e.u} 与 ${e.v} 已经连通，这条边会成环，按算法扔掉。`,
        state(),
      );
    }
  }

  t.snap(
    "得到最小生成树",
    `已经有 n-1=3 条边，权和 ${weight}。归纳证明保证这些边被某棵最小生成树包含。`,
    state(),
  );

  return t.finish({
    id: "kruskal",
    title: "Kruskal 最小生成树",
    group: "生成树与拓扑",
    doc: "docs/graph/mst.md",
    summary: "边权升序，用并查集判断两端是否已连通；不连通才加入。",
    result: { weight: String(weight), edges: taken.join(",") },
  });
}

/** Prim：从 A 生长，每次把 rest 中 dis 最小的点并入，并用新点更新邻居。 */
export function primWalk(): Walk {
  const graph = makeGraph(false, IDS, { ...POS }, EDGES);
  const t = new Tape(graph);
  const dis: Record<string, number> = {};
  const pred: Record<string, string | null> = {};
  for (const id of IDS) {
    dis[id] = INF;
    pred[id] = null;
    t.nodeTag[id] = "∞";
  }
  const root = "A";
  dis[root] = 0;
  t.nodeTag[root] = "0";
  const rest = new Set(IDS);
  let result = 0;
  const taken: string[] = [];

  const state = () => [
    panel("rest", [[...rest].join(" ") || "∅"]),
    panel("dis", IDS.map((id) => `${id}: ${fmtNum(dis[id])}`)),
    panel("树边", [taken.join("，") || "∅", `权和 ${result}`]),
  ];

  t.nodeVis[root] = "source";
  t.snap(
    "从 A 开始",
    "Prim 加点而不是加边。任选根 A，dis(A)=0，其余为 +∞，rest 一开始是全体结点。",
    state(),
  );

  while (rest.size) {
    let cur = "";
    let best = INF + 1;
    for (const id of IDS) {
      if (rest.has(id) && dis[id] < best) {
        best = dis[id];
        cur = id;
      }
    }
    rest.delete(cur);
    result += dis[cur] >= INF ? 0 : dis[cur];
    t.nodeVis[cur] = cur === root ? "source" : "settled";
    if (pred[cur]) {
      const e = t.edge(pred[cur]!, cur);
      if (e) {
        t.edgeVis[e.id] = "tree";
        taken.push(undirectedKey(pred[cur]!, cur));
      }
    }
    t.snap(
      `选中 ${cur}`,
      cur === root
        ? "根的 dis 是 0，result 先加上 0。它不对应一条树边。"
        : `rest 中 dis 最小的是 ${cur}，result 加上 dis(${cur})=${dis[cur]}。连接它的边进入最小生成树。`,
      state(),
    );
    for (const e of t.out(cur)) {
      const v = t.other(e, cur);
      const w = e.w ?? 0;
      if (!rest.has(v)) continue;
      if (w < dis[v]) {
        dis[v] = w;
        pred[v] = cur;
        t.nodeTag[v] = String(w);
        t.edgeVis[e.id] = "relax";
        t.nodeVis[v] = "queued";
        t.snap(
          `用 ${cur} 更新 ${v}`,
          `dis(${v})=min(dis(${v}), g(${cur},${v}))=${w}。这是 ${v} 连向当前树的最轻边，还不是最终树边。`,
          state(),
        );
      }
    }
  }

  return t.finish({
    id: "prim",
    title: "Prim 最小生成树",
    group: "生成树与拓扑",
    doc: "docs/graph/mst.md",
    summary: "从 A 生长。每次把 rest 里 dis 最小的点并入，并用它更新还在 rest 中的邻居。",
    result: { weight: String(result), edges: taken.join(",") },
  });
}
