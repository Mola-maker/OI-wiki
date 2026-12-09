import type { Role } from './types';

export const ROLE_COLOR: Record<Role, string> = {
  normal: '#6ea2ff',
  focus: '#f0b429',
  accept: '#3cbe86',
  reject: '#ef6d7a',
  dim: '#314056',
  tag: '#b794f4',
  result: '#5fd0c8',
  pointer: '#f08aa4',
  new: '#f0a04a',
  stale: '#5d6d84',
};

/** Roles that should stay bright when the step is pointing at something. */
export const HOT_ROLES: ReadonlySet<Role> = new Set([
  'focus',
  'accept',
  'reject',
  'tag',
  'result',
  'pointer',
  'new',
]);

export const BG = '#0c121c';
export const INK = '#f4f7fb';
export const MUTED = '#b7c3d4';
export const ACCENT = '#8eb6ff';
export const FONT =
  '"WenQuanYi Micro Hei", "Noto Sans CJK SC", "Droid Sans Fallback", sans-serif';
export const MONO =
  '"WenQuanYi Micro Hei Mono", "Noto Sans Mono", ui-monospace, monospace';
