import type {FC} from "react";
import {framesFor} from "../shared/frames";
import {ArrayFilm, RowsFilm, TreeFilm} from "../shared/components/films";
import {bubbleSortTrace, insertionSortTrace, selectionSortTrace, shellSortTrace, tournamentSortTrace, BUBBLE_INPUT, INSERTION_INPUT, SELECTION_INPUT, SHELL_INPUT, TOURNAMENT_INPUT} from "./algorithms/sorts";
import {heapSortTrace, mergeSortIterativeTrace, mergeSortTrace, quickSortTrace, twoPointerMergeTrace, HEAP_INPUT, MERGE_INPUT, QUICK_INPUT, TWO_POINTER_A, TWO_POINTER_B} from "./algorithms/divide";
import {bucketSortTrace, countingSortTrace, radixLsdTrace, BUCKET_INPUT, BUCKET_W, COUNTING_INPUT, COUNTING_W, RADIX_INPUT} from "./algorithms/linear";
import {amortizedVectorTrace, binaryAnswerTrace, binaryLiftingTrace, binarySearchTrace, climbingWormTrace, enumeratePairsTrace, greedyOrderTrace, prefixSumTrace, ternarySearchTrace, BINARY_ARRAY, ENUMERATE_ARRAY, GREEDY_ITEMS, LIFT_K, LIFT_M, LIFT_WEIGHTS, PREFIX_ARRAY} from "./algorithms/more";

export interface VizEntry {
  id: string;
  title: string;
  doc: string;
  section: "basic" | "search";
  component: FC;
  durationInFrames: number;
  steps: number;
}

function pace(steps: number): number {
  if (steps > 90) return 10;
  if (steps > 48) return 14;
  return 18;
}

function entry(
  id: string,
  title: string,
  doc: string,
  steps: number,
  component: FC,
): VizEntry {
  return {
    id,
    title,
    doc,
    section: "basic",
    component,
    durationInFrames: framesFor(steps, pace(steps)),
    steps,
  };
}

const bubble = bubbleSortTrace(BUBBLE_INPUT);
const selection = selectionSortTrace(SELECTION_INPUT);
const insertion = insertionSortTrace(INSERTION_INPUT);
const shell = shellSortTrace(SHELL_INPUT);
const tournament = tournamentSortTrace(TOURNAMENT_INPUT);
const merge = mergeSortTrace(MERGE_INPUT, "pointers");
const divide = mergeSortTrace(MERGE_INPUT, "calls");
const mergeUp = mergeSortIterativeTrace(MERGE_INPUT);
const twoPointer = twoPointerMergeTrace(TWO_POINTER_A, TWO_POINTER_B);
const quick = quickSortTrace(QUICK_INPUT);
const heap = heapSortTrace(HEAP_INPUT);
const counting = countingSortTrace(COUNTING_INPUT, COUNTING_W);
const radix = radixLsdTrace(RADIX_INPUT);
const bucket = bucketSortTrace(BUCKET_INPUT, BUCKET_W);
const binary = binarySearchTrace(BINARY_ARRAY, 7);
const binaryMiss = binarySearchTrace(BINARY_ARRAY, 6);
const answer = binaryAnswerTrace(1, 20, (x) => x * x >= 30, "check(x) 为 x² ≥ 30。这是单调不减的 01 序列，二分的是最小可行解。");
const ternary = ternarySearchTrace((x) => -((x - 8) ** 2), 0, 12, 1);
const prefix = prefixSumTrace(PREFIX_ARRAY, 2, 4);
const enumerate = enumeratePairsTrace(ENUMERATE_ARRAY);
const greedy = greedyOrderTrace(GREEDY_ITEMS);
const lifting = binaryLiftingTrace(LIFT_WEIGHTS, LIFT_K, LIFT_M);
const worm = climbingWormTrace(3, 1, 10);
const vector = amortizedVectorTrace(5);

export const basicCatalog: VizEntry[] = [
  entry("BubbleSort", "冒泡排序", "docs/basic/bubble-sort.md", bubble.length, () => (
    <ArrayFilm steps={bubble} kicker="基础算法 · 冒泡排序" source="docs/basic/bubble-sort.md 伪代码，下标从 1 开始" hold={pace(bubble.length)} />
  )),
  entry("SelectionSort", "选择排序", "docs/basic/selection-sort.md", selection.length, () => (
    <ArrayFilm steps={selection} kicker="基础算法 · 选择排序" source="docs/basic/selection-sort.md 伪代码，下标从 1 开始" hold={pace(selection.length)} />
  )),
  entry("InsertionSort", "插入排序", "docs/basic/insertion-sort.md", insertion.length, () => (
    <ArrayFilm steps={insertion} kicker="基础算法 · 插入排序" source="docs/basic/insertion-sort.md 伪代码，下标从 1 开始" hold={pace(insertion.length)} />
  )),
  entry("ShellSort", "希尔排序", "docs/basic/shell-sort.md", shell.length, () => (
    <ArrayFilm steps={shell} kicker="基础算法 · 希尔排序" source="docs/basic/shell-sort.md 的 3h+1 间距与 InsertionSort(h)" hold={pace(shell.length)} />
  )),
  entry("MergeSort", "归并排序", "docs/basic/merge-sort.md", merge.length, () => (
    <ArrayFilm steps={merge} kicker="基础算法 · 归并排序" source="docs/basic/merge-sort.md 递归实现，区间为 [l, r)" hold={pace(merge.length)} />
  )),
  entry("MergeSortIterative", "归并排序（倍增）", "docs/basic/merge-sort.md", mergeUp.length, () => (
    <ArrayFilm steps={mergeUp} kicker="基础算法 · 倍增归并" source="docs/basic/merge-sort.md 倍增法实现" hold={pace(mergeUp.length)} />
  )),
  entry("TwoPointerMerge", "双指针合并", "docs/basic/merge-sort.md", twoPointer.length, () => (
    <RowsFilm steps={twoPointer} kicker="基础算法 · 双指针" source="docs/basic/merge-sort.md「合并」：a[i] 与 b[j] 取较小者" hold={pace(twoPointer.length)} />
  )),
  entry("DivideConquer", "分治", "docs/basic/divide-and-conquer.md", divide.length, () => (
    <ArrayFilm steps={divide} kicker="基础算法 · 分治" source="docs/basic/divide-and-conquer.md 的 merge_sort 模板：分解、解决、合并" hold={pace(divide.length)} />
  )),
  entry("QuickSort", "快速排序", "docs/basic/quick-sort.md", quick.length, () => (
    <ArrayFilm steps={quick} kicker="基础算法 · 快速排序" source="docs/basic/code/quick-sort/quick-sort_2.cpp，主元取区间首元素" hold={pace(quick.length)} />
  )),
  entry("HeapSort", "堆排序", "docs/basic/heap-sort.md", heap.length, () => (
    <ArrayFilm steps={heap} kicker="基础算法 · 堆排序" source="docs/basic/code/heap-sort/heap-sort_1.cpp，下标从 0 开始" hold={pace(heap.length)} />
  )),
  entry("CountingSort", "计数排序", "docs/basic/counting-sort.md", counting.steps.length, () => (
    <RowsFilm steps={counting.steps} kicker="基础算法 · 计数排序" source="docs/basic/counting-sort.md 伪代码" hold={pace(counting.steps.length)} />
  )),
  entry("RadixLsd", "LSD 基数排序", "docs/basic/radix-sort.md", radix.steps.length, () => (
    <RowsFilm steps={radix.steps} kicker="基础算法 · 基数排序" source="docs/basic/radix-sort.md LSD 伪代码，内层为计数排序" hold={pace(radix.steps.length)} />
  )),
  entry("BucketSort", "桶排序", "docs/basic/bucket-sort.md", bucket.steps.length, () => (
    <RowsFilm steps={bucket.steps} kicker="基础算法 · 桶排序" source="docs/basic/code/bucket-sort/bucket-sort_1.cpp" hold={pace(bucket.steps.length)} />
  )),
  entry("BinarySearch", "二分查找", "docs/basic/binary.md", binary.steps.length, () => (
    <ArrayFilm steps={binary.steps} kicker="基础算法 · 二分查找" source="docs/basic/binary.md，在升序数组中查找 7" hold={pace(binary.steps.length)} />
  )),
  entry("BinarySearchMiss", "二分查找（未找到）", "docs/basic/binary.md", binaryMiss.steps.length, () => (
    <ArrayFilm steps={binaryMiss.steps} kicker="基础算法 · 二分查找" source="docs/basic/binary.md，查找 6，直到 l > r" hold={pace(binaryMiss.steps.length)} />
  )),
  entry("BinaryAnswer", "二分答案", "docs/basic/binary.md", answer.steps.length, () => (
    <RowsFilm steps={answer.steps} kicker="基础算法 · 二分答案" source="docs/basic/binary.md 求最小可行整数" hold={pace(answer.steps.length)} />
  )),
  entry("TernarySearch", "三分查找", "docs/basic/binary.md", ternary.steps.length, () => (
    <RowsFilm steps={ternary.steps} kicker="基础算法 · 三分法" source="docs/basic/binary.md TernarySearch 伪代码" hold={pace(ternary.steps.length)} />
  )),
  entry("PrefixSum", "前缀和", "docs/basic/prefix-sum.md", prefix.steps.length, () => (
    <RowsFilm steps={prefix.steps} kicker="基础算法 · 前缀和" source="docs/basic/prefix-sum.md 一维前缀和" hold={pace(prefix.steps.length)} />
  )),
  entry("EnumeratePairs", "枚举", "docs/basic/enumerate.md", enumerate.steps.length, () => (
    <RowsFilm steps={enumerate.steps} kicker="基础算法 · 枚举" source="docs/basic/enumerate.md 和为 0 的有序数对" hold={pace(enumerate.steps.length)} />
  )),
  entry("GreedyProductOrder", "贪心排序", "docs/basic/greedy.md", greedy.length, () => (
    <RowsFilm steps={greedy} kicker="基础算法 · 贪心" source="docs/basic/greedy.md 国王游戏：按 a·b 升序" hold={pace(greedy.length)} />
  )),
  entry("BinaryLifting", "倍增", "docs/basic/binary-lifting.md", lifting.steps.length, () => (
    <RowsFilm steps={lifting.steps} kicker="基础算法 · 倍增" source="docs/basic/binary-lifting.md 环上跳跃的 go / sum" hold={pace(lifting.steps.length)} />
  )),
  entry("ClimbingWorm", "模拟", "docs/basic/simulate.md", worm.steps.length, () => (
    <RowsFilm steps={worm.steps} kicker="基础算法 · 模拟" source="docs/basic/simulate.md Climbing Worm" hold={pace(worm.steps.length)} />
  )),
  entry("AmortizedVector", "均摊分析", "docs/basic/amortized-analysis.md", vector.length, () => (
    <RowsFilm steps={vector} kicker="基础算法 · 均摊" source="docs/basic/amortized-analysis.md 动态数组加倍" hold={pace(vector.length)} />
  )),
  entry("TournamentSort", "锦标赛排序", "docs/basic/tournament-sort.md", tournament.steps.length, () => (
    <TreeFilm steps={tournament.steps} kicker="基础算法 · 锦标赛排序" source="docs/basic/tournament-sort.md 最小锦标赛树" hold={pace(tournament.steps.length)} />
  )),
];
