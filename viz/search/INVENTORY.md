# docs/search 可视化清单

方向数组和回溯的 `check` 下标都按参考代码，不另换一套。`yarn run check` 会核对 DFS 的 7 个拆分、BFS 与 A\* 的最短路、4 皇后的两组解、迭代加深深度和 IDA\* 阈值。

## 已做

| 词条 | 合成 id | 跟的是哪一段 |
| --- | --- | --- |
| `dfs.md` | `DfsPartition` | 把 6 拆成至多 3 个非降正整数。`n == 0` 时输出，`j` 从 `a` 枚举到剩余值 |
| `bfs.md` | `BfsMaze` | 迷宫。出队时判断终点，方向为右、左、下、上，入队时标记 |
| `backtracking.md` | `BacktrackingQueens` | `backtracking_1.cpp` 的列和对角线标记。棋盘用 n = 4，规则与 6×6 例题相同，解是 `2 4 1 3` 和 `3 1 4 2` |
| `bidirectional.md` | `BidirectionalBfs` | 「双向同时搜索」的单队列伪代码：起点标 1，终点标 2，走到另一侧的标记即相遇 |
| `astar.md` | `AStarGrid` | 每次取 `f = g + h` 最小的结点。`h` 为曼哈顿距离。格子边权为 1 |
| `iterative.md` | `IterativeDeepening` | 伪代码：`d > limit` 就返回，失败后把 limit 加一从头再搜。目标是深度 2 的结点 7 |
| `idastar.md` | `IdaStar` | 阈值从 `h(s)` 起，`f > C` 剪枝，下一阈值是超出的 `f` 的最小值。例子是一棵边权为正的树，所以不必做全局判重 |
| `heuristic.md` | `HeuristicKnapsack` | `heuristic_1.cpp`：按性价比排序，不选时用上界剪枝，超重时不选 |
| `alpha-beta.md` | `Minimax` | 文中的三路例：最差赢面 3、15、1，叶子含 12、20、22。双方最优时根为 15 |
| `alpha-beta.md` | `AlphaBeta` | 同一棵树从左往右。看到 1 之后 `α ≥ β`，不再看 12、20、22。参考代码在 `α ≥ β` 时 `break` |

## 还没做

| 词条 | 原因 |
| --- | --- |
| `dlx.md` | 精确覆盖和十字链表的操作步骤很长，这一轮没有拆完 |
| `alpha-beta.md` 后半 | 结点 A 到 L 的逐步 α、β 更新。前半的数字例子已经做成 `Minimax` 和 `AlphaBeta` |
| `bidirectional.md` 的 Meet in the middle | 折半枚举子集，和单队列广搜不是同一过程 |
| `bidirectional.md` 的八数码 | 页面后文改成两个 BFS 交替，和前面的单队列伪代码不同 |
| `opt.md` | 可行性剪枝和最优性剪枝的具体代码在启发式那一页，已经由 `HeuristicKnapsack` 覆盖。记忆化搜索还没有单独的合成 |
| `index.md` | 章节导语 |

A\* 在 `f` 相同时先比 `h`，再比入队顺序，只为了让演练可以重复。弹出的结点仍然是当时 `f` 最小的。
