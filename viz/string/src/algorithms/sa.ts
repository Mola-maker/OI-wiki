import { check } from "../engine/check";
import type { Step, Walkthrough } from "../engine/types";

function suffixArray(text: string): { sa: number[]; rounds: { w: number; sa: number[]; rk: number[]; keys: string[] }[] } {
  const n = text.length;
  const sa = Array.from({ length: n + 1 }, (_, index) => index);
  const rk = Array(n * 2 + 2).fill(0);
  for (let i = 1; i <= n; i++) {
    rk[i] = text.charCodeAt(i - 1);
  }
  const rounds: { w: number; sa: number[]; rk: number[]; keys: string[] }[] = [];
  for (let w = 1; w < n; w <<= 1) {
    const order = sa.slice(1, n + 1);
    order.sort((x, y) => (rk[x] === rk[y] ? rk[x + w] - rk[y + w] : rk[x] - rk[y]));
    for (let i = 1; i <= n; i++) {
      sa[i] = order[i - 1];
    }
    const old = rk.slice();
    let p = 0;
    const keys: string[] = [];
    for (let i = 1; i <= n; i++) {
      keys.push(`${text.slice(sa[i] - 1)}:(${old[sa[i]]},${old[sa[i] + w]})`);
      if (i > 1 && old[sa[i]] === old[sa[i - 1]] && old[sa[i] + w] === old[sa[i - 1] + w]) {
        rk[sa[i]] = p;
      } else {
        p += 1;
        rk[sa[i]] = p;
      }
    }
    rounds.push({
      w,
      sa: sa.slice(1, n + 1),
      rk: Array.from({ length: n }, (_, index) => rk[index + 1]),
      keys,
    });
  }
  return { sa: sa.slice(1, n + 1), rounds };
}

function saWalk(): Walkthrough {
  const text = "banana";
  const { sa, rounds } = suffixArray(text);
  const steps: Step[] = [
    {
      title: "先按单个字符排名",
      formula: "sa[i] 是排名第 i 的后缀起点，rk[sa[i]] = i",
      caption: "页面的倍增做法，字符串下标从 1 开始。banana 的后缀在字符这一轮还没有分出完全顺序，第一关键字是字符本身。",
      ribbons: [
        {
          label: "后缀",
          items: [...text].map((ch, index) => ({ text: text.slice(index), sub: String(index + 1), tone: "base" as const })),
        },
      ],
    },
  ];
  for (const round of rounds) {
    steps.push({
      title: `用长度 ${round.w} 的两段排名排序`,
      formula: "第一关键字 rk[i]，第二关键字 rk[i+w]；越界视为无穷小（数组里的 0）",
      caption: `w=${round.w}。排序后的起点是 ${round.sa.join(", ")}。相同的两关键字保持同一个名次。`,
      ribbons: [
        {
          label: "关键字",
          items: round.keys.map((key) => ({ text: key.split(":")[0], sub: key.split(":")[1], tone: "source" as const })),
        },
        {
          label: "sa",
          items: round.sa.map((value) => ({ text: String(value), tone: "written" as const })),
        },
        {
          label: "rk",
          items: round.rk.map((value, index) => ({ text: String(value), sub: String(index + 1), tone: "base" as const })),
        },
      ],
    });
  }
  check(sa.join(",") === "6,4,2,1,5,3", `banana 的 sa 应为 6,4,2,1,5,3，实际 ${sa.join(",")}`);
  steps.push({
    title: "w ≥ n 时 sa 就是后缀数组",
    formula: "sa = 6, 4, 2, 1, 5, 3",
    caption: "对应后缀 a、ana、anana、banana、na、nana。这就是 banana 的字典序。",
    ribbons: [
      {
        label: "sa",
        items: sa.map((value) => ({ text: text.slice(value - 1), sub: String(value), tone: "best" as const })),
      },
    ],
  });
  return {
    id: "SaDoubling",
    title: "后缀数组倍增",
    doc: "docs/string/sa.md",
    steps,
  };
}

export const saWalks: Walkthrough[] = [saWalk()];
