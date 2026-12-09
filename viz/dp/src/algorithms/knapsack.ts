import { check } from "../engine/check";
import { cloneTable, makeTable, paint, settle } from "../engine/table";
import type { Ribbon, Step, Walkthrough } from "../engine/types";

const ITEMS = [
  { w: 2, v: 3 },
  { w: 3, v: 4 },
  { w: 4, v: 5 },
];
const CAPACITY = 5;

function valueRibbon(values: number[], active: number, source: number): Ribbon {
  return {
    label: "f[j]",
    items: values.map((value, index) => ({
      text: String(value),
      sub: String(index),
      tone: index === active ? "written" : index === source ? "source" : "base",
    })),
  };
}

function knapsack01(): Walkthrough {
  const n = ITEMS.length;
  const dp = Array.from({ length: n + 1 }, () => Array(CAPACITY + 1).fill(0));
  const rowLabels = ["0", ...ITEMS.map((item, index) => `${index + 1} (${item.w},${item.v})`)];
  const colLabels = Array.from({ length: CAPACITY + 1 }, (_, index) => String(index));
  const table = makeTable(rowLabels, colLabels, "0");
  for (const cell of table.cells[0]) {
    cell.tone = "base";
  }
  const steps: Step[] = [
    {
      title: "f(i, j)：只用前 i 个物品、容量 j 的最大价值",
      formula: "f(i,j) = max(f(i-1,j), f(i-1,j-w)+v)",
      caption: "三件物品 (重量, 价值) = (2,3), (3,4), (4,5)，容量 5。第 0 行没有物品，价值全是 0。",
      table: cloneTable(table),
    },
  ];
  for (let i = 1; i <= n; i++) {
    const { w, v } = ITEMS[i - 1];
    for (let j = 0; j <= CAPACITY; j++) {
      settle(table);
      let choice = "不选";
      dp[i][j] = dp[i - 1][j];
      paint(table, i - 1, j, null, "source");
      if (j >= w && dp[i - 1][j - w] + v > dp[i][j]) {
        dp[i][j] = dp[i - 1][j - w] + v;
        choice = "选";
        paint(table, i - 1, j - w, null, "best");
      }
      paint(table, i, j, String(dp[i][j]), "written");
      steps.push({
        title: `物品 ${i}（w=${w}, v=${v}），容量 ${j}`,
        formula: "f(i,j) = max(f(i-1,j), f(i-1,j-w)+v)",
        caption:
          j < w
            ? `容量 ${j} 放不下重量 ${w}，只能继承上一行的 ${dp[i][j]}。`
            : choice === "选"
              ? `选这件：f(${i - 1},${j - w})+${v} 更大，写成 ${dp[i][j]}。`
              : `不选这件更优，或两者相同，写成 ${dp[i][j]}。`,
        table: cloneTable(table),
      });
    }
  }
  check(dp[n][CAPACITY] === 7, "0-1 背包答案应为 7");
  return {
    id: "Knapsack01",
    title: "0-1 背包（二维）",
    doc: "docs/dp/knapsack/basic.md",
    steps,
  };
}

function knapsackRoll(): Walkthrough {
  const dp = Array(CAPACITY + 1).fill(0);
  const steps: Step[] = [
    {
      title: "丢掉第一维，从容量 W 倒着枚举",
      formula: "f[j] = max(f[j], f[j-w]+v)，j 从 W 递减到 w",
      caption: "同一件物品的 f[j] 必须在 f[j-w] 被这一轮改写之前读到，所以从大到小枚举容量。",
      ribbons: [valueRibbon(dp, -1, -1)],
    },
  ];
  for (let i = 0; i < ITEMS.length; i++) {
    const { w, v } = ITEMS[i];
    for (let j = CAPACITY; j >= w; j--) {
      const take = dp[j - w] + v;
      const chosen = take > dp[j];
      if (chosen) {
        dp[j] = take;
      }
      steps.push({
        title: `物品 ${i + 1}（w=${w}, v=${v}），更新 f[${j}]`,
        formula: "for j = W down to w: f[j] = max(f[j], f[j-w]+v)",
        caption: chosen
          ? `倒序读取时 f[${j - w}] = ${dp[j - w]} 仍属于上一件物品。加上 ${v} 后 f[${j}] = ${dp[j]}。`
          : `f[${j - w}]+${v} 没有超过当前的 f[${j}]，保持 ${dp[j]}。从右往左枚举时，f[${j - w}] 还没被这件物品改过。`,
        ribbons: [valueRibbon(dp, j, j - w)],
      });
    }
  }
  check(dp[CAPACITY] === 7, "滚动数组 0-1 背包答案应为 7");
  steps.push({
    title: "f[5] = 7",
    formula: "与二维表的 f(n, W) 相同",
    caption: "倒序枚举后，每件物品最多进包一次，答案 7 与二维表一致。",
    ribbons: [valueRibbon(dp, CAPACITY, -1)],
  });
  return {
    id: "Knapsack01Roll",
    title: "0-1 背包（滚动数组）",
    doc: "docs/dp/knapsack/basic.md",
    steps,
  };
}

function knapsackForwardBug(): Walkthrough {
  const w = 2;
  const v = 3;
  const dp = Array(CAPACITY + 1).fill(0);
  const steps: Step[] = [
    {
      title: "只放一件 (2, 3)，却从左往右更新",
      formula: "错误写法：for l = 0 .. W-w: f[l+w] = max(f[l]+v, f[l+w])",
      caption: "页面指出：正序时 f[j] 会读到已经被当前物品更新过的 f[j-w]，于是同一件物品进了多次。",
      ribbons: [valueRibbon(dp, -1, -1)],
    },
  ];
  for (let l = 0; l <= CAPACITY - w; l++) {
    dp[l + w] = Math.max(dp[l] + v, dp[l + w]);
    steps.push({
      title: `l = ${l}，写 f[${l + w}]`,
      formula: "f[l+w] = max(f[l]+v, f[l+w])",
      caption:
        l + w >= w * 2 && dp[l] > 0
          ? `f[${l}] 已经含有这件物品，再加 ${v} 等于把它又放了一次。f[${l + w}] = ${dp[l + w]}。这正是完全背包的转移。`
          : `这一格第一次放进该物品，f[${l + w}] = ${dp[l + w]}。`,
      ribbons: [valueRibbon(dp, l + w, l)],
    });
  }
  check(dp[2] === 3 && dp[4] === 6 && dp[5] === 6, "正序应把重量 2 的物品重复装入");
  return {
    id: "KnapsackForwardBug",
    title: "0-1 背包的错误枚举顺序",
    doc: "docs/dp/knapsack/basic.md",
    steps,
  };
}

function knapsackComplete(): Walkthrough {
  const items = [
    { w: 2, v: 3 },
    { w: 3, v: 4 },
  ];
  const dp = Array.from({ length: items.length + 1 }, () => Array(CAPACITY + 1).fill(0));
  const rowLabels = ["0", ...items.map((item, index) => `${index + 1} (${item.w},${item.v})`)];
  const colLabels = Array.from({ length: CAPACITY + 1 }, (_, index) => String(index));
  const table = makeTable(rowLabels, colLabels, "0");
  for (const cell of table.cells[0]) {
    cell.tone = "base";
  }
  const steps: Step[] = [
    {
      title: "完全背包：同一件物品可以再选",
      formula: "f(i,j) = max(f(i-1,j), f(i,j-w)+v)",
      caption: "和 0-1 的差别只在第二项：选一件之后，仍从当前行的 f(i, j-w) 转移，而不是上一行。",
      table: cloneTable(table),
    },
  ];
  for (let i = 1; i <= items.length; i++) {
    const { w, v } = items[i - 1];
    for (let j = 0; j <= CAPACITY; j++) {
      settle(table);
      let fromSame = false;
      dp[i][j] = dp[i - 1][j];
      paint(table, i - 1, j, null, "source");
      if (j >= w && dp[i][j - w] + v > dp[i][j]) {
        dp[i][j] = dp[i][j - w] + v;
        fromSame = true;
        paint(table, i, j - w, null, "best");
      }
      paint(table, i, j, String(dp[i][j]), "written");
      steps.push({
        title: `物品 ${i} 可重复，容量 ${j}`,
        formula: "f(i,j) = max(f(i-1,j), f(i,j-w)+v)",
        caption: fromSame
          ? `同一行的 f(${i},${j - w}) 已经考虑过这件物品，再加一次价值 ${v}，得到 ${dp[i][j]}。`
          : `这一格沿用上一行，或不选更多，价值 ${dp[i][j]}。`,
        table: cloneTable(table),
      });
    }
  }
  check(dp[1][4] === 6, "第一件物品在容量 4 应被选两次，价值 6");
  check(dp[2][CAPACITY] === 7, "完全背包答案应为 7");
  return {
    id: "KnapsackComplete",
    title: "完全背包",
    doc: "docs/dp/knapsack/basic.md",
    steps,
  };
}

export function splitCount(k: number): number[] {
  const parts: number[] = [];
  let rest = k;
  let bundle = 1;
  while (rest > bundle) {
    rest -= bundle;
    parts.push(bundle);
    bundle *= 2;
  }
  parts.push(rest);
  return parts;
}

function knapsackBinary(): Walkthrough {
  const examples = [6, 8, 18, 31];
  const steps: Step[] = [
    {
      title: "把 k 个相同物品拆成若干组，每组做一次 0-1",
      formula: "组的大小依次是 1, 2, 4, …，最后一组补足剩余",
      caption: "页面的二进制分组：6=1+2+3，8=1+2+4+1，18=1+2+4+8+3，31=1+2+4+8+16。任意不超过 k 的件数都能由这些组凑出。",
      ribbons: examples.map((k) => ({
        label: `k=${k}`,
        items: splitCount(k).map((part) => ({ text: String(part), tone: "base" as const })),
      })),
    },
  ];
  for (const k of examples) {
    let rest = k;
    let bundle = 1;
    const parts: number[] = [];
    while (rest > bundle) {
      rest -= bundle;
      parts.push(bundle);
      steps.push({
        title: `k = ${k}，切出一组 ${bundle}`,
        formula: "while (k > c) { k -= c; 记录 c 个物品的捆绑; c *= 2 }",
        caption: `剩下 ${rest} 个。已拆出 ${parts.join("+")}。`,
        ribbons: [
          {
            label: `k=${k}`,
            items: parts.map((part) => ({ text: String(part), tone: "written" as const })),
          },
        ],
      });
      bundle *= 2;
    }
    parts.push(rest);
    steps.push({
      title: `k = ${k} 的最后一组是 ${rest}`,
      formula: "循环结束后，剩余的 k 单独成为最后一组",
      caption: `${parts.join("+")} = ${k}。之后每一组当作一件 0-1 物品，重量和价值都乘上组内件数。`,
      ribbons: [
        {
          label: `k=${k}`,
          items: parts.map((part) => ({ text: String(part), tone: "best" as const })),
        },
      ],
    });
  }
  check(splitCount(6).join("+") === "1+2+3", "6 的分组");
  check(splitCount(8).join("+") === "1+2+4+1", "8 的分组");
  check(splitCount(18).join("+") === "1+2+4+8+3", "18 的分组");
  check(splitCount(31).join("+") === "1+2+4+8+16", "31 的分组");
  return {
    id: "KnapsackBinary",
    title: "多重背包的二进制分组",
    doc: "docs/dp/knapsack/basic.md",
    steps,
  };
}

export const knapsackWalks: Walkthrough[] = [
  knapsack01(),
  knapsackRoll(),
  knapsackForwardBug(),
  knapsackComplete(),
  knapsackBinary(),
];
