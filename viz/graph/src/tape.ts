import type { EdgeVis, GEdge, Graph, NodeId, NodeVis, Panel, Step, Walk } from "./types";

export class Tape {
  nodeVis: Record<NodeId, NodeVis> = {};
  nodeTag: Record<NodeId, string> = {};
  edgeVis: Record<string, EdgeVis> = {};
  edgeTag: Record<string, string> = {};
  comp: Record<NodeId, number> = {};
  readonly steps: Step[] = [];

  constructor(readonly graph: Graph) {
    for (const n of graph.nodes) {
      this.nodeVis[n.id] = "idle";
      this.nodeTag[n.id] = "";
      this.comp[n.id] = 0;
    }
    for (const e of graph.edges) {
      this.edgeVis[e.id] = "idle";
      this.edgeTag[e.id] = e.w === undefined ? "" : String(e.w);
    }
  }

  snap(title: string, narration: string, panels: Panel[] = []): void {
    this.steps.push({
      title,
      narration,
      nodeVis: { ...this.nodeVis },
      nodeTag: { ...this.nodeTag },
      edgeVis: { ...this.edgeVis },
      edgeTag: { ...this.edgeTag },
      comp: { ...this.comp },
      panels: panels.map((p) => ({ title: p.title, lines: [...p.lines] })),
    });
  }

  edge(u: NodeId, v: NodeId): GEdge | undefined {
    return this.graph.edges.find(
      (e) =>
        (e.u === u && e.v === v) ||
        (!this.graph.directed && e.u === v && e.v === u),
    );
  }

  /** 邻接边，顺序与建图时的边表一致。无向图每条边只出现一次。 */
  out(u: NodeId): GEdge[] {
    if (this.graph.directed) return this.graph.edges.filter((e) => e.u === u);
    return this.graph.edges.filter((e) => e.u === u || e.v === u);
  }

  other(e: GEdge, u: NodeId): NodeId {
    return e.u === u ? e.v : e.u;
  }

  finish(meta: Omit<Walk, "graph" | "steps">): Walk {
    return { ...meta, graph: this.graph, steps: this.steps };
  }
}

export function makeGraph(
  directed: boolean,
  ids: NodeId[],
  pos: Record<NodeId, readonly number[]>,
  raw: Array<[NodeId, NodeId, number?]>,
): Graph {
  return {
    directed,
    nodes: ids.map((id) => ({ id })),
    pos,
    edges: raw.map(([u, v, w], i) => ({
      id: `e${i}`,
      u,
      v,
      w,
    })),
  };
}

export function panel(title: string, lines: string[]): Panel {
  return { title, lines };
}
