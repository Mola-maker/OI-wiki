export const FPS = 30;
export const HOLD = 18;
export const WIDTH = 1280;
export const HEIGHT = 720;

export function framesFor(stepCount: number, hold = HOLD): number {
  const steps = Math.max(1, stepCount);
  return steps * hold + Math.floor(hold / 2);
}

export function stepIndex(frame: number, stepCount: number, hold = HOLD): number {
  if (stepCount <= 1) return 0;
  return Math.min(stepCount - 1, Math.floor(frame / hold));
}
