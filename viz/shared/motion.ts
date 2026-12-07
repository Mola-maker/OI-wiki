import {Easing, interpolate} from "remotion";

/**
 * 0 at the first frame of a step, 1 after a short ease-out.
 * The step index itself does not move; only the picture settles.
 * No overshoot.
 */
export function settle(frame: number, index: number, hold: number): number {
  const local = frame - index * hold;
  return interpolate(local, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
}

export function stepProgress(frame: number, index: number, count: number, hold: number): number {
  if (count <= 1) return 1;
  const local = Math.min(hold, Math.max(0, frame - index * hold));
  return (index + local / hold) / count;
}
