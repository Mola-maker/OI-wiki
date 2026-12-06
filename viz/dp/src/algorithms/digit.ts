import { check } from "../engine/check";
import { cloneTable, makeTable, paint, settle } from "../engine/table";
import type { Step, Walkthrough } from "../engine/types";

function precompute(): number[][] {
  const dp = Array.from({ length: 11 }, () => [0, 0, 0]);
  dp[0][0] = 1;
  for (let i = 1; i <= 10; i++) {
    dp[i][0] = dp[i - 1][0] * 9 - dp[i - 1][1];
    dp[i][1] = dp[i - 1][0];
    dp[i][2] = dp[i - 1][2] * 10 + dp[i - 1][1] + dp[i - 1][0];
  }
  return dp;
}

function digitPre(): Walkthrough {
  const dp = precompute();
  const shown = 4;
  const rowLabels = Array.from({ length: shown + 1 }, (_, index) => String(index));
  const colLabels = ["dp[][0]", "dp[][1]", "dp[][2]"];
  const table = makeTable(rowLabels, colLabels);
  paint(table, 0, 0, "1", "base");
  const steps: Step[] = [
    {
      title: "按参考代码 pre() 初始化",
      formula: "dp[0][0]=1，其余为 0",
      caption:
        "页面「不要 62」的参考代码用 dp[i][0]、dp[i][1]、dp[i][2] 三列。正文说 sta 记录前一位是不是 6；代码里的第 2 列在后面的 cal() 里被当成另一类贡献。这里逐行代入代码里的三个赋值。",
      table: cloneTable(table),
    },
  ];
  for (let i = 1; i <= shown; i++) {
    settle(table);
    paint(table, i - 1, 0, null, "source");
    paint(table, i - 1, 1, null, "source");
    paint(table, i, 0, String(dp[i][0]), "written");
    paint(table, i, 1, String(dp[i][1]), "written");
    paint(table, i, 2, String(dp[i][2]), "written");
    steps.push({
      title: `填写 i = ${i}`,
      formula: "dp[i][0]=dp[i-1][0]*9-dp[i-1][1]；dp[i][1]=dp[i-1][0]；dp[i][2]=dp[i-1][2]*10+dp[i-1][1]+dp[i-1][0]",
      caption: `dp[${i}][0] = ${dp[i - 1][0]}×9 - ${dp[i - 1][1]} = ${dp[i][0]}；dp[${i}][1] = ${dp[i][1]}；dp[${i}][2] = ${dp[i - 1][2]}×10 + ${dp[i - 1][1]} + ${dp[i - 1][0]} = ${dp[i][2]}。`,
      table: cloneTable(table),
    });
  }
  check(dp[1][0] === 9 && dp[1][1] === 1 && dp[1][2] === 1, "dp[1]");
  check(dp[2][0] === 80 && dp[2][1] === 9 && dp[2][2] === 20, "dp[2]");
  return {
    id: "DigitNo62Pre",
    title: "数位 DP · 不要 62 的预处理",
    doc: "docs/dp/number.md",
    steps,
  };
}

function digitCal(): Walkthrough {
  const dp = precompute();
  const x = 62;
  const digits = [0];
  let rest = x;
  while (rest > 0) {
    digits.push(rest % 10);
    rest = Math.floor(rest / 10);
  }
  const count = digits.length - 1;
  digits[count + 1] = 0;
  let ans = 0;
  let flag = false;
  const steps: Step[] = [
    {
      title: "cal(62)：从高位扫到低位",
      formula: "return x - ans",
      caption: "数位存在 p 里，p[cnt] 是最高位。62 拆成 p[2]=6、p[1]=2，并且代码把 p[cnt+1] 置 0。ans 按参考代码累加，最后返回 x-ans。",
      ribbons: [
        {
          label: "p 从高到低",
          items: [digits[2], digits[1]].map((digit) => ({ text: String(digit), tone: "base" as const })),
        },
      ],
    },
  ];
  for (let i = count; i >= 1; i--) {
    const before = ans;
    const notes: string[] = [`ans += p[${i}] * dp[${i - 1}][2] = ${digits[i]} * ${dp[i - 1][2]}`];
    ans += digits[i] * dp[i - 1][2];
    if (flag) {
      ans += digits[i] * dp[i - 1][0];
      notes.push(`已经出现 4 或 62，ans += p[i]*dp[${i - 1}][0]`);
    } else {
      if (digits[i] > 4) {
        ans += dp[i - 1][0];
        notes.push(`p[${i}]>4，ans += dp[${i - 1}][0] = ${dp[i - 1][0]}`);
      }
      if (digits[i] > 6) {
        ans += dp[i - 1][1];
        notes.push(`p[${i}]>6，ans += dp[${i - 1}][1]`);
      }
      if (digits[i] > 2 && digits[i + 1] === 6) {
        ans += dp[i][1];
        notes.push(`更高一位是 6 且这一位大于 2，ans += dp[${i}][1]`);
      }
      if (digits[i] === 4 || (digits[i] === 2 && digits[i + 1] === 6)) {
        flag = true;
        notes.push("这一位是 4，或更高一位是 6 且这一位是 2，flag = true");
      }
    }
    steps.push({
      title: `i = ${i}，当前数位 ${digits[i]}`,
      formula: "for i = cnt .. 1：先加 p[i]*dp[i-1][2]，再按 flag 与 4/62 分支累加",
      caption: `${notes.join("；")}。ans 从 ${before} 变成 ${ans}。flag = ${flag ? "true" : "false"}。`,
      ribbons: [
        {
          label: "数位",
          items: [digits[2], digits[1]].map((digit, index) => ({
            text: String(digit),
            tone: (index === 0 ? 2 : 1) === i ? ("active" as const) : ("idle" as const),
          })),
        },
        {
          label: "ans",
          items: [{ text: String(ans), tone: "written" as const }],
        },
      ],
    });
  }
  const returned = x - ans;
  check(returned === 47, `cal(62) 按参考代码应为 47，实际 ${returned}`);
  steps.push({
    title: "返回 62 - ans",
    formula: "return tmp - ans",
    caption: `ans = ${ans}，cal(62) = ${returned}。区间个数在参考代码里是 cal(y+1) - cal(x)。`,
    ribbons: [
      { label: "x", items: [{ text: "62", tone: "base" as const }] },
      { label: "ans", items: [{ text: String(ans), tone: "source" as const }] },
      { label: "cal", items: [{ text: String(returned), tone: "best" as const }] },
    ],
  });
  return {
    id: "DigitNo62Cal",
    title: "数位 DP · 不要 62 的 cal(62)",
    doc: "docs/dp/number.md",
    steps,
  };
}

export const digitWalks: Walkthrough[] = [digitPre(), digitCal()];
