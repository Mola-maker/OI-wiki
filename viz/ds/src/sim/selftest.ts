import { buildHeapDown, down, heapAfterDelete, heapAfterInsert, up } from './binaryHeap';
import { bstInorder, bstInsert, bstSearchPath } from './bst';
import { catalog } from './catalog';
import { dsuPlainTrace, dsuSizedTrace } from './dsu';
import { buildFenwick, fenwickTrace, getsum, lowbit } from './fenwick';
import { monotonicQueueStates, monoStackInsert } from './monotonic';
import { segmentTrace } from './segmentTree';
import { sparseF22, sparseTrace } from './sparseTable';
import { splayTrace } from './splay';
import { stackLive } from './stack';
import { treapTrace } from './treap';
import { twoStackPopOrder } from './queue';
import { frameOfStep } from '../types';

let failed = 0;

function assert(cond: boolean, message: string) {
  if (!cond) {
    failed += 1;
    console.error('FAIL', message);
  }
}

function eq(actual: unknown, expected: unknown, message: string) {
  const left = JSON.stringify(actual);
  const right = JSON.stringify(expected);
  assert(left === right, `${message}: ${left} !== ${right}`);
}

const ids = new Set<string>();
for (const spec of catalog) {
  assert(!ids.has(spec.id), `duplicate id ${spec.id}`);
  ids.add(spec.id);
  assert(spec.steps.length > 0, `${spec.id} has no steps`);
  assert(spec.posterStep >= 0 && spec.posterStep < spec.steps.length, `${spec.id} poster ${spec.posterStep}`);
  for (const item of spec.steps) {
    assert(item.frames > item.move, `${spec.id} frame budget ${item.title}`);
    assert(item.nodes.length > 0, `${spec.id} empty picture ${item.title}`);
    assert(item.title.length > 0 && item.body.length > 0, `${spec.id} missing copy`);
  }
  const poster = frameOfStep(spec, spec.posterStep);
  const duration = spec.steps.reduce((sum, item) => sum + item.frames, 0);
  assert(poster >= 0 && poster < duration, `${spec.id} poster frame ${poster}`);
}

eq(stackLive(), [3, 5, 1, 4], 'stack still holds 5, 1, 4 after two pops');
eq(twoStackPopOrder(), [1, 2], 'two-stack queue pop order');

function heapIndependent(values: number[]): { inserted: number[]; deleted: number[] } {
  const h = [0];
  let n = 0;
  for (const value of values) {
    n += 1;
    h[n] = value;
    up(h, n);
  }
  const inserted = h.slice();
  [h[1], h[n]] = [h[n], h[1]];
  n -= 1;
  down(h, n, 1);
  return { inserted, deleted: h.slice(0, n + 1) };
}

const heapCheck = heapIndependent([3, 7, 1, 8, 5]);
eq(heapAfterInsert, heapCheck.inserted, 'heap after inserts');
eq(heapAfterDelete, heapCheck.deleted, 'heap after delete-max');
eq(heapAfterInsert.slice(1), [8, 7, 1, 3, 5], 'heap insert literal');
eq(heapAfterDelete.slice(1), [7, 5, 1, 3], 'heap delete literal');
eq(buildHeapDown([1, 3, 2, 8, 5, 4, 7]).slice(1), [8, 5, 7, 3, 1, 4, 2], 'bottom-up heap');

eq(dsuPlainTrace().chain, [1, 2, 3, 3, 4, 5], 'naive dsu chain');
eq(dsuPlainTrace().compressed, [3, 3, 3, 3, 4, 5], 'path compression');
eq(dsuSizedTrace(), [0, 0, 0, 0, 0, 0], 'size heuristic plus compress');

eq(lowbit(0b01011000), 0b00001000, 'lowbit 88');
eq(buildFenwick([5, 1, 4]), [0, 5, 6, 4], 'fenwick build (5,1,4)');
eq(getsum(buildFenwick([5, 1, 4]), 3), 10, 'fenwick prefix of example');
const bit = buildFenwick([1, 2, 3, 4, 5, 6, 7, 8]);
eq(getsum(bit, 7), 28, 'prefix 7');
eq(getsum(bit, 3), 6, 'prefix 3');
eq([bit[7], bit[6], bit[4]], [7, 11, 10], 'c7 c6 c4');
eq(fenwickTrace.sum7 - fenwickTrace.sum3, 22, 'range [4,7] unchanged by add at 3');
eq(fenwickTrace.c[3], 5, 'c3 after +2');
eq(fenwickTrace.c[4], 12, 'c4 after +2');
eq(fenwickTrace.c[8], 38, 'c8 after +2');

eq(segmentTrace.answer24, 6, 'segment query [2,4]');
eq(segmentTrace.beforeLeaf44, 2, 'leaf 4 stays stale before pushdown');
eq(segmentTrace.tag45, 2, 'lazy tag on [4,5]');
eq(segmentTrace.point44, 4, 'query [4,4] after pushdown');
eq(segmentTrace.leaves, [4, 3, 5, 4, 7], 'leaves after range add and pushdown');

eq(sparseF22, 9, 'f(2,2)');
eq(sparseTrace, { s: 2, left: 9, right: 9, ans: 9 }, 'ST query [2,7]');

const tree = bstInsert([5, 3, 8, 1, 4, 7, 4]);
eq(bstInorder(tree), [1, 3, 4, 4, 5, 7, 8], 'bst inorder with duplicate');
eq(bstSearchPath(bstInsert([5, 3, 8, 1, 4, 7]), 4), [5, 3, 4], 'bst search path');

eq(monoStackInsert([0, 11, 45, 81], 14), [14, 45, 81], 'monotonic stack');
eq(
  monotonicQueueStates.map((row) => row.join(',')),
  ['1', '1,3', '-1', '-3', '-3,5', '-3,3', '3,6', '3,6,7'],
  'monotonic queue table',
);

eq(treapTrace.rotatedInorder, [2, 5, 6, 8, 9], 'treap left rotate inorder');
eq(treapTrace.insertedInorder, [5, 8, 12], 'treap insert inorder');
eq(treapTrace.insertedRoot, 12, 'treap root is the smallest rank');
assert(treapTrace.heapOk, 'treap heap order');

eq(splayTrace.insertRoot, 3, 'splay insert brings 3 to the root');
eq(splayTrace.insertInorder, [1, 2, 3], 'splay insert inorder');
eq(splayTrace.zagRoot, 3, 'zig-zag root');
eq(splayTrace.zagInorder, [2, 3, 4], 'zig-zag inorder');

if (failed) {
  console.error(`${failed} assertion(s) failed`);
  process.exit(1);
}
console.log(`ok ${catalog.length} compositions`);
for (const spec of catalog) {
  const frames = spec.steps.reduce((sum, item) => sum + item.frames, 0);
  console.log(`${spec.id}\t${spec.steps.length} steps\t${(frames / 30).toFixed(1)}s\tposter ${spec.posterStep}`);
}
