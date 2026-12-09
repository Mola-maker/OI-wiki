import { WALKS } from "./catalog";
import type { Walk } from "./types";

let failed = 0;

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    failed += 1;
    console.error("FAIL", msg);
  }
}

function walk(id: string): Walk {
  const found = WALKS.find((w) => w.id === id);
  if (!found) throw new Error(id);
  return found;
}

for (const w of WALKS) {
  assert(w.steps.length >= 3, `${w.id} 步数过少：${w.steps.length}`);
  assert(new Set(WALKS.map((x) => x.id)).size === WALKS.length, "构图 id 重复");
  const ids = new Set(w.graph.nodes.map((n) => n.id));
  for (const e of w.graph.edges) {
    assert(ids.has(e.u) && ids.has(e.v), `${w.id} 边 ${e.id} 端点不存在`);
    assert(w.graph.pos[e.u] !== undefined && w.graph.pos[e.v] !== undefined, `${w.id} 缺少坐标`);
  }
  for (const step of w.steps) {
    assert(step.title.length > 0 && step.narration.length > 8, `${w.id} 有空步骤 ${step.title}`);
    for (const id of ids) {
      assert(step.nodeVis[id] !== undefined, `${w.id} 步骤「${step.title}」缺少点 ${id}`);
    }
  }
}

const bfs = walk("bfs");
const dist = JSON.parse(bfs.result.dist) as Record<string, number>;
assert(dist.S === 0 && dist.A === 1 && dist.B === 1 && dist.C === 2 && dist.D === 2 && dist.E === 2 && dist.F === 3, `bfs dist ${bfs.result.dist}`);
assert(bfs.result.path === "S,A,D,F", `bfs path ${bfs.result.path}`);

assert(walk("dfs").result.order === "A,B,C,D,E", `dfs ${walk("dfs").result.order}`);

const dia = walk("diameter");
assert(dia.result.length === "6", `diameter len ${dia.result.length}`);
assert(dia.result.ends === "4,9", `diameter ends ${dia.result.ends}`);

const dij = walk("dijkstra").result;
assert(dij.A === "2" && dij.B === "5" && dij.C === "6", `dijkstra ${JSON.stringify(dij)}`);

const bf = walk("bellman-ford").result;
assert(bf.a === "2" && bf.b === "5" && bf.c === "-1" && bf.neg === "0", `bf ${JSON.stringify(bf)}`);

const floyd = walk("floyd").result;
assert(floyd["1,3"] === "2" && floyd["2,1"] === "3" && floyd["3,2"] === "3", `floyd ${JSON.stringify(floyd)}`);

const kru = walk("kruskal").result;
const prim = walk("prim").result;
assert(kru.weight === "6" && prim.weight === "6", `mst ${kru.weight} ${prim.weight}`);
assert(kru.edges.split(",").sort().join(",") === prim.edges.split(",").sort().join(","), `mst edges ${kru.edges} vs ${prim.edges}`);

const topo = walk("kahn");
const order = topo.result.order.split(",");
const index = new Map(order.map((id, i) => [id, i]));
assert(order.length === topo.graph.nodes.length, "kahn 没排完");
for (const e of topo.graph.edges) {
  assert((index.get(e.u) ?? 99) < (index.get(e.v) ?? -1), `kahn 边 ${e.u}->${e.v} 违反拓扑序 ${topo.result.order}`);
}

assert(walk("tarjan").result.parts === "123|45|6", walk("tarjan").result.parts);
assert(walk("kosaraju").result.parts === walk("tarjan").result.parts, walk("kosaraju").result.parts);

const cut = walk("cut").result;
assert(cut.cuts === "2", `cuts ${cut.cuts}`);
assert(cut.low2 === "1" && cut.low5 === "3" && cut.low6 === "3", `low ${cut.low2} ${cut.low5} ${cut.low6}`);

assert(walk("bridge").result.bridges === "3-4", walk("bridge").result.bridges);

assert(walk("bipartite").result.ok === "1", "偶环应是二分图");
assert(walk("bipartite-odd").result.ok === "0", "三角形不应是二分图");

const kuhn = walk("kuhn");
assert(kuhn.result.size === "3", `kuhn size ${kuhn.result.size}`);
const used = new Set<string>();
for (const pair of kuhn.result.pairs.split(",")) {
  const [a, b] = pair.split("-");
  assert(!used.has(a) && !used.has(b), `kuhn 顶点重复 ${pair}`);
  used.add(a);
  used.add(b);
  assert(
    kuhn.graph.edges.some((e) => (e.u === a && e.v === b) || (e.u === b && e.v === a)),
    `kuhn 边不存在 ${pair}`,
  );
}

assert(walk("ford-fulkerson").result.flow === "2", walk("ford-fulkerson").result.flow);
assert(walk("ford-fulkerson").result.usedReverse === "1", `ff reverse ${walk("ford-fulkerson").result.usedReverse}`);
assert(walk("edmonds-karp").result.flow === "2", walk("edmonds-karp").result.flow);
assert(walk("edmonds-karp").result.usedReverse === "0", `ek reverse ${walk("edmonds-karp").result.usedReverse}`);

const euler = walk("hierholzer");
const tour = euler.result.tour.split(",");
assert(tour[0] === tour[tour.length - 1], `euler 不闭合 ${euler.result.tour}`);
assert(tour.length === euler.graph.edges.length + 1, `euler 长度 ${tour.length}`);
const seenEdge = new Set<string>();
for (let i = 0; i < tour.length - 1; i++) {
  const a = tour[i];
  const b = tour[i + 1];
  const edge = euler.graph.edges.find(
    (e) => (e.u === a && e.v === b) || (e.u === b && e.v === a),
  );
  assert(!!edge, `euler 缺少边 ${a}-${b}`);
  if (edge) {
    assert(!seenEdge.has(edge.id), `euler 边重复 ${edge.id}`);
    seenEdge.add(edge.id);
  }
}
assert(seenEdge.size === euler.graph.edges.length, "euler 没覆盖全部边");

if (failed) {
  console.error(`${failed} 项失败`);
  process.exit(1);
}
console.log(`通过 ${WALKS.length} 个构图`);
for (const w of WALKS) console.log(`  ${w.id.padEnd(18)} ${String(w.steps.length).padStart(3)} 步  ${w.title}`);
