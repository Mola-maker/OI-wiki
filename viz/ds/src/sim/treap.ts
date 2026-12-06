import { layoutBinary, type Bin } from '../layout';
import { step, type VizSpec } from '../types';

/**
 * docs/ds/treap.md
 * Left rotate (dir = 1): tmp = cur->ch[1]; cur->ch[1] = tmp->ch[0]; tmp->ch[0] = cur; cur = tmp.
 * The picture in the page is A with right child C, C's children D and E, B is A's left.
 * Insert keeps BST order on val and min-heap order on rank, rotating when a child rank is smaller.
 */

type TNode = {
  id: string;
  val: number;
  rank: number;
  left: TNode | null;
  right: TNode | null;
};

function bin(node: TNode | null, hot: string | null): Bin | null {
  if (!node) return null;
  return {
    id: node.id,
    label: node.id.length === 1 ? node.id : String(node.val),
    sub: node.id.length === 1 ? `${node.val} p=${node.rank}` : `p=${node.rank}`,
    role: node.id === hot ? 'focus' : 'normal',
    left: bin(node.left, hot),
    right: bin(node.right, hot),
  };
}

function node(id: string, val: number, rank: number, left: TNode | null = null, right: TNode | null = null): TNode {
  return { id, val, rank, left, right };
}

/** Left rotate at cur: the right child becomes the parent. Returns the new subtree root. */
export function leftRotate(cur: TNode): TNode {
  const tmp = cur.right;
  if (!tmp) return cur;
  cur.right = tmp.left;
  tmp.left = cur;
  return tmp;
}

export function rightRotate(cur: TNode): TNode {
  const tmp = cur.left;
  if (!tmp) return cur;
  cur.left = tmp.right;
  tmp.right = cur;
  return tmp;
}

function shoot(root: TNode, title: string, body: string, code: string, hot: string, frames = 96) {
  const picture = layoutBinary(bin(root, hot));
  return step({ title, body, code, frames, nodes: picture.nodes, edges: picture.edges });
}

function lettered(): TNode {
  return node(
    'A',
    5,
    3,
    node('B', 2, 5),
    node('C', 8, 1, node('D', 6, 6), node('E', 9, 4)),
  );
}

export function treapInorder(node: TNode | null, out: number[] = []): number[] {
  if (!node) return out;
  treapInorder(node.left, out);
  out.push(node.val);
  treapInorder(node.right, out);
  return out;
}

function heapOk(node: TNode | null): boolean {
  if (!node) return true;
  if (node.left && node.left.rank < node.rank) return false;
  if (node.right && node.right.rank < node.rank) return false;
  return heapOk(node.left) && heapOk(node.right);
}

export function treapInsert(root: TNode | null, val: number, rank: number): TNode {
  if (!root) return node(`v${val}`, val, rank);
  if (val < root.val) {
    root.left = treapInsert(root.left, val, rank);
    if (root.left.rank < root.rank) root = rightRotate(root);
  } else {
    root.right = treapInsert(root.right, val, rank);
    if (root.right && root.right.rank < root.rank) root = leftRotate(root);
  }
  return root;
}

function build() {
  const before = lettered();
  const after = leftRotate(lettered());
  const steps = [
    shoot(
      before,
      '左旋之前',
      'A 的右儿子是 C，C 的左右儿子是 D 和 E．左旋会让右儿子 C 变成这棵子树的根．',
      'tmp = cur->ch[dir]; // dir = 1',
      'C',
      110,
    ),
    shoot(
      after,
      '左旋之后',
      'A 的右儿子改成 D，C 的左儿子改成 A，cur 改指向 C．中序仍然是 2、5、6、8、9．',
      'cur->ch[1] = tmp->ch[0]; tmp->ch[0] = cur; cur = tmp;',
      'C',
      120,
    ),
  ];

  let root: TNode | null = null;
  const plan = [
    { val: 5, rank: 10 },
    { val: 8, rank: 30 },
    { val: 12, rank: 5 },
  ];
  for (const item of plan) {
    root = treapInsert(root, item.val, item.rank);
    steps.push(
      shoot(
        root,
        `插入 ${item.val}（p=${item.rank}）`,
        item.val === 12
          ? '12 先按 BST 挂到 8 的右边，但它的优先级更小，于是一路左旋，直到堆性质恢复．'
          : '权值走 BST，优先级是小根堆．子结点优先级不比父亲小，就不用转．',
        'if (ch->rank < cur->rank) _rotate(cur, dir);',
        `v${item.val}`,
      ),
    );
  }
  return { steps, rotated: after, inserted: root, heapOk: heapOk(root) };
}

const demo = build();

export const treapSpec: VizSpec = {
  id: 'DsTreap',
  title: 'Treap 旋转',
  doc: 'docs/ds/treap.md',
  section: '旋转与插入',
  posterStep: 1,
  steps: demo.steps,
};

export const treapTrace = {
  rotatedInorder: treapInorder(demo.rotated),
  insertedInorder: treapInorder(demo.inserted),
  insertedRoot: demo.inserted?.val ?? -1,
  heapOk: demo.heapOk,
};
