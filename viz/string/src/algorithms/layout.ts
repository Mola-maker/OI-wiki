export function layoutByDepth(nodes: { id: string; depth: number }[]): Record<string, { x: number; y: number; z: number }> {
  const groups = new Map<number, string[]>();
  for (const node of nodes) {
    const list = groups.get(node.depth) ?? [];
    list.push(node.id);
    groups.set(node.depth, list);
  }
  const pos: Record<string, { x: number; y: number; z: number }> = {};
  for (const [depth, ids] of groups) {
    ids.forEach((id, index) => {
      pos[id] = {
        x: (index - (ids.length - 1) / 2) * 1.9,
        y: 2.2 - depth * 1.45,
        z: depth === 0 ? 0 : index % 2 === 0 ? 0.4 : -0.4,
      };
    });
  }
  return pos;
}
