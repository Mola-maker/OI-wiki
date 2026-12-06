import { step, type Role, type VizEdge, type VizNode, type VizSpec, type VizStep } from '../types';

/**
 * docs/ds/seg.md
 * Heap-free interval tree, midpoint m = floor((l + r) / 2).
 * A node stores the sum of [l, r]. Range query returns a node only when it
 * lies entirely inside the query; partial nodes descend.
 * Range add writes the sum and a lazy tag on each canonical node.
 * The tag is for descendants. pushdown runs before a child is visited.
 * The pictured array is the page's [4, 1, 3, 2, 5].
 */

type Node = {
  id: string;
  l: number;
  r: number;
  sum: number;
  tag: number;
  depth: number;
  left?: string;
  right?: string;
};

const A = [0, 4, 1, 3, 2, 5];

function makeTree() {
  const seg: Record<string, Node> = {};
  const build = (l: number, r: number, depth: number): string => {
    const id = `${l}-${r}`;
    if (l === r) {
      seg[id] = { id, l, r, sum: A[l], tag: 0, depth };
      return id;
    }
    const m = Math.floor((l + r) / 2);
    const left = build(l, m, depth + 1);
    const right = build(m + 1, r, depth + 1);
    seg[id] = {
      id,
      l,
      r,
      sum: seg[left].sum + seg[right].sum,
      tag: 0,
      depth,
      left,
      right,
    };
    return id;
  };
  const root = build(1, 5, 0);
  const xOf: Record<string, number> = {};
  const assign = (id: string): number => {
    const node = seg[id];
    if (node.l === node.r) {
      xOf[id] = node.l;
      return node.l;
    }
    const left = assign(node.left!);
    const right = assign(node.right!);
    xOf[id] = (left + right) / 2;
    return xOf[id];
  };
  assign(root);
  return { seg, root, xOf };
}

function draw(
  seg: Record<string, Node>,
  xOf: Record<string, number>,
  roles: Record<string, Role>,
): { nodes: VizNode[]; edges: VizEdge[] } {
  const nodes: VizNode[] = [];
  const edges: VizEdge[] = [];
  for (const node of Object.values(seg)) {
    const role = roles[node.id] ?? (node.tag ? 'tag' : 'normal');
    nodes.push({
      id: node.id,
      x: (xOf[node.id] - 3) * 1.85,
      y: (3 - node.depth) * 1.45,
      label: String(node.sum),
      sub: node.tag ? `[${node.l},${node.r}] t=${node.tag}` : `[${node.l},${node.r}]`,
      role,
      shape: 'node',
    });
    if (node.left) edges.push({ from: node.id, to: node.left });
    if (node.right) edges.push({ from: node.id, to: node.right });
  }
  return { nodes, edges };
}

function apply(seg: Record<string, Node>, id: string, delta: number) {
  const node = seg[id];
  node.sum += delta * (node.r - node.l + 1);
  node.tag += delta;
}

function push(seg: Record<string, Node>, id: string): boolean {
  const node = seg[id];
  if (!node.tag || node.l === node.r || !node.left || !node.right) return false;
  apply(seg, node.left, node.tag);
  apply(seg, node.right, node.tag);
  node.tag = 0;
  return true;
}

export function segmentDemo() {
  const { seg, root, xOf } = makeTree();
  const steps: VizStep[] = [];
  const snap = (title: string, body: string, code: string, roles: Record<string, Role>, frames = 86) => {
    const picture = draw(seg, xOf, roles);
    steps.push(step({ title, body, code, frames, nodes: picture.nodes, edges: picture.edges }));
  };

  snap(
    '数组 [4, 1, 3, 2, 5]',
    '每个结点保存一段区间的和．中点 m = floor((l+r)/2)，左右儿子是 [l,m] 和 [m+1,r]．',
    'm = (l + r) / 2;',
    { [root]: 'focus' },
    100,
  );

  const query = (id: string, ql: number, qr: number, parts: string[]): number => {
    const node = seg[id];
    if (node.r < ql || node.l > qr) {
      snap(
        `[${node.l},${node.r}] 与查询不相交`,
        '不相交的结点直接返回单位元 0，不再往下走．',
        'if (r < ql || l > qr) return e;',
        { [id]: 'reject' },
        72,
      );
      return 0;
    }
    if (ql <= node.l && node.r <= qr) {
      parts.push(id);
      snap(
        `[${node.l},${node.r}] 是极大区间`,
        `整段都在查询里，贡献 s = ${node.sum}，不再拆开．`,
        'if (ql <= l && r <= qr) return info;',
        { [id]: 'accept' },
      );
      return node.sum;
    }
    snap(
      `拆开 [${node.l},${node.r}]`,
      `查询只盖住一部分．m = ${Math.floor((node.l + node.r) / 2)}，继续看两个儿子．`,
      'pushdown; return query(ls) + query(rs);',
      { [id]: 'focus' },
    );
    const left = query(node.left!, ql, qr, parts);
    const right = query(node.right!, ql, qr, parts);
    return left + right;
  };

  const parts: string[] = [];
  const answer = query(root, 2, 4, parts);
  snap(
    `区间 [2, 4] 的和是 ${answer}`,
    `极大区间是 ${parts.map((id) => `[${seg[id].l},${seg[id].r}]`).join('、')}，和为 ${answer}．`,
    'range_get(1, 5, 2, 4)',
    Object.fromEntries(parts.map((id) => [id, 'result' as Role])),
    110,
  );

  const add = (id: string, ql: number, qr: number, delta: number) => {
    const node = seg[id];
    if (node.r < ql || node.l > qr) return;
    if (ql <= node.l && node.r <= qr) {
      apply(seg, id, delta);
      snap(
        `标记 [${node.l},${node.r}]`,
        `区间加 ${delta}：s 增加长度×${delta}，懒标记 t 记在这个极大区间上，儿子先不动．`,
        's += tag * length; t += tag;',
        { [id]: 'tag' },
      );
      return;
    }
    push(seg, id);
    add(node.left!, ql, qr, delta);
    add(node.right!, ql, qr, delta);
    node.sum = seg[node.left!].sum + seg[node.right!].sum;
    snap(
      `上传 [${node.l},${node.r}]`,
      `儿子改完后，父亲的和改成 ${node.sum}．父亲自己没有懒标记．`,
      'push_up(u);',
      { [id]: 'focus' },
      72,
    );
  };

  add(root, 2, 5, 2);
  const beforeLeaf = seg['4-4'].sum;
  const tag45 = seg['4-5'].tag;

  const queryPush = (id: string, ql: number, qr: number): number => {
    const node = seg[id];
    if (node.r < ql || node.l > qr) return 0;
    if (!(ql <= node.l && node.r <= qr)) {
      snap(
        `查询经过 [${node.l},${node.r}]`,
        node.tag
          ? '这个结点还有懒标记，访问儿子之前必须先下传．'
          : '单点落在这一段里面，继续向下，直到叶结点．',
        'if (tag) pushdown(u);',
        { [id]: 'focus' },
        72,
      );
    }
    if (ql <= node.l && node.r <= qr) {
      snap(
        `读到 [${node.l},${node.r}] = ${node.sum}`,
        '下传之后叶结点的和已经包含区间加．正文这个例子读到的是 4．',
        'return s;',
        { [id]: 'result' },
        100,
      );
      return node.sum;
    }
    const pushed = push(seg, id);
    if (pushed) {
      snap(
        `下传 [${node.l},${node.r}] 的标记`,
        `访问儿子之前先把 t=${2} 推下去：两个儿子各加 2，父标记清空．`,
        'apply(ls, t); apply(rs, t); t = 0;',
        {
          [id]: 'focus',
          [node.left!]: 'tag',
          [node.right!]: 'tag',
        },
        110,
      );
    }
    return queryPush(node.left!, ql, qr) + queryPush(node.right!, ql, qr);
  };

  const point = queryPush(root, 4, 4);

  return {
    steps,
    answer24: answer,
    beforeLeaf44: beforeLeaf,
    tag45,
    point44: point,
    leaves: [1, 2, 3, 4, 5].map((i) => seg[`${i}-${i}`].sum),
  };
}

const demo = segmentDemo();

export const segmentSpec: VizSpec = {
  id: 'DsSegmentTree',
  title: '线段树',
  doc: 'docs/ds/seg.md',
  section: '区间查询与懒惰标记',
  posterStep: Math.max(
    0,
    demo.steps.findIndex((item) => item.title.includes('下传')),
  ),
  steps: demo.steps,
};

export const segmentTrace = {
  answer24: demo.answer24,
  beforeLeaf44: demo.beforeLeaf44,
  tag45: demo.tag45,
  point44: demo.point44,
  leaves: demo.leaves,
};
