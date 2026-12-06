import { step, type Role, type VizNode, type VizSpec, type VizStep } from '../types';

/**
 * docs/ds/fenwick.md
 * lowbit(x) = x & -x. c[x] covers [x - lowbit(x) + 1, x].
 * getsum: ans += c[x]; x -= lowbit(x).
 * Range [l, r] is getsum(r) - getsum(l - 1).
 * add: c[x] += k; x += lowbit(x), while x <= n.
 * Build of a = (5, 1, 4) is three point adds.
 */

export function lowbit(x: number): number {
  return x & -x;
}

export function buildFenwick(values: number[]): number[] {
  const n = values.length;
  const c = Array(n + 1).fill(0);
  const add = (x: number, k: number) => {
    while (x <= n) {
      c[x] += k;
      x += lowbit(x);
    }
  };
  values.forEach((value, index) => add(index + 1, value));
  return c;
}

export function getsum(c: number[], x: number): number {
  let ans = 0;
  while (x > 0) {
    ans += c[x];
    x -= lowbit(x);
  }
  return ans;
}

function blocks(a: number[], c: number[], hot: { kind: 'a' | 'c'; index: number; role: Role }[]): VizNode[] {
  const n = a.length - 1;
  const gap = 1.2;
  const origin = -((n - 1) * gap) / 2;
  const nodes: VizNode[] = [];
  const heat = (kind: 'a' | 'c', index: number): Role => {
    const found = hot.find((item) => item.kind === kind && item.index === index);
    return found?.role ?? 'normal';
  };
  for (let i = 1; i <= n; i++) {
    nodes.push({
      id: `a${i}`,
      x: origin + (i - 1) * gap,
      y: -1.7,
      label: String(a[i]),
      sub: `a[${i}]`,
      role: heat('a', i),
      shape: 'cell',
      w: 1.02,
      h: 0.62,
    });
    const len = lowbit(i);
    const right = origin + (i - 1) * gap;
    const left = origin + (i - len) * gap;
    const level = Math.round(Math.log2(len));
    nodes.push({
      id: `c${i}`,
      x: (left + right) / 2,
      y: 0.15 + level * 0.95,
      label: String(c[i]),
      sub: `c[${i}] ${i - len + 1}..${i}`,
      role: heat('c', i),
      shape: 'bar',
      w: Math.max(0.9, len * gap * 0.92),
      h: 0.5,
      d: 0.4,
    });
  }
  return nodes;
}

export function fenwickDemo() {
  const smallA = [0, 5, 1, 4];
  const smallC = buildFenwick([5, 1, 4]);
  const a = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const c = buildFenwick(a.slice(1));
  const steps: VizStep[] = [];
  const snap = (
    arr: number[],
    bit: number[],
    title: string,
    body: string,
    code: string,
    hot: { kind: 'a' | 'c'; index: number; role: Role }[],
    frames = 90,
  ) => {
    steps.push(step({ title, body, code, frames, nodes: blocks(arr, bit, hot) }));
  };

  snap(
    smallA,
    smallC,
    '建树 a = (5, 1, 4)',
    '正文的例子：对 a[1]、a[2]、a[3] 各做一次单点加，得到 c[1]=5，c[2]=6，c[3]=4．',
    'add(1, 5); add(2, 1); add(3, 4);',
    [
      { kind: 'c', index: 1, role: 'accept' },
      { kind: 'c', index: 2, role: 'accept' },
      { kind: 'c', index: 3, role: 'accept' },
    ],
    110,
  );

  snap(
    a,
    c,
    'n = 8 的管辖区间',
    'c[x] 覆盖 [x - lowbit(x) + 1, x]．例如 c[6] 管 5..6，c[4] 管 1..4，c[7] 只管 7．',
    'lowbit(x) = x & -x;',
    [
      { kind: 'c', index: 6, role: 'focus' },
      { kind: 'c', index: 4, role: 'result' },
      { kind: 'c', index: 7, role: 'new' },
    ],
    110,
  );

  const query = [7, 6, 4];
  let acc = 0;
  query.forEach((index, order) => {
    acc += c[index];
    const jumped = query.slice(0, order + 1);
    snap(
      a,
      c,
      order === 0 ? '前缀 7：从 c[7] 起跳' : `跳到 c[${index}]`,
      `c[${index}] 管 ${index - lowbit(index) + 1}..${index}．已加上 ${jumped.map((item) => `c[${item}]`).join('、')}，和为 ${acc}．`,
      'ans += c[x]; x -= lowbit(x);',
      jumped.map((item) => ({ kind: 'c' as const, index: item, role: 'focus' as Role })),
    );
  });

  const prefix3 = getsum(c, 3);
  snap(
    a,
    c,
    '区间 [4, 7] 化成两个前缀',
    `getsum(7) - getsum(3) = ${acc} - ${prefix3} = ${acc - prefix3}．减掉的是 c[3] + c[2]．`,
    'sum(l, r) = getsum(r) - getsum(l - 1);',
    [
      { kind: 'c', index: 7, role: 'focus' },
      { kind: 'c', index: 6, role: 'focus' },
      { kind: 'c', index: 4, role: 'focus' },
      { kind: 'c', index: 3, role: 'reject' },
      { kind: 'c', index: 2, role: 'reject' },
    ],
    110,
  );

  const addAt = 3;
  const delta = 2;
  a[addAt] += delta;
  let x = addAt;
  const touched: number[] = [];
  while (x <= 8) {
    c[x] += delta;
    touched.push(x);
    snap(
      a,
      c,
      `单点加：更新 c[${x}]`,
      `a[3] 加 ${delta} 后，所有管辖它的祖先都加 ${delta}．下一步 x += lowbit(${x})．`,
      'c[x] += k; x += lowbit(x);',
      [
        { kind: 'a', index: 3, role: 'new' },
        ...touched.map((item) => ({ kind: 'c' as const, index: item, role: 'accept' as Role })),
      ],
    );
    x += lowbit(x);
  }

  return {
    steps,
    smallC,
    sum7: getsum(buildFenwick(a.slice(1).map((value, index) => (index + 1 === 3 ? value : value))), 7),
    // recompute from the mutated c, which already includes the add
    liveSum7: getsum(c, 7),
    liveSum3: getsum(c, 3),
    c,
  };
}

const demo = fenwickDemo();

export const fenwickSpec: VizSpec = {
  id: 'DsFenwick',
  title: '树状数组',
  doc: 'docs/ds/fenwick.md',
  section: '区间查询与单点修改',
  posterStep: 4,
  steps: demo.steps,
};

export const fenwickTrace = {
  smallC: demo.smallC,
  c: demo.c,
  sum7: demo.liveSum7,
  sum3: demo.liveSum3,
};
