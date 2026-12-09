import { check } from "../engine/check";
import type { Ribbon, Step, Tone, Walkthrough } from "../engine/types";

export function prefixFunction(text: string): number[] {
  const pi = Array(text.length).fill(0);
  for (let i = 1; i < text.length; i++) {
    let j = pi[i - 1];
    while (j > 0 && text[i] !== text[j]) {
      j = pi[j - 1];
    }
    if (text[i] === text[j]) {
      j += 1;
    }
    pi[i] = j;
  }
  return pi;
}

function charRibbon(label: string, text: string, toneAt: (index: number) => Tone): Ribbon {
  return {
    label,
    items: [...text].map((ch, index) => ({ text: ch, sub: String(index), tone: toneAt(index) })),
  };
}

function piRibbon(pi: number[], done: number): Ribbon {
  return {
    label: "π",
    items: pi.map((value, index) => ({
      text: index <= done ? String(value) : "·",
      tone: index === done ? "written" : index < done ? "base" : "idle",
    })),
  };
}

function kmpPi(): Walkthrough {
  const text = "abcabcd";
  const pi = Array(text.length).fill(0);
  const steps: Step[] = [
    {
      title: "π[0] = 0",
      formula: "π[i] = 最长相等真前缀与真后缀的长度，π[0] = 0",
      caption: "页面先用定义算出 abcabcd 的前缀函数 [0,0,0,1,2,3,0]。下面用最终的 O(n) 算法把同一数组填出来。",
      ribbons: [charRibbon("s", text, () => "idle"), piRibbon(pi, 0)],
    },
  ];
  for (let i = 1; i < text.length; i++) {
    let j = pi[i - 1];
    const jumped: number[] = [];
    while (j > 0 && text[i] !== text[j]) {
      jumped.push(j);
      j = pi[j - 1];
    }
    const matched = text[i] === text[j];
    if (matched) {
      j += 1;
    }
    pi[i] = j;
    const border = j === 0 ? "没有更长的相等真前后缀" : `相等的真前后缀是 ${text.slice(0, j)}`;
    const jumpText =
      jumped.length > 0 ? `失配后沿 π 跳过 ${jumped.join(" → ")}，落到 j=${j - (matched ? 1 : 0)}。` : `从 j=π[${i - 1}]=${pi[i - 1]} 开始比较。`;
    steps.push({
      title: `计算 π[${i}]`,
      formula: "j = π[i-1]；while (j>0 且 s[i]≠s[j]) j = π[j-1]；若 s[i]=s[j] 则 j++",
      caption: `${jumpText}${matched ? ` s[${i}]=${text[i]} 与 s[${j - 1}] 相同，π[${i}]=${j}。` : ` s[${i}]=${text[i]} 对不上，π[${i}]=0。`}${border}。`,
      ribbons: [
        charRibbon("s", text, (index) => {
          if (index === i) {
            return "active";
          }
          if (j > 0 && (index < j || index > i - j)) {
            return index <= i ? "match" : "idle";
          }
          return index <= i ? "base" : "idle";
        }),
        piRibbon(pi, i),
      ],
    });
  }
  check(pi.join(",") === "0,0,0,1,2,3,0", "abcabcd 的前缀函数");
  const second = prefixFunction("aabaaab");
  check(second.join(",") === "0,1,0,1,2,2,3", "aabaaab 的前缀函数");
  steps.push({
    title: "同一算法用于 aabaaab",
    formula: "π = [0,1,0,1,2,2,3]",
    caption: "页面给出的第二个例子。下标 5 会失配并跳到 π[π[4]-1]，最后 π[6]=3。这里只展示结果，逐步过程与 abcabcd 相同。",
    ribbons: [
      charRibbon("s", "aabaaab", () => "base"),
      { label: "π", items: second.map((value) => ({ text: String(value), tone: "best" as const })) },
    ],
  });
  return {
    id: "KmpPi",
    title: "前缀函数",
    doc: "docs/string/kmp.md",
    steps,
  };
}

function kmpSearch(): Walkthrough {
  const pattern = "abc";
  const text = "ababcabc";
  const cur = `${pattern}#${text}`;
  const pi = prefixFunction(cur);
  const hits: number[] = [];
  const steps: Step[] = [
    {
      title: "在 s + # + t 上计算前缀函数",
      formula: "若 π[i] = |s|，则 s 在 t 的 i-2|s| 处出现",
      caption: `模式串 abc，文本 ababcabc。分隔符 # 保证匹配长度不会越过模式串。`,
      ribbons: [charRibbon("s#t", cur, (index) => (index < pattern.length ? "base" : "idle"))],
    },
  ];
  for (let i = pattern.length + 1; i < cur.length; i++) {
    const hit = pi[i] === pattern.length;
    if (hit) {
      hits.push(i - 2 * pattern.length);
    }
    steps.push({
      title: hit ? `π[${i}] = ${pattern.length}，出现一次` : `π[${i}] = ${pi[i]}`,
      formula: "出现位置 = i - 2|s|",
      caption: hit
        ? `模式串完整出现，文本中的起点是 ${i - 2 * pattern.length}。`
        : `当前最长匹配是 ${pi[i]}，还没有铺满模式串。`,
      ribbons: [
        charRibbon("s#t", cur, (index) => {
          if (index === i) {
            return "active";
          }
          if (hit && index >= i - pattern.length + 1 && index <= i) {
            return "match";
          }
          return "idle";
        }),
        {
          label: "π",
          items: pi.map((value, index) => ({
            text: index <= i ? String(value) : "·",
            tone: index === i ? (hit ? "match" : "written") : "idle",
          })),
        },
      ],
    });
  }
  check(hits.join(",") === "2,5", `出现位置应为 2,5，实际 ${hits.join(",")}`);
  return {
    id: "KmpSearch",
    title: "KMP 查找出现位置",
    doc: "docs/string/kmp.md",
    steps,
  };
}

export const kmpWalks: Walkthrough[] = [kmpPi(), kmpSearch()];
