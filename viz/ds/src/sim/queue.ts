import { ringSlot, row } from '../layout';
import { step, type Role, type VizNode, type VizSpec, type VizStep } from '../types';

/**
 * docs/ds/queue.md
 * Linear array: q[++qr] = x; delete is ql++. Front is q[ql], back is q[qr].
 * Two stacks: F is the back, S is the front. Pop pours F onto S when S is empty.
 * Circular: the successor of index x is (x + 1) % SIZE.
 * Deque: same ql/qr window, extended at either end.
 */

function linearNodes(q: (number | null)[], ql: number, qr: number, hot: number | null): VizNode[] {
  const items = [];
  for (let i = 1; i <= 6; i++) {
    const inside = ql <= qr && i >= ql && i <= qr;
    let role: Role = 'dim';
    if (inside && i === hot) role = 'focus';
    else if (inside && i === ql) role = 'accept';
    else if (inside && i === qr) role = 'result';
    else if (inside) role = 'normal';
    else if (q[i] !== null) role = 'stale';
    items.push({
      id: `q${i}`,
      label: q[i] === null ? '·' : String(q[i]),
      sub: String(i),
      role,
    });
  }
  const cells = row(items, 0.55, 1.45);
  const pins: VizNode[] = [
    {
      id: 'ql',
      x: cells[Math.min(Math.max(ql, 1), 6) - 1].x,
      y: -1.15,
      label: 'ql',
      sub: String(ql),
      role: 'pointer',
      shape: 'pin',
    },
    {
      id: 'qr',
      x: cells[Math.min(Math.max(qr, 1), 6) - 1].x,
      y: -2.15,
      label: 'qr',
      sub: String(qr),
      role: 'new',
      shape: 'pin',
    },
  ];
  return [...cells, ...pins];
}

function buildLinear() {
  const q: (number | null)[] = Array(7).fill(null);
  let ql = 1;
  let qr = 0;
  const steps: VizStep[] = [];
  const snap = (title: string, body: string, code: string, hot: number | null, frames = 84) => {
    steps.push(step({ title, body, code, frames, nodes: linearNodes(q, ql, qr, hot) }));
  };
  snap('空队列', 'ql = 1，qr = 0．此时 ql > qr，队列里没有元素．', 'int q[SIZE], ql = 1, qr;', null);

  for (const value of [4, 7, 2, 9]) {
    qr += 1;
    q[qr] = value;
    snap(
      `入队 ${value}`,
      `写到队尾的下一格．现在区间是 q[${ql}..${qr}]，队首 ${q[ql]}，队尾 ${q[qr]}．`,
      'q[++qr] = x;',
      qr,
    );
  }
  const leaving = q[ql];
  ql += 1;
  snap(
    `出队 ${leaving}`,
    '删除只把 ql 加 1．q[1] 的 4 还在数组里，但已经不在 [ql, qr] 里．',
    'ql++;',
    ql,
    100,
  );
  qr += 1;
  q[qr] = 5;
  snap('再入队 5', `队尾移到 ${qr}．队首仍是 q[${ql}] = ${q[ql]}．`, 'q[++qr] = 5;', qr);
  snap(
    '读队首和队尾',
    `队首 q[ql] = ${q[ql]}，队尾 q[qr] = ${q[qr]}．先入队的 7 比后入队的 5 先被访问．`,
    'front = q[ql]; back = q[qr];',
    ql,
    100,
  );
  ql = 1;
  qr = 0;
  snap('清空', '清空是 ql = 1、qr = 0，不是把格子逐个擦掉．', 'ql = 1; qr = 0;', null);
  return steps;
}

export const queueSpec: VizSpec = {
  id: 'DsQueue',
  title: '数组模拟队列',
  doc: 'docs/ds/queue.md',
  section: '数组模拟队列',
  posterStep: 4,
  steps: buildLinear(),
};

function stackColumn(values: number[], x: number, name: string, sub: string, hot: boolean): VizNode[] {
  const nodes: VizNode[] = [
    {
      id: `lab-${name}`,
      x,
      y: 2.5,
      label: name,
      sub,
      role: 'pointer',
      shape: 'node',
      w: 0.7,
      h: 0.7,
    },
  ];
  values.forEach((value, index) => {
    const top = index === values.length - 1;
    nodes.push({
      id: `e${value}`,
      x,
      y: index * 1.2 - 1.1,
      label: String(value),
      sub: top ? `${name} 顶` : name,
      role: hot && top ? 'focus' : 'normal',
      shape: 'cell',
    });
  });
  return nodes;
}

function buildTwoStack() {
  const F: number[] = [];
  const S: number[] = [];
  const steps: VizStep[] = [];
  const snap = (title: string, body: string, code: string, hot: 'F' | 'S' | null, frames = 84) => {
    steps.push(
      step({
        title,
        body,
        code,
        frames,
        move: 16,
        nodes: [
          ...stackColumn(F, -1.8, 'F', '队尾', hot === 'F'),
          ...stackColumn(S, 1.8, 'S', '队首', hot === 'S'),
        ],
      }),
    );
  };
  snap('两个栈', 'F 是队尾栈，S 是队首栈．push 只往 F 里压．', 'push: F.push(x)', null, 90);
  for (const value of [1, 2, 3]) {
    F.push(value);
    snap(`push ${value}`, `${value} 进 F．S 仍然是空的，队首还没被摊到 S 上．`, 'F.push(x)', 'F');
  }
  snap(
    'pop 时 S 为空',
    'S 是空的，先把 F 逐个弹出再压进 S．倒完之后队首在 S 的栈顶．',
    'while (!F.empty()) S.push(F.pop());',
    'F',
    96,
  );
  while (F.length) {
    const value = F.pop() as number;
    S.push(value);
    snap(
      `倒入 ${value}`,
      F.length
        ? `${value} 从 F 到 S．F 里还剩 ${F.join('、')}．`
        : `${value} 到了 S 的栈顶，它就是队列里最早的元素．`,
      'S.push(F.pop())',
      'S',
    );
  }
  const out = S.pop() as number;
  snap('弹出队首', `S 非空，直接弹 S．出来的是 ${out}，也就是最先 push 的元素．`, 'S.pop()', 'S', 96);
  F.push(4);
  snap('push 4', '新元素仍进 F，不打扰 S 里已经倒好的队首．', 'F.push(4)', 'F');
  const out2 = S.pop() as number;
  snap('再 pop', `S 还有元素，不用再倒．弹出 ${out2}．每个元素最多被倒一次．`, 'S.pop()', 'S', 100);
  return steps;
}

export const queueTwoStackSpec: VizSpec = {
  id: 'DsQueueTwoStack',
  title: '双栈模拟队列',
  doc: 'docs/ds/queue.md',
  section: '双栈模拟队列',
  posterStep: 5,
  steps: buildTwoStack(),
};

export function twoStackPopOrder(): number[] {
  const F: number[] = [];
  const S: number[] = [];
  const out: number[] = [];
  const push = (value: number) => F.push(value);
  const pop = () => {
    if (!S.length) while (F.length) S.push(F.pop() as number);
    out.push(S.pop() as number);
  };
  push(1);
  push(2);
  push(3);
  pop();
  push(4);
  pop();
  return out;
}

function buildCircular() {
  const n = 6;
  const q: (number | null)[] = Array(n).fill(null);
  let ql = 2;
  let qr = 4;
  q[2] = 7;
  q[3] = 8;
  q[4] = 9;
  const steps: VizStep[] = [];
  const nodes = (hot: number | null): VizNode[] => {
    const list: VizNode[] = [];
    for (let i = 0; i < n; i++) {
      const inside = inQueue(i, ql, qr, n) && q[i] !== null && !stale(i, ql, qr, n);
      let role: Role = 'dim';
      if (i === hot) role = 'focus';
      else if (inside && i === ql) role = 'accept';
      else if (inside && i === qr) role = 'result';
      else if (inside) role = 'normal';
      else if (q[i] !== null) role = 'stale';
      const pos = ringSlot(i, n, 3.2);
      list.push({
        id: `c${i}`,
        x: pos.x,
        y: pos.y,
        label: q[i] === null ? '·' : String(q[i]),
        sub: String(i),
        role,
        shape: 'cell',
      });
    }
    return list;
  };
  const snap = (title: string, body: string, code: string, hot: number | null) => {
    steps.push(step({ title, body, code, frames: 92, nodes: nodes(hot) }));
  };
  snap(
    '环上的下标',
    '下标 2、3、4 上是 7、8、9．正文规定下标 x 的后继是 (x + 1) % SIZE．',
    'next = (x + 1) % SIZE',
    4,
  );
  qr = (qr + 1) % n;
  q[qr] = 5;
  snap('入队 5', '队尾 4 的后继是 5，还没绕回去．', 'qr = (qr + 1) % SIZE; q[qr] = 5;', 5);
  qr = (qr + 1) % n;
  q[qr] = 1;
  snap(
    '绕回下标 0',
    '队尾 5 的后继是 (5 + 1) % 6 = 0．前面的空位可以继续用，这就是避免假溢出的办法．',
    'qr = (5 + 1) % 6;',
    0,
  );
  const leave = ql;
  ql = (ql + 1) % n;
  snap(
    '队首也按后继走',
    `出队后 ql 从 ${leave} 变成 ${ql}．队列沿环的顺序是 8、9、5、1．`,
    'ql = (ql + 1) % SIZE;',
    ql,
  );
  return steps;
}

function inQueue(i: number, ql: number, qr: number, n: number): boolean {
  if (ql <= qr) return i >= ql && i <= qr;
  return i >= ql || i <= qr;
}

function stale(i: number, ql: number, qr: number, n: number): boolean {
  return !inQueue(i, ql, qr, n);
}

export const circularQueueSpec: VizSpec = {
  id: 'DsCircularQueue',
  title: '循环队列',
  doc: 'docs/ds/queue.md',
  section: '循环队列',
  posterStep: 2,
  steps: buildCircular(),
};

function buildDeque() {
  const q: (number | null)[] = Array(8).fill(null);
  let ql = 3;
  let qr = 4;
  q[3] = 2;
  q[4] = 5;
  const steps: VizStep[] = [];
  const snap = (title: string, body: string, code: string, hot: number | null) => {
    const items = [];
    for (let i = 0; i < 8; i++) {
      const inside = i >= ql && i <= qr;
      let role: Role = 'dim';
      if (inside && i === hot) role = 'focus';
      else if (inside && i === ql) role = 'accept';
      else if (inside && i === qr) role = 'result';
      else if (inside) role = 'normal';
      else if (q[i] !== null) role = 'stale';
      items.push({
        id: `d${i}`,
        label: q[i] === null ? '·' : String(q[i]),
        sub: String(i),
        role,
      });
    }
    steps.push(step({ title, body, code, nodes: row(items, 0.2, 1.35) }));
  };
  snap(
    '双端队列窗口',
    '正文：数组模拟方式与普通队列相同，仍用一对下标框住元素．现在窗口是 [3, 4]．',
    'ql = 3; qr = 4;',
    3,
  );
  qr += 1;
  q[qr] = 8;
  snap('队尾插入 8', '和普通入队一样，qr 向右扩一格．', 'q[++qr] = 8;', qr);
  ql -= 1;
  q[ql] = 9;
  snap('队首插入 9', '队首插入是对称操作：ql 向左扩一格再写入．', 'q[--ql] = 9;', ql);
  const back = q[qr];
  qr -= 1;
  snap('队尾删除', `丢掉队尾 ${back}．qr 减 1，格子里的旧值不再属于队列．`, 'qr--;', qr);
  const front = q[ql];
  ql += 1;
  snap('队首删除', `丢掉队首 ${front}．剩下的窗口是 [${ql}, ${qr}]．`, 'ql++;', ql);
  return steps;
}

export const dequeSpec: VizSpec = {
  id: 'DsDeque',
  title: '双端队列',
  doc: 'docs/ds/queue.md',
  section: '双端队列',
  posterStep: 2,
  steps: buildDeque(),
};
