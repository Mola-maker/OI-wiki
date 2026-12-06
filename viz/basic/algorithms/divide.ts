import type {ArrayStep, Role, RowsStep} from "../../shared/types";
import {fill, paint, pushArray} from "../../shared/trace";

function mergeInto(a: number[], b: number[]): {steps: RowsStep[]; merged: number[]} {
  const steps: RowsStep[] = [];
  const c: number[] = [];
  let i = 0;
  let j = 0;
  const snap = (title: string, caption: string, writeAt?: number) => {
    const aCells = a.map((value, index) => ({
      text: String(value),
      role: index === i ? ("active" as const) : index < i ? ("sorted" as const) : ("idle" as const),
    }));
    const bCells = b.map((value, index) => ({
      text: String(value),
      role: index === j ? ("compare" as const) : index < j ? ("sorted" as const) : ("idle" as const),
    }));
    const cCells = c.map((value, index) => ({
      text: String(value),
      role: index === writeAt ? ("write" as const) : ("sorted" as const),
    }));
    steps.push({
      title,
      caption,
      rows: [
        {label: "a / i", cells: aCells},
        {label: "b / j", cells: bCells},
        {label: "c / k", cells: cCells.length ? cCells : [{text: "—", role: "idle"}]},
      ],
      bars: c.map((value, index) => ({value, role: index === writeAt ? "write" : "sorted"})),
      note: "实现先判断 b[j] < a[i]；否则取 a。相等时取前段，保证稳定。",
    });
  };
  snap("两个有序段", "从左往右用一对指针扫描 a 和 b，每次把较小的写入 c。");
  while (i < a.length && j < b.length) {
    if (b[j] < a[i]) {
      c.push(b[j]);
      snap("写入 b", `b[${j}] < a[${i}]，把 b[${j}] = ${b[j]} 写入 c。`, c.length - 1);
      j += 1;
    } else {
      c.push(a[i]);
      snap("写入 a", `b[${j}] 不小于 a[${i}]，把 a[${i}] = ${a[i]} 写入 c。`, c.length - 1);
      i += 1;
    }
  }
  while (i < a.length) {
    c.push(a[i]);
    snap("追加 a", "b 已经用完，把 a 的剩余元素接上。", c.length - 1);
    i += 1;
  }
  while (j < b.length) {
    c.push(b[j]);
    snap("追加 b", "a 已经用完，把 b 的剩余元素接上。", c.length - 1);
    j += 1;
  }
  return {steps, merged: c};
}

export function twoPointerMergeTrace(a: number[], b: number[]): RowsStep[] {
  return mergeInto(a, b).steps;
}

export function mergeSortTrace(input: number[], detail: "pointers" | "calls"): ArrayStep[] {
  const A = input.slice();
  const steps: ArrayStep[] = [];
  const n = A.length;
  const stack: string[] = [];

  const rangeRoles = (l: number, r: number, extra: Array<[number, Role]> = []): Role[] => {
    const roles = fill(n, "dead");
    for (let i = l; i < r; i++) roles[i] = "range";
    return paint(n, extra, roles);
  };

  const mergeRange = (l: number, mid: number, r: number) => {
    const tmp: number[] = [];
    let i = l;
    let j = mid;
    while (i < mid && j < r) {
      if (detail === "pointers") {
        pushArray(
          steps,
          A,
          "合并 · 比较",
          `区间 [${l}, ${r}) 由 [${l}, ${mid}) 与 [${mid}, ${r}) 合并。比较 A[${i}] 与 A[${j}]。`,
          rangeRoles(l, r, [
            [i, "active"],
            [j, "compare"],
          ]),
          {pointers: [{name: "i", index: i}, {name: "j", index: j}], note: stack.join(" → ")},
        );
      }
      if (A[j] < A[i]) {
        tmp.push(A[j]);
        j += 1;
      } else {
        tmp.push(A[i]);
        i += 1;
      }
    }
    while (i < mid) tmp.push(A[i++]);
    while (j < r) tmp.push(A[j++]);
    for (let k = l; k < r; k++) A[k] = tmp[k - l];
    pushArray(
      steps,
      A,
      detail === "calls" ? "合并" : "合并写回",
      `把有序的左右两段按稳定规则写回 [${l}, ${r})。`,
      rangeRoles(l, r, A.slice(l, r).map((_, offset) => [l + offset, "sorted"] as [number, Role])),
      {note: stack.join(" → ") || "merge"},
    );
  };

  const sort = (l: number, r: number) => {
    stack.push(`[${l}, ${r})`);
    if (r - l <= 1) {
      pushArray(steps, A, "解决", `区间 [${l}, ${r}) 长度不超过 1，本身有序，直接返回。`, rangeRoles(l, r, [[l, "found"]]), {
        note: stack.join(" → "),
      });
      stack.pop();
      return;
    }
    const mid = l + ((r - l) >> 1);
    pushArray(
      steps,
      A,
      "分解",
      `区间 [${l}, ${r}) 长于 1，取 mid = ${mid}，分成 [${l}, ${mid}) 与 [${mid}, ${r})。`,
      rangeRoles(l, r, [[mid, "pivot"]]),
      {note: stack.join(" → ")},
    );
    sort(l, mid);
    sort(mid, r);
    mergeRange(l, mid, r);
    stack.pop();
  };

  pushArray(steps, A, "开始", "归并排序处理半开区间 [l, r)。mid = l + floor((r - l) / 2)。", fill(n));
  sort(0, n);
  pushArray(steps, A, "排序完成", "左右两半分别有序后再合并，整个数组有序。", fill(n, "sorted"));
  return steps;
}

/** Bottom-up merge sort, matching the doubling loop on merge-sort.md. */
export function mergeSortIterativeTrace(input: number[]): ArrayStep[] {
  const A = input.slice();
  const n = A.length;
  const steps: ArrayStep[] = [];
  pushArray(steps, A, "切成单位段", "长度为 1 的段已经有序。随后按 1、2、4… 的段长两两合并。", fill(n));
  for (let seg = 1; seg < n; seg <<= 1) {
    for (let left1 = 0; left1 < n - seg; left1 += seg + seg) {
      const right1 = left1 + seg;
      const left2 = right1;
      const right2 = Math.min(left2 + seg, n);
      const tmp = A.slice();
      let i = left1;
      let j = left2;
      let k = left1;
      while (i < right1 && j < right2) {
        if (A[j] < A[i]) tmp[k++] = A[j++];
        else tmp[k++] = A[i++];
      }
      while (i < right1) tmp[k++] = A[i++];
      while (j < right2) tmp[k++] = A[j++];
      for (let t = left1; t < right2; t++) A[t] = tmp[t];
      const roles = fill(n, "dead");
      for (let t = left1; t < right2; t++) roles[t] = "sorted";
      pushArray(
        steps,
        A,
        `段长 ${seg}`,
        `合并 [${left1}, ${right1}) 与 [${left2}, ${right2})。最后一段长度可以小于 ${seg}。`,
        roles,
        {note: left1 + seg >= n ? "只剩一段时这一轮不会进入循环" : `seg = ${seg}`},
      );
    }
  }
  pushArray(steps, A, "排序完成", "只剩一个有序段时，它就是排好序的原数组。", fill(n, "sorted"));
  return steps;
}

/** Quicksort, pivot = A[low], matching quick-sort_2.cpp. */
export function quickSortTrace(input: number[]): ArrayStep[] {
  const A = input.slice();
  const n = A.length;
  const steps: ArrayStep[] = [];

  const rolesFor = (low: number, high: number, extra: Array<[number, Role]>): Role[] => {
    const roles = fill(n, "dead");
    for (let i = low; i <= high; i++) roles[i] = "range";
    return paint(n, extra, roles);
  };

  const partition = (low: number, high: number): number => {
    const pivot = A[low];
    let L = low;
    let R = high;
    pushArray(steps, A, "选取主元", `当前区间 [${low}, ${high}] 取首元素 ${pivot} 作为分界值 m，暂存在 pivot。`, rolesFor(low, high, [[low, "pivot"]]), {
      pointers: [{name: "low", index: L}, {name: "high", index: R}],
      note: `pivot = ${pivot}`,
    });
    while (L < R) {
      while (L < R && pivot <= A[R]) {
        pushArray(steps, A, "右指针左移", `pivot <= A[${R}]，high 左移。`, rolesFor(low, high, [[L, "pivot"], [R, "compare"]]), {
          pointers: [{name: "low", index: L}, {name: "high", index: R}],
          note: `pivot = ${pivot}`,
        });
        R -= 1;
      }
      A[L] = A[R];
      pushArray(steps, A, "填到左侧", `把 A[${R}] 放到 low 的位置。主元仍在 pivot 里，数组中可能暂时出现重复值。`, rolesFor(low, high, [[L, "write"], [R, "active"]]), {
        pointers: [{name: "low", index: L}, {name: "high", index: R}],
        note: `pivot = ${pivot}`,
      });
      while (L < R && A[L] <= pivot) {
        pushArray(steps, A, "左指针右移", `A[${L}] <= pivot，low 右移。`, rolesFor(low, high, [[L, "compare"], [R, "active"]]), {
          pointers: [{name: "low", index: L}, {name: "high", index: R}],
          note: `pivot = ${pivot}`,
        });
        L += 1;
      }
      A[R] = A[L];
      pushArray(steps, A, "填到右侧", `把 A[${L}] 放到 high 的位置。`, rolesFor(low, high, [[L, "active"], [R, "write"]]), {
        pointers: [{name: "low", index: L}, {name: "high", index: R}],
        note: `pivot = ${pivot}`,
      });
    }
    A[L] = pivot;
    pushArray(steps, A, "主元归位", `两个指针在 ${L} 相遇，把主元写入 A[${L}]。左侧都不大于主元，右侧都不小于主元。`, rolesFor(low, high, [[L, "pivot"]]), {
      note: `pivot = ${pivot}`,
    });
    return L;
  };

  const sort = (low: number, high: number) => {
    if (low >= high) {
      if (low === high && low >= 0 && low < n) {
        pushArray(steps, A, "子区间长度为 1", `下标 ${low} 不用再划分。`, paint(n, [[low, "sorted"]]));
      }
      return;
    }
    const p = partition(low, high);
    sort(low, p - 1);
    sort(p + 1, high);
  };

  pushArray(steps, A, "开始", "递归实现每次取当前子数组的首元素做主元，再递归两侧。划分之后不用再合并。", fill(n));
  sort(0, n - 1);
  pushArray(steps, A, "排序完成", "每个主元都已放到最终位置，两侧递归结束后数组有序。", fill(n, "sorted"));
  return steps;
}

/** Heapsort, 0-based sift-down, matching heap-sort_1.cpp. */
export function heapSortTrace(input: number[]): ArrayStep[] {
  const A = input.slice();
  const n = A.length;
  const steps: ArrayStep[] = [];

  const sift = (start: number, end: number) => {
    let parent = start;
    let child = parent * 2 + 1;
    while (child <= end) {
      let chosen = child;
      if (child + 1 <= end && A[child] < A[child + 1]) chosen = child + 1;
      pushArray(
        steps,
        A,
        "下沉比较",
        `父结点 ${parent}，子结点 ${child}${child + 1 <= end ? ` 与 ${child + 1}` : ""}。大顶堆选择较大的孩子 ${chosen}。`,
        paint(n, [
          [parent, "active"],
          [child, "compare"],
          ...(child + 1 <= end ? [[child + 1, "compare"] as [number, Role]] : []),
          [chosen, "pivot"],
        ]),
        {note: `sift [${start}, ${end}]`},
      );
      if (A[parent] >= A[chosen]) {
        pushArray(steps, A, "堆性质成立", `A[${parent}] 已经不小于孩子，这一支下沉结束。`, paint(n, [[parent, "sorted"]]));
        return;
      }
      const tmp = A[parent];
      A[parent] = A[chosen];
      A[chosen] = tmp;
      pushArray(steps, A, "交换父子", `父结点更小，与孩子 ${chosen} 交换，并继续向下。`, paint(n, [[parent, "swap"], [chosen, "swap"]]));
      parent = chosen;
      child = parent * 2 + 1;
    }
  };

  pushArray(steps, A, "建堆", "从最后一个非叶结点开始下沉。下标 i 的左孩子是 2i+1，右孩子是 2i+2。", fill(n));
  for (let i = Math.floor((n - 2) / 2); i >= 0; i--) sift(i, n - 1);
  pushArray(steps, A, "大顶堆", "堆顶是当前最大值。接下来把堆顶换到数组末尾，并修复剩余的堆。", paint(n, [[0, "pivot"]]));
  for (let i = n - 1; i > 0; i--) {
    const tmp = A[0];
    A[0] = A[i];
    A[i] = tmp;
    const roles = fill(n);
    roles[i] = "sorted";
    for (let k = i + 1; k < n; k++) roles[k] = "sorted";
    pushArray(steps, A, "取出堆顶", `交换 A[0] 与 A[${i}]。A[${i}] 之后是已经选出的更大元素。`, roles, {
      pointers: [{name: "0", index: 0}, {name: "i", index: i}],
    });
    sift(0, i - 1);
  }
  pushArray(steps, A, "排序完成", "第 n-1 次取出之后，数组按非降序排好。交换可能打乱相等元素，所以不稳定。", fill(n, "sorted"));
  return steps;
}

export const MERGE_INPUT = [5, 1, 4, 2, 8, 3];
export const QUICK_INPUT = [4, 1, 3, 2, 5];
export const HEAP_INPUT = [5, 3, 8, 1, 2];
export const TWO_POINTER_A = [1, 4, 4, 7];
export const TWO_POINTER_B = [2, 4, 8];
