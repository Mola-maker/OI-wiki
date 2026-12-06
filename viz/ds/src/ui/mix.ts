import type { VizEdge, VizNode, VizStep } from '../types';

export type DrawnNode = VizNode & { opacity: number };
export type DrawnEdge = VizEdge & { opacity: number };

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function mixNodes(prev: VizNode[] | undefined, next: VizNode[], t: number): DrawnNode[] {
  const before = new Map((prev ?? []).map((node) => [node.id, node]));
  const after = new Map(next.map((node) => [node.id, node]));
  const ids = new Set<string>([...before.keys(), ...after.keys()]);
  const drawn: DrawnNode[] = [];
  for (const id of ids) {
    const a = before.get(id);
    const b = after.get(id);
    if (a && b) {
      const useNext = t >= 0.5;
      drawn.push({
        ...(useNext ? b : a),
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t),
        z: lerp(a.z ?? 0, b.z ?? 0, t),
        opacity: 1,
      });
    } else if (b) {
      drawn.push({ ...b, opacity: t });
    } else if (a && t < 1) {
      drawn.push({ ...a, opacity: 1 - t });
    }
  }
  return drawn;
}

export function mixEdges(prev: VizEdge[] | undefined, next: VizEdge[], t: number): DrawnEdge[] {
  const key = (edge: VizEdge) => `${edge.from}->${edge.to}`;
  const before = new Map((prev ?? []).map((edge) => [key(edge), edge]));
  const after = new Map(next.map((edge) => [key(edge), edge]));
  const ids = new Set<string>([...before.keys(), ...after.keys()]);
  const drawn: DrawnEdge[] = [];
  for (const id of ids) {
    const a = before.get(id);
    const b = after.get(id);
    if (a && b) drawn.push({ ...b, opacity: 1 });
    else if (b) drawn.push({ ...b, opacity: t });
    else if (a && t < 1) drawn.push({ ...a, opacity: 1 - t });
  }
  return drawn.filter((edge) => edge.opacity > 0.04);
}

export function settle(step: VizStep, local: number): number {
  if (step.move <= 0) return 1;
  const raw = Math.min(1, Math.max(0, local / step.move));
  return raw * raw * (3 - 2 * raw);
}
