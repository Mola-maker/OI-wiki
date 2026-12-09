本页是图论部分的过程动画入口．动画在仓库的 `viz/graph` 里，用 Remotion 按文档中的步骤播放，画面用 Three.js 排成图．结点网格由 Blender 导出，打开页面时不再需要 Blender．

本地预览：进入 `viz/graph`，执行 `npm install`，再执行 `npm run dev`，浏览 `http://localhost:5173/?id=bfs`．把 `bfs` 换成下面的构图名即可．逐步说明与尚未覆盖的页面见 `viz/graph/INVENTORY.md`．

## BFS

构图 `bfs`．对应 [BFS](./bfs.md) 的队列实现：入队时打访问标记，记录距离 `d` 和前驱 `p`．

## DFS

构图 `dfs`．对应 [DFS](./dfs.md) 里先打标记、再递归未访问邻居的过程，旁边画出调用栈．

## 树的直径

构图 `diameter`．对应 [树的直径](./tree-diameter.md) 的两次 DFS，与参考实现一样从结点 1 出发，用严格大于更新最远点．

## Dijkstra

构图 `dijkstra`．对应 [最短路](./shortest-path.md) 中朴素 Dijkstra：维护已确定集合 S 和未确定集合 T，每次从 T 取出 dis 最小的点再松弛出边．

## Bellman-Ford

构图 `bellman-ford`．按文档的松弛式反复扫边．例子里有负权边，且从源点走不到负环，所以某一轮不再更新就停止．

## Floyd

构图 `floyd`．按中间点更新 `f[x][y] = min(f[x][y], f[x][k] + f[k][y])`，矩阵只在数值变小时停下来．

## Kruskal

构图 `kruskal`．对应 [最小生成树](./mst.md)：边权从小到大，并查集里不连通才加入．

## Prim

构图 `prim`．从根往外生长，每次把 rest 中 dis 最小的点并入，并用它更新还在 rest 里的邻居．同一张图上权和与 Kruskal 相同．

## Kahn

构图 `kahn`．对应 [拓扑排序](./topo.md) 的队列实现：维护入度为 0 的点，删边后把新的 0 入度点入队．

## Tarjan

构图 `tarjan`．对应 [强连通分量](./scc.md) 的 Tarjan 算法，维护 dfn、low 和栈，`dfn = low` 时弹栈．

## Kosaraju

构图 `kosaraju`．同一张有向图上做两遍 DFS：原图后序，再在反图上从完成时间晚的点开始．

## 割点

构图 `cut`．对应 [割点和桥](./cut.md) 示意图里的那张无向图．时间戳与页面一致，割点只有 2，且 `low[2] = 1`，`low[5] = low[6] = 3`．

## 桥

构图 `bridge`．无重边时把条件改成 `low[v] > dfn[u]`，标出桥．

## 二分图染色

构图 `bipartite` 是偶环上的 BFS 染色，`bipartite-odd` 是三角形上的同色冲突．对应 [二分图](./bi-graph.md) 的判定．

## Kuhn

构图 `kuhn`．对应 [二分图最大匹配](./graph-matching/bigraph-match.md)：只从左部找增广路，找到后沿路翻转匹配．

## Ford-Fulkerson

构图 `ford-fulkerson`．对应 [最大流](./flow/max-flow.md) 里用 DFS 选路的增广．第一条路会占住 `u→v`，下一条路走反向边把这段流量退掉．

## Edmonds-Karp

构图 `edmonds-karp`．同一张网络上改用 BFS 找边数最少的增广路，因此不会先走那条需要退流的路．

## Hierholzer

构图 `hierholzer`．对应 [欧拉图](./euler.md)：先找一条回路并删边，再把仍有剩余边的点上的子回路嵌回去．

## 还没有动画的内容

`bfs` 尚未包括双端队列 BFS 和优先队列 BFS．最短路尚未包括堆优化 Dijkstra、SPFA 和 Johnson．最小生成树尚未包括 Boruvka、次小生成树和 Kruskal 重构树．拓扑排序尚未包括 DFS 版和关键路径．强连通分量尚未包括 Garbow．匹配尚未包括 Hopcroft–Karp．最大流尚未包括 Dinic 和 Push-Relabel．

其余图论页面（例如 LCA、双连通分量、费用流、一般图匹配、弦图、支配树）这一轮没有动画．完整名单在 `viz/graph/INVENTORY.md`．
