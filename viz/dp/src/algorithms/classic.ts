import { check } from "../engine/check";
import { cloneTable, makeTable, paint, settle } from "../engine/table";
import type { Step, Walkthrough } from "../engine/types";

function triangle(): Walkthrough {
  const tri = [
    [7],
    [3, 8],
    [8, 1, 0],
    [2, 7, 4, 4],
    [4, 5, 2, 6, 5],
  ];
  const rows = tri.length;
  const dp = tri.map((row) => row.map(() => 0));
  const parent: ({ r: number; c: number } | null)[][] = tri.map((row) => row.map(() => null));
  dp[0][0] = tri[0][0];
  const rowLabels = tri.map((_, index) => `第${index + 1}行`);
  const colLabels = ["1", "2", "3", "4", "5"];
  const table = makeTable(rowLabels, colLabels);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < tri[r].length; c++) {
      paint(table, r, c, String(dp[r][c] || tri[r][c]), r === 0 && c === 0 ? "base" : "idle");
    }
  }
  paint(table, 0, 0, "7", "base");
  const steps: Step[] = [
    {
      title: "记录到达每个点的最大权值",
      formula: "到达 (r, c) 的最大权值 = 上一行相邻点的最大权值 + 该点数字",
      caption:
        "页面例题的数字三角形。最优路径的每一步都是最优的，所以只保存到达当前点的最大权值，再用它更新左下和右下。",
      table: cloneTable(table),
    },
  ];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < tri[r].length; c++) {
      settle(table);
      paint(table, r, c, String(dp[r][c]), "active");
      for (const dc of [0, 1]) {
        const nr = r + 1;
        const nc = c + dc;
        const candidate = dp[r][c] + tri[nr][nc];
        if (candidate > dp[nr][nc]) {
          dp[nr][nc] = candidate;
          parent[nr][nc] = { r, c };
        }
        paint(table, nr, nc, String(dp[nr][nc]), candidate === dp[nr][nc] ? "written" : "source");
      }
      steps.push({
        title: `用第 ${r + 1} 行第 ${c + 1} 个数更新下一行`,
        formula: "dp[r+1][c] = max(dp[r+1][c], dp[r][c] + a[r+1][c])，右下同理",
        caption: `当前点权值和为 ${dp[r][c]}。左下变成 ${dp[r + 1][c]}，右下变成 ${dp[r + 1][c + 1]}。同一子问题只保留更大的那条。`,
        table: cloneTable(table),
      });
    }
  }
  let bestC = 0;
  for (let c = 1; c < tri[rows - 1].length; c++) {
    if (dp[rows - 1][c] > dp[rows - 1][bestC]) {
      bestC = c;
    }
  }
  const path: number[] = [];
  const cells: { r: number; c: number }[] = [];
  let cursor: { r: number; c: number } | null = { r: rows - 1, c: bestC };
  while (cursor) {
    cells.push(cursor);
    path.push(tri[cursor.r][cursor.c]);
    cursor = parent[cursor.r][cursor.c];
  }
  path.reverse();
  cells.reverse();
  settle(table);
  for (const cell of cells) {
    paint(table, cell.r, cell.c, String(dp[cell.r][cell.c]), "best");
  }
  check(dp[rows - 1][bestC] === 30, "数字三角形最优权值应为 30");
  check(path.join(",") === "7,3,8,7,5", `路径应为 7,3,8,7,5，实际 ${path.join(",")}`);
  steps.push({
    title: "自底向上回溯最优路径",
    formula: "答案 = 最后一行的最大权值",
    caption: `最优路径是 ${path.join(" → ")}，权值和为 30，与页面例题一致。`,
    table: cloneTable(table),
  });
  return {
    id: "Triangle",
    title: "数字三角形",
    doc: "docs/dp/basic.md",
    steps,
  };
}

function lcs(): Walkthrough {
  const textA = "abcde";
  const textB = "acde";
  const n = textA.length;
  const m = textB.length;
  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  const rowLabels = ["0", ...textA.split("")];
  const colLabels = ["0", ...textB.split("")];
  const table = makeTable(rowLabels, colLabels, "0");
  for (const row of table.cells) {
    for (const cell of row) {
      cell.tone = "base";
    }
  }
  const steps: Step[] = [
    {
      title: "f(i, j) 只看 A 的前 i 个与 B 的前 j 个",
      formula: "f(i,j) = f(i-1,j-1)+1  当 A[i]=B[j]；否则 max(f(i-1,j), f(i,j-1))",
      caption: "页面例子：abcde 与 acde 的最长公共子序列长度是 4。边界全是 0。",
      ribbons: [
        { label: "A", items: textA.split("").map((ch) => ({ text: ch, tone: "base" as const })) },
        { label: "B", items: textB.split("").map((ch) => ({ text: ch, tone: "base" as const })) },
      ],
      table: cloneTable(table),
    },
  ];
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      settle(table);
      const equal = textA[i - 1] === textB[j - 1];
      if (equal) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
        paint(table, i - 1, j - 1, null, "source");
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        paint(table, i - 1, j, null, dp[i - 1][j] >= dp[i][j - 1] ? "best" : "source");
        paint(table, i, j - 1, null, dp[i][j - 1] > dp[i - 1][j] ? "best" : "source");
      }
      paint(table, i, j, String(dp[i][j]), "written");
      steps.push({
        title: `填写 f(${i}, ${j})`,
        formula: equal
          ? `A[${i}]=B[${j}]=${textA[i - 1]}，f=${dp[i - 1][j - 1]}+1`
          : `A[${i}]=${textA[i - 1]} ≠ B[${j}]=${textB[j - 1]}，取上方与左方的较大者`,
        caption: equal
          ? "两个字符相等，可以把这一对接到公共子序列末尾。"
          : "两个字符不相等，只能跳过 A 的这一位或 B 的这一位。",
        ribbons: [
          {
            label: "A",
            items: textA.split("").map((ch, index) => ({
              text: ch,
              tone: index === i - 1 ? ("active" as const) : ("idle" as const),
            })),
          },
          {
            label: "B",
            items: textB.split("").map((ch, index) => ({
              text: ch,
              tone: index === j - 1 ? ("active" as const) : ("idle" as const),
            })),
          },
        ],
        table: cloneTable(table),
      });
    }
  }
  check(dp[n][m] === 4, "LCS 长度应为 4");
  steps.push({
    title: "f(5, 4) = 4",
    formula: "f(n, m) 即最长公共子序列长度",
    caption: "abcde 与 acde 的最长公共子序列可以是 acde，长度为 4，与页面例子一致。",
    table: cloneTable(table),
  });
  return {
    id: "Lcs",
    title: "最长公共子序列",
    doc: "docs/dp/basic.md",
    steps,
  };
}

function lisQuadratic(): Walkthrough {
  const a = [3, 1, 2, 2, 4];
  const f = Array(a.length).fill(0);
  const steps: Step[] = [];
  for (let i = 0; i < a.length; i++) {
    let best = 1;
    let from = -1;
    for (let j = 0; j < i; j++) {
      if (a[j] <= a[i] && f[j] + 1 > best) {
        best = f[j] + 1;
        from = j;
      }
    }
    f[i] = best;
    steps.push({
      title: `计算 f(${i + 1})`,
      formula: "f(i) = max f(j)+1，要求 j < i 且 a[j] ≤ a[i]",
      caption:
        from === -1
          ? `${a[i]} 接不上更早的元素，以它结尾的最长不下降子序列长度为 1。`
          : `把 ${a[i]} 接到下标 ${from + 1} 的 ${a[from]} 后面，长度变为 ${best}。`,
      ribbons: [
        {
          label: "a",
          items: a.map((value, index) => ({
            text: String(value),
            tone: index === i ? "active" : index === from ? "source" : "idle",
          })),
        },
        {
          label: "f",
          items: f.map((value, index) => ({
            text: index <= i ? String(value) : "·",
            tone: index === i ? "written" : index < i ? "base" : "idle",
          })),
        },
      ],
    });
  }
  const answer = Math.max(...f);
  check(answer === 4, "O(n^2) 最长不下降子序列长度应为 4");
  steps.push({
    title: "答案是所有 f(i) 的最大值",
    formula: "ans = max f(i)",
    caption: "序列 3,1,2,2,4 的一个最长不下降子序列是 1,2,2,4，长度为 4。",
    ribbons: [
      { label: "a", items: a.map((value) => ({ text: String(value), tone: "base" as const })) },
      { label: "f", items: f.map((value) => ({ text: String(value), tone: "best" as const })) },
    ],
  });
  return {
    id: "LisN2",
    title: "最长不下降子序列 · O(n²)",
    doc: "docs/dp/basic.md",
    steps,
  };
}

function lisLog(): Walkthrough {
  const a = [3, 1, 2, 2, 4];
  const d: number[] = [];
  const steps: Step[] = [
    {
      title: "d[x] 是长度为 x 的不下降子序列的最小末尾",
      formula: "a[i] ≥ d 的最后一个元素则追加，否则替换第一个严格大于 a[i] 的元素",
      caption: "页面算法二。序列仍用 3,1,2,2,4。d 一开始为空。相等时可以接在末尾，因为这里求的是不下降而不是严格上升。",
      ribbons: [
        { label: "a", items: a.map((value) => ({ text: String(value), tone: "idle" as const })) },
        { label: "d", items: [{ text: "空", tone: "idle" as const }] },
      ],
    },
  ];
  for (let i = 0; i < a.length; i++) {
    const value = a[i];
    let action: string;
    if (d.length === 0 || value >= d[d.length - 1]) {
      d.push(value);
      action = `${value} 不小于 d 的末尾，追加到 d。`;
    } else {
      let pos = 0;
      while (pos < d.length && d[pos] <= value) {
        pos += 1;
      }
      const replaced = d[pos];
      d[pos] = value;
      action = `${value} 小于 d 的末尾，替换第一个比它大的 ${replaced}。`;
    }
    steps.push({
      title: `处理 a[${i + 1}] = ${value}`,
      formula: "d 保持单调不减；相等可以接上，严格上升时要改成替换第一个不小于它的位置",
      caption: action,
      ribbons: [
        {
          label: "a",
          items: a.map((item, index) => ({
            text: String(item),
            tone: index === i ? ("active" as const) : index < i ? ("base" as const) : ("idle" as const),
          })),
        },
        {
          label: "d",
          items: d.map((item) => ({ text: String(item), tone: "written" as const })),
        },
      ],
    });
  }
  check(d.join(",") === "1,2,2,4", `d 应为 1,2,2,4，实际 ${d.join(",")}`);
  steps.push({
    title: "d 的长度就是答案",
    formula: "最长不下降子序列长度 = d 的长度",
    caption: "d = 1,2,2,4。它保存的是每个长度的最小末尾，不一定是某条具体子序列，但长度 4 与 O(n²) 的答案一致。",
    ribbons: [
      { label: "a", items: a.map((value) => ({ text: String(value), tone: "base" as const })) },
      { label: "d", items: d.map((value) => ({ text: String(value), tone: "best" as const })) },
    ],
  });
  return {
    id: "LisNlogn",
    title: "最长不下降子序列 · O(n log n)",
    doc: "docs/dp/basic.md",
    steps,
  };
}

export const classicWalks: Walkthrough[] = [triangle(), lcs(), lisQuadratic(), lisLog()];
