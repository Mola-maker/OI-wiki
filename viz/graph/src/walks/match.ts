import { makeGraph, panel, Tape } from "../tape";
import type { Walk } from "../types";

/**
 * Kuhn：只从左部找增广路。
 * 非匹配边走向右部，匹配边走回左部；DFS 找到自由右部点后沿路翻转匹配。
 */
export function kuhnWalk(): Walk {
  const left = ["a", "b", "c"];
  const right = ["x", "y", "z"];
  const ids = [...left, ...right];
  const graph = makeGraph(false, ids, {
    a: [-1.8, -1.3],
    b: [-1.8, 0],
    c: [-1.8, 1.3],
    x: [1.8, -1.3],
    y: [1.8, 0],
    z: [1.8, 1.3],
  }, [
    ["a", "x"],
    ["a", "y"],
    ["b", "x"],
    ["c", "y"],
    ["c", "z"],
  ]);
  const t = new Tape(graph);
  const adj: Record<string, string[]> = { a: ["x", "y"], b: ["x"], c: ["y", "z"] };
  const matchR: Record<string, string | null> = { x: null, y: null, z: null };
  const matchL: Record<string, string | null> = { a: null, b: null, c: null };

  const paintMatch = () => {
    for (const e of graph.edges) {
      const matched =
        matchR[e.v] === e.u || matchR[e.u] === e.v;
      t.edgeVis[e.id] = matched ? "match" : "idle";
    }
    for (const id of left) t.nodeVis[id] = matchL[id] ? "matched" : "idle";
    for (const id of right) t.nodeVis[id] = matchR[id] ? "matched" : "idle";
  };

  const pairs = () =>
    right
      .filter((y) => matchR[y])
      .map((y) => `${matchR[y]}-${y}`)
      .sort();

  const state = (extra: string[] = []) => [
    panel("当前匹配", [pairs().join("，") || "∅"]),
    panel("这一次", extra.length ? extra : ["—"]),
  ];

  paintMatch();
  t.snap(
    "匹配为空",
    "从每个未匹配的左部点出发找增广路。非匹配边指向右部，匹配边指回左部。找到自由的右部点后，沿路翻转匹配。",
    state(),
  );

  const dfs = (x: string, vis: Set<string>, path: string[]): boolean => {
    t.nodeVis[x] = "active";
    t.snap(
      `从左部点 ${x} 尝试`,
      `沿非匹配边走向右部。访问标记只打在右部，避免同一轮里重复进入。`,
      state(path.length ? [path.join(" → ")] : ["刚出发"]),
    );
    for (const y of adj[x]) {
      if (vis.has(y)) continue;
      vis.add(y);
      t.nodeVis[y] = "queued";
      const e = t.edge(x, y)!;
      t.edgeVis[e.id] = "scan";
      path.push(`${x}→${y}`);
      t.snap(
        `看右部点 ${y}`,
        matchR[y]
          ? `${y} 已经匹配给 ${matchR[y]}。试着从 ${matchR[y]} 再找一条交错路，把 ${y} 让出来。`
          : `${y} 是自由的右部点，增广路在这里结束。`,
        state([...path]),
      );
      if (matchR[y] === null || dfs(matchR[y]!, vis, path)) {
        const prev = matchR[y];
        if (prev) matchL[prev] = null;
        matchR[y] = x;
        matchL[x] = y;
        paintMatch();
        t.edgeVis[e.id] = "match";
        t.nodeVis[x] = "matched";
        t.nodeVis[y] = "matched";
        t.snap(
          `翻转 ${x}-${y}`,
          prev
            ? `增广成功。${y} 改配给 ${x}，原来的 ${prev} 会在递归返回时配到新的右部点。`
            : `把自由点 ${y} 配给 ${x}。匹配数增加 1。`,
          state(pairs()),
        );
        path.pop();
        return true;
      }
      path.pop();
      t.edgeVis[e.id] = matchR[y] === x ? "match" : "idle";
    }
    t.nodeVis[x] = matchL[x] ? "matched" : "idle";
    return false;
  };

  for (const x of left) {
    if (matchL[x]) continue;
    paintMatch();
    t.snap(
      `枚举左部点 ${x}`,
      "每个左部点最多作为起点尝试一次。这一轮的右部访问标记是新的。",
      state(),
    );
    dfs(x, new Set(), []);
    paintMatch();
  }

  t.snap(
    "最大匹配",
    `没有新的增广路了。由 Berge 引理，当前匹配是最大匹配，大小为 ${pairs().length}：${pairs().join("，")}。`,
    state(pairs()),
  );

  return t.finish({
    id: "kuhn",
    title: "Kuhn 二分图最大匹配",
    group: "匹配与流",
    doc: "docs/graph/graph-matching/bigraph-match.md",
    summary: "依次从左部点 DFS 找增广路，沿交错路翻转匹配。",
    result: { size: String(pairs().length), pairs: pairs().join(",") },
  });
}
