import type { Role } from './types';

export const ROLE_COLOR: Record<Role, string> = {
  normal: '#4c8dff',
  focus: '#ffb020',
  accept: '#2fce8b',
  reject: '#ff5c7a',
  dim: '#3b4658',
  tag: '#c084fc',
  result: '#22d3ee',
  pointer: '#fb7185',
  new: '#f59e0b',
  stale: '#64748b',
};

export const BG = '#0b1220';
export const INK = '#f8fafc';
export const MUTED = '#cbd5e1';
export const FONT =
  '"WenQuanYi Micro Hei", "Noto Sans CJK SC", "Droid Sans Fallback", sans-serif';
export const MONO =
  '"WenQuanYi Micro Hei Mono", "Noto Sans Mono", ui-monospace, monospace';
