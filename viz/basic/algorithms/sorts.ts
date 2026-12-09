import type {ArrayStep, Role, TreeStep} from "../../shared/types";
import {fill, paint, pushArray, pushTree} from "../../shared/trace";

/** Bubble sort, 1-based, matching the pseudocode on bubble-sort.md. */
export function bubbleSortTrace(input: number[]): ArrayStep[] {
  const A = [0, ...input];
  const n = input.length;
  const steps: ArrayStep[] = [];
  const view = () => A.slice(1);
  const mark = (roles: Role[], passDone: number) => {
    for (let k = 0; k < passDone && k < n; k++) roles[n - 1 - k] = "sorted";
    return roles;
  };
  pushArray(steps, view(), "初始", "下标从 1 开始。flag 先设为 true，只要还有相邻逆序就继续扫描。", fill(n), {
    indexBase: 1,
    note: "flag = true",
  });
  let flag = true;
  let pass = 0;
  while (flag) {
    flag = false;
    pass += 1;
    for (let i = 1; i <= n - 1; i++) {
      const roles = mark(paint(n, [[i - 1, "compare"], [i, "compare"]]), pass - 1);
      pushArray(
        steps,
        view(),
        `第 ${pass} 趟 · 比较`,
        `检查 A[${i}] 与 A[${i + 1}]。前面的更大就交换，并记下这一趟发生过交换。`,
        roles,
        {indexBase: 1, pointers: [{name: "i", index: i - 1}, {name: "i+1", index: i}], note: `flag = ${flag}`},
      );
      if (A[i] > A[i + 1]) {
        const tmp = A[i];
        A[i] = A[i + 1];
        A[i + 1] = tmp;
        flag = true;
        pushArray(
          steps,
          view(),
          `第 ${pass} 趟 · 交换`,
          `A[${i}] > A[${i + 1}]，交换这两个元素，flag = true。`,
          mark(paint(n, [[i - 1, "swap"], [i, "swap"]]), pass - 1),
          {indexBase: 1, pointers: [{name: "i", index: i - 1}, {name: "i+1", index: i}], note: "flag = true"},
        );
      }
    }
    if (!flag) {
      pushArray(steps, view(), "排序完成", "这一趟没有相邻元素需要交换，flag 保持 false，循环结束。", fill(n, "sorted"), {
        indexBase: 1,
        note: "flag = false",
      });
    } else {
      pushArray(
        steps,
        view(),
        `第 ${pass} 趟结束`,
        `经过 ${pass} 次扫描，末尾 ${pass} 项是最大的 ${pass} 项。`,
        mark(fill(n), pass),
        {indexBase: 1, note: "flag = true"},
      );
    }
  }
  return steps;
}

/** Selection sort, 1-based, matching the pseudocode on selection-sort.md. */
export function selectionSortTrace(input: number[]): ArrayStep[] {
  const A = [0, ...input];
  const n = input.length;
  const steps: ArrayStep[] = [];
  const view = () => A.slice(1);
  const sortedPrefix = (count: number, extra: Array<[number, Role]> = []): Role[] => {
    const roles = fill(n);
    for (let i = 0; i < count; i++) roles[i] = "sorted";
    return paint(n, extra, roles);
  };
  pushArray(steps, view(), "初始", "每一轮在 A[i..n] 里找最小元素，与 A[i] 交换。数组实现使用交换，因此不稳定。", fill(n), {
    indexBase: 1,
  });
  for (let i = 1; i <= n - 1; i++) {
    let ith = i;
    pushArray(steps, view(), `第 ${i} 轮`, `令 ith = ${i}，准备在下标 ${i + 1} 到 ${n} 里寻找更小的元素。`, sortedPrefix(i - 1, [[i - 1, "active"]]), {
      indexBase: 1,
      pointers: [{name: "i", index: i - 1}, {name: "ith", index: ith - 1}],
    });
    for (let j = i + 1; j <= n; j++) {
      const better = A[j] < A[ith];
      pushArray(
        steps,
        view(),
        `比较 A[${j}]`,
        better ? `A[${j}] < A[${ith}]，把 ith 更新为 ${j}。` : `A[${j}] 不小于 A[${ith}]，ith 保持 ${ith}。`,
        sortedPrefix(i - 1, [
          [i - 1, "active"],
          [ith - 1, "pivot"],
          [j - 1, "compare"],
        ]),
        {indexBase: 1, pointers: [{name: "j", index: j - 1}, {name: "ith", index: ith - 1}]},
      );
      if (better) ith = j;
    }
    const tmp = A[i];
    A[i] = A[ith];
    A[ith] = tmp;
    pushArray(
      steps,
      view(),
      `交换 A[${i}]`,
      ith === i ? `ith 仍是 ${i}，交换的是同一个位置。` : `把 A[${ith}] 与 A[${i}] 交换，第 ${i} 小的元素就位。`,
      sortedPrefix(i, [[i - 1, "swap"]]),
      {indexBase: 1, pointers: [{name: "i", index: i - 1}, {name: "ith", index: ith - 1}]},
    );
  }
  pushArray(steps, view(), "排序完成", "前 n-1 个位置都已放入对应的最小元素，最后一个位置自然有序。", fill(n, "sorted"), {
    indexBase: 1,
  });
  return steps;
}

/** Insertion sort, 1-based, matching the pseudocode on insertion-sort.md. */
export function insertionSortTrace(input: number[]): ArrayStep[] {
  const A = [0, ...input];
  const n = input.length;
  const steps: ArrayStep[] = [];
  const view = () => A.slice(1);
  const rolesFor = (sortedThrough: number, extra: Array<[number, Role]>): Role[] => {
    const roles = fill(n);
    for (let i = 0; i < sortedThrough && i < n; i++) roles[i] = "sorted";
    return paint(n, extra, roles);
  };
  pushArray(steps, view(), "初始", "只含 A[1] 的前缀已经有序。从 i = 2 开始，把 A[i] 插回前面的有序段。", rolesFor(1, []), {
    indexBase: 1,
  });
  for (let i = 2; i <= n; i++) {
    const key = A[i];
    let j = i - 1;
    pushArray(steps, view(), `取出 key`, `i = ${i}，key = A[${i}] = ${key}，j = ${i - 1}。`, rolesFor(i - 1, [[i - 1, "key"]]), {
      indexBase: 1,
      pointers: [{name: "i", index: i - 1}],
      note: `key = ${key}`,
    });
    while (j > 0 && A[j] > key) {
      pushArray(
        steps,
        view(),
        "后移",
        `j = ${j} 且 A[${j}] > key，把 A[${j}] 抄到 A[${j + 1}]，再令 j = ${j - 1}。`,
        rolesFor(0, [
          [j - 1, "compare"],
          [j, "write"],
        ]),
        {indexBase: 1, pointers: [{name: "j", index: j - 1}], note: `key = ${key}`},
      );
      A[j + 1] = A[j];
      j -= 1;
    }
    A[j + 1] = key;
    pushArray(steps, view(), "写入 key", `循环结束，把 key 写入 A[${j + 1}]。相等元素不会越过，所以排序稳定。`, rolesFor(i, [[j, "key"]]), {
      indexBase: 1,
      note: `key = ${key}`,
    });
  }
  return steps;
}

/**
 * Shell sort, 0-based, matching the 3h+1 implementation on shell-sort.md.
 * The gap insertion itself follows InsertionSort(h) in the process section:
 * shift while A[i] > v, rather than swapping only with `<`.
 */
export function shellSortTrace(input: number[]): ArrayStep[] {
  const A = input.slice();
  const n = A.length;
  const steps: ArrayStep[] = [];
  let h = 1;
  while (h < Math.floor(n / 3)) h = 3 * h + 1;
  pushArray(steps, A, "间距序列", `长度 ${n} 时，3h+1 的第一项是 h = ${h}。随后 h = floor(h / 3)，直到 h = 1。`, fill(n), {
    note: "下标从 0 开始，与页面 C++ 实现一致",
  });
  while (h >= 1) {
    pushArray(steps, A, `InsertionSort(${h})`, `把间距为 ${h} 的子序列分别做插入排序。`, fill(n, "range"), {
      note: `h = ${h}`,
    });
    for (let j = h; j < n; j++) {
      const v = A[j];
      let i = j - h;
      pushArray(steps, A, "取出 v", `j = ${j}，v = A[${j}] = ${v}，i = ${i}。`, paint(n, [[j, "key"], [i, "active"]]), {
        pointers: [{name: "j", index: j}, {name: "i", index: i}],
        note: `h = ${h}，v = ${v}`,
      });
      while (i >= 0 && A[i] > v) {
        pushArray(steps, A, "间隔后移", `i = ${i} 且 A[${i}] > v，令 A[${i + h}] = A[${i}]，再 i = i - h。`, paint(n, [[i, "compare"], [i + h, "write"]]), {
          pointers: [{name: "i", index: i}],
          note: `h = ${h}，v = ${v}`,
        });
        A[i + h] = A[i];
        i -= h;
      }
      A[i + h] = v;
      pushArray(steps, A, "写回 v", `把 v 写入 A[${i + h}]。`, paint(n, [[i + h, "key"]]), {
        note: `h = ${h}，v = ${v}`,
      });
    }
    h = Math.floor(h / 3);
  }
  pushArray(steps, A, "排序完成", "间距减到 1 之后的那一趟就是普通插入排序，整个数组有序。", fill(n, "sorted"));
  return steps;
}

/** Tournament sort (minimum tree), as described on tournament-sort.md. */
export function tournamentSortTrace(input: number[]): {steps: TreeStep[]; output: number[]} {
  const leaves = input.slice();
  const n = leaves.length;
  const steps: TreeStep[] = [];
  const output: number[] = [];
  const INF = 1e9;

  const nodeId = (round: number, index: number) => `r${round}-${index}`;

  function play(values: number[], title: string, caption: string): number {
    let level = values.slice();
    const nodes: {id: string; label: string; role: Role; children: string[]}[] = [];
    let round = 0;
    const leafIds = level.map((_, index) => nodeId(0, index));
    level.forEach((value, index) => {
      nodes.push({
        id: leafIds[index],
        label: value >= INF / 2 ? "∞" : String(value),
        role: value >= INF / 2 ? "dead" : "idle",
        children: [],
      });
    });
    let currentIds = leafIds;
    while (level.length > 1) {
      round += 1;
      const next: number[] = [];
      const nextIds: string[] = [];
      for (let i = 0; i < level.length; i += 2) {
        const id = nodeId(round, nextIds.length);
        if (i + 1 >= level.length) {
          next.push(level[i]);
          nextIds.push(id);
          nodes.push({
            id,
            label: level[i] >= INF / 2 ? "∞" : String(level[i]),
            role: "active",
            children: [currentIds[i]],
          });
        } else {
          const winner = level[i] <= level[i + 1] ? level[i] : level[i + 1];
          next.push(winner);
          nextIds.push(id);
          nodes.push({
            id,
            label: winner >= INF / 2 ? "∞" : String(winner),
            role: "compare",
            children: [currentIds[i], currentIds[i + 1]],
          });
        }
      }
      level = next;
      currentIds = nextIds;
    }
    const root = currentIds[0];
    const winnerIndex = values.findIndex((value) => value === level[0] && value < INF / 2);
    if (winnerIndex >= 0) nodes[winnerIndex].role = "found";
    pushTree(steps, nodes, root, title, caption, "红/亮色结点是这一轮较小的一方。无法配成一对的元素直接晋级。");
    return winnerIndex;
  }

  for (let taken = 0; taken < n; taken++) {
    const winner = play(
      leaves,
      `第 ${taken + 1} 次锦标赛`,
      "两两比较，较小者进入下一轮。根上的值就是当前最小元素。",
    );
    output.push(leaves[winner]);
    leaves[winner] = INF;
    pushTree(
      steps,
      leaves.map((value, index) => ({
        id: `done-${taken}-${index}`,
        label: value >= INF / 2 ? "∞" : String(value),
        role: (value >= INF / 2 ? "dead" : "idle") as Role,
        children: [],
      })),
      `done-${taken}-0`,
      "取出优胜者",
      `把刚选出的 ${output[output.length - 1]} 记入结果，并把对应叶子改成 ∞，下一轮不再当选。`,
      `已输出：${output.join(" ")}`,
    );
  }
  return {steps, output};
}

export const BUBBLE_INPUT = [5, 1, 4, 2, 8];
export const SELECTION_INPUT = [5, 1, 4, 2, 8];
export const INSERTION_INPUT = [5, 1, 4, 2, 8];
export const SHELL_INPUT = [6, 1, 5, 2, 8, 3, 7, 4];
export const TOURNAMENT_INPUT = [3, 1, 4, 2];
