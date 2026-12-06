import { layoutBinary, type Bin } from '../layout';
import { step, type VizSpec, type VizStep } from '../types';

/**
 * docs/ds/bst.md
 * Empty tree is a BST. Left subtree keys are smaller, right subtree keys are larger.
 * Insert walks left or right and updates size. Equal keys increment count.
 * Search does the same comparisons. Minimum is the end of the left chain.
 * Inorder is sorted.
 */

type BNode = {
  key: number;
  count: number;
  size: number;
  left: BNode | null;
  right: BNode | null;
};

function refresh(node: BNode) {
  node.size = node.count + (node.left?.size ?? 0) + (node.right?.size ?? 0);
}

function toBin(node: BNode | null, hot: number | null, role: 'focus' | 'accept' | 'result'): Bin | null {
  if (!node) return null;
  return {
    id: `k${node.key}`,
    label: String(node.key),
    sub: node.count > 1 ? `cnt=${node.count}` : `sz=${node.size}`,
    role: node.key === hot ? role : 'normal',
    left: toBin(node.left, hot, role),
    right: toBin(node.right, hot, role),
  };
}

export function bstInsert(values: number[]): BNode | null {
  let root: BNode | null = null;
  const insert = (node: BNode | null, value: number): BNode => {
    if (!node) return { key: value, count: 1, size: 1, left: null, right: null };
    if (value < node.key) node.left = insert(node.left, value);
    else if (value > node.key) node.right = insert(node.right, value);
    else node.count += 1;
    refresh(node);
    return node;
  };
  for (const value of values) root = insert(root, value);
  return root;
}

export function bstInorder(node: BNode | null, out: number[] = []): number[] {
  if (!node) return out;
  bstInorder(node.left, out);
  for (let i = 0; i < node.count; i++) out.push(node.key);
  bstInorder(node.right, out);
  return out;
}

export function bstSearchPath(node: BNode | null, target: number): number[] {
  const path: number[] = [];
  while (node) {
    path.push(node.key);
    if (node.key === target) break;
    node = target < node.key ? node.left : node.right;
  }
  return path;
}

function build() {
  const values = [5, 3, 8, 1, 4, 7];
  let root: BNode | null = null;
  const steps: VizStep[] = [];
  const shoot = (title: string, body: string, code: string, hot: number | null, role: 'focus' | 'accept' | 'result' = 'focus') => {
    const picture = layoutBinary(toBin(root, hot, role));
    steps.push(step({ title, body, code, nodes: picture.nodes, edges: picture.edges, frames: 84 }));
  };

  const insert = (node: BNode | null, value: number): BNode => {
    if (!node) {
      const born = { key: value, count: 1, size: 1, left: null, right: null };
      return born;
    }
    if (value < node.key) node.left = insert(node.left, value);
    else if (value > node.key) node.right = insert(node.right, value);
    else node.count += 1;
    refresh(node);
    return node;
  };

  for (const value of values) {
    root = insert(root, value);
    const side = value === 5 ? '空树，直接成为根' : value < 5 ? '比沿途结点小就进左子树' : '比沿途结点大就进右子树';
    shoot(`插入 ${value}`, `${side}．插完后每个祖先的 size 重新加上子树大小．`, 'insert(root, value)', value, 'new' as 'focus');
  }

  const path = bstSearchPath(root, 4);
  for (const key of path) {
    const nodeKey = key;
    shoot(
      `搜索走到 ${nodeKey}`,
      nodeKey === 4 ? '等于目标，找到了．' : nodeKey > 4 ? `${nodeKey} 比 4 大，去左子树．` : `${nodeKey} 比 4 小，去右子树．`,
      'target < key ? search(left) : search(right)',
      nodeKey,
      nodeKey === 4 ? 'accept' : 'focus',
    );
  }

  let cursor = root;
  const chain: number[] = [];
  while (cursor) {
    chain.push(cursor.key);
    cursor = cursor.left;
  }
  shoot(
    `最小值是 ${chain[chain.length - 1]}`,
    `最小值在左链尽头：${chain.join(' → ')}．最大值则沿右链走．`,
    'while (root->left) root = root->left;',
    chain[chain.length - 1],
    'result',
  );

  root = insert(root, 4);
  shoot('再次插入 4', '键已经存在，不新建结点，count 加 1．size 一并增加．', 'root->count++;', 4, 'accept');

  const order = bstInorder(root);
  shoot(
    '中序是有序的',
    `中序遍历得到 ${order.join('、')}．这是二叉搜索树的定义推出来的．`,
    'inorder(left); visit; inorder(right);',
    null,
    'focus',
  );
  return steps;
}

export const bstSpec: VizSpec = {
  id: 'DsBst',
  title: '二叉搜索树',
  doc: 'docs/ds/bst.md',
  section: '插入、搜索、最小值',
  posterStep: 5,
  steps: build(),
};
