# 图论可视化清单

这一轮在 `viz/graph` 里做了可重复的一步一帧模式：算法过程写成纯函数，Remotion 只负责把当前步画成 Three.js 场景。下面是相对 `docs/graph` 的覆盖情况。

## 已做

页面仍然以原文为准。动画只覆盖该页最常讲的主过程，页内其余算法见「同页未做」。

| 页面 | 构图 | 跟随的过程 |
| --- | --- | --- |
| `bfs.md` | `bfs` | 队列实现：入队时 `vis=1`，维护 `d` 与 `p` |
| `dfs.md` | `dfs` | 「过程」一节的递归结构 |
| `tree-diameter.md` | `diameter` | 参考实现的两次 DFS |
| `shortest-path.md` | `dijkstra` | 朴素 S/T：从 T 取 dis 最小的点再松弛 |
| `shortest-path.md` | `bellman-ford` | 按边反复松弛，本例含负权、无负环 |
| `shortest-path.md` | `floyd` | `f[x][y]=min(f[x][y], f[x][k]+f[k][y])` |
| `mst.md` | `kruskal` | 边权升序 + 并查集 |
| `mst.md` | `prim` | 从根生长，更新 rest 中的 dis |
| `topo.md` | `kahn` | 与页面 C++ 相同的队列 Kahn |
| `scc.md` | `tarjan` | dfn、low、栈，`dfn=low` 时弹栈 |
| `scc.md` | `kosaraju` | 原图后序，反图从完成时间晚的点再 DFS |
| `cut.md` | `cut` | 页面示意图那张图：割点只有 2，`low[2]=1`，`low[5]=low[6]=3` |
| `cut.md` | `bridge` | 无重边，`low[v]>dfn[u]` |
| `bi-graph.md` | `bipartite`、`bipartite-odd` | BFS 染色；奇环则同色冲突 |
| `graph-matching/bigraph-match.md` | `kuhn` | 从左部 DFS 找增广路并翻转匹配 |
| `flow/max-flow.md` | `ford-fulkerson` | DFS 先走会堵住的路，再用反向边退流 |
| `flow/max-flow.md` | `edmonds-karp` | 残量网络上 BFS 最短增广路 |
| `euler.md` | `hierholzer` | 先找回路、删边，再把子回路嵌进去 |

## 同页未做

-   `bfs.md`：双端队列 BFS、优先队列 BFS
-   `dfs.md`：用显式栈模拟的那一版实现（动画走的是递归过程）
-   `tree-diameter.md`：树形 DP
-   `shortest-path.md`：堆优化 Dijkstra、SPFA 的队列实现、Johnson
-   `mst.md`：Boruvka、次小生成树、瓶颈生成树、Kruskal 重构树
-   `topo.md`：DFS 拓扑排序、AOE 网与关键路径
-   `scc.md`：Garbow
-   `cut.md`：有重边时的桥
-   `graph-matching/bigraph-match.md`：Hopcroft–Karp、Dulmage–Mendelsohn 分解
-   `flow/max-flow.md`：Dinic、SAP、ISAP、Push-Relabel

## 未做的页面

这些页面这一轮没有动画。概念页没有逐步过程；其余是下一轮可以套同一套 `Tape` 记录的算法。

-   `index.md`、`concept.md`、`save.md`、`node.md`：概念或存图，没有单独的搜索过程
-   `dag.md`：用拓扑排序判定，过程已在 `kahn` 里
-   `flow.md`、`flow/min-cut.md`、`flow/min-cost.md`、`flow/bound.md`
-   `graph-matching/graph-match.md`、`bigraph-weight-match.md`、`general-match.md`、`general-weight-match.md`、`stable-match.md`
-   `2-sat.md`、`bcc.md`、`block-forest.md`、`chord.md`、`color.md`、`connectivity.md`
-   `diff-constraints.md`、`dmst.md`、`dominator-tree.md`、`dsu-on-tree.md`
-   `dynamic-tree-divide.md`、`hamilton.md`、`hld.md`、`kth-path.md`、`lca.md`、`lgv.md`
-   `matrix-tree.md`、`max-clique.md`、`mdst.md`、`min-cycle.md`、`mod-shortest-path.md`
-   `planar.md`、`prufer.md`、`rings-count.md`、`steiner-tree.md`、`stoer-wagner.md`
-   `tree-ahu.md`、`tree-basic.md`、`tree-center.md`、`tree-centroid.md`、`tree-divide.md`、`tree-hash.md`
-   `tree-random-walk.md`、`virtual-tree.md`、`graph-random-walk.md`

下一轮优先建议：DFS 拓扑、0-1 BFS、Dinic、Hopcroft–Karp、LCA 的倍增或 Tarjan、边双 / 点双。
