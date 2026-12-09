import { binaryHeapBuildSpec, binaryHeapSpec } from './binaryHeap';
import { bstSpec } from './bst';
import { dequeSpec, circularQueueSpec, queueSpec, queueTwoStackSpec } from './queue';
import { dsuSpec } from './dsu';
import { fenwickSpec } from './fenwick';
import { linkedListSpec } from './linkedList';
import { monotonicQueueSpec, monotonicStackSpec } from './monotonic';
import { segmentSpec } from './segmentTree';
import { sparseSpec } from './sparseTable';
import { splaySpec } from './splay';
import { stackSpec } from './stack';
import { treapSpec } from './treap';
import type { VizSpec } from '../types';

export const catalog: VizSpec[] = [
  stackSpec,
  queueSpec,
  queueTwoStackSpec,
  circularQueueSpec,
  dequeSpec,
  linkedListSpec,
  binaryHeapSpec,
  binaryHeapBuildSpec,
  dsuSpec,
  fenwickSpec,
  segmentSpec,
  sparseSpec,
  bstSpec,
  monotonicStackSpec,
  monotonicQueueSpec,
  treapSpec,
  splaySpec,
];
