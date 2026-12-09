import type { Walk } from "./types";
import { bridgeWalk, cutWalk } from "./walks/connect";
import { hierholzerWalk } from "./walks/euler";
import { edmondsKarpWalk, fordFulkersonWalk } from "./walks/flow";
import { kuhnWalk } from "./walks/match";
import { kruskalWalk, primWalk } from "./walks/mst";
import { kosarajuWalk, tarjanWalk } from "./walks/scc";
import {
  bfsWalk,
  bipartiteOddWalk,
  bipartiteWalk,
  dfsWalk,
  diameterWalk,
} from "./walks/search";
import { bellmanFordWalk, dijkstraWalk, floydWalk } from "./walks/shortest";
import { kahnWalk } from "./walks/topo";

export const WALKS: Walk[] = [
  bfsWalk(),
  dfsWalk(),
  diameterWalk(),
  dijkstraWalk(),
  bellmanFordWalk(),
  floydWalk(),
  kruskalWalk(),
  primWalk(),
  kahnWalk(),
  tarjanWalk(),
  kosarajuWalk(),
  cutWalk(),
  bridgeWalk(),
  bipartiteWalk(),
  bipartiteOddWalk(),
  kuhnWalk(),
  fordFulkersonWalk(),
  edmondsKarpWalk(),
  hierholzerWalk(),
];

const byId = new Map(WALKS.map((w) => [w.id, w]));

export function walkById(id: string): Walk {
  const walk = byId.get(id);
  if (!walk) throw new Error(`未知构图：${id}`);
  return walk;
}
