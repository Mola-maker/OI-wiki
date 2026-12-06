import type {FC} from "react";
import {framesFor} from "../shared/frames";
import {GridFilm, RowsFilm, TreeFilm} from "../shared/components/films";
import type {VizEntry} from "../basic/films";
import {
  aStarTrace,
  alphaBetaTrace,
  bfsMazeTrace,
  bidirectionalTrace,
  dfsPartitionTrace,
  heuristicKnapsackTrace,
  idaStarTrace,
  iddfsTrace,
  minimaxTrace,
  nQueensTrace,
  ASTAR_MAZE,
  HEURISTIC_CAPACITY,
  HEURISTIC_ITEMS,
  MAZE,
} from "./algorithms/search";

function pace(steps: number): number {
  if (steps > 90) return 10;
  if (steps > 48) return 14;
  return 18;
}

function entry(id: string, title: string, doc: string, steps: number, component: FC): VizEntry {
  return {id, title, doc, section: "search", component, durationInFrames: framesFor(steps, pace(steps)), steps};
}

const dfs = dfsPartitionTrace(6, 3);
const bfs = bfsMazeTrace(MAZE);
const queens = nQueensTrace(4);
const both = bidirectionalTrace(3, 3, [[1, 1]]);
const astar = aStarTrace(ASTAR_MAZE);
const mini = minimaxTrace();
const alpha = alphaBetaTrace();
const iddfs = iddfsTrace();
const ida = idaStarTrace();
const knap = heuristicKnapsackTrace(HEURISTIC_CAPACITY, HEURISTIC_ITEMS);

export const searchCatalog: VizEntry[] = [
  entry("DfsPartition", "DFS 枚举", "docs/search/dfs.md", dfs.steps.length, () => (
    <RowsFilm steps={dfs.steps} kicker="搜索 · DFS" source="docs/search/dfs.md：把 6 拆成至多 3 个非降正整数" hold={pace(dfs.steps.length)} />
  )),
  entry("BfsMaze", "BFS", "docs/search/bfs.md", bfs.steps.length, () => (
    <GridFilm steps={bfs.steps} kicker="搜索 · BFS" source="docs/search/bfs.md 迷宫例题，方向数组为右左下上" hold={pace(bfs.steps.length)} />
  )),
  entry("BacktrackingQueens", "回溯", "docs/search/backtracking.md", queens.steps.length, () => (
    <GridFilm steps={queens.steps} kicker="搜索 · 回溯" source="docs/search/backtracking.md N 皇后放置规则，演示 n = 4" hold={pace(queens.steps.length)} />
  )),
  entry("BidirectionalBfs", "双向搜索", "docs/search/bidirectional.md", both.steps.length, () => (
    <GridFilm steps={both.steps} kicker="搜索 · 双向广搜" source="docs/search/bidirectional.md 单队列伪代码" hold={pace(both.steps.length)} />
  )),
  entry("AStarGrid", "A*", "docs/search/astar.md", astar.steps.length, () => (
    <GridFilm steps={astar.steps} kicker="搜索 · A*" source="docs/search/astar.md：每次取 f = g + h 最小的结点" hold={pace(astar.steps.length)} />
  )),
  entry("IterativeDeepening", "迭代加深", "docs/search/iterative.md", iddfs.steps.length, () => (
    <TreeFilm steps={iddfs.steps} kicker="搜索 · 迭代加深" source="docs/search/iterative.md IDDFS 伪代码，目标结点 7" hold={pace(iddfs.steps.length)} />
  )),
  entry("IdaStar", "IDA*", "docs/search/idastar.md", ida.steps.length, () => (
    <TreeFilm steps={ida.steps} kicker="搜索 · IDA*" source="docs/search/idastar.md：用 f = g + h 限制一次 DFS 的阈值" hold={pace(ida.steps.length)} />
  )),
  entry("HeuristicKnapsack", "启发式搜索", "docs/search/heuristic.md", knap.steps.length, () => (
    <RowsFilm steps={knap.steps} kicker="搜索 · 启发式" source="docs/search/code/heuristic/heuristic_1.cpp" hold={pace(knap.steps.length)} />
  )),
  entry("Minimax", "Minimax", "docs/search/alpha-beta.md", mini.steps.length, () => (
    <TreeFilm steps={mini.steps} kicker="搜索 · Minimax" source="docs/search/alpha-beta.md 三路例：最差赢面 3、15、1" hold={pace(mini.steps.length)} />
  )),
  entry("AlphaBeta", "Alpha–Beta 剪枝", "docs/search/alpha-beta.md", alpha.steps.length, () => (
    <TreeFilm steps={alpha.steps} kicker="搜索 · Alpha–Beta" source="docs/search/alpha-beta.md：看到 1 之后剪掉 12、20、22" hold={pace(alpha.steps.length)} />
  )),
];
