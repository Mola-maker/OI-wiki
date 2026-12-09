import { panel, Tape } from "../tape";
import type { EdgeVis, GEdge, Graph, Walk } from "../types";

interface Net {
  graph: Graph;
  tape: Tape;
  cap: Map<string, number>;
  orig: Map<string, number>;
  rev: Map<string, string>;
  out: Map<string, string[]>;
  byId: Map<string, GEdge>;
}

function makeNet(): Net {
  const ids = ["s", "u", "v", "t"];
  const pos = {
    s: [-2.5, 0],
    u: [-0.35, -1.25],
    v: [0.7, 1.2],
    t: [2.55, 0],
  };
  const pairs: Array<[string, string, number]> = [
    ["s", "u", 1],
    ["s", "v", 1],
    ["u", "v", 1],
    ["u", "t", 1],
    ["v", "t", 1],
  ];
  const edges: GEdge[] = [];
  const cap = new Map<string, number>();
  const orig = new Map<string, number>();
  const rev = new Map<string, string>();
  const out = new Map<string, string[]>(ids.map((id) => [id, []]));
  const byId = new Map<string, GEdge>();
  let n = 0;
  for (const [u, v, c] of pairs) {
    const f: GEdge = { id: `e${n++}`, u, v };
    const r: GEdge = { id: `e${n++}`, u: v, v: u };
    edges.push(f, r);
    byId.set(f.id, f);
    byId.set(r.id, r);
    cap.set(f.id, c);
    cap.set(r.id, 0);
    orig.set(f.id, c);
    orig.set(r.id, 0);
    rev.set(f.id, r.id);
    rev.set(r.id, f.id);
    out.get(u)!.push(f.id);
    out.get(v)!.push(r.id);
  }
  const graph: Graph = {
    directed: true,
    nodes: ids.map((id) => ({ id })),
    edges,
    pos,
  };
  const tape = new Tape(graph);
  const net = { graph, tape, cap, orig, rev, out, byId };
  for (const e of edges) paint(net, e.id, "auto");
  return net;
}

function paint(net: Net, id: string, mode: EdgeVis | "auto"): void {
  const o = net.orig.get(id)!;
  const c = net.cap.get(id)!;
  const { tape } = net;
  if (o === 0) {
    tape.edgeTag[id] = c > 0 ? `退 ${c}` : "";
    tape.edgeVis[id] = c > 0 ? (mode === "auto" ? "reverse" : mode) : "hidden";
    return;
  }
  const flow = o - c;
  tape.edgeTag[id] = `${flow}/${o}`;
  if (mode !== "auto") tape.edgeVis[id] = mode;
  else if (c === 0) tape.edgeVis[id] = "saturated";
  else if (flow > 0) tape.edgeVis[id] = "relax";
  else tape.edgeVis[id] = "idle";
}

function repaint(net: Net): void {
  for (const e of net.graph.edges) paint(net, e.id, "auto");
}

function flowValue(net: Net): number {
  let f = 0;
  for (const id of net.out.get("s")!) {
    const o = net.orig.get(id)!;
    if (o > 0) f += o - net.cap.get(id)!;
  }
  return f;
}

/** DFS 选路的 Ford–Fulkerson。邻接顺序会先走 s→u→v→t，从而必须用反向边退流。 */
export function fordFulkersonWalk(): Walk {
  const net = makeNet();
  const { tape } = net;
  let usedReverse = 0;
  const seenNodes = () => {
    for (const n of net.graph.nodes) {
      if (n.id !== "s" && n.id !== "t") tape.nodeVis[n.id] = "idle";
    }
    tape.nodeVis.s = "source";
    tape.nodeVis.t = "settled";
  };

  tape.nodeVis.s = "source";
  tape.nodeVis.t = "settled";
  tape.snap(
    "残量网络",
    "每条原边旁写出流量/容量。反向边一开始剩余容量是 0，先不画出来。Ford–Fulkerson 在残量网络上找 s 到 t 的增广路。",
    [panel("流量", ["0"])],
  );

  const dfs = (u: string, seen: Set<string>): string[] | null => {
    if (u === "t") return [];
    seen.add(u);
    tape.nodeVis[u] = u === "s" ? "source" : "active";
    for (const id of net.out.get(u)!) {
      if (net.cap.get(id)! <= 0) continue;
      const v = net.byId.get(id)!.v;
      if (seen.has(v)) continue;
      paint(net, id, "scan");
      tape.nodeVis[v] = v === "t" ? "settled" : "queued";
      tape.snap(
        `残量边 ${u}→${v}`,
        net.orig.get(id) === 0
          ? `反向边 ${u}→${v} 的剩余容量是 ${net.cap.get(id)}。走它就是退流，用来撤销之前的增广。`
          : `残量网络上还有 ${u}→${v}，剩余容量 ${net.cap.get(id)}。DFS 继续向下找汇点。`,
        [panel("DFS", [`${u} → ${v}`]), panel("流量", [String(flowValue(net))])],
      );
      const rest = dfs(v, seen);
      if (rest) return [id, ...rest];
      paint(net, id, "auto");
    }
    return null;
  };

  for (let guard = 0; guard < 8; guard++) {
    seenNodes();
    repaint(net);
    tape.nodeVis.s = "source";
    tape.nodeVis.t = "settled";
    const path = dfs("s", new Set());
    if (!path) {
      const reach = reachable(net);
      for (const n of net.graph.nodes) {
        tape.nodeVis[n.id] = reach.has(n.id) ? "source" : "idle";
      }
      tape.snap(
        "没有增广路了",
        `残量网络上从 s 走不到 t，流量 ${flowValue(net)} 已经最大。s 能到达的点集 S={${[...reach].join(", ")}}，割的容量等于这个最大流。`,
        [panel("最大流", [String(flowValue(net))])],
      );
      break;
    }
    let delta = Infinity;
    for (const id of path) delta = Math.min(delta, net.cap.get(id)!);
    const reversed = path.some((id) => net.orig.get(id) === 0);
    if (reversed) usedReverse += 1;
    const text = path
      .map((id) => {
        const e = net.byId.get(id)!;
        return `${e.u}→${e.v}`;
      })
      .join(" → ");
    for (const id of path) paint(net, id, "augment");
    tape.snap(
      reversed ? "沿反向边增广" : "找到一条增广路",
      `增广路 ${text}，瓶颈 Δ=${delta}。每条边上加上 Δ，反向边退掉 Δ，也就是反向边的剩余容量增加 Δ。`,
      [panel("增广路", [text, `Δ = ${delta}`])],
    );
    for (const id of path) {
      net.cap.set(id, net.cap.get(id)! - delta);
      const r = net.rev.get(id)!;
      net.cap.set(r, net.cap.get(r)! + delta);
    }
    repaint(net);
    tape.snap(
      `流量变为 ${flowValue(net)}`,
      reversed
        ? "这次走了反向边，u→v 上先前的流量被抵消。两次增广叠在一起，等价于 s→u→t 和 s→v→t。"
        : "正向边的流量增加，反向边出现剩余容量。若后面的增广走了「笨」路，还可以靠它退流。",
      [panel("流量", [String(flowValue(net))])],
    );
  }

  return tape.finish({
    id: "ford-fulkerson",
    title: "Ford–Fulkerson（DFS 退流）",
    group: "匹配与流",
    doc: "docs/graph/flow/max-flow.md",
    summary: "DFS 先选 s→u→v→t，容量被占满；下一条增广路 s→v→u→t 用反向边把 u→v 上的流量退掉。",
    result: { flow: String(flowValue(net)), usedReverse: String(usedReverse) },
  });
}

function reachable(net: Net): Set<string> {
  const seen = new Set<string>(["s"]);
  const q = ["s"];
  while (q.length) {
    const u = q.shift()!;
    for (const id of net.out.get(u)!) {
      if (net.cap.get(id)! <= 0) continue;
      const v = net.byId.get(id)!.v;
      if (seen.has(v)) continue;
      seen.add(v);
      q.push(v);
    }
  }
  return seen;
}

/** Edmonds–Karp：在残量网络上用 BFS 找最短增广路。同一张图上不会用到反向边。 */
export function edmondsKarpWalk(): Walk {
  const net = makeNet();
  const { tape } = net;
  let usedReverse = 0;

  tape.nodeVis.s = "source";
  tape.nodeVis.t = "settled";
  tape.snap(
    "用 BFS 找最短增广路",
    "Edmonds–Karp 是 Ford–Fulkerson 的一种实现：每次在残量网络上从 s BFS 到 t，沿边数最少的增广路加流量。",
    [panel("流量", ["0"])],
  );

  for (let guard = 0; guard < 8; guard++) {
    repaint(net);
    for (const n of net.graph.nodes) {
      tape.nodeVis[n.id] = "idle";
      tape.nodeTag[n.id] = "";
    }
    tape.nodeVis.s = "source";
    tape.nodeVis.t = "idle";
    const dist: Record<string, number> = { s: 0 };
    const parent = new Map<string, string>();
    const q = ["s"];
    const seen = new Set(["s"]);
    let found = false;
    tape.nodeTag.s = "d=0";
    tape.snap(
      "从 s 开始 BFS",
      "只沿剩余容量大于 0 的边扩展。队列保证先到达的点距离更小。",
      [panel("队列", ["s"]), panel("流量", [String(flowValue(net))])],
    );
    while (q.length) {
      const u = q.shift()!;
      tape.nodeVis[u] = u === "s" ? "source" : "active";
      for (const id of net.out.get(u)!) {
        if (net.cap.get(id)! <= 0) continue;
        const v = net.byId.get(id)!.v;
        if (seen.has(v)) continue;
        seen.add(v);
        parent.set(v, id);
        dist[v] = dist[u] + 1;
        tape.nodeTag[v] = `d=${dist[v]}`;
        tape.nodeVis[v] = "queued";
        q.push(v);
        paint(net, id, "scan");
        tape.snap(
          `BFS 到达 ${v}`,
          `经过 ${u}→${v}，d(${v})=${dist[v]}。`,
          [panel("队列", [q.join(" → ")]), panel("d", Object.entries(dist).map(([k, val]) => `${k}:${val}`))],
        );
        if (v === "t") {
          found = true;
          break;
        }
      }
      if (found) break;
      tape.nodeVis[u] = u === "s" ? "source" : "visited";
    }
    if (!found) {
      const reach = reachable(net);
      for (const n of net.graph.nodes) {
        tape.nodeVis[n.id] = reach.has(n.id) ? "source" : "idle";
      }
      tape.snap(
        "BFS 到不了 t",
        `残量网络里没有 s-t 路径，最大流是 ${flowValue(net)}。S={${[...reach].join(", ")}} 与其余点构成最小割。`,
        [panel("最大流", [String(flowValue(net))])],
      );
      break;
    }
    const path: string[] = [];
    let x = "t";
    while (x !== "s") {
      const id = parent.get(x)!;
      path.push(id);
      x = net.byId.get(id)!.u;
    }
    path.reverse();
    let delta = Infinity;
    for (const id of path) delta = Math.min(delta, net.cap.get(id)!);
    if (path.some((id) => net.orig.get(id) === 0)) usedReverse += 1;
    const text = path
      .map((id) => {
        const e = net.byId.get(id)!;
        return `${e.u}→${e.v}`;
      })
      .join(" → ");
    for (const id of path) paint(net, id, "augment");
    tape.snap(
      "最短增广路",
      `BFS 得到 ${text}，长度 ${path.length}，瓶颈 Δ=${delta}。同一张图上这条最短路不会先走 s→u→v→t。`,
      [panel("增广路", [text, `Δ = ${delta}`])],
    );
    for (const id of path) {
      net.cap.set(id, net.cap.get(id)! - delta);
      const r = net.rev.get(id)!;
      net.cap.set(r, net.cap.get(r)! + delta);
    }
    repaint(net);
    tape.snap(
      `流量变为 ${flowValue(net)}`,
      "加上 Δ 之后残量网络变了，下一轮重新 BFS。",
      [panel("流量", [String(flowValue(net))])],
    );
  }

  return tape.finish({
    id: "edmonds-karp",
    title: "Edmonds–Karp",
    group: "匹配与流",
    doc: "docs/graph/flow/max-flow.md",
    summary: "同一网络上用 BFS 选最短增广路。先走 s→u→t 与 s→v→t，不必退流。",
    result: { flow: String(flowValue(net)), usedReverse: String(usedReverse) },
  });
}
