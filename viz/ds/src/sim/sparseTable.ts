import { row } from '../layout';
import { step, type Role, type VizNode, type VizSpec, type VizStep } from '../types';

/**
 * docs/ds/sparse-table.md
 * f(i, j) = max on [i, i + 2^j - 1]
 * f(i, 0) = a[i]
 * f(i, j) = max(f(i, j-1), f(i + 2^(j-1), j-1))
 * Query [l, r]: s = floor(log2(r - l + 1))
 * answer = max(f(l, s), f(r - 2^s + 1, s))
 * Indices are 1-based, matching the formula in the page.
 */

const A = [0, 5, 2, 8, 3, 9, 1, 6, 4];

export function buildSparse(a: number[]): number[][] {
  const n = a.length - 1;
  const maxJ = Math.floor(Math.log2(n));
  const f: number[][] = [];
  f[0] = a.slice();
  for (let j = 1; j <= maxJ; j++) {
    f[j] = Array(n + 1).fill(0);
    const span = 1 << (j - 1);
    for (let i = 1; i + (1 << j) - 1 <= n; i++) {
      f[j][i] = Math.max(f[j - 1][i], f[j - 1][i + span]);
    }
  }
  return f;
}

export function stQuery(f: number[][], l: number, r: number): { s: number; left: number; right: number; ans: number } {
  const s = Math.floor(Math.log2(r - l + 1));
  const left = f[s][l];
  const rightIndex = r - (1 << s) + 1;
  const right = f[s][rightIndex];
  return { s, left, right, ans: Math.max(left, right) };
}

function matrix(f: number[][], hot: { i: number; j: number; role: Role }[], maxJ: number): VizNode[] {
  const n = A.length - 1;
  const nodes: VizNode[] = [];
  for (let j = 0; j <= maxJ; j++) {
    for (let i = 1; i <= n; i++) {
      if (i + (1 << j) - 1 > n) continue;
      const mark = hot.find((item) => item.i === i && item.j === j);
      nodes.push({
        id: `f${j}-${i}`,
        x: (i - (n + 1) / 2) * 1.2,
        y: j * 1.25 - 0.4,
        label: String(f[j][i]),
        sub: `f(${i},${j})`,
        role: mark?.role ?? 'normal',
        shape: 'cell',
        w: 1.05,
        h: 0.7,
      });
    }
  }
  return nodes;
}

function queryBars(l1: number, r1: number, l2: number, r2: number, ans: number): VizNode[] {
  const base = row(
    A.slice(1).map((value, index) => ({
      id: `a${index + 1}`,
      label: String(value),
      sub: String(index + 1),
      role: (index + 1 >= l1 && index + 1 <= r2 ? 'normal' : 'dim') as Role,
    })),
    -1.5,
    1.2,
  );
  const span = (left: number, right: number, y: number, id: string, role: Role, label: string): VizNode => {
    const x1 = base[left - 1].x;
    const x2 = base[right - 1].x;
    return {
      id,
      x: (x1 + x2) / 2,
      y,
      label,
      sub: `[${left},${right}]`,
      role,
      shape: 'bar',
      w: x2 - x1 + 1.05,
      h: 0.48,
    };
  };
  return [
    ...base,
    span(l1, r1, 0.35, 'left', 'focus', String(Math.max(...A.slice(l1, r1 + 1)))),
    span(l2, r2, 1.25, 'right', 'accept', String(Math.max(...A.slice(l2, r2 + 1)))),
    {
      id: 'ans',
      x: 0,
      y: 2.5,
      label: String(ans),
      sub: 'max',
      role: 'result',
      shape: 'node',
    },
  ];
}

function build() {
  const f = buildSparse(A);
  const steps: VizStep[] = [];
  steps.push(
    step({
      title: 'f(i, 0) = a[i]',
      body: 'ST 表从原数组这一层开始．这里 a = [5, 2, 8, 3, 9, 1, 6, 4]，下标从 1 起．',
      code: 'f(i, 0) = a[i];',
      frames: 96,
      nodes: matrix(f, [], 0),
    }),
  );
  steps.push(
    step({
      title: '倍增一层',
      body: 'f(2,1) = max(f(2,0), f(3,0)) = max(2, 8) = 8．长度变成 2．其余格子同样取相邻两段的 max．',
      code: 'f(i,j) = max(f(i,j-1), f(i+2^(j-1), j-1))',
      frames: 110,
      nodes: matrix(
        f,
        [
          { i: 2, j: 0, role: 'focus' },
          { i: 3, j: 0, role: 'focus' },
          { i: 2, j: 1, role: 'accept' },
        ],
        1,
      ),
    }),
  );
  steps.push(
    step({
      title: '再倍增到长度 4',
      body: 'f(2,2) = max(f(2,1), f(4,1)) = max(8, 9) = 9，覆盖 [2, 5]．',
      code: 'f(2,2) = max(f(2,1), f(2+2,1))',
      frames: 110,
      nodes: matrix(
        f,
        [
          { i: 2, j: 1, role: 'focus' },
          { i: 4, j: 1, role: 'focus' },
          { i: 2, j: 2, role: 'accept' },
        ],
        2,
      ),
    }),
  );
  const l = 2;
  const r = 7;
  const q = stQuery(f, l, r);
  const rightIndex = r - (1 << q.s) + 1;
  steps.push(
    step({
      title: `询问 [${l}, ${r}]`,
      body: `长度 ${r - l + 1}，s = floor(log2(${r - l + 1})) = ${q.s}．两段是 [${l}, ${l + (1 << q.s) - 1}] 和 [${rightIndex}, ${r}]，重叠不要紧，因为 max(x,x)=x．`,
      code: 'max(f(l,s), f(r-2^s+1, s))',
      frames: 120,
      move: 0,
      nodes: queryBars(l, l + (1 << q.s) - 1, rightIndex, r, q.ans),
    }),
  );
  return { steps, query: q, f2: f[2][2] };
}

const demo = build();

export const sparseSpec: VizSpec = {
  id: 'DsSparseTable',
  title: 'ST 表',
  doc: 'docs/ds/sparse-table.md',
  section: '预处理与 O(1) 询问',
  posterStep: 3,
  steps: demo.steps,
};

export const sparseTrace = demo.query;
export const sparseF22 = demo.f2;
