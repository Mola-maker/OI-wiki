import { check } from "../engine/check";
import type { Step, Tone, Walkthrough } from "../engine/types";

export function zFunction(text: string): number[] {
  const z = Array(text.length).fill(0);
  let left = 0;
  let right = 0;
  for (let i = 1; i < text.length; i++) {
    if (i <= right && z[i - left] < right - i + 1) {
      z[i] = z[i - left];
    } else {
      z[i] = Math.max(0, right - i + 1);
      while (i + z[i] < text.length && text[z[i]] === text[i + z[i]]) {
        z[i] += 1;
      }
    }
    if (i + z[i] - 1 > right) {
      left = i;
      right = i + z[i] - 1;
    }
  }
  return z;
}

function zWalk(): Walkthrough {
  const text = "aaabaab";
  const z = Array(text.length).fill(0);
  let left = 0;
  let right = 0;
  const steps: Step[] = [
    {
      title: "维护右端点最靠右的 Z-box [l, r]",
      formula: "z[i] = s 与 s[i..] 的最长公共前缀，z[0]=0",
      caption: "页面的线性算法。例子 aaabaab 的 Z 函数是 [0,2,1,0,2,1,0]。初始 l=r=0。",
      ribbons: [
        { label: "s", items: [...text].map((ch) => ({ text: ch, tone: "base" as const })) },
        { label: "z", items: z.map((value, index) => ({ text: index === 0 ? "0" : "·", tone: "idle" as const })) },
      ],
    },
  ];
  for (let i = 1; i < text.length; i++) {
    let how: string;
    if (i <= right && z[i - left] < right - i + 1) {
      z[i] = z[i - left];
      how = `i 落在 Z-box 内，且 z[${i - left}]=${z[i - left]} < r-i+1=${right - i + 1}，直接复制。`;
    } else {
      z[i] = Math.max(0, right - i + 1);
      const start = z[i];
      while (i + z[i] < text.length && text[z[i]] === text[i + z[i]]) {
        z[i] += 1;
      }
      how =
        i > right
          ? `i 在 Z-box 右边，从 s[${i}] 开始逐字符比较，得到 z[${i}]=${z[i]}。`
          : `z[${i - left}] 不小于剩余长度，先令 z[${i}]=${start}，再向右扩展到 ${z[i]}。`;
    }
    let moved = false;
    if (i + z[i] - 1 > right) {
      left = i;
      right = i + z[i] - 1;
      moved = true;
    }
    steps.push({
      title: `计算 z[${i}] = ${z[i]}`,
      formula: "若 i≤r 且 z[i-l]<r-i+1 则复制，否则暴力扩展；必要时更新 [l,r]",
      caption: `${how}${moved ? ` 新的 Z-box 是 [${left}, ${right}]。` : ` Z-box 仍是 [${left}, ${right}]。`}`,
      ribbons: [
        {
          label: "s",
          items: [...text].map((ch, index) => {
            let tone: Tone = "idle";
            if (right >= left && index >= left && index <= right) {
              tone = "source";
            }
            if (z[i] > 0 && index >= i && index < i + z[i]) {
              tone = "match";
            }
            if (index === i) {
              tone = "active";
            }
            return { text: ch, tone };
          }),
        },
        {
          label: "z",
          items: z.map((value, index) => ({
            text: index <= i ? String(value) : "·",
            tone: index === i ? "written" : index < i ? "base" : "idle",
          })),
        },
      ],
    });
  }
  check(z.join(",") === "0,2,1,0,2,1,0", "aaabaab");
  check(zFunction("aaaaa").join(",") === "0,4,3,2,1", "aaaaa");
  check(zFunction("abacaba").join(",") === "0,0,1,0,3,0,1", "abacaba");
  return {
    id: "ZAlgorithm",
    title: "Z 函数",
    doc: "docs/string/z-func.md",
    steps,
  };
}

export const zWalks: Walkthrough[] = [zWalk()];
