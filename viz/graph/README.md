# 图论过程可视化

用 Remotion、React 和 Three.js 把 `docs/graph` 里最常讲的算法过程逐步演出来。结点是 Blender 导出的 glTF，播放时只读这个文件，不会再调用 Blender。

## 预览

```bash
cd viz/graph
npm install
npm run dev
```

浏览器打开 `http://localhost:5173/?id=bfs`。左侧可以换算法。`id` 与 Remotion 构图名相同。

时间轴预览（Remotion Studio）：

```bash
npm run studio
```

导出某一帧：

```bash
npx remotion still src/index.ts bfs out/bfs.png --frame=280
```

算法步骤不依赖浏览器，可以直接检查：

```bash
npm test
npm run typecheck
```

## 构图

| id | 算法 | 文档 |
| --- | --- | --- |
| `bfs` | 队列 BFS，入队时标记，记录 `d` 与 `p` | `docs/graph/bfs.md` |
| `dfs` | 递归 DFS | `docs/graph/dfs.md` |
| `diameter` | 两次 DFS 求树的直径 | `docs/graph/tree-diameter.md` |
| `dijkstra` | 朴素 Dijkstra（S / T 与松弛） | `docs/graph/shortest-path.md` |
| `bellman-ford` | 按轮松弛，可处理负权 | `docs/graph/shortest-path.md` |
| `floyd` | 按中间点 k 更新距离矩阵 | `docs/graph/shortest-path.md` |
| `kruskal` | 排序加边，并查集判环 | `docs/graph/mst.md` |
| `prim` | 从一点生长 | `docs/graph/mst.md` |
| `kahn` | 队列拓扑排序 | `docs/graph/topo.md` |
| `tarjan` | Tarjan SCC（dfn / low / 栈） | `docs/graph/scc.md` |
| `kosaraju` | 两遍 DFS | `docs/graph/scc.md` |
| `cut` | 割点，例子与页面示意图一致 | `docs/graph/cut.md` |
| `bridge` | 无重边时的桥 | `docs/graph/cut.md` |
| `bipartite` | BFS 2-染色 | `docs/graph/bi-graph.md` |
| `bipartite-odd` | 奇环导致染色冲突 | `docs/graph/bi-graph.md` |
| `kuhn` | 二分图增广路 | `docs/graph/graph-matching/bigraph-match.md` |
| `ford-fulkerson` | DFS 选路，演示退流 | `docs/graph/flow/max-flow.md` |
| `edmonds-karp` | BFS 最短增广路 | `docs/graph/flow/max-flow.md` |
| `hierholzer` | 找回路再嵌套 | `docs/graph/euler.md` |

每段动画的旁白使用文档里的说法：入队打标、松弛、并查集、dfn/low、增广路、剩余容量。步骤由 `src/walks/` 里的过程记录生成，`npm test` 会核对距离、拓扑序、强连通分量、匹配大小、最大流和欧拉回路。

还没做成动画的页面写在 [INVENTORY.md](./INVENTORY.md)，百科页上的入口是 [docs/graph/process-viz.md](../../docs/graph/process-viz.md)。

## Blender

源文件是 `blender/graph-primitives.blend`（圆柱结点与箭头）。重新导出：

```bash
blender --background --python viz/graph/blender/make_assets.py -- viz/graph
```

或在 `viz/graph` 里执行 `npm run export:blender`。产物是 `public/models/node.glb` 与 `public/models/arrow.glb`。没有 Blender 时，这三份文件已经在仓库里，Remotion 直接读取 glTF。
