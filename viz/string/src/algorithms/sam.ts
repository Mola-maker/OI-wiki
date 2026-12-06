import { check } from "../engine/check";
import type { GraphView, Step, Walkthrough } from "../engine/types";

type State = {
  len: number;
  link: number;
  next: Record<string, number>;
};

export function samPosition(id: number, len: number): { x: number; y: number; z: number } {
  return {
    x: (id - 3.5) * 1.45,
    y: len * 1.15,
    z: id % 2 === 0 ? 0.45 : -0.45,
  };
}

function snapshot(states: State[], active: number, last: number): GraphView {
  return {
    mode: "3d",
    nodes: states.map((state, id) => {
      const pos = samPosition(id, state.len);
      return {
        id: String(id),
        label: String(id),
        sub: `len ${state.len}`,
        x: pos.x,
        y: pos.y,
        z: pos.z,
        tone: id === active ? "active" : id === last ? "written" : id === 0 ? "base" : "idle",
      };
    }),
    edges: states.flatMap((state, id) => {
      const links =
        state.link >= 0
          ? [{ from: String(id), to: String(state.link), label: "link", kind: "fail" as const }]
          : [];
      const trans = Object.entries(state.next).map(([ch, to]) => ({
        from: String(id),
        to: String(to),
        label: ch,
        kind: "trans" as const,
      }));
      return [...trans, ...links];
    }),
  };
}

function samBuild(): Walkthrough {
  const text = "abcbc";
  const states: State[] = [{ len: 0, link: -1, next: {} }];
  let last = 0;
  const steps: Step[] = [
    {
      title: "初始状态只含空串",
      formula: "sam_extend(c)：在线把一个字符接到当前字符串末尾",
      caption: "页面用 abcbc 说明 endpos(bc)={2,4}。下面按参考代码 sam_extend 逐个字符构造，蓝边是转移，橙边是后缀链接。高度是 len。",
      graph: snapshot(states, 0, 0),
    },
  ];
  for (const ch of text) {
    const cur = states.length;
    states.push({ len: states[last].len + 1, link: 0, next: {} });
    let p = last;
    const added: string[] = [];
    while (p !== -1 && states[p].next[ch] === undefined) {
      states[p].next[ch] = cur;
      added.push(String(p));
      p = states[p].link;
    }
    if (p === -1) {
      states[cur].link = 0;
      last = cur;
      steps.push({
        title: `加入 ${ch}，新建状态 ${cur}`,
        formula: "沿 link 补上缺失的 c 转移；若一路跳到空，则 link(cur)=0",
        caption: `从 last 出发，给状态 ${added.join("、")} 补上字符 ${ch}。没有撞上已有转移。`,
        graph: snapshot(states, cur, last),
      });
      continue;
    }
    const q = states[p].next[ch];
    if (states[p].len + 1 === states[q].len) {
      states[cur].link = q;
      last = cur;
      steps.push({
        title: `加入 ${ch}，状态 ${cur} 链接到 ${q}`,
        formula: "若 len(p)+1 = len(q)，不必分裂，link(cur)=q",
        caption: `补转移的状态是 ${added.join("、") || "（没有）"}。q=${q} 已经恰好是 p 接上 ${ch} 的长度。`,
        graph: snapshot(states, cur, last),
      });
      continue;
    }
    const clone = states.length;
    states.push({
      len: states[p].len + 1,
      link: states[q].link,
      next: { ...states[q].next },
    });
    const redirected: string[] = [];
    while (p !== -1 && states[p].next[ch] === q) {
      states[p].next[ch] = clone;
      redirected.push(String(p));
      p = states[p].link;
    }
    states[q].link = clone;
    states[cur].link = clone;
    last = cur;
    steps.push({
      title: `加入 ${ch}，把状态 ${q} 分裂出 ${clone}`,
      formula: "len(q) > len(p)+1 时克隆 q，短的一端交给 clone",
      caption: `clone ${clone} 的 len=${states[clone].len}。原来指向 ${q} 的 ${ch} 转移改到 clone：${redirected.join("、")}。link(${q}) 和 link(${cur}) 都指向 clone。`,
      graph: snapshot(states, clone, last),
    });
  }
  check(states.length === 8, "abcbc 的 SAM 应有 8 个状态");
  check(states[last].len === 5, "整串状态的 len 应为 5");
  check(states.map((state) => state.len).join(",") === "0,1,2,3,4,1,5,2", "len 序列");
  check(states.map((state) => state.link).join(",") === "-1,0,5,7,5,0,7,0", "link 序列");
  check(states[0].next.b === 5 && states[5].next.c === 7 && states[7].next.b === 4, "bc 的转移");
  steps.push({
    title: "endpos(bc) 对应 len=2 的克隆状态",
    formula: "同一状态里的子串 endpos 相同，长度落在 (len(link), len]",
    caption: "状态 7 的 len=2、link 指向 0，代表 c 和 bc，结束位置是 {2,4}。状态 3 只保留更长的 abc。这就是页面里 bc 被合并成一个结点的原因。",
    graph: snapshot(states, 7, last),
  });
  return {
    id: "SamBuild",
    title: "后缀自动机在线构造",
    doc: "docs/string/sam.md",
    steps,
  };
}

export const samWalks: Walkthrough[] = [samBuild()];
