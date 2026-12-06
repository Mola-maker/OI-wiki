import type {ArrayStep, PointerMark, Role, TreeNode, TreeStep} from "./types";

export function fill(n: number, role: Role = "idle"): Role[] {
  return Array.from({length: n}, () => role);
}

export function paint(n: number, marks: Array<[number, Role]>, base?: Role[]): Role[] {
  const roles = base ? base.slice() : fill(n);
  for (const [index, role] of marks) {
    if (index >= 0 && index < roles.length) roles[index] = role;
  }
  return roles;
}

export function pushArray(
  steps: ArrayStep[],
  values: number[],
  title: string,
  caption: string,
  roles: Role[],
  extra?: {indexBase?: number; pointers?: PointerMark[]; note?: string},
): void {
  steps.push({
    title,
    caption,
    values: values.slice(),
    roles: roles.slice(),
    indexBase: extra?.indexBase ?? 0,
    pointers: extra?.pointers,
    note: extra?.note,
  });
}

export function cloneTree(nodes: TreeNode[]): TreeNode[] {
  return nodes.map((node) => ({...node, children: node.children.slice()}));
}

export function pushTree(
  steps: TreeStep[],
  nodes: TreeNode[],
  root: string,
  title: string,
  caption: string,
  note?: string,
): void {
  steps.push({title, caption, nodes: cloneTree(nodes), root, note});
}

export function sortedCopy(values: number[]): number[] {
  return values.slice().sort((a, b) => a - b);
}

export function isSorted(values: number[]): boolean {
  for (let i = 1; i < values.length; i++) {
    if (values[i - 1] > values[i]) return false;
  }
  return true;
}
