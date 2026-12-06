# docs/basic 可视化清单

轨迹按页面里的伪代码或参考实现编写，`yarn run check` 会检查排序结果、二分下标、前缀和、倍增跳法和爬井步数。

## 已做

| 词条 | 合成 id | 跟的是哪一段 |
| --- | --- | --- |
| `bubble-sort.md` | `BubbleSort` | 伪代码：`flag` 与相邻交换，下标从 1 开始 |
| `selection-sort.md` | `SelectionSort` | 伪代码：`ith` 扫最小值再交换 |
| `insertion-sort.md` | `InsertionSort` | 伪代码：`key` 后移，相等不越过 |
| `shell-sort.md` | `ShellSort` | `3h+1` 间距，以及过程一节的 `InsertionSort(h)` |
| `merge-sort.md` | `MergeSort` | 递归归并，`[l, r)`，`b[j] < a[i]` 才取后段 |
| `merge-sort.md` | `MergeSortIterative` | 倍增法，段长 1、2、4… |
| `merge-sort.md` | `TwoPointerMerge` | 「合并」一节的双指针。词条正文里的双指针专页在 `docs/misc`，不在本章 |
| `divide-and-conquer.md` | `DivideConquer` | 页面上的 `merge_sort` 模板：分解、解决、合并 |
| `quick-sort.md` | `QuickSort` | `quick-sort_2.cpp`：主元取区间首元素 |
| `heap-sort.md` | `HeapSort` | `heap-sort_1.cpp` 的 `sift_down`，下标从 0 开始 |
| `counting-sort.md` | `CountingSort` | 伪代码：频数、前缀和、从右往左写入 `B` |
| `radix-sort.md` | `RadixLsd` | LSD 伪代码。关键字从个位排到最高位，内层是稳定计数排序 |
| `bucket-sort.md` | `BucketSort` | `bucket-sort_1.cpp`：`bucket_size = floor(w/n)+1`，桶内插入排序 |
| `binary.md` | `BinarySearch` | 升序数组查找，`mid = (l+r)>>1`，三种分支 |
| `binary.md` | `BinarySearchMiss` | 直到 `l > r`，返回 -1 |
| `binary.md` | `BinaryAnswer` | 第一种单调性，求最小可行整数，`r = mid` |
| `binary.md` | `TernarySearch` | 伪代码 `TernarySearch`，分点 `mid ± ε/3` |
| `prefix-sum.md` | `PrefixSum` | 一维：`S0 = 0`，`Si = S(i-1)+ai`，查询 `Sr - S(l-1)` |
| `enumerate.md` | `EnumeratePairs` | 和为 0 的数对：先 `j < i` 再乘 2，再按参考代码用桶 |
| `greedy.md` | `GreedyProductOrder` | 国王游戏：按 `a·b` 升序做邻项交换 |
| `binary-lifting.md` | `BinaryLifting` | 环上 `go` / `sum`，左闭右开，按 `m` 的二进制跳 |
| `simulate.md` | `ClimbingWorm` | `simulate_1.cpp`：先加 `u`，出井就不再减 `d` |
| `amortized-analysis.md` | `AmortizedVector` | 容量加倍的动态数组，以及记账法里每次预存 2 |
| `tournament-sort.md` | `TournamentSort` | 最小锦标赛树，胜者改成 ∞ 再比下一轮 |

## 还没做

| 词条 | 原因 |
| --- | --- |
| `tim-sort.md` | Run 识别、`MIN_RUN` 和归并栈策略篇幅长，还没拆成逐步轨迹 |
| `stl-sort.md` | 标准库没有唯一实现，页面也写明 `qsort` 不保证是快排 |
| `use-of-sort.md` | 讲排序的用途，没有单独的算法过程 |
| `sort-intro.md` | 总览 |
| `construction.md` | 题型说明，没有一支固定流程 |
| `complexity.md` | 复杂度定义，不是一支算法 |
| `binary.md` 其余 | `lower_bound` / `upper_bound`、实数二分、黄金分割法。三分法的伪代码已经覆盖 |
| `prefix-sum.md` 其余 | 二维容斥、逐维前缀和、差分 |
| `radix-sort.md` 的 MSD | 按相同关键字分组再递归，和已经做的 LSD 不是同一支流程 |
| `index.md` | 章节导语 |

双指针专页在 `docs/misc/two-pointer.md`，归并那一支已经放在 `TwoPointerMerge`。
