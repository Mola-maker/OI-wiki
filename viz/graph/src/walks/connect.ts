import { makeGraph, panel, Tape } from "../tape";
import type { Graph, Walk } from "../types";

interface TarjanOpts {
  title: string;
  id: string;
  summary: string;
  intro: string;
  want: "cut" | "bridge";
}

function runTarjan(graph: Graph, opts: TarjanOpts): Walk {
  const t = new Tape(graph);
  const ids = graph.nodes.map((n) => n.id);
  const dfn: Record<string, number> = {};
  const low: Record<string, number> = {};
  const parent: Record<string, string | null> = {};
  const cuts = new Set<string>();
  const bridges: string[] = [];
  let timer = 0;

  const tag = (u: string) => {
    t.nodeTag[u] = `${dfn[u]}/${low[u]}`;
  };
  const state = () => [
    panel(
      "dfn/low",
      ids.map((id) => `${id}: ${dfn[id] ? `${dfn[id]}/${low[id]}` : "-"}`),
    ),
    panel(opts.want === "cut" ? "割点" : "桥", [
      opts.want === "cut" ? [...cuts].join("、") || "还没有" : bridges.join("、") || "还没有",
    ]),
  ];

  const dfs = (u: string, fa: string | null): void => {
    dfn[u] = low[u] = ++timer;
    parent[u] = fa;
    t.nodeVis[u] = "active";
    tag(u);
    let children = 0;
    t.snap(
      `给 ${u} 打时间戳`,
      `dfn[${u}]=${dfn[u]}。low 先等于 dfn，表示目前只能回到自己。搜索时跳过父亲，父亲边不参与 low 的更新。`,
      state(),
    );
    for (const e of t.out(u)) {
      const v = t.other(e, u);
      if (v === fa) continue;
      if (!dfn[v]) {
        children += 1;
        t.edgeVis[e.id] = "tree";
        t.snap(
          `树边 ${u}-${v}`,
          `${v} 是 ${u} 的儿子。递归返回后，若 ${v} 回不到更上面，就要用 low[${v}] 判断割点或桥。`,
          state(),
        );
        dfs(v, u);
        low[u] = Math.min(low[u], low[v]);
        tag(u);
        t.nodeVis[u] = "active";
        const isRoot = fa === null;
        if (!isRoot && low[v] >= dfn[u]) cuts.add(u);
        if (low[v] > dfn[u]) bridges.push(`${u}-${v}`);
        if (opts.want === "cut" && !isRoot && low[v] >= dfn[u]) {
          t.nodeVis[u] = "cut";
          t.snap(
            `${u} 是割点`,
            `儿子 ${v} 满足 low[${v}]=${low[v]} ≥ dfn[${u}]=${dfn[u]}，${v} 的子树回不到 ${u} 的祖先，删掉 ${u} 会让连通分量变多。`,
            state(),
          );
        } else if (opts.want === "bridge" && low[v] > dfn[u]) {
          t.edgeVis[e.id] = "bridge";
          t.snap(
            `${u}-${v} 是桥`,
            `low[${v}]=${low[v]} > dfn[${u}]=${dfn[u]}。儿子既回不到祖先，也没有另一条路回到父亲，所以 ${u}-${v} 是桥。桥不需要给根单独开特例。`,
            state(),
          );
        } else {
          t.snap(
            `用 low[${v}] 更新 low[${u}]`,
            `low[${u}]=min(low[${u}], low[${v}])=${low[u]}。${opts.want === "cut" ? "还没有出现 low[儿子] ≥ dfn[自己]。" : "low[儿子] 并没有严格大于 dfn[自己]，这条树边不是桥。"}`,
            state(),
          );
        }
      } else {
        low[u] = Math.min(low[u], dfn[v]);
        tag(u);
        if (t.edgeVis[e.id] !== "tree") t.edgeVis[e.id] = "back";
        t.snap(
          `返祖边 ${u}-${v}`,
          `${v} 已经有时间戳，而且不是父亲。low[${u}]=min(low[${u}], dfn[${v}])=${low[u]}。`,
          state(),
        );
      }
    }
    if (fa === null) {
      if (children >= 2) {
        cuts.add(u);
        t.nodeVis[u] = "cut";
        t.snap(
          `根 ${u} 有 ${children} 个儿子`,
          "根要单独看：搜索树里至少两个儿子时，根才是割点。只有一个儿子的话，删掉根并不会把图拆开。",
          state(),
        );
      } else {
        t.snap(
          `根 ${u} 只有 ${children} 个儿子`,
          "从根只向下搜出一棵子树，根不是割点。",
          state(),
        );
      }
    }
    if (t.nodeVis[u] !== "cut") t.nodeVis[u] = "visited";
  };

  t.snap("开始 Tarjan", opts.intro, state());
  dfs(ids[0], null);

  if (opts.want === "cut") {
    for (const id of cuts) t.nodeVis[id] = "cut";
    t.snap(
      "割点确定",
      cuts.size
        ? `割点是 ${[...cuts].join("、")}。low 是不经过父亲能到达的最小时间戳。`
        : "没有割点。",
      state(),
    );
  } else {
    t.snap(
      "桥确定",
      bridges.length
        ? `无重边图上的桥是 ${bridges.join("、")}。删掉它，两个环就不再连通。`
        : "所有树边都能通过 low 回到祖先或父亲，这张图没有桥。",
      state(),
    );
  }

  const lowOut: Record<string, string> = {};
  for (const id of ids) lowOut[`low${id}`] = String(low[id]);
  return t.finish({
    id: opts.id,
    title: opts.title,
    group: "连通性",
    doc: "docs/graph/cut.md",
    summary: opts.summary,
    result: {
      ...lowOut,
      cuts: [...cuts].join(","),
      bridges: bridges.join(","),
    },
  });
}

/** 与 cut.md 示意图一致的无向图：只有割点 2，且 low[2]=1，low[5]=low[6]=3。 */
export function cutWalk(): Walk {
  const graph = makeGraph(false, ["1", "2", "3", "4", "5", "6"], {
    "1": [0, -2.15],
    "3": [1.7, -0.55],
    "4": [-1.7, -0.55],
    "2": [0, 0.55],
    "5": [1.7, 1.85],
    "6": [-1.7, 1.85],
  }, [
    ["1", "3"],
    ["1", "4"],
    ["3", "2"],
    ["2", "4"],
    ["2", "6"],
    ["2", "5"],
    ["6", "5"],
  ]);
  return runTarjan(graph, {
    id: "cut",
    title: "Tarjan 割点",
    summary: "按页面的无向图做 DFS。dfn/low 与示意图一致，只有 2 是割点。",
    intro:
      "这张图就是页面上的例子：割点只有 2。标记写成 dfn/low。邻接顺序按 1 先走 3，使时间戳与红色编号一致。",
    want: "cut",
  });
}

export function bridgeWalk(): Walk {
  const graph = makeGraph(false, ["1", "2", "3", "4", "5", "6"], {
    "1": [-2.5, -0.9],
    "2": [-3.3, 0.7],
    "3": [-1.5, 0.7],
    "4": [1.15, 0.15],
    "5": [2.45, -1],
    "6": [2.7, 1.15],
  }, [
    ["1", "2"],
    ["2", "3"],
    ["3", "1"],
    ["3", "4"],
    ["4", "5"],
    ["5", "6"],
    ["6", "4"],
  ]);
  return runTarjan(graph, {
    id: "bridge",
    title: "Tarjan 桥",
    summary: "无重边时把割点条件改成 low[v] > dfn[u]，树边 u-v 就是桥。",
    intro:
      "两个环用一条边连起来。割边的条件和割点只差一个等号：儿子的 low 必须严格大于父亲的 dfn。",
    want: "bridge",
  });
}
