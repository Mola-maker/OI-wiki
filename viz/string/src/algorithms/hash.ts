import { check } from "../engine/check";
import type { Step, Walkthrough } from "../engine/types";

const BASE = 10;
const MOD = 97;
const VALUE: Record<string, number> = { a: 1, b: 2, c: 3 };

function mod(value: number): number {
  return ((value % MOD) + MOD) % MOD;
}

function hashWalk(): Walkthrough {
  const text = "abc";
  const prefix = [0];
  const steps: Step[] = [
    {
      title: "把字符串看成 b 进制数",
      formula: "f = (f * b + s[i]) mod M",
      caption: "页面使用 f(s)=Σ s[i]·b^(l-i) mod M，代码是从左到右滚动。演示取 b=10、M=97，字母序号 a=1、b=2、c=3，方便看清每一步。参考代码是 b=233、M=10^9+7、直接用字符编码，式子相同。",
      ribbons: [{ label: "s", items: [...text].map((ch) => ({ text: ch, sub: String(VALUE[ch]), tone: "base" as const })) }],
    },
  ];
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = mod(hash * BASE + VALUE[text[i]]);
    prefix.push(hash);
    steps.push({
      title: `前缀 s[1..${i + 1}] 的哈希`,
      formula: `f = (${prefix[i]} * ${BASE} + ${VALUE[text[i]]}) mod ${MOD} = ${hash}`,
      caption: `f_${i + 1}(${text.slice(0, i + 1)}) = ${hash}。`,
      ribbons: [
        {
          label: "前缀哈希",
          items: prefix.slice(1).map((value, index) => ({
            text: String(value),
            sub: text.slice(0, index + 1),
            tone: index === i ? ("written" as const) : ("base" as const),
          })),
        },
      ],
    });
  }
  const left = 2;
  const right = 3;
  const length = right - left + 1;
  let power = 1;
  for (let i = 0; i < length; i++) {
    power = mod(power * BASE);
  }
  const sub = mod(prefix[right] - mod(prefix[left - 1] * power));
  check(prefix.slice(1).join(",") === "1,12,26", `前缀哈希 ${prefix.join(",")}`);
  check(sub === 23, "子串 bc 的哈希应为 23");
  steps.push({
    title: "用前缀哈希求子串 [2,3]",
    formula: "f(s[l..r]) = f[r] - f[l-1] * b^(r-l+1)   (mod M)",
    caption: `s[2..3]=bc。b^2 mod 97 = ${power}。(${prefix[right]} - ${prefix[left - 1]} * ${power}) mod 97 = ${sub}。直接计算 2*10+3 也是 23。`,
    ribbons: [
      {
        label: "s",
        items: [...text].map((ch, index) => ({
          text: ch,
          tone: index + 1 >= left && index + 1 <= right ? ("match" as const) : ("idle" as const),
        })),
      },
      {
        label: "f",
        items: prefix.slice(1).map((value, index) => ({
          text: String(value),
          tone: index + 1 === right || index + 1 === left - 1 ? ("source" as const) : ("base" as const),
        })),
      },
    ],
  });
  return {
    id: "StringHash",
    title: "多项式字符串哈希",
    doc: "docs/string/hash.md",
    steps,
  };
}

export const hashWalks: Walkthrough[] = [hashWalk()];
