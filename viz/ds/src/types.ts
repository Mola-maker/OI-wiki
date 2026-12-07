export const FPS = 30;
export const WIDTH = 1280;
export const HEIGHT = 720;

export type Role =
  | 'normal'
  | 'focus'
  | 'accept'
  | 'reject'
  | 'dim'
  | 'tag'
  | 'result'
  | 'pointer'
  | 'new'
  | 'stale';

export type Shape = 'cell' | 'node' | 'bar' | 'pin';

export type VizNode = {
  id: string;
  x: number;
  y: number;
  z?: number;
  label: string;
  sub?: string;
  role?: Role;
  shape?: Shape;
  /** World-unit size of the mesh. Defaults depend on shape. */
  w?: number;
  h?: number;
  d?: number;
};

export type VizEdge = {
  from: string;
  to: string;
  role?: Role;
};

export type VizStep = {
  /** Total frames, including the motion prefix. */
  frames: number;
  /** Lerp from the previous step for this many frames. 0 cuts. */
  move: number;
  title: string;
  body: string;
  code?: string;
  nodes: VizNode[];
  edges: VizEdge[];
};

export type VizSpec = {
  id: string;
  /** Short name shown in the player. */
  title: string;
  /** Repo-relative markdown page this follows. */
  doc: string;
  /** Which section of that page the steps implement. */
  section: string;
  posterStep: number;
  steps: VizStep[];
};

const HOLD = 84;

export function step(
  partial: Omit<VizStep, 'frames' | 'move' | 'edges'> & {
    frames?: number;
    move?: number;
    edges?: VizEdge[];
  },
): VizStep {
  return {
    frames: partial.frames ?? HOLD,
    move: partial.move ?? 18,
    title: partial.title,
    body: partial.body,
    code: partial.code,
    nodes: partial.nodes,
    edges: partial.edges ?? [],
  };
}

export function durationOf(spec: VizSpec): number {
  return spec.steps.reduce((sum, item) => sum + item.frames, 0);
}

/** Frame index after the step's motion, so a still shows the settled pose. */
export function frameOfStep(spec: VizSpec, index: number): number {
  let frame = 0;
  for (let i = 0; i < index; i++) frame += spec.steps[i].frames;
  const current = spec.steps[index];
  return frame + Math.min(current.move + 6, current.frames - 1);
}
