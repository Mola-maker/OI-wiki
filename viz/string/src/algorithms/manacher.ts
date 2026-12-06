import { check } from "../engine/check";
import type { Step, Tone, Walkthrough } from "../engine/types";

function manacher(): Walkthrough {
  const text = "abababc";
  const d1 = Array(text.length).fill(0);
  let left = 0;
  let right = -1;
  const steps: Step[] = [
    {
      title: "d1[i]：以 i 为中心的奇数回文个数",
      formula: "k = i>r ? 1 : min(d1[l+r-i], r-i+1)，然后继续向外扩",
      caption: "页面的例子：abababc 以 s[3]=b 为中心时 d1[3]=3，回文是 b、bab、babab。初始 l=0，r=-1。",
      ribbons: [{ label: "s", items: [...text].map((ch, index) => ({ text: ch, sub: String(index), tone: "idle" as const })) }],
    },
  ];
  for (let i = 0; i < text.length; i++) {
    const mirrored = left + right - i;
    const inside = i <= right;
    let k = inside ? Math.min(d1[mirrored], right - i + 1) : 1;
    const copied = k;
    while (i - k >= 0 && i + k < text.length && text[i - k] === text[i + k]) {
      k += 1;
    }
    d1[i] = k;
    k -= 1;
    const expanded = k + 1 !== copied;
    if (i + k > right) {
      left = i - k;
      right = i + k;
    }
    steps.push({
      title: `中心 ${i}，d1[${i}] = ${d1[i]}`,
      formula: inside
        ? `对称点 j=${mirrored}，先取 min(d1[j], r-i+1)=${copied}`
        : "i 在当前最右回文之外，从半径 1 开始朴素扩展",
      caption: `${expanded ? "对称过来的半径还能继续向外长。" : "没有再向外扩。"}当前最右回文边界是 [${left}, ${right}]。`,
      ribbons: [
        {
          label: "s",
          items: [...text].map((ch, index) => {
            let tone: Tone = "idle";
            if (index >= left && index <= right) {
              tone = "source";
            }
            if (Math.abs(index - i) < d1[i]) {
              tone = "match";
            }
            if (index === i) {
              tone = "active";
            }
            return { text: ch, tone };
          }),
        },
        {
          label: "d1",
          items: d1.map((value, index) => ({
            text: index <= i ? String(value) : "·",
            tone: index === i ? "written" : index < i ? "base" : "idle",
          })),
        },
      ],
    });
  }
  check(d1.join(",") === "1,2,3,3,2,1,1", "abababc 的 d1");
  check(d1[3] === 3, "d1[3] 应为 3");
  return {
    id: "ManacherD1",
    title: "Manacher 奇数回文半径",
    doc: "docs/string/manacher.md",
    steps,
  };
}

export const manacherWalks: Walkthrough[] = [manacher()];
