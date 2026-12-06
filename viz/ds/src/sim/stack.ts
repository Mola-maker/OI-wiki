import { row } from '../layout';
import { step, type Role, type VizSpec, type VizStep } from '../types';

/**
 * docs/ds/stack.md
 * Array simulation: st[0] is both the size and the top index.
 * push is `st[++*st] = x`, pop is `--*st` (the cell is not cleared).
 * The warning trace push/pop/push/pop looks FIFO only because the stack is empty in between.
 */

type Cell = number | null;

function view(st: Cell[], live: number, focus: number | null, noteRole: 'focus' | 'stale' = 'focus') {
  const last = Math.max(live, st.length - 1);
  const items = [];
  for (let i = 0; i <= last; i++) {
    const value = st[i];
    const inStack = i >= 1 && i <= live;
    let role: Role = 'dim';
    if (i === 0) role = 'pointer';
    else if (inStack && i === focus) role = noteRole;
    else if (inStack) role = i === live ? 'accept' : 'normal';
    else if (value !== null) role = 'stale';
    items.push({
      id: `st${i}`,
      label: value === null ? '·' : String(value),
      sub: i === 0 ? 'st[0] 个数' : `st[${i}]`,
      role,
    });
  }
  return row(items, 0.2, 1.55);
}

function build() {
  const st: Cell[] = [0];
  const steps: VizStep[] = [];
  const snap = (
    title: string,
    body: string,
    code: string,
    focus: number | null,
    frames = 88,
  ) => {
    steps.push(
      step({
        title,
        body,
        code,
        frames,
        nodes: view(st, st[0] ?? 0, focus),
      }),
    );
  };

  snap(
    '空栈',
    '数组模拟里 st[0] 既是元素个数，也是栈顶下标．现在个数是 0．',
    'int st[N]; // *st == 0',
    0,
  );

  st[0] = 1;
  st[1] = 1;
  snap('压入 1', '先把个数加 1，再写入 st[st[0]]．容器里目前只有 1．', 'st[++*st] = 1;', 1);

  const popped = st[st[0] ?? 0];
  st[0] = (st[0] ?? 0) - 1;
  snap(
    '弹出 1',
    `栈顶是 ${popped}．弹栈只做 --*st，st[1] 里的 ${popped} 还在，但已经不在栈里．`,
    'if (*st) --*st;',
    1,
    100,
  );

  st[0] = 1;
  st[1] = 2;
  snap('压入 2', '个数从 0 变成 1，新栈顶写在 st[1]．这一格原来的旧值被覆盖．', 'st[++*st] = 2;', 1);

  st[0] = 0;
  snap(
    '再弹出 2',
    '1 和 2 都是各自那次操作时容器里唯一的元素，所以整段记录看起来像先进先出．',
    'if (*st) --*st;',
    1,
    110,
  );

  snap(
    'LIFO 看的是当前容器',
    '正文的提醒：后进先出是指当前还在栈里的元素．两次操作之间栈是空的，不能据此说栈是 FIFO．',
    'push 1; pop; push 2; pop;',
    0,
    120,
  );

  const more = [5, 1, 4, 2, 3];
  for (const value of more) {
    const top: number = (st[0] ?? 0) + 1;
    st[0] = top;
    st[top] = value;
    snap(
      `压入 ${value}`,
      top === 1
        ? '换一组同时待在栈里的数．先压入 5，对应正文 Python 示例的起点．'
        : `个数变成 ${top}，栈顶是 ${value}．`,
      'st[++*st] = x;',
      top,
    );
  }

  while ((st[0] ?? 0) > 0) {
    const topIndex: number = st[0] ?? 0;
    const value = st[topIndex];
    st[0] = topIndex - 1;
    snap(
      `弹出 ${value}`,
      topIndex >= 4
        ? `后进来的 ${value} 先出去．下面还留着 5、1、4．`
        : `栈顶是 ${value}．st[${topIndex}] 变成过期格子，个数减到 ${st[0]}．`,
      'u = st[*st]; --*st;',
      topIndex,
    );
    if ((st[0] ?? 0) <= 2 && topIndex <= 4) break;
  }

  return steps;
}

export const stackSpec: VizSpec = {
  id: 'DsStack',
  title: '数组模拟栈',
  doc: 'docs/ds/stack.md',
  section: '使用数组模拟栈',
  posterStep: 8,
  steps: build(),
};

/** Final live prefix after the scripted pops, for the self-test. */
export function stackLive(): number[] {
  const st = [0];
  const push = (value: number) => {
    st[0] += 1;
    st[st[0]] = value;
  };
  const pop = () => {
    if (st[0]) st[0] -= 1;
  };
  push(1);
  pop();
  push(2);
  pop();
  for (const value of [5, 1, 4, 2, 3]) push(value);
  pop();
  pop();
  return st.slice(0, st[0] + 1);
}
