import type { Role, VizEdge, VizNode } from './types';

export function row(
  items: {
    id: string;
    label: string;
    sub?: string;
    role?: Role;
    shape?: VizNode['shape'];
    w?: number;
    h?: number;
  }[],
  y: number,
  gap = 1.35,
): VizNode[] {
  const n = items.length;
  return items.map((item, index) => ({
    id: item.id,
    label: item.label,
    sub: item.sub,
    role: item.role ?? 'normal',
    shape: item.shape ?? 'cell',
    w: item.w,
    h: item.h,
    x: (index - (n - 1) / 2) * gap,
    y,
    z: 0,
  }));
}

export type Bin = {
  id: string;
  label: string;
  sub?: string;
  role?: Role;
  shape?: VizNode['shape'];
  left?: Bin | null;
  right?: Bin | null;
};

/** Inorder x, root toward +y. Edges point from parent to child. */
export function layoutBinary(
  root: Bin | null,
  gap = 1.85,
  level = 2.05,
): { nodes: VizNode[]; edges: VizEdge[] } {
  const nodes: VizNode[] = [];
  const edges: VizEdge[] = [];
  let cursor = 0;
  const walk = (node: Bin | null, depth: number) => {
    if (!node) return;
    walk(node.left ?? null, depth + 1);
    nodes.push({
      id: node.id,
      label: node.label,
      sub: node.sub,
      role: node.role ?? 'normal',
      shape: node.shape ?? 'node',
      x: cursor,
      y: -depth * level,
      z: 0,
    });
    cursor += gap;
    if (node.left) edges.push({ from: node.id, to: node.left.id });
    if (node.right) edges.push({ from: node.id, to: node.right.id });
    walk(node.right ?? null, depth + 1);
  };
  walk(root, 0);
  return { nodes, edges };
}

/** 1-based heap index in a complete binary tree. `n` is the live size. */
export function heapSlot(index: number, n: number): { x: number; y: number } {
  const depth = Math.floor(Math.log2(index));
  const height = Math.floor(Math.log2(Math.max(n, 1)));
  const count = 1 << depth;
  const offset = index - count;
  const spread = 1.45 * (1 << (height - depth));
  return {
    x: (offset - (count - 1) / 2) * spread,
    y: (height - depth) * 2.15 + 1.15,
  };
}

export function ringSlot(index: number, n: number, radius = 3.15): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index / n) * Math.PI * 2;
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
}
