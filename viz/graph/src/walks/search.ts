import { makeGraph, panel, Tape } from "../tape";
import type { NodeId, Walk } from "../types";

/** 文档 bfs.md：入队时标记 vis，并记录 d 与 p。 */
export function bfsWalk(): Walk {
  const ids = ["S", "A", "B", "C", "D", "E", "F"];
  const graph = makeGraph(false, ids, {
    S: [0, 0],
    A: [1.7, -1.15],
    B: [1.7, 1.15],
    C: [3.45, -1.7],
    D: [3.45, 0],
    E: [3.45, 1.7],
    F: [5.15, 0],
  }, [
    ["S", "A"],
    ["S", "B"],
    ["A", "C"],
    ["A", "D"],
    ["B", "D"],
    ["B", "E"],
    ["D", "F"],
  ]);
  const t = new Tape(graph);
  const dist: Record<string, number> = {};
  const parent: Record<string, string> = {};
  for (const id of ids) {
    dist[id] = Number.POSITIVE_INFINITY;
    t.nodeTag[id] = "d=∞";
  }
  const q: string[] = [];
  const vis = new Set<string>();
  const s = "S";
  dist[s] = 0;
  parent[s] = "-";
  vis.add(s);
  t.nodeVis[s] = "queued";
  t.nodeTag[s] = "d=0";
  q.push(s);

  const state = () => [
    panel("队列 Q", [q.join(" → ") || "（空）"]),
    panel(
      "d / p",
      ids.map((id) => {
        const d = dist[id] === Number.POSITIVE_INFINITY ? "∞" : String(dist[id]);
        return `${id}: d=${d}  p=${parent[id] ?? "-"}`;
      }),
    ),
  ];

  t.snap(
    "起点入队",
    "把起点 S 放入队列，并在入队时令 vis[S]=1、d[S]=0。文档里的 BFS 在入队时打标记，每个点至多入队一次。",
    state(),
  );

  while (q.length) {
    const u = q.shift()!;
    t.nodeVis[u] = "active";
    t.snap(
      `取出队首 ${u}`,
      `弹出队首 u=${u}。接着枚举与 ${u} 相邻、还没有 vis 标记的结点。`,
      state(),
    );
    for (const e of t.out(u)) {
      const v = t.other(e, u);
      if (!vis.has(v)) {
        vis.add(v);
        dist[v] = dist[u] + 1;
        parent[v] = u;
        t.nodeVis[v] = "queued";
        t.nodeTag[v] = `d=${dist[v]}`;
        t.edgeVis[e.id] = "tree";
        q.push(v);
        t.snap(
          `${v} 入队`,
          `沿边 (${u}, ${v}) 发现未访问点。令 vis[${v}]=1，d[${v}]=d[${u}]+1=${dist[v]}，p[${v}]=${u}，并把 ${v} 入队。这条边进入 BFS 树。`,
          state(),
        );
      } else if (t.edgeVis[e.id] !== "tree") {
        t.edgeVis[e.id] = "reject";
        t.snap(
          `${v} 已访问`,
          `${v} 已经有访问标记，跳过，不再入队。边 (${u}, ${v}) 不进入 BFS 树。`,
          state(),
        );
      }
    }
    t.nodeVis[u] = "visited";
  }

  let x = "F";
  const path = ["F"];
  while (parent[x] && parent[x] !== "-") {
    x = parent[x];
    path.push(x);
  }
  path.reverse();
  for (const id of path) t.nodeVis[id] = id === "S" ? "source" : "settled";
  t.snap(
    "用 p 还原到 F 的最短路",
    `队列空了，BFS 结束。沿 p 从 F 往回走到起点，得到 ${path.join(" → ")}，长度 d[F]=${dist.F}。无权图上这就是边数最少的路径。`,
    state(),
  );

  const distOut: Record<string, number> = {};
  for (const id of ids) distOut[id] = dist[id];
  return t.finish({
    id: "bfs",
    title: "BFS 宽度优先搜索",
    group: "搜索",
    doc: "docs/graph/bfs.md",
    summary: "队列实现：入队时标记 vis，记录最短边数 d 与前驱 p。",
    result: {
      dist: JSON.stringify(distOut),
      parentF: parent.F,
      path: path.join(","),
    },
  });
}

/** 文档 dfs.md「过程」一节的递归结构：先打标记，再递归未访问邻居。 */
export function dfsWalk(): Walk {
  const ids = ["A", "B", "C", "D", "E"];
  const graph = makeGraph(false, ids, {
    A: [0, -1.5],
    B: [-1.7, -0.2],
    C: [-1.7, 1.5],
    D: [0, 2.3],
    E: [1.8, -0.2],
  }, [
    ["A", "B"],
    ["A", "E"],
    ["B", "C"],
    ["C", "D"],
  ]);
  const t = new Tape(graph);
  const vis = new Set<string>();
  const stack: string[] = [];
  const entered: string[] = [];

  const state = () => [panel("递归栈", [stack.join(" → ") || "（空）"])];

  const dfs = (u: string): void => {
    vis.add(u);
    stack.push(u);
    entered.push(u);
    t.nodeVis[u] = "active";
    t.nodeTag[u] = "vis";
    t.snap(
      `进入 DFS(${u})`,
      `在 ${u} 上打访问标记，然后按邻接表顺序尝试更深的点。当前调用栈是 ${stack.join(" → ")}。`,
      state(),
    );
    for (const e of t.out(u)) {
      const v = t.other(e, u);
      if (!vis.has(v)) {
        t.edgeVis[e.id] = "tree";
        t.snap(
          `递归 DFS(${v})`,
          `${v} 还没有标记，沿边 (${u}, ${v}) 递归。这条边是 DFS 树边。`,
          state(),
        );
        dfs(v);
        t.nodeVis[u] = "active";
        t.snap(
          `回到 DFS(${u})`,
          `DFS(${v}) 返回。继续看 ${u} 剩下的邻居。`,
          state(),
        );
      } else if (t.edgeVis[e.id] !== "tree") {
        t.edgeVis[e.id] = "back";
        t.snap(
          `跳过已标记的 ${v}`,
          `${v} 已经打过访问标记，不再递归。这样每个点只访问一次。`,
          state(),
        );
      }
    }
    stack.pop();
    t.nodeVis[u] = "visited";
    t.snap(
      `离开 DFS(${u})`,
      `${u} 的邻居都处理完，这次递归返回。`,
      state(),
    );
  };

  t.snap(
    "从 A 开始",
    "下面按文档中的递归结构演示：先标记，再对未标记的邻点调用 DFS。邻接顺序是 A 的邻居 B 然后 E，所以会先一路走到 D。",
    state(),
  );
  dfs("A");

  return t.finish({
    id: "dfs",
    title: "DFS 深度优先搜索",
    group: "搜索",
    doc: "docs/graph/dfs.md",
    summary: "递归实现：打访问标记后向更深的未访问邻居递归，调用栈与递归对应。",
    result: { order: entered.join(",") },
  });
}

function colorWalk(ids: string[], pos: Record<string, [number, number]>, edges: Array<[string, string]>, id: string, title: string, summary: string): Walk {
  const graph = makeGraph(false, ids, pos, edges);
  const t = new Tape(graph);
  const color = new Map<string, number>();
  const adj = new Map<string, string[]>();
  for (const n of ids) adj.set(n, []);
  for (const e of graph.edges) {
    adj.get(e.u)!.push(e.v);
    adj.get(e.v)!.push(e.u);
  }

  let ok = true;
  const name = (c: number) => (c === 0 ? "红" : "蓝");
  const paint = (u: string) => {
    const c = color.get(u);
    if (c === undefined) {
      t.comp[u] = 0;
      t.nodeTag[u] = "";
      return;
    }
    t.comp[u] = c + 1;
    t.nodeTag[u] = name(c);
    t.nodeVis[u] = "visited";
  };

  const state = () => [
    panel(
      "颜色",
      ids.map((n) => `${n}: ${color.has(n) ? name(color.get(n)!) : "未染色"}`),
    ),
  ];

  t.snap(
    "准备染色",
    "二分图判定：逐个连通分量任选起点染一种颜色，再用 BFS 给邻居染相反色。若相邻点同色，就出现了奇环。",
    state(),
  );

  for (const s of ids) {
    if (color.has(s) || !ok) continue;
    color.set(s, 0);
    paint(s);
    t.nodeVis[s] = "source";
    const q = [s];
    t.snap(
      `新的连通分量，染 ${s}`,
      `${s} 还没染色，说明是新的连通分量。任选红色作为起点，并从这个点 BFS。`,
      state(),
    );
    while (q.length && ok) {
      const u = q.shift()!;
      t.nodeVis[u] = "active";
      t.snap(`检查 ${u} 的邻居`, `当前 ${u} 是${name(color.get(u)!)}。邻居要么染成相反色，要么核对颜色。`, state());
      for (const v of adj.get(u)!) {
        if (!color.has(v)) {
          color.set(v, color.get(u)! ^ 1);
          paint(v);
          t.nodeVis[v] = "queued";
          q.push(v);
          const e = t.edge(u, v)!;
          t.edgeVis[e.id] = "tree";
          t.snap(
            `给 ${v} 染${name(color.get(v)!)}`,
            `${v} 尚未染色，染成与 ${u} 相反的颜色，并入队。`,
            state(),
          );
        } else if (color.get(v) === color.get(u)) {
          ok = false;
          t.nodeVis[u] = "conflict";
          t.nodeVis[v] = "conflict";
          const e = t.edge(u, v)!;
          t.edgeVis[e.id] = "bridge";
          t.snap(
            "颜色冲突",
            `${u} 与 ${v} 相邻且颜色相同。文档指出这说明走回了一条奇环，图不是二分图，判定直接返回。`,
            state(),
          );
          break;
        } else {
          const e = t.edge(u, v)!;
          if (t.edgeVis[e.id] !== "tree") t.edgeVis[e.id] = "relax";
        }
      }
      if (ok && t.nodeVis[u] === "active") t.nodeVis[u] = "visited";
    }
  }

  if (ok) {
    for (const n of ids) paint(n);
    t.snap(
      "染色成功",
      "所有边的两端颜色都不同，因此这张图是二分图。两种颜色就是它的两个部分。",
      state(),
    );
  }

  return t.finish({
    id,
    title,
    group: "匹配与流",
    doc: "docs/graph/bi-graph.md",
    summary,
    result: { ok: ok ? "1" : "0" },
  });
}

export function bipartiteWalk(): Walk {
  return colorWalk(
    ["A", "B", "C", "D"],
    { A: [-1.3, -1.2], B: [1.3, -1.2], C: [1.3, 1.2], D: [-1.3, 1.2] },
    [
      ["A", "B"],
      ["B", "C"],
      ["C", "D"],
      ["D", "A"],
    ],
    "bipartite",
    "二分图染色判定",
    "对偶环做 BFS 2-染色。相邻点颜色不同，判定为二分图。",
  );
}

export function bipartiteOddWalk(): Walk {
  return colorWalk(
    ["A", "B", "C"],
    { A: [0, -1.35], B: [-1.45, 1], C: [1.45, 1] },
    [
      ["A", "B"],
      ["B", "C"],
      ["C", "A"],
    ],
    "bipartite-odd",
    "二分图判定：奇环冲突",
    "三角形上 BFS 染色会发现相邻同色，按文档直接判定不是二分图。",
  );
}

/** 文档 tree-diameter.md 与参考实现：两次 DFS，用深度取最远点。 */
export function diameterWalk(): Walk {
  const ids = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const graph = makeGraph(false, ids, {
    "9": [-3.15, 0.35],
    "6": [-2.1, 0.35],
    "5": [-1.05, 0.35],
    "1": [0, 0.35],
    "2": [1.05, 0.35],
    "3": [2.1, 0.35],
    "4": [3.15, 0.35],
    "7": [0, -1.05],
    "8": [0, -2.15],
  }, [
    ["1", "2"],
    ["1", "5"],
    ["1", "7"],
    ["2", "3"],
    ["3", "4"],
    ["5", "6"],
    ["6", "9"],
    ["7", "8"],
  ]);
  const t = new Tape(graph);
  const d: Record<string, number> = {};
  for (const id of ids) d[id] = 0;

  const tag = () => {
    for (const id of ids) t.nodeTag[id] = `d=${d[id]}`;
  };

  const run = (start: NodeId, pass: number): { node: NodeId; dist: number } => {
    for (const id of ids) {
      d[id] = 0;
      t.nodeVis[id] = "idle";
    }
    for (const e of graph.edges) t.edgeVis[e.id] = "idle";
    d[start] = 0;
    let best: NodeId = start;
    let bestD = 0;
    const parent: Record<string, string> = {};
    tag();
    t.nodeVis[start] = "source";
    t.snap(
      pass === 1 ? "第一次 DFS，从 1 出发" : `第二次 DFS，从 ${start} 出发`,
      pass === 1
        ? "参考实现从结点 1 开始。树上 DFS 跳过父亲，令 d[v]=d[u]+1，并记住 d 最大的点。页面证明任意起点走到的最远点都是直径的一端。"
        : `把 d[${start}] 清零，再做一次 DFS。这次走到的最远点就是直径的另一端。`,
      [panel("当前最远", [`${best}  d=${bestD}`])],
    );

    const dfs = (u: string, fa: string | null) => {
      t.nodeVis[u] = "active";
      tag();
      for (const e of t.out(u)) {
        const v = t.other(e, u);
        if (v === fa) continue;
        d[v] = d[u] + 1;
        parent[v] = u;
        t.edgeVis[e.id] = "tree";
        t.nodeVis[v] = "queued";
        tag();
        if (d[v] > bestD) {
          best = v;
          bestD = d[v];
        }
        t.snap(
          `走到 ${v}`,
          `d[${v}]=d[${u}]+1=${d[v]}。当前最远点是 ${best}，距离 ${bestD}。比较用的是严格大于，距离并列时保留先遇到的点。`,
          [panel("当前最远", [`${best}  d=${bestD}`]), panel("栈式前驱", [`${v} ← ${u}`])],
        );
        dfs(v, u);
        t.nodeVis[u] = "active";
      }
      t.nodeVis[u] = u === start ? "source" : "visited";
    };
    dfs(start, null);
    t.nodeVis[best] = "settled";
    t.snap(
      pass === 1 ? `第一次停在 ${best}` : `第二次停在 ${best}`,
      pass === 1
        ? `第一次 DFS 的最远点 z=${best}。按定理它是直径的一端。`
        : `从 z 再走一次，最远点是 ${best}，直径长度 d=${bestD}。`,
      [panel("端点", [`${best}  d=${bestD}`])],
    );
    if (pass === 2) {
      const path = [best];
      let x = best;
      while (parent[x]) {
        x = parent[x];
        path.push(x);
      }
      path.reverse();
      for (const e of graph.edges) t.edgeVis[e.id] = "idle";
      for (const id of ids) t.nodeVis[id] = "idle";
      for (let i = 0; i < path.length; i++) {
        t.nodeVis[path[i]] = i === 0 || i === path.length - 1 ? "source" : "settled";
        if (i > 0) {
          const e = t.edge(path[i - 1], path[i]);
          if (e) t.edgeVis[e.id] = "augment";
        }
      }
      tag();
      t.snap(
        "直径上的结点",
        `第二次 DFS 记录前驱，从 ${best} 往回走到 ${start}，直径是 ${path.join(" → ")}，长度为 ${bestD}。`,
        [panel("直径", [path.join(" → "), `长度 ${bestD}`])],
      );
    }
    return { node: best, dist: bestD };
  };

  const first = run("1", 1);
  const second = run(first.node, 2);
  return t.finish({
    id: "diameter",
    title: "树的直径：两次 DFS",
    group: "搜索",
    doc: "docs/graph/tree-diameter.md",
    summary: "与参考实现相同：从 1 做 DFS 取最远点 z，再从 z 做 DFS，第二次的深度就是直径。",
    result: { length: String(second.dist), ends: `${first.node},${second.node}` },
  });
}
