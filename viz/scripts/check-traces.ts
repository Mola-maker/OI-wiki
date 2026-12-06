import {isSorted, sortedCopy} from "../shared/trace";
import {
  bubbleSortTrace,
  insertionSortTrace,
  selectionSortTrace,
  shellSortTrace,
  tournamentSortTrace,
  BUBBLE_INPUT,
  INSERTION_INPUT,
  SELECTION_INPUT,
  SHELL_INPUT,
  TOURNAMENT_INPUT,
} from "../basic/algorithms/sorts";
import {
  heapSortTrace,
  mergeSortIterativeTrace,
  mergeSortTrace,
  quickSortTrace,
  twoPointerMergeTrace,
  HEAP_INPUT,
  MERGE_INPUT,
  QUICK_INPUT,
  TWO_POINTER_A,
  TWO_POINTER_B,
} from "../basic/algorithms/divide";
import {
  bucketSortTrace,
  countingSortTrace,
  radixLsdTrace,
  BUCKET_INPUT,
  BUCKET_W,
  COUNTING_INPUT,
  COUNTING_W,
  RADIX_INPUT,
} from "../basic/algorithms/linear";
import {
  binaryAnswerTrace,
  binaryLiftingTrace,
  binarySearchTrace,
  climbingWormTrace,
  enumeratePairsTrace,
  prefixSumTrace,
  ternarySearchTrace,
  BINARY_ARRAY,
  ENUMERATE_ARRAY,
  LIFT_K,
  LIFT_M,
  LIFT_WEIGHTS,
  PREFIX_ARRAY,
} from "../basic/algorithms/more";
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
} from "../search/algorithms/search";

let failed = 0;
function check(name: string, cond: boolean, detail = ""): void {
  if (!cond) {
    failed += 1;
    console.error(`FAIL ${name} ${detail}`);
  } else {
    console.log(`ok   ${name}`);
  }
}

function lastValues(steps: {values: number[]}[]): number[] {
  return steps[steps.length - 1].values;
}

check("bubble", isSorted(lastValues(bubbleSortTrace(BUBBLE_INPUT))));
check("selection", isSorted(lastValues(selectionSortTrace(SELECTION_INPUT))));
check("insertion", isSorted(lastValues(insertionSortTrace(INSERTION_INPUT))));
check("shell", isSorted(lastValues(shellSortTrace(SHELL_INPUT))));
check("merge", isSorted(lastValues(mergeSortTrace(MERGE_INPUT, "pointers"))));
check("merge-calls", isSorted(lastValues(mergeSortTrace(MERGE_INPUT, "calls"))));
check("merge-up", isSorted(lastValues(mergeSortIterativeTrace(MERGE_INPUT))));
check("quick", isSorted(lastValues(quickSortTrace(QUICK_INPUT))));
check("heap", isSorted(lastValues(heapSortTrace(HEAP_INPUT))));

const stable = mergeSortTrace([2, 1, 2], "pointers");
check("merge-stable-values", lastValues(stable).join(",") === "1,2,2");

const merged = twoPointerMergeTrace(TWO_POINTER_A, TWO_POINTER_B);
const mergedValues = merged[merged.length - 1].bars?.map((bar) => bar.value) ?? [];
check("two-pointer", mergedValues.join(",") === "1,2,4,4,4,7,8", mergedValues.join(","));

const counting = countingSortTrace(COUNTING_INPUT, COUNTING_W);
check("counting", counting.output.join(",") === sortedCopy(COUNTING_INPUT).join(","), counting.output.join(","));

const radix = radixLsdTrace(RADIX_INPUT);
check("radix", radix.output.join(",") === sortedCopy(RADIX_INPUT).join(","), radix.output.join(","));

const bucket = bucketSortTrace(BUCKET_INPUT, BUCKET_W);
check("bucket", bucket.output.join(",") === sortedCopy(BUCKET_INPUT).join(","), bucket.output.join(","));

const tour = tournamentSortTrace(TOURNAMENT_INPUT);
check("tournament", tour.output.join(",") === "1,2,3,4", tour.output.join(","));

const found = binarySearchTrace(BINARY_ARRAY, 7);
check("binary-hit", found.index === 4);
const miss = binarySearchTrace(BINARY_ARRAY, 6);
check("binary-miss", miss.index === -1);

const answer = binaryAnswerTrace(1, 20, (x) => x * x >= 30, "test");
check("binary-answer", answer.answer === 6);

const ternary = ternarySearchTrace((x) => -((x - 8) ** 2), 0, 12, 1);
check("ternary", Math.abs(ternary.x - 8) < 0.5, String(ternary.x));

const prefix = prefixSumTrace(PREFIX_ARRAY, 2, 4);
check("prefix", prefix.sum === 10);

const pairs = enumeratePairsTrace(ENUMERATE_ARRAY);
check("enumerate", pairs.answer === 4);

const worm = climbingWormTrace(3, 1, 10);
check("worm", worm.time === 5);

function bruteLift(weights: number[], k: number, m: number): number {
  const n = weights.length;
  let x = 1;
  let sum = 0;
  for (let step = 0; step < m; step++) {
    sum += weights[x - 1];
    x = ((x + k) % n) + 1;
  }
  return sum;
}
const lift = binaryLiftingTrace(LIFT_WEIGHTS, LIFT_K, LIFT_M);
check("lifting", lift.sum === bruteLift(LIFT_WEIGHTS, LIFT_K, LIFT_M), `${lift.sum} vs ${bruteLift(LIFT_WEIGHTS, LIFT_K, LIFT_M)}`);

const dfs = dfsPartitionTrace(6, 3);
check(
  "dfs-count",
  dfs.schemes.length === 7,
  String(dfs.schemes.length),
);
check(
  "dfs-valid",
  dfs.schemes.every((scheme) => scheme.length <= 3 && scheme.reduce((s, v) => s + v, 0) === 6 && scheme.every((value, index) => index === 0 || value >= scheme[index - 1])),
);

const bfs = bfsMazeTrace(MAZE);
check("bfs-reach", bfs.reached && bfs.distance === gridBfs(MAZE), String(bfs.distance));

const queens = nQueensTrace(4);
check("queens", queens.total === 2 && queens.solutions.map((row) => row.join("")).join("|") === "2413|3142", queens.solutions.map((row) => row.join("")).join("|"));

const both = bidirectionalTrace(3, 3, [[1, 1]]);
check("bidirectional", both.met);

function gridBfs(maze: string[]): number {
  const g = maze.map((row) => row.split(""));
  const n = g.length;
  const m = g[0].length;
  const q: Array<[number, number, number]> = [[0, 0, 0]];
  const seen = new Set(["0,0"]);
  const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  while (q.length) {
    const [r, c, d] = q.shift()!;
    if (r === n - 1 && c === m - 1) return d;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (nr < 0 || nc < 0 || nr >= n || nc >= m || g[nr][nc] === "#" || seen.has(key)) continue;
      seen.add(key);
      q.push([nr, nc, d + 1]);
    }
  }
  return -1;
}
const astar = aStarTrace(ASTAR_MAZE);
check("astar", astar.cost === gridBfs(ASTAR_MAZE) && astar.cost === 4, String(astar.cost));

const mini = minimaxTrace();
check("minimax", mini.value === 15);
const alpha = alphaBetaTrace();
check("alphabeta", alpha.value === 15 && alpha.pruned.includes("R2") && alpha.pruned.includes("R4"));

const deep = iddfsTrace();
check("iddfs", deep.depth === 2);
const ida = idaStarTrace();
check("idastar", ida.cost === 3 && ida.thresholds[0] === 2 && ida.thresholds.includes(3), ida.thresholds.join(","));

function bruteKnap(cap: number, items: Array<[number, number]>): number {
  let best = 0;
  const n = items.length;
  const walk = (i: number, left: number, value: number) => {
    if (i === n) {
      best = Math.max(best, value);
      return;
    }
    walk(i + 1, left, value);
    if (items[i][0] <= left) walk(i + 1, left - items[i][0], value + items[i][1]);
  };
  walk(0, cap, 0);
  return best;
}
const knap = heuristicKnapsackTrace(HEURISTIC_CAPACITY, HEURISTIC_ITEMS);
check("heuristic", knap.answer === bruteKnap(HEURISTIC_CAPACITY, HEURISTIC_ITEMS), `${knap.answer}`);

const counts = {
  bubble: bubbleSortTrace(BUBBLE_INPUT).length,
  dfs: dfs.schemes.length,
  dfsSteps: dfs.steps.length,
  queensSteps: queens.steps.length,
  astarSteps: astar.steps.length,
  idaSteps: ida.steps.length,
};
console.log("steps", counts);
if (failed) {
  console.error(`${failed} checks failed`);
  process.exit(1);
}
console.log("all checks passed");
