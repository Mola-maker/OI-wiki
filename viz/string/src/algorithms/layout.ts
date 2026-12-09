/**
 * 按父子关系把子树排开，同一层不再按插入顺序挤在一条线上。
 * viz/string/blender/build_structures.py 里的 layout_trie 与这里同一套间距。
 */
export function layoutTrie(nodes: { id: string; parent: string | null }[]): Record<string, { x: number; y: number; z: number }> {
  const children = new Map<string, string[]>();
  const ids = new Set(nodes.map((node) => node.id));
  let root = nodes[0]?.id ?? "0";
  for (const node of nodes) {
    if (node.parent === null || !ids.has(node.parent)) {
      root = node.id;
      continue;
    }
    const list = children.get(node.parent) ?? [];
    list.push(node.id);
    children.set(node.parent, list);
  }
  const depth = new Map<string, number>();
  const xOf = new Map<string, number>();
  const gap = 2.25;
  let cursor = 0;
  const walk = (id: string, level: number): void => {
    depth.set(id, level);
    const kids = children.get(id) ?? [];
    if (kids.length === 0) {
      xOf.set(id, cursor * gap);
      cursor += 1;
      return;
    }
    for (const kid of kids) {
      walk(kid, level + 1);
    }
    const first = xOf.get(kids[0]) ?? 0;
    const last = xOf.get(kids[kids.length - 1]) ?? first;
    xOf.set(id, (first + last) / 2);
  };
  if (nodes.length > 0) {
    walk(root, 0);
  }
  const placed = [...xOf.values()];
  const mid = placed.length === 0 ? 0 : (Math.min(...placed) + Math.max(...placed)) / 2;
  const pos: Record<string, { x: number; y: number; z: number }> = {};
  for (const node of nodes) {
    const level = depth.get(node.id) ?? 0;
    pos[node.id] = {
      x: (xOf.get(node.id) ?? 0) - mid,
      y: 2.2 - level * 1.62,
      z: 0,
    };
  }
  return pos;
}
