import { check } from "../engine/check";
import type { GraphEdge, GraphView, Step, Tone, Walkthrough } from "../engine/types";
import { layoutTrie } from "./layout";

type TrieNode = {
  id: number;
  parent: number;
  ch: string;
  depth: number;
  text: string;
  end: string;
};

function insertWords(words: string[]): { nodes: TrieNode[]; trie: Map<string, number>[] } {
  const nodes: TrieNode[] = [{ id: 0, parent: -1, ch: "", depth: 0, text: "", end: "" }];
  const trie: Map<string, number>[] = [new Map()];
  for (const word of words) {
    let cursor = 0;
    let built = "";
    for (const ch of word) {
      built += ch;
      const existing = trie[cursor].get(ch);
      if (existing === undefined) {
        const id = nodes.length;
        nodes.push({ id, parent: cursor, ch, depth: nodes[cursor].depth + 1, text: built, end: "" });
        trie[cursor].set(ch, id);
        trie.push(new Map());
        cursor = id;
      } else {
        cursor = existing;
      }
    }
    nodes[cursor].end = word;
  }
  return { nodes, trie };
}

function trieGraph(
  nodes: TrieNode[],
  visible: number,
  active: number,
  fail: number[] | null,
): GraphView {
  const shown = nodes.filter((node) => node.id <= visible);
  const pos = layoutTrie(
    shown.map((node) => ({
      id: String(node.id),
      parent: node.parent >= 0 && node.parent <= visible ? String(node.parent) : null,
    })),
  );
  const edges: GraphEdge[] = shown
    .filter((node) => node.parent >= 0 && node.parent <= visible)
    .map((node) => ({
      from: String(node.parent),
      to: String(node.id),
      label: node.ch,
      kind: "tree" as const,
      tone: node.id === active ? ("active" as const) : undefined,
    }));
  if (fail) {
    for (const node of shown) {
      if (node.id === 0 || fail[node.id] === 0) {
        continue;
      }
      edges.push({
        from: String(node.id),
        to: String(fail[node.id]),
        label: "fail",
        kind: "fail",
        tone: node.id === active ? "active" : undefined,
      });
    }
  }
  return {
    mode: "3d",
    nodes: shown.map((node) => ({
      id: String(node.id),
      label: node.id === 0 ? "根" : node.ch,
      sub: node.end ? node.end : node.text || "ε",
      x: pos[String(node.id)].x,
      y: pos[String(node.id)].y,
      z: pos[String(node.id)].z,
      tone: (node.id === active ? "active" : node.end ? "match" : node.id === 0 ? "base" : "idle") as Tone,
    })),
    edges,
  };
}

function trieInsert(): Walkthrough {
  const words = ["caa", "cat", "car", "do", "dog"];
  const nodes: TrieNode[] = [{ id: 0, parent: -1, ch: "", depth: 0, text: "", end: "" }];
  const trie: Map<string, number>[] = [new Map()];
  const steps: Step[] = [
    {
      title: "根表示空串",
      formula: "δ(u, c) = 在 u 代表的串后面接上字符 c",
      caption: "页面的例子：从根走到某一结点的路径就是一个字符串。下面依次插入 caa、cat、car、do、dog，最后标出 caa 这条路径。",
      graph: trieGraph(nodes, 0, 0, null),
    },
  ];
  let wordIndex = 0;
  for (const word of words) {
    let cursor = 0;
    let built = "";
    for (const ch of word) {
      built += ch;
      const existing = trie[cursor].get(ch);
      const created = existing === undefined;
      if (existing === undefined) {
        const id = nodes.length;
        nodes.push({ id, parent: cursor, ch, depth: nodes[cursor].depth + 1, text: built, end: "" });
        trie[cursor].set(ch, id);
        trie.push(new Map());
        cursor = id;
      } else {
        cursor = existing;
      }
      steps.push({
        title: `插入 ${word}，读到 ${built}`,
        formula: "没有 δ(u, c) 就新建结点，否则沿已有边走",
        caption: created
          ? `新建结点 ${cursor}，边上的字母是 ${ch}。`
          : `字母 ${ch} 已经有边，走到结点 ${cursor}（${nodes[cursor].text}）。`,
        graph: trieGraph(nodes, nodes.length - 1, cursor, null),
      });
    }
    nodes[cursor].end = word;
    wordIndex += 1;
    steps.push({
      title: `${word} 插入完成`,
      formula: "在单词结尾的结点打上存在标记",
      caption: `结点 ${cursor} 代表 ${word}，标记为单词结尾。已插入 ${wordIndex} 个单词。`,
      graph: trieGraph(nodes, nodes.length - 1, cursor, null),
    });
  }
  let walk = 0;
  const path = [0];
  for (const ch of "caa") {
    walk = trie[walk].get(ch) ?? -1;
    path.push(walk);
  }
  check(nodes[walk].text === "caa" && nodes[walk].end === "caa", "caa 的路径");
  steps.push({
    title: "路径 根 → c → a → a 就是 caa",
    formula: "从根到结点的路径 = 该结点代表的字符串",
    caption: `结点 ${path.join(" → ")} 表示 caa，对应页面里「路径代表字符串」的例子。`,
    graph: trieGraph(nodes, nodes.length - 1, walk, null),
  });
  return {
    id: "TrieInsert",
    title: "字典树插入",
    doc: "docs/string/trie.md",
    steps,
  };
}

type Machine = {
  nodes: TrieNode[];
  trie: Map<string, number>[];
  fail: number[];
  trans: Map<string, number>[];
  alphabet: string[];
};

function buildMachine(words: string[]): { machine: Machine; logs: { node: number; note: string }[] } {
  const { nodes, trie } = insertWords(words);
  const alphabet = [...new Set(words.join(""))].sort();
  const fail = Array(nodes.length).fill(0);
  const trans = nodes.map((_, index) => new Map(trie[index]));
  const queue: number[] = [];
  for (const ch of alphabet) {
    const son = trans[0].get(ch);
    if (son !== undefined) {
      queue.push(son);
    }
  }
  const logs: { node: number; note: string }[] = [];
  while (queue.length > 0) {
    const node = queue.shift() as number;
    const notes: string[] = [];
    for (const ch of alphabet) {
      const son = trie[node].get(ch);
      if (son !== undefined) {
        fail[son] = trans[fail[node]].get(ch) ?? 0;
        queue.push(son);
        const target = nodes[fail[son]].text || "根";
        notes.push(`fail(${nodes[son].text})=${target}`);
      } else {
        trans[node].set(ch, trans[fail[node]].get(ch) ?? 0);
      }
    }
    logs.push({
      node,
      note: notes.length > 0 ? notes.join("，") : `${nodes[node].text || "根"} 没有字典树孩子，只复制缺失转移`,
    });
  }
  return { machine: { nodes, trie, fail, trans, alphabet }, logs };
}

function acBuild(): Walkthrough {
  const words = ["i", "he", "his", "she", "hers"];
  const { nodes } = insertWords(words);
  const { machine, logs } = buildMachine(words);
  const steps: Step[] = [
    {
      title: "先把模式串插进 Trie",
      formula: "fail(u) 指向 u 的最长后缀状态",
      caption: "模式串 i、he、his、she、hers，与页面的例子相同。橙色边是不指向根的 fail。指向根的 fail 省略，避免和页面 GIF 一样糊成一团。",
      graph: trieGraph(nodes, nodes.length - 1, 0, null),
    },
  ];
  const failPartial = Array(nodes.length).fill(0);
  for (const log of logs) {
    failPartial[log.node] = machine.fail[log.node];
    for (const child of machine.trie[log.node].values()) {
      failPartial[child] = machine.fail[child];
    }
    steps.push({
      title: `BFS 处理 ${machine.nodes[log.node].text || "根的孩子"}`,
      formula: "若 trie(fail(p), c) 存在，则 fail(u) 指向它，否则继续跳 fail，最后指向根",
      caption: `${log.note}。代码把不存在的 son[c] 直接改成 trans(fail(u), c)，这样查询时不用反复跳 fail。`,
      graph: trieGraph(machine.nodes, machine.nodes.length - 1, log.node, failPartial),
    });
  }
  const byText = new Map(machine.nodes.map((node) => [node.text, node.id]));
  check(machine.fail[byText.get("she") ?? -1] === byText.get("he"), "fail(she)=he");
  check(machine.fail[byText.get("his") ?? -1] === byText.get("s"), "fail(his)=s");
  check(machine.fail[byText.get("hers") ?? -1] === byText.get("s"), "fail(hers)=s");
  check(machine.fail[byText.get("hi") ?? -1] === byText.get("i"), "fail(hi)=i");
  check(machine.fail[byText.get("sh") ?? -1] === byText.get("h"), "fail(sh)=h");
  steps.push({
    title: "fail 指针建完",
    formula: "she→he，his→s，hers→s，hi→i，sh→h",
    caption: "she 的最长后缀模式前缀是 he；his 和 hers 的最长后缀模式前缀是 s。这与参考代码 build() 的结果一致。",
    graph: trieGraph(machine.nodes, machine.nodes.length - 1, byText.get("she") ?? 0, machine.fail),
  });
  return {
    id: "AcBuild",
    title: "AC 自动机构造 fail",
    doc: "docs/string/ac-automaton.md",
    steps,
  };
}

function acQuery(): Walkthrough {
  const { machine } = buildMachine(["i", "he", "his", "she", "hers"]);
  const text = "ushersheishis";
  const cnt: number[] = machine.nodes.map((node) => (node.end ? 1 : 0));
  let cursor = 0;
  const hits: string[] = [];
  const steps: Step[] = [
    {
      title: "从根开始读 ushersheishis",
      formula: "u = trans(u, c)；再沿 fail 把 cnt 累加后置为 -1",
      caption: "页面的查询例子。trans 已经包含失配后的压缩转移，未知字母 u 回到根。cnt 置 -1 后，同一个结点只贡献一次。",
      ribbons: [{ label: "t", items: [...text].map((ch) => ({ text: ch, tone: "idle" as const })) }],
      graph: trieGraph(machine.nodes, machine.nodes.length - 1, 0, machine.fail),
    },
  ];
  for (let index = 0; index < text.length; index++) {
    const ch = text[index];
    cursor = machine.trans[cursor].get(ch) ?? 0;
    const found: string[] = [];
    let blocked = false;
    if (cnt[cursor] === -1) {
      blocked = true;
    }
    for (let jump = cursor; jump && cnt[jump] !== -1; jump = machine.fail[jump]) {
      if (cnt[jump] > 0) {
        found.push(machine.nodes[jump].end);
        hits.push(machine.nodes[jump].end);
      }
      cnt[jump] = -1;
    }
    const landed = machine.nodes[cursor].text || "根";
    steps.push({
      title: `读入 ${ch}，到达 ${landed}`,
      formula: "for j = u; j 且 cnt[j] ≠ -1; j = fail[j]",
      caption: blocked
        ? `结点 ${landed} 的 cnt 已经是 -1，循环立刻停止，不再统计。`
        : found.length > 0
          ? `沿 fail 统计到 ${found.join("、")}，并把经过结点的 cnt 设为 -1。`
          : `到达 ${landed}，fail 链上没有新的单词结尾。`,
      ribbons: [
        {
          label: "t",
          items: [...text].map((item, itemIndex) => ({
            text: item,
            tone: itemIndex === index ? "active" : itemIndex < index ? "base" : "idle",
          })),
        },
      ],
      graph: trieGraph(machine.nodes, machine.nodes.length - 1, cursor, machine.fail),
    });
  }
  check(hits.join(",") === "she,he,hers,i,his", `匹配 ${hits.join(",")}`);
  return {
    id: "AcQuery",
    title: "AC 自动机多模式匹配",
    doc: "docs/string/ac-automaton.md",
    steps,
  };
}

export const automataWalks: Walkthrough[] = [trieInsert(), acBuild(), acQuery()];
