import { row } from '../layout';
import { step, type Role, type VizNode, type VizSpec, type VizStep } from '../types';

/**
 * docs/ds/monotonic-stack.md
 * Increasing stack, top-down. Insert pops while top < x, then pushes x.
 * The page starts from top-down {0, 11, 45, 81} and inserts 14,
 * popping 0 and 11, leaving {14, 45, 81}.
 *
 * docs/ds/monotonic-queue.md and monotonic-queue_1.cpp
 * getmin pops the back while a[back] >= a[i], then pushes i,
 * then pops the front while index <= i - k.
 * The worked example is a = 1 3 -1 -3 5 3 6 7, k = 3.
 */

function stackNodes(topDown: number[], hot: number | null): VizNode[] {
  return topDown.map((value, index) => ({
    id: `s${value}`,
    x: 0,
    y: (topDown.length - 1 - index) * 1.2 - 0.4,
    label: String(value),
    sub: index === 0 ? '栈顶' : '自顶向下',
    role: value === hot ? 'focus' : index === 0 ? 'accept' : 'normal',
    shape: 'cell' as const,
  }));
}

function buildStack() {
  const topDown = [0, 11, 45, 81];
  const steps: VizStep[] = [];
  const snap = (title: string, body: string, code: string, hot: number | null, frames = 88) => {
    steps.push(step({ title, body, code, frames, nodes: stackNodes(topDown, hot) }));
  };
  snap(
    '自顶向下 {0, 11, 45, 81}',
    '单调递增栈：从栈顶往下看，数值变大．插入时弹出最少的元素，让新栈顶仍满足这个顺序．',
    'while (!empty && top < x) pop();',
    0,
    110,
  );
  const x = 14;
  while (topDown.length && topDown[0] < x) {
    const top = topDown[0];
    snap(`弹出 ${top}`, `${top} < ${x}，留着它的话，压入 ${x} 之后自顶向下就不再递增．`, 'sta.pop();', top);
    topDown.shift();
  }
  snap('45 不用弹出', `栈顶 45 并不小于 ${x}，循环停止．`, 'sta.top() < x 为假', 45);
  topDown.unshift(x);
  snap('压入 14', '自顶向下变成 {14, 45, 81}．栈顶是当前这一端的最小值．', 'sta.push(14);', 14, 100);
  return steps;
}

export const monotonicStackSpec: VizSpec = {
  id: 'DsMonotonicStack',
  title: '单调栈',
  doc: 'docs/ds/monotonic-stack.md',
  section: '插入',
  posterStep: 3,
  steps: buildStack(),
};

export function monoStackInsert(topDown: number[], x: number): number[] {
  const next = topDown.slice();
  while (next.length && next[0] < x) next.shift();
  next.unshift(x);
  return next;
}

const WINDOW = [1, 3, -1, -3, 5, 3, 6, 7];

export function slidingMin(a: number[], k: number): number[][] {
  const q: number[] = [];
  const seen: number[][] = [];
  const n = a.length;
  const pushIndex = (i: number) => {
    while (q.length && a[q[q.length - 1] - 1] >= a[i - 1]) q.pop();
    q.push(i);
  };
  for (let i = 1; i < k; i++) {
    pushIndex(i);
    seen.push(q.map((index) => a[index - 1]));
  }
  for (let i = k; i <= n; i++) {
    pushIndex(i);
    while (q[0] <= i - k) q.shift();
    seen.push(q.map((index) => a[index - 1]));
  }
  return seen;
}

function buildQueue() {
  const a = WINDOW;
  const k = 3;
  const states = slidingMin(a, k);
  const notes = [
    '1 入队',
    '3 比 1 大，直接进队尾',
    '-1 比队里所有元素都小，清空后入队',
    '-3 同样更小，再清空一次',
    '5 比 -3 大，接在队尾',
    '3 比 5 小，弹出 5 再入队',
    '-3 的下标已经不在窗里，队头弹出；6 比 3 大，入队',
    '7 比 6 大，入队',
  ];
  return states.map((deque, index) => {
    const i = index + 1;
    const left = Math.max(1, i - k + 1);
    const cells = row(
      a.map((value, position) => {
        const id = position + 1;
        let role: Role = 'dim';
        if (id >= left && id <= i) role = 'normal';
        if (id === i) role = 'focus';
        return { id: `a${id}`, label: String(value), sub: String(id), role };
      }),
      1.35,
      1.25,
    );
    const queue = row(
      deque.map((value, position) => ({
        id: `q${index}-${position}`,
        label: String(value),
        sub: position === 0 ? '队头' : '递增',
        role: (position === 0 ? 'accept' : 'normal') as Role,
      })),
      -1.15,
      1.35,
    );
    return step({
      title: notes[index],
      body: `窗口是 [${left}, ${i}]．队头到队尾为 {${deque.join(' ')}}，队头是这个窗口的最小值．`,
      code: 'while (back >= a[i]) pop_back(); push(i); while (front <= i - k) pop_front();',
      frames: 96,
      nodes: [...cells, ...queue],
    });
  });
}

export const monotonicQueueSpec: VizSpec = {
  id: 'DsMonotonicQueue',
  title: '单调队列',
  doc: 'docs/ds/monotonic-queue.md',
  section: '例题过程',
  posterStep: 6,
  steps: buildQueue(),
};

export const monotonicQueueStates = slidingMin(WINDOW, 3);
