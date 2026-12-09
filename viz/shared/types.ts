export type Role =
  | "idle"
  | "compare"
  | "swap"
  | "sorted"
  | "pivot"
  | "key"
  | "write"
  | "active"
  | "range"
  | "found"
  | "dead"
  | "wall"
  | "start"
  | "goal"
  | "queue"
  | "visited"
  | "current"
  | "path"
  | "prune"
  | "open"
  | "closed"
  | "collision"
  | "take"
  | "skip"
  | "credit";

export interface PointerMark {
  name: string;
  /** Index into `values`, 0-based even when the algorithm is 1-based. */
  index: number;
}

export interface ArrayStep {
  title: string;
  caption: string;
  values: number[];
  roles: Role[];
  /** Added to the displayed subscript. 1 matches the wiki pseudocode. */
  indexBase?: number;
  pointers?: PointerMark[];
  note?: string;
}

export interface Cell {
  text: string;
  role: Role;
}

export interface Row {
  label: string;
  cells: Cell[];
}

export interface RowsStep {
  title: string;
  caption: string;
  rows: Row[];
  bars?: {value: number; role: Role; label?: string}[];
  note?: string;
}

export interface GridCell {
  text?: string;
  role: Role;
}

export interface SideList {
  label: string;
  items: string[];
}

export interface GridStep {
  title: string;
  caption: string;
  grid: GridCell[][];
  side?: SideList[];
  note?: string;
}

export interface TreeNode {
  id: string;
  label: string;
  role: Role;
  children: string[];
}

export interface TreeStep {
  title: string;
  caption: string;
  nodes: TreeNode[];
  root: string;
  note?: string;
}
