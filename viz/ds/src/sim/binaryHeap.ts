import { heapSlot, row } from '../layout';
import { step, type Role, type VizEdge, type VizNode, type VizSpec, type VizStep } from '../types';

/**
 * docs/ds/binary-heap.md
 * Max-heap. h[i]'s children are h[2i] and h[2i+1]. Root is 1.
 * up: while x > 1 && h[x] > h[x/2], swap and x /= 2.
 * down: pick the larger child, swap while it is greater than h[x].
 * build_heap_2: for i = n .. 1, down(i). Leaves are no-ops, so i = n/2 is enough.
 */

function shot(h: number[], n: number, focus: number[]): { nodes: VizNode[]; edges: VizEdge[] } {
  const tree: VizNode[] = [];
  const edges: VizEdge[] = [];
  for (let i = 1; i <= h.length - 1; i++) {
    if (h[i] === undefined) continue;
    const pos = heapSlot(i, Math.max(n, 1));
    const live = i <= n;
    let role: Role = live ? 'normal' : 'stale';
    if (live && focus.includes(i)) role = 'focus';
    if (live && i === 1 && focus.includes(1)) role = 'result';
    tree.push({
      id: `h${i}`,
      x: pos.x,
      y: pos.y,
      label: String(h[i]),
      sub: `h[${i}]`,
      role,
      shape: 'node',
    });
  }
  for (let i = 2; i <= n; i++) edges.push({ from: `h${i >> 1}`, to: `h${i}` });
  const array = row(
    h.slice(1).map((value, index) => {
      const i = index + 1;
      const live = i <= n;
      return {
        id: `a${i}`,
        label: String(value),
        sub: String(i),
        role: (live ? (focus.includes(i) ? 'focus' : 'normal') : 'stale') as Role,
      };
    }),
    -1.35,
    1.25,
  );
  return { nodes: [...tree, ...array], edges };
}

export function up(h: number[], x: number): number {
  while (x > 1 && h[x] > h[x >> 1]) {
    const parent = x >> 1;
    [h[x], h[parent]] = [h[parent], h[x]];
    x = parent;
  }
  return x;
}

export function down(h: number[], n: number, x: number): number {
  while (x * 2 <= n) {
    let child = x * 2;
    if (child + 1 <= n && h[child + 1] > h[child]) child += 1;
    if (h[child] <= h[x]) break;
    [h[x], h[child]] = [h[child], h[x]];
    x = child;
  }
  return x;
}

function clone(h: number[]): number[] {
  return h.slice();
}

export function heapInsertDelete(): { afterInsert: number[]; afterDelete: number[]; steps: ReturnType<typeof step>[] } {
  const h = [0];
  let n = 0;
  const steps: VizStep[] = [];
  const snap = (title: string, body: string, code: string, focus: number[], frames = 80) => {
    const picture = shot(h, n, focus);
    steps.push(step({ title, body, code, frames, nodes: picture.nodes, edges: picture.edges }));
  };
  steps.push(
    step({
      title: '空的大根堆',
      body: '用数组 h 表示完全二叉树，下标从 1 开始．父亲是 x/2，儿子是 2x 和 2x+1．',
      code: 'h[1] 是根',
      nodes: [
        {
          id: 'empty',
          x: 0,
          y: 0,
          label: '空',
          sub: 'n = 0',
          role: 'dim',
          shape: 'node',
        },
      ],
    }),
  );

  const insert = (value: number) => {
    n += 1;
    h[n] = value;
    snap(
      `插入 ${value}`,
      `放到最后一个位置 h[${n}]，然后向上调整．`,
      'h[++n] = x; up(n);',
      [n],
    );
    let x = n;
    while (x > 1 && h[x] > h[x >> 1]) {
      const parent = x >> 1;
      const childValue = h[x];
      const parentValue = h[parent];
      [h[x], h[parent]] = [h[parent], h[x]];
      snap(
        `上浮：交换 h[${x}] 与 h[${parent}]`,
        `${childValue} 比父亲 ${parentValue} 大，交换后继续看新的父亲．`,
        'swap(h[x], h[x / 2]); x /= 2;',
        [parent],
      );
      x = parent;
    }
  };

  for (const value of [3, 7, 1, 8, 5]) insert(value);
  const afterInsert = clone(h);

  snap(
    '根是最大值',
    `插入结束．大根堆的根 h[1] = ${h[1]}，就是当前最大值．`,
    'getmax: return h[1];',
    [1],
    96,
  );

  const removed = h[1];
  [h[1], h[n]] = [h[n], h[1]];
  snap(
    '根与最后一个交换',
    `删除最大值 ${removed}：先把它换到 h[${n}]，再缩短数组．`,
    'swap(h[1], h[n]);',
    [1, n],
  );
  n -= 1;
  snap('删掉末尾', `n 减 1．新的根是 ${h[1]}，可能比儿子小，所以向下调整．`, 'n--; down(1);', [1]);

  let x = 1;
  while (x * 2 <= n) {
    let child = x * 2;
    if (child + 1 <= n && h[child + 1] > h[child]) child += 1;
    if (h[child] <= h[x]) {
      snap(
        '下沉停止',
        `较大的儿子 h[${child}] = ${h[child]} 并不大于 h[${x}] = ${h[x]}．`,
        'if (h[t] <= h[x]) break;',
        [x, child],
      );
      break;
    }
    const here = h[x];
    const there = h[child];
    [h[x], h[child]] = [h[child], h[x]];
    snap(
      `下沉：与 h[${child}] 交换`,
      `儿子里较大的是 ${there}，比 ${here} 大，交换后继续向下．`,
      'swap(h[x], h[t]); x = t;',
      [child],
    );
    x = child;
  }
  return { afterInsert, afterDelete: clone(h).slice(0, n + 1), steps };
}

const insertDelete = heapInsertDelete();

export const binaryHeapSpec: VizSpec = {
  id: 'DsBinaryHeap',
  title: '二叉堆插入与删除',
  doc: 'docs/ds/binary-heap.md',
  section: '插入操作 / 删除操作',
  posterStep: 6,
  steps: insertDelete.steps,
};

export const heapAfterInsert = insertDelete.afterInsert;
export const heapAfterDelete = insertDelete.afterDelete;

export function buildHeapDown(values: number[]): number[] {
  const h = [0, ...values];
  const n = values.length;
  for (let i = n; i >= 1; i--) down(h, n, i);
  return h.slice(0, n + 1);
}

function buildBuild() {
  const values = [1, 3, 2, 8, 5, 4, 7];
  const h = [0, ...values];
  const n = values.length;
  const steps: VizStep[] = [];
  const snap = (title: string, body: string, code: string, focus: number[]) => {
    const picture = shot(h, n, focus);
    steps.push(step({ title, body, code, frames: 88, nodes: picture.nodes, edges: picture.edges }));
  };
  snap(
    '尚未调整的完全二叉树',
    '自底向上建堆．叶子没有儿子，down 会立刻停，所以从 n/2 开始即可．',
    'for (i = n / 2; i >= 1; i--) down(i);',
    [],
  );
  for (let i = Math.floor(n / 2); i >= 1; i--) {
    snap(`down(${i})`, `从 h[${i}] = ${h[i]} 开始，每次选较大的儿子．`, 'down(i)', [i]);
    let x = i;
    while (x * 2 <= n) {
      let child = x * 2;
      if (child + 1 <= n && h[child + 1] > h[child]) child += 1;
      if (h[child] <= h[x]) break;
      [h[x], h[child]] = [h[child], h[x]];
      snap(
        `h[${x}] 与 h[${child}] 交换`,
        '这一步就是正文的向下调整：较大的儿子比当前结点大，就交换．',
        'swap(h[x], h[t]); x = t;',
        [child],
      );
      x = child;
    }
  }
  snap('建堆完成', `根是 ${h[1]}．自底向上的 down 是 Θ(n) 的，不是逐个插入的 Θ(n log n)．`, 'build_heap_2', [1]);
  return { steps, heap: h.slice(0, n + 1) };
}

const built = buildBuild();

export const binaryHeapBuildSpec: VizSpec = {
  id: 'DsBinaryHeapBuild',
  title: '自底向上建堆',
  doc: 'docs/ds/binary-heap.md',
  section: '方法二：向下调整',
  posterStep: built.steps.length - 1,
  steps: built.steps,
};

export const builtHeap = built.heap;
