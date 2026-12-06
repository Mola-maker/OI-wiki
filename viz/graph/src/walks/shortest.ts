import { makeGraph, panel, Tape } from "../tape";
import { fmtNum, INF, type Walk } from "../types";

/** 文档 Dijkstra「过程」：朴素实现，维护 S / T，每次从 T 取 dis 最小的点再松弛出边。 */
export function dijkstraWalk(): Walk {
  const ids = ["S", "A", "B", "C"];
  const graph = makeGraph(true, ids, {
    S: [-2.2, 0],
    A: [0, -1.35],
    B: [0, 1.35],
    C: [2.3, 0],
  }, [
    ["S", "A", 2],
    ["S", "B", 6],
    ["A", "B", 3],
    ["A", "C", 7],
    ["B", "C", 1],
  ]);
  const t = new Tape(graph);
  const dis: Record<string, number> = {};
  const pred: Record<string, string | null> = {};
  for (const id of ids) {
    dis[id] = INF;
    pred[id] = null;
    t.nodeTag[id] = "∞";
  }
  dis.S = 0;
  t.nodeTag.S = "0";
  const S = new Set<string>();
  const T = new Set(ids);

  const state = () => [
    panel("S 已确定", [[...S].join(" ") || "∅"]),
    panel("T 未确定", [[...T].join(" ")]),
    panel("dis", ids.map((id) => `${id}: ${fmtNum(dis[id])}`)),
  ];

  t.nodeVis.S = "source";
  t.snap(
    "初始化",
    "非负权单源最短路。一开始所有点都在 T 中，dis(S)=0，其余为 +∞。",
    state(),
  );

  while (T.size) {
    let u = "";
    let best = INF + 1;
    for (const id of ids) {
      if (T.has(id) && dis[id] < best) {
        best = dis[id];
        u = id;
      }
    }
    T.delete(u);
    S.add(u);
    t.nodeVis[u] = u === "S" ? "source" : "settled";
    if (pred[u]) {
      const e = t.edge(pred[u]!, u);
      if (e) t.edgeVis[e.id] = "tree";
    }
    t.snap(
      `把 ${u} 移入 S`,
      `从 T 中取出 dis 最小的结点 ${u}（dis=${fmtNum(dis[u])}）。边权非负时，这个 dis 已经是真正的最短路，不会再被更新。`,
      state(),
    );
    for (const e of t.out(u)) {
      const v = e.v;
      const w = e.w ?? 0;
      const cand = dis[u] + w;
      if (dis[u] >= INF) continue;
      if (cand < dis[v]) {
        if (pred[v]) {
          const old = t.edge(pred[v]!, v);
          if (old && t.edgeVis[old.id] === "tree") t.edgeVis[old.id] = "reject";
        }
        dis[v] = cand;
        pred[v] = u;
        t.nodeTag[v] = fmtNum(cand);
        t.edgeVis[e.id] = "relax";
        t.nodeVis[v] = T.has(v) ? "queued" : t.nodeVis[v];
        t.snap(
          `松弛 ${u}→${v}`,
          `dis(${v})=min(dis(${v}), dis(${u})+w(${u},${v}))=${fmtNum(cand)}。用 S→…→${u}→${v} 更新了估计。`,
          state(),
        );
      } else {
        t.edgeVis[e.id] = t.edgeVis[e.id] === "tree" ? "tree" : "reject";
        t.snap(
          `${u}→${v} 不能更新`,
          `dis(${u})+w=${fmtNum(cand)} 并不比当前 dis(${v})=${fmtNum(dis[v])} 更小，不修改。`,
          state(),
        );
      }
    }
  }

  return t.finish({
    id: "dijkstra",
    title: "Dijkstra（朴素 S/T）",
    group: "最短路",
    doc: "docs/graph/shortest-path.md",
    summary: "按文档的集合说法：每次把 T 中 dis 最小的点移入 S，再松弛它的出边。",
    result: {
      S: "0",
      A: String(dis.A),
      B: String(dis.B),
      C: String(dis.C),
    },
  });
}

/** Bellman–Ford：按给定边序反复松弛，某一轮没有成功松弛就停止。 */
export function bellmanFordWalk(): Walk {
  const ids = ["s", "a", "b", "c"];
  const graph = makeGraph(true, ids, {
    s: [-2.2, 0.2],
    a: [0, 1.35],
    b: [0, -1.15],
    c: [2.3, 0.15],
  }, [
    ["b", "c", -6],
    ["a", "b", 3],
    ["s", "c", 10],
    ["s", "a", 2],
  ]);
  const t = new Tape(graph);
  const dis: Record<string, number> = {};
  for (const id of ids) {
    dis[id] = INF;
    t.nodeTag[id] = "∞";
  }
  dis.s = 0;
  t.nodeTag.s = "0";
  t.nodeVis.s = "source";
  const n = ids.length;
  let neg = false;

  const state = (round: string) => [
    panel("轮次", [round]),
    panel("dis", ids.map((id) => `${id}: ${fmtNum(dis[id])}`)),
  ];

  t.snap(
    "初始化",
    "Bellman–Ford 用松弛 dis(v)=min(dis(v), dis(u)+w(u,v))。dis(s)=0，其余为 +∞。边按固定顺序扫描；dis 仍为 +∞ 的点引出的边跳过。",
    state("尚未开始"),
  );

  let stopped = false;
  for (let i = 1; i <= n; i++) {
    let flag = false;
    t.nodeVis.s = "source";
    t.snap(
      `第 ${i} 轮`,
      i < n
        ? `第 ${i} 轮开始。最短路若存在，边数不超过 n-1，因此至多 n-1 轮就能得到最短路。`
        : "第 n 轮。若这一轮仍然能松弛，说明从 s 能抵达负环。",
      state(`i = ${i}`),
    );
    for (const e of graph.edges) {
      const w = e.w ?? 0;
      if (dis[e.u] >= INF) {
        if (i === 1) {
          t.edgeVis[e.id] = "reject";
          t.snap(
            `跳过 ${e.u}→${e.v}`,
            `dis(${e.u}) 仍是 +∞。文档指出 +∞ 加常数仍是 +∞，这条边不可能松弛成功。`,
            state(`i = ${i}`),
          );
        }
        continue;
      }
      const cand = dis[e.u] + w;
      if (dis[e.v] > cand) {
        dis[e.v] = cand;
        t.nodeTag[e.v] = fmtNum(cand);
        t.edgeVis[e.id] = "relax";
        t.nodeVis[e.v] = "queued";
        flag = true;
        t.snap(
          `松弛 ${e.u}→${e.v}`,
          `dis(${e.v}) 更新为 dis(${e.u})+w(${e.u},${e.v})=${fmtNum(dis[e.u])}+(${w})=${fmtNum(cand)}。`,
          state(`i = ${i}`),
        );
      }
    }
    if (!flag) {
      stopped = true;
      neg = false;
      t.snap(
        "没有成功的松弛",
        `第 ${i} 轮没有任何边松弛成功，算法停止。返回值表示从 s 出发遇不到负环。`,
        state(`i = ${i}，flag = false`),
      );
      break;
    }
  }
  if (!stopped) neg = true;

  for (const id of ids) t.nodeVis[id] = id === "s" ? "source" : "settled";
  return t.finish({
    id: "bellman-ford",
    title: "Bellman–Ford 松弛",
    group: "最短路",
    doc: "docs/graph/shortest-path.md",
    summary: "按边表反复松弛。本例有一条负权边、没有从 s 可达的负环，第 4 轮起不再更新。",
    result: {
      s: "0",
      a: String(dis.a),
      b: String(dis.b),
      c: String(dis.c),
      neg: neg ? "1" : "0",
    },
  });
}

/** Floyd：f[k][x][y] = min(f[k-1][x][y], f[k-1][x][k] + f[k-1][k][y])，演示时省略第一维。 */
export function floydWalk(): Walk {
  const ids = ["1", "2", "3"];
  const graph = makeGraph(true, ids, {
    "1": [-1.7, -1.15],
    "2": [1.7, -1.15],
    "3": [0, 1.45],
  }, [
    ["1", "2", 1],
    ["2", "3", 1],
    ["1", "3", 4],
    ["3", "1", 2],
  ]);
  const t = new Tape(graph);
  const index = new Map(ids.map((id, i) => [id, i]));
  const f = ids.map(() => ids.map(() => INF));
  for (let i = 0; i < ids.length; i++) f[i][i] = 0;
  for (const e of graph.edges) f[index.get(e.u)!][index.get(e.v)!] = e.w ?? 0;

  const matrix = () =>
    ids.map((x, i) => `${x}  ${f[i].map((v) => fmtNum(v).padStart(2, " ")).join(" ")}`);

  const hi = (k: string) => {
    for (const id of ids) t.nodeVis[id] = id === k ? "active" : "idle";
  };

  t.snap(
    "f[0] 初始",
    "f[0][x][y] 是直接边权；x=y 时为 0；没有边则为 +∞。之后 k 从 1 到 n，允许最短路经过编号不超过 k 的结点。",
    [panel("f  列 1 2 3", matrix())],
  );

  for (let k = 0; k < ids.length; k++) {
    hi(ids[k]);
    t.snap(
      `加入中间点 k=${ids[k]}`,
      `现在允许经过结点 ${ids[k]}。对所有点对检查 f[x][y] 与 f[x][${ids[k]}]+f[${ids[k]}][y] 谁更小。`,
      [panel("f  列 1 2 3", matrix())],
    );
    for (let x = 0; x < ids.length; x++) {
      for (let y = 0; y < ids.length; y++) {
        if (x === k || y === k || x === y) continue;
        const via =
          f[x][k] >= INF / 2 || f[k][y] >= INF / 2 ? INF : f[x][k] + f[k][y];
        if (via < f[x][y]) {
          const before = f[x][y];
          f[x][y] = via;
          t.nodeVis[ids[x]] = "queued";
          t.nodeVis[ids[y]] = "settled";
          t.nodeVis[ids[k]] = "active";
          const e1 = t.edge(ids[x], ids[k]);
          const e2 = t.edge(ids[k], ids[y]);
          const direct = t.edge(ids[x], ids[y]);
          if (e1) t.edgeVis[e1.id] = "relax";
          if (e2) t.edgeVis[e2.id] = "relax";
          if (direct) t.edgeVis[direct.id] = "reject";
          t.snap(
            `更新 ${ids[x]} → ${ids[y]}`,
            `f[${ids[x]}][${ids[y]}] 从 ${fmtNum(before)} 变成 min(原值, f[${ids[x]}][${ids[k]}]+f[${ids[k]}][${ids[y]}])=${fmtNum(via)}。`,
            [panel("f  列 1 2 3", matrix())],
          );
          for (const e of graph.edges) {
            if (t.edgeVis[e.id] === "relax" || t.edgeVis[e.id] === "reject") {
              t.edgeVis[e.id] = "idle";
            }
          }
        }
      }
    }
  }

  for (const id of ids) t.nodeVis[id] = "settled";
  t.snap(
    "f[n] 即全源最短路",
    "k 取遍所有结点之后，f[x][y] 就是 x 到 y 的最短路。本页也说明第一维可以省略，因为更新时用到的第 k 行、第 k 列不会在同一轮被改写。",
    [panel("f  列 1 2 3", matrix())],
  );

  return t.finish({
    id: "floyd",
    title: "Floyd 全源最短路",
    group: "最短路",
    doc: "docs/graph/shortest-path.md",
    summary: "按 k、x、y 三重循环做中间点松弛，只在数值变小时停下展示矩阵。",
    result: {
      "1,3": String(f[0][2]),
      "2,1": String(f[1][0]),
      "3,2": String(f[2][1]),
    },
  });
}
