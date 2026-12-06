import { makeGraph, panel, Tape } from "../tape";
import type { NodeId, Walk } from "../types";

/**
 * 文档里的 Hierholzer：先找一条回路，删掉这些边，再对回路上仍有剩余度数的点递归，把子回路嵌进去。
 */
export function hierholzerWalk(): Walk {
  const ids = ["A", "B", "C", "D", "E"];
  const graph = makeGraph(false, ids, {
    A: [0, 0],
    B: [-1.85, -1.15],
    C: [-1.85, 1.25],
    D: [1.85, -1.15],
    E: [1.85, 1.25],
  }, [
    ["A", "B"],
    ["B", "C"],
    ["C", "A"],
    ["A", "D"],
    ["D", "E"],
    ["E", "A"],
  ]);
  const t = new Tape(graph);
  const used = new Set<string>();

  const hasUnused = (u: string) => t.out(u).some((e) => !used.has(e.id));

  const state = (route: string) => [
    panel("当前回路", [route || "（还没有）"]),
    panel("剩余边", [String(graph.edges.length - used.size)]),
  ];

  t.snap(
    "从任意点 A 开始",
    "Hierholzer 先找一条回路，删掉它用过的边，再对回路上还有剩余边的点递归，把新回路嵌进当前回路。欧拉图上沿未使用的边一直走，不必回溯就能回到起点。",
    state(""),
  );

  const findCircle = (start: NodeId): NodeId[] => {
    const circle = [start];
    let u = start;
    t.nodeVis[u] = "active";
    for (let guard = 0; guard <= graph.edges.length; guard++) {
      const e = t.out(u).find((edge) => !used.has(edge.id));
      if (!e) break;
      const v = t.other(e, u);
      used.add(e.id);
      t.edgeVis[e.id] = "scan";
      t.nodeVis[v] = "queued";
      circle.push(v);
      t.snap(
        `走到 ${v}`,
        `从 ${u} 选一条还在图里的边到 ${v}，并立刻删掉它。`,
        state(circle.join(" → ")),
      );
      t.edgeVis[e.id] = "tree";
      t.nodeVis[u] = "visited";
      u = v;
      if (u === start) break;
    }
    t.nodeVis[start] = "source";
    if (circle.length > 1 && circle[circle.length - 1] === start) {
      t.snap(
        "找到一条回路",
        `从 ${start} 走回了 ${start}：${circle.join(" → ")}。这些边已经从原图删除。`,
        state(circle.join(" → ")),
      );
    }
    return circle;
  };

  const hier = (start: NodeId): NodeId[] => {
    const circle = findCircle(start);
    if (circle.length <= 1 || circle[circle.length - 1] !== start) return [start];
    const body = circle.slice(0, -1);
    const parts: NodeId[][] = [];
    for (const x of body) {
      if (hasUnused(x)) parts.push(hier(x));
      else parts.push([x]);
    }
    const flat = parts.flat();
    flat.push(flat[0]);
    for (const id of ids) t.nodeVis[id] = flat.includes(id) ? "settled" : "idle";
    t.nodeVis[flat[0]] = "source";
    t.snap(
      "把子回路嵌进去",
      `对回路上每个点，若还有剩余边就递归替换该点。嵌完之后是 ${flat.join(" → ")}。`,
      state(flat.join(" → ")),
    );
    return flat;
  };

  const tour = hier("A");
  for (const e of graph.edges) t.edgeVis[e.id] = "tree";
  t.snap(
    "得到欧拉回路",
    `所有点的剩余度数都是 0。回路 ${tour.join(" → ")} 经过每条边恰好一次。`,
    state(tour.join(" → ")),
  );

  return t.finish({
    id: "hierholzer",
    title: "Hierholzer 欧拉回路",
    group: "搜索",
    doc: "docs/graph/euler.md",
    summary: "先找回路并删边，再把仍有剩余边的点上的子回路嵌回当前回路。",
    result: { tour: tour.join(",") },
  });
}
