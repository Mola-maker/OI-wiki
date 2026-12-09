import type {Role, RowsStep} from "../../shared/types";

function cell(text: string | number, role: Role) {
  return {text: String(text), role};
}

/** Counting sort, 1-based, matching the pseudocode on counting-sort.md. */
export function countingSortTrace(input: number[], w: number): {steps: RowsStep[]; output: number[]} {
  const A = [0, ...input];
  const n = input.length;
  const cnt = Array.from({length: w + 1}, () => 0);
  const B = Array.from({length: n + 1}, () => 0);
  const steps: RowsStep[] = [];
  const snap = (title: string, caption: string, focusA = -1, focusCnt = -1, focusB = -1) => {
    steps.push({
      title,
      caption,
      rows: [
        {label: "A", cells: A.slice(1).map((value, index) => cell(value, index + 1 === focusA ? "active" : "idle"))},
        {
          label: "cnt",
          cells: cnt.map((value, index) => cell(`${index}:${value}`, index === focusCnt ? "write" : "idle")),
        },
        {
          label: "B",
          cells: B.slice(1).map((value, index) => cell(value || "·", index + 1 === focusB ? "write" : value ? "sorted" : "idle")),
        },
      ],
      bars: B.slice(1).map((value, index) => ({
        value: value || 0,
        role: index + 1 === focusB ? "write" : value ? "sorted" : "idle",
      })),
      note: "A、B 的下标从 1 开始；cnt[0..w] 先计频数，再做前缀和。",
    });
  };
  snap("计数数组", `w = ${w}。先把 cnt[0..w] 清零。`);
  for (let i = 1; i <= n; i++) {
    cnt[A[i]] += 1;
    snap("统计频数", `cnt[A[${i}]] = cnt[${A[i]}] 加 1。`, i, A[i]);
  }
  for (let i = 1; i <= w; i++) {
    cnt[i] += cnt[i - 1];
    snap("前缀和", `cnt[${i}] += cnt[${i - 1}]。前缀和是这个键值最后一个重复元素的排名。`, -1, i);
  }
  for (let i = n; i >= 1; i--) {
    const rank = cnt[A[i]];
    B[rank] = A[i];
    cnt[A[i]] -= 1;
    snap("从右往左落位", `B[cnt[${A[i]}]] 原来的排名 ${rank} 写入 A[${i}]，然后 cnt 减 1。从右往左才能保持相同键的原顺序。`, i, A[i], rank);
  }
  snap("排序完成", "B 就是稳定排序后的数组。");
  return {steps, output: B.slice(1)};
}

/** LSD radix sort: keyword k is the ones digit, keyword 1 is the highest digit. */
export function radixLsdTrace(input: number[]): {steps: RowsStep[]; output: number[]} {
  const width = Math.max(...input.map((value) => value.toString().length));
  let A = input.slice();
  const steps: RowsStep[] = [];
  const digitOf = (value: number, keyword: number) => value.toString().padStart(width, "0")[width - keyword] ?? "0";
  const snap = (title: string, caption: string, keyword: number) => {
    steps.push({
      title,
      caption,
      rows: [
        {label: "A", cells: A.map((value) => cell(value.toString().padStart(width, "0"), "idle"))},
        {label: `关键字 ${keyword}`, cells: A.map((value) => cell(digitOf(value, keyword), "compare"))},
      ],
      bars: A.map((value) => ({value, role: "idle" as const})),
      note: "自然数按个位对齐、高位补 0。从左数第 i 位是第 i 关键字，LSD 从第 k 关键字排到第 1 关键字。",
    });
  };
  snap("对齐", `每个数补成 ${width} 位。先稳定排序第 ${width} 关键字。`, width);
  for (let keyword = width; keyword >= 1; keyword--) {
    const div = 10 ** (width - keyword);
    const cnt = Array.from({length: 10}, () => 0);
    for (const value of A) cnt[Math.floor(value / div) % 10] += 1;
    for (let d = 1; d < 10; d++) cnt[d] += cnt[d - 1];
    const B = Array.from({length: A.length}, () => -1);
    for (let i = A.length - 1; i >= 0; i--) {
      const digit = Math.floor(A[i] / div) % 10;
      const pos = cnt[digit] - 1;
      B[pos] = A[i];
      cnt[digit] -= 1;
      steps.push({
        title: `第 ${keyword} 关键字`,
        caption: `${A[i]} 的这一位是 ${digit}，按计数排序的前缀和写入输出下标 ${pos}。`,
        rows: [
          {label: "当前", cells: A.map((value, index) => cell(value, index === i ? "active" : "idle"))},
          {
            label: "输出",
            cells: B.map((value, index) => cell(value < 0 ? "·" : value, index === pos ? "write" : value < 0 ? "dead" : "sorted")),
          },
        ],
        bars: B.map((value, index) => ({value: Math.max(value, 0), role: index === pos ? "write" : value < 0 ? "dead" : "sorted"})),
        note: "内层必须稳定。这里用计数排序从右往左消耗前缀和。",
      });
    }
    A = B.map((value) => value);
    snap(keyword === 1 ? "排序完成" : `关键字 ${keyword} 完成`, keyword === 1 ? "最高位也排完，序列按数值非降序。" : "这一位已经稳定，接着处理更高的一位。", Math.max(1, keyword - 1));
  }
  return {steps, output: A};
}

/** Bucket sort, matching bucket-sort_1.cpp (1-based values, insertion inside each bucket). */
export function bucketSortTrace(input: number[], w: number): {steps: RowsStep[]; output: number[]} {
  const n = input.length;
  const bucketSize = Math.floor(w / n) + 1;
  const buckets: number[][] = Array.from({length: n}, () => []);
  const steps: RowsStep[] = [];
  const show = (title: string, caption: string, output: number[] = []) => {
    steps.push({
      title,
      caption,
      rows: buckets.map((bucket, index) => ({
        label: `桶 ${index}`,
        cells: bucket.length ? bucket.map((value) => cell(value, "idle")) : [cell("空", "dead")],
      })),
      bars: (output.length ? output : input).map((value) => ({value, role: output.length ? "sorted" : "idle"})),
      note: `n = ${n}，w = ${w}，bucket_size = floor(w / n) + 1 = ${bucketSize}。元素 a 进入桶 a / bucket_size。`,
    });
  };
  show("空桶", "准备 n 个桶。页面实现里桶的个数与 n 相同。");
  for (const value of input) {
    buckets[Math.floor(value / bucketSize)].push(value);
    show("入桶", `${value} 放入桶 ${Math.floor(value / bucketSize)}。入桶时不改变相等元素的相对顺序。`);
  }
  const output: number[] = [];
  for (let i = 0; i < n; i++) {
    const bucket = buckets[i];
    for (let k = 1; k < bucket.length; k++) {
      const key = bucket[k];
      let j = k - 1;
      while (j >= 0 && bucket[j] > key) {
        bucket[j + 1] = bucket[j];
        j -= 1;
      }
      bucket[j + 1] = key;
    }
    output.push(...bucket);
    show(bucket.length ? `桶 ${i} 插入排序` : `桶 ${i} 为空`, bucket.length ? "桶内元素不多，按页面实现做插入排序，再按桶号接回原序列。" : "空桶跳过。", output);
  }
  show("排序完成", "各桶有序且桶号递增，接回去的序列就是非降序。", output);
  return {steps, output};
}

export const COUNTING_INPUT = [4, 2, 4, 1, 3];
export const COUNTING_W = 4;
export const RADIX_INPUT = [32, 15, 22, 41, 8, 17];
export const BUCKET_INPUT = [12, 3, 18, 7, 15];
export const BUCKET_W = 20;
