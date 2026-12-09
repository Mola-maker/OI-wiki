import type { VizEdge, VizNode, VizStep } from '../types';

export type DrawnNode = VizNode & {
  opacity: number;
  /** 0 uses fromRole, 1 uses the step's role. Highlight eases after the move. */
  tone: number;
  fromRole?: VizNode['role'];
};
export type DrawnEdge = VizEdge & { opacity: number };

export function clocks(step: VizStep, local: number): { move: number; tone: number } {
  if (step.move <= 0) return { move: 1, tone: 1 };
  const raw = Math.min(1, Math.max(0, local / step.move));
  const move = 1 - (1 - raw) ** 3;
  const shifted = Math.min(1, Math.max(0, (raw - 0.22) / 0.78));
  const tone = shifted * shifted * (3 - 2 * shifted);
  return { move, tone };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function mixNodes(
  prev: VizNode[] | undefined,
  next: VizNode[],
  move: number,
  tone: number,
): DrawnNode[] {
  const before = new Map((prev ?? []).map((node) => [node.id, node]));
  const after = new Map(next.map((node) => [node.id, node]));
  const ids = new Set<string>([...before.keys(), ...after.keys()]);
  const drawn: DrawnNode[] = [];
  for (const id of ids) {
    const a = before.get(id);
    const b = after.get(id);
    if (a && b) {
      const shown = tone >= 1 ? b : a;
      drawn.push({
        ...shown,
        label: tone >= 0.5 ? b.label : a.label,
        sub: tone >= 0.5 ? b.sub : a.sub,
        x: lerp(a.x, b.x, move),
        y: lerp(a.y, b.y, move),
        z: lerp(a.z ?? 0, b.z ?? 0, move),
        w: lerp(a.w ?? b.w ?? 1, b.w ?? a.w ?? 1, move),
        h: lerp(a.h ?? b.h ?? 0.7, b.h ?? a.h ?? 0.7, move),
        opacity: 1,
        tone,
        fromRole: a.role,
        role: b.role,
      });
    } else if (b) {
      drawn.push({ ...b, opacity: move, tone: 1, fromRole: b.role });
    } else if (a && move < 1) {
      drawn.push({ ...a, opacity: 1 - move, tone: 1, fromRole: a.role });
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
  return clocks(step, local).move;
}
