import { makeGraph, panel, Tape } from "../tape";
import type { Walk } from "../types";

/** Kahn：队列维护入度为 0 的点，与文档中的 C++ 实现一致（FIFO）。 */
export function kahnWalk(): Walk {
  const ids = ["A", "B", "C", "D", "E"];
  const graph = makeGraph(true, ids, {
    A: [-2.2, -0.9],
    B: [-2.2, 0.95],
    C: [0.1, -0.9],
    D: [0.1, 0.95],
    E: [2.3, 0],
  }, [
    ["A", "C"],
    ["B", "C"],
    ["B", "D"],
    ["C", "E"],
    ["D", "E"],
  ]);
  const t = new Tape(graph);
  const indeg: Record<string, number> = {};
  for (const id of ids) indeg[id] = 0;
  for (const e of graph.edges) indeg[e.v] += 1;
  const q: string[] = [];
  for (const id of ids) {
    t.nodeTag[id] = `入度 ${indeg[id]}`;
    if (indeg[id] === 0) {
      q.push(id);
      t.nodeVis[id] = "queued";
    }
  }
  const L: string[] = [];

  const state = () => [
    panel("S 入度为 0", [q.join(" → ") || "（空）"]),
    panel("L", [L.join(" → ") || "（空）"]),
    panel("剩余入度", ids.map((id) => `${id}: ${indeg[id]}`)),
  ];

  t.snap(
    "收集入度为 0 的点",
    "Kahn 算法把所有入度为 0 的点放入 S。这里 S 用队列，按结点编号先 A 后 B，与页面上的 queue 实现一致。",
    state(),
  );

  while (q.length) {
    const u = q.shift()!;
    L.push(u);
    t.nodeVis[u] = "settled";
    t.snap(
      `取出 ${u} 放入 L`,
      `从 S 取出 ${u}，追加到拓扑序 L。然后删掉 ${u} 的所有出边。`,
      state(),
    );
    for (const e of t.out(u)) {
      indeg[e.v] -= 1;
      t.edgeVis[e.id] = "tree";
      t.nodeTag[e.v] = `入度 ${indeg[e.v]}`;
      if (indeg[e.v] === 0) {
        q.push(e.v);
        t.nodeVis[e.v] = "queued";
        t.snap(
          `${e.v} 入度为 0`,
          `删掉边 ${u}→${e.v} 之后，${e.v} 的入度变成 0，放入 S。`,
          state(),
        );
      } else {
        t.snap(
          `删掉 ${u}→${e.v}`,
          `${e.v} 的入度减到 ${indeg[e.v]}，还要等别的前驱。`,
          state(),
        );
      }
    }
  }

  const acyclic = L.length === ids.length;
  t.snap(
    acyclic ? "得到拓扑序" : "图中有环",
    acyclic
      ? `S 空了，而且 L 包含全部结点，说明没有环。拓扑序是 ${L.join(" → ")}。`
      : "S 已经空了，但还有点没进入 L，图里一定有环。",
    state(),
  );

  return t.finish({
    id: "kahn",
    title: "Kahn 拓扑排序",
    group: "生成树与拓扑",
    doc: "docs/graph/topo.md",
    summary: "用队列维护入度为 0 的点，删边后把新的 0 入度点入队。",
    result: { order: L.join(","), ok: acyclic ? "1" : "0" },
  });
}
