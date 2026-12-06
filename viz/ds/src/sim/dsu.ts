import { row } from '../layout';
import { step, type Role, type VizEdge, type VizNode, type VizSpec, type VizStep } from '../types';

/**
 * docs/ds/dsu.md
 * Naive find walks parents. Compression assigns pa[x] = find(pa[x]).
 * Naive unite is pa[find(x)] = find(y) and can make a chain.
 * Size heuristic: if size[x] < size[y], swap, then hang y under x.
 * The reference find compresses, so unite's find already flattens the path.
 */

type Forest = { pa: number[]; size: number[] };

function layout(forest: Forest, focus: number[], roleFor: (index: number) => Role | undefined): {
  nodes: VizNode[];
  edges: VizEdge[];
} {
  const n = forest.pa.length;
  const children: number[][] = Array.from({ length: n }, () => []);
  const roots: number[] = [];
  for (let i = 0; i < n; i++) {
    if (forest.pa[i] === i) roots.push(i);
    else children[forest.pa[i]].push(i);
  }
  const pos = new Map<number, { x: number; y: number }>();
  let cursor = 0;
  const dfs = (u: number, depth: number) => {
    const kids = [...children[u]].sort((a, b) => a - b);
    if (kids.length === 0) {
      pos.set(u, { x: cursor, y: -depth * 1.55 });
      cursor += 1.55;
      return;
    }
    kids.forEach((kid) => dfs(kid, depth + 1));
    const xs = kids.map((kid) => pos.get(kid)!.x);
    pos.set(u, { x: (xs[0] + xs[xs.length - 1]) / 2, y: -depth * 1.55 });
  };
  roots.forEach((root) => {
    dfs(root, 0);
    cursor += 0.85;
  });
  const nodes: VizNode[] = [];
  const edges: VizEdge[] = [];
  for (let i = 0; i < n; i++) {
    const p = pos.get(i)!;
    const hinted = roleFor(i);
    nodes.push({
      id: `u${i}`,
      x: p.x,
      y: p.y + 1.4,
      label: String(i),
      sub: forest.pa[i] === i ? (forest.size[i] > 1 ? `根 s=${forest.size[i]}` : '根') : `→${forest.pa[i]}`,
      role: hinted ?? (focus.includes(i) ? 'focus' : 'normal'),
      shape: 'node',
    });
    if (forest.pa[i] !== i) edges.push({ from: `u${i}`, to: `u${forest.pa[i]}`, role: focus.includes(i) ? 'focus' : 'normal' });
  }
  const lowest = Math.min(...[...pos.values()].map((point) => point.y));
  nodes.push(
    ...row(
      forest.pa.map((parent, index) => ({
        id: `pa${index}`,
        label: String(parent),
        sub: `pa[${index}]`,
        role: (focus.includes(index) ? 'focus' : 'normal') as Role,
      })),
      lowest + 1.4 - 2.35,
      1.2,
    ),
  );
  return { nodes, edges };
}

function fresh(n = 6): Forest {
  return {
    pa: Array.from({ length: n }, (_, i) => i),
    size: Array(n).fill(1),
  };
}

function findPlain(pa: number[], x: number): number[] {
  const path = [x];
  while (pa[x] !== x) {
    x = pa[x];
    path.push(x);
  }
  return path;
}

export function dsuPlainTrace(): { chain: number[]; compressed: number[] } {
  const pa = [0, 1, 2, 3, 4, 5];
  const find = (x: number): number => (pa[x] === x ? x : find(pa[x]));
  const unite = (x: number, y: number) => {
    pa[find(x)] = find(y);
  };
  unite(0, 1);
  unite(1, 2);
  unite(2, 3);
  const chain = pa.slice();
  const compress = (x: number): number => {
    if (pa[x] !== x) pa[x] = compress(pa[x]);
    return pa[x];
  };
  compress(0);
  return { chain, compressed: pa.slice() };
}

export function dsuSizedTrace(): number[] {
  const pa = [0, 1, 2, 3, 4, 5];
  const size = [1, 1, 1, 1, 1, 1];
  const find = (x: number): number => {
    if (pa[x] !== x) pa[x] = find(pa[x]);
    return pa[x];
  };
  const unite = (x: number, y: number) => {
    x = find(x);
    y = find(y);
    if (x === y) return;
    if (size[x] < size[y]) [x, y] = [y, x];
    pa[y] = x;
    size[x] += size[y];
  };
  unite(0, 1);
  unite(2, 3);
  unite(4, 5);
  unite(1, 3);
  unite(5, 3);
  find(5);
  return pa.slice();
}

function build() {
  const steps: VizStep[] = [];
  const push = (
    forest: Forest,
    title: string,
    body: string,
    code: string,
    focus: number[] = [],
    frames = 88,
  ) => {
    const drawn = layout(forest, focus, () => undefined);
    steps.push(step({ title, body, code, frames, nodes: drawn.nodes, edges: drawn.edges }));
  };

  const naive = fresh();
  push(naive, '每个元素单独成集', '根的父亲设成自己．pa[i] = i，六棵只有根的树．', 'iota(pa.begin(), pa.end(), 0);');

  const link = (x: number, y: number) => {
    const find = (v: number): number => (naive.pa[v] === v ? v : find(naive.pa[v]));
    const rx = find(x);
    const ry = find(y);
    naive.pa[rx] = ry;
    push(
      naive,
      `合并 ${x} 和 ${y}`,
      `不带启发式时，把 find(${x}) = ${rx} 的父亲改成 find(${y}) = ${ry}．`,
      'pa[find(x)] = find(y);',
      [rx, ry],
    );
  };
  link(0, 1);
  link(1, 2);
  link(2, 3);

  const path = findPlain(naive.pa, 0);
  path.forEach((node, index) => {
    push(
      naive,
      index === path.length - 1 ? `找到根 ${node}` : `find 走到 ${node}`,
      index === path.length - 1
        ? `pa[${node}] = ${node}，返回根．这条链是 0→1→2→3．`
        : `pa[${node}] = ${naive.pa[node]}，还不是根，继续向上．`,
      'return pa[x] == x ? x : find(pa[x]);',
      path.slice(0, index + 1),
    );
  });

  const compress = (x: number): number => {
    if (naive.pa[x] !== x) {
      const root = compress(naive.pa[x]);
      naive.pa[x] = root;
      push(
        naive,
        `路径压缩 pa[${x}]`,
        `递归回来后把 pa[${x}] 直接改到根 ${root}．`,
        'pa[x] = find(pa[x]);',
        [x, root],
      );
      return root;
    }
    return x;
  };
  compress(0);

  const sized = fresh();
  push(
    sized,
    '换按节点数合并',
    '重新初始化．合并时把点数较少的根挂到较多的根下面；点数相同则保持 find(x) 为新根．',
    'if (size[x] < size[y]) swap(x, y);',
    [],
    100,
  );
  const findC = (x: number, talk: boolean): number => {
    if (sized.pa[x] === x) return x;
    const root = findC(sized.pa[x], talk);
    if (sized.pa[x] !== root) {
      sized.pa[x] = root;
      if (talk) {
        push(sized, `find 时压缩 ${x}`, `参考实现的 find 会在返回前写下 pa[${x}] = ${root}．`, 'pa[x] = find(pa[x]);', [
          x,
          root,
        ]);
      }
    }
    return root;
  };
  const unite = (x: number, y: number, talkFind: boolean) => {
    const rx = findC(x, talkFind);
    const ry = findC(y, talkFind);
    if (rx === ry) return;
    let a = rx;
    let b = ry;
    if (sized.size[a] < sized.size[b]) [a, b] = [b, a];
    sized.pa[b] = a;
    sized.size[a] += sized.size[b];
    push(
      sized,
      `按大小合并 ${x} 与 ${y}`,
      `根 ${b} 的点数不大于根 ${a}，所以 pa[${b}] = ${a}，size[${a}] = ${sized.size[a]}．`,
      'pa[y] = x; size[x] += size[y];',
      [a, b],
    );
  };
  unite(0, 1, false);
  unite(2, 3, false);
  unite(4, 5, false);
  unite(1, 3, false);
  unite(5, 3, true);
  findC(5, true);
  push(
    sized,
    '扁平的一棵树',
    '路径压缩之后，这次查询走过的点都直接指向根．按大小合并则避免了一开始就拉成一条链．',
    'find(5)',
    [0],
    100,
  );
  return steps;
}

export const dsuSpec: VizSpec = {
  id: 'DsDsu',
  title: '并查集',
  doc: 'docs/ds/dsu.md',
  section: '查询、路径压缩、按节点数合并',
  posterStep: 4,
  steps: build(),
};
