import { walkthroughs } from "./algorithms/index";

const ids = new Set<string>();
for (const walk of walkthroughs) {
  if (ids.has(walk.id)) {
    throw new Error(`构图 id 重复：${walk.id}`);
  }
  ids.add(walk.id);
  if (walk.steps.length === 0) {
    throw new Error(`${walk.id} 没有步骤`);
  }
  for (const step of walk.steps) {
    if (!step.title || !step.caption) {
      throw new Error(`${walk.id} 有空的标题或说明`);
    }
    if (step.table) {
      if (step.table.cells.length !== step.table.rowLabels.length) {
        throw new Error(`${walk.id} 表格行数不一致`);
      }
      for (const row of step.table.cells) {
        if (row.length !== step.table.colLabels.length) {
          throw new Error(`${walk.id} 表格列数不一致`);
        }
      }
    }
    if (step.graph) {
      const nodes = new Set(step.graph.nodes.map((node) => node.id));
      for (const edge of step.graph.edges) {
        if (!nodes.has(edge.from) || !nodes.has(edge.to)) {
          throw new Error(`${walk.id} 的边 ${edge.from}->${edge.to} 缺少端点`);
        }
      }
    }
  }
}

const total = walkthroughs.reduce((sum, walk) => sum + walk.steps.length, 0);
console.log(`viz/string ok: ${walkthroughs.length} compositions, ${total} steps`);
for (const walk of walkthroughs) {
  console.log(`  ${walk.id}\t${walk.steps.length}\t${walk.doc}`);
}
