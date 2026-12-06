import { check } from "../engine/check";
import { cloneTable, makeTable, paint, settle } from "../engine/table";
import type { Step, TableView, Walkthrough } from "../engine/types";

function showSums(table: TableView, f: number[][]): void {
  for (let i = 1; i < f.length; i++) {
    for (let j = 1; j < f[i].length; j++) {
      if (i <= j && f[i][j] > 0) {
        paint(table, i - 1, j - 1, String(f[i][j]), "base");
      }
    }
  }
}

function chain(): Walkthrough {
  const a = [0, 4, 1, 1, 4];
  const n = 4;
  const sum = [0];
  for (let i = 1; i <= n; i++) {
    sum[i] = sum[i - 1] + a[i];
  }
  const f = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0));
  const labels = a.slice(1).map((value, index) => `${index + 1}:${value}`);
  const table = makeTable(labels, labels);
  const steps: Step[] = [
    {
      title: "先看链，不看环",
      formula: "f(i,j) = max f(i,k)+f(k+1,j)+sum[j]-sum[i-1]，i ≤ k < j",
      caption: "石子 4,1,1,4 排成一条链。f(i,j) 是把区间 [i,j] 合并成一堆的最大得分。长度 1 的区间得分是 0，从长度 2 开始枚举。",
      table: cloneTable(table),
    },
  ];
  for (let len = 2; len <= n; len++) {
    for (let i = 1; i + len - 1 <= n; i++) {
      const j = i + len - 1;
      let best = 0;
      let bestK = i;
      for (let k = i; k < j; k++) {
        const value = f[i][k] + f[k + 1][j] + sum[j] - sum[i - 1];
        if (value > best) {
          best = value;
          bestK = k;
        }
        f[i][j] = best;
        settle(table);
        showSums(table, f);
        if (k > i) {
          paint(table, i - 1, k - 1, String(f[i][k]), "source");
        }
        if (k + 1 < j) {
          paint(table, k, j - 1, String(f[k + 1][j]), "source");
        }
        paint(table, i - 1, j - 1, String(best), k === bestK ? "written" : "active");
        steps.push({
          title: `长度 ${len}，区间 [${i},${j}]，断点 k=${k}`,
          formula: `f(${i},${j}) = f(${i},${k})+f(${k + 1},${j})+${sum[j] - sum[i - 1]}`,
          caption: `这一断点得分 ${value}。区间和是 ${sum[j] - sum[i - 1]}，当前最优断点是 k=${bestK}，f(${i},${j})=${best}。`,
          table: cloneTable(table),
        });
      }
    }
  }
  check(f[1][n] === 21, "链上石子合并应为 21");
  return {
    id: "IntervalChain",
    title: "区间 DP · 石子合并（链）",
    doc: "docs/dp/interval.md",
    steps,
  };
}

function ring(): Walkthrough {
  const raw = [4, 5, 9];
  const n = raw.length;
  const a = [0, ...raw, ...raw];
  const sum = [0];
  for (let i = 1; i < a.length; i++) {
    sum[i] = sum[i - 1] + a[i];
  }
  const limit = n * 2;
  const f = Array.from({ length: limit + 1 }, () => Array(limit + 1).fill(0));
  const labels = a.slice(1).map((value, index) => `${index + 1}:${value}`);
  const table = makeTable(labels, labels);
  const steps: Step[] = [
    {
      title: "把环拆开：链复制一倍",
      formula: "答案 = max f(i, i+n-1)，i = 1..n",
      caption: "页面的方法二。石子 4,5,9 围成环，把链延长成 4,5,9,4,5,9。长度只枚举到 n，起点可以落在复制出来的后半段。",
      table: cloneTable(table),
    },
  ];
  for (let len = 2; len <= n; len++) {
    for (let i = 1; i <= limit - len; i++) {
      const j = i + len - 1;
      let best = 0;
      let bestK = i;
      for (let k = i; k < j; k++) {
        const value = f[i][k] + f[k + 1][j] + sum[j] - sum[i - 1];
        if (value > best) {
          best = value;
          bestK = k;
        }
        f[i][j] = best;
        settle(table);
        showSums(table, f);
        paint(table, i - 1, j - 1, String(best), "written");
        steps.push({
          title: `len=${len}，i=${i}，j=${j}，k=${k}`,
          formula: "f[i][j] = max(f[i][k]+f[k+1][j]+sum[j]-sum[i-1])",
          caption: `断点 k=${k} 的得分是 ${value}，目前 f(${i},${j})=${best}（最优断点 ${bestK}）。`,
          table: cloneTable(table),
        });
      }
    }
  }
  const candidates = [1, 2, 3].map((i) => f[i][i + n - 1]);
  const answer = Math.max(...candidates);
  check(answer === 32, `环上答案应为 32，实际 ${answer}`);
  settle(table);
  showSums(table, f);
  for (const i of [1, 2, 3]) {
    paint(table, i - 1, i + n - 2, String(f[i][i + n - 1]), "best");
  }
  steps.push({
    title: "在长度恰为 n 的区间里取最大",
    formula: "max(f(1,3), f(2,4), f(3,5))",
    caption: `三个可能的断环位置得分是 ${candidates.join("、")}，答案 ${answer}。先合并相邻的 5 和 9 得 14，再与 4 合并得 18，总分 32。`,
    table: cloneTable(table),
  });
  return {
    id: "IntervalRing",
    title: "区间 DP · 石子合并（环）",
    doc: "docs/dp/interval.md",
    steps,
  };
}

export const intervalWalks: Walkthrough[] = [chain(), ring()];
