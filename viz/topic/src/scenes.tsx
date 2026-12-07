import React from "react";
import { BRACKET_BAD, BRACKET_OK, DSU, FOUR, SEGMENT, type BrState } from "./algo";
import type { Step } from "./kit";
import { C, Columns, Film, Panel, layer } from "./kit";

const BRACKETS: Step<BrState>[] = [
  ...BRACKET_OK.map((step) => ({ ...step, title: `合法 · ${step.title}` })),
  ...BRACKET_BAD.map((step) => ({ ...step, title: `反例 · ${step.title}` })),
];

export const FourRussian: React.FC = () => (
  <Film
    kicker="专题 · RMQ"
    title="Four Russian 分块"
    steps={FOUR}
    render={(s, local) => (
      <div>
        <div style={{ display: "flex", gap: 16 }}>
          {s.blocks.map((block, bi) => (
            <div key={bi} style={{ background: "#1b222c", borderRadius: 12, padding: 10 }}>
              <div style={{ color: C.muted, marginBottom: 8 }}>块 {bi} · 最小 {s.mins[bi]}</div>
              <div style={{ display: "flex", gap: 6 }}>
                {block.map((value, j) => {
                  const index = bi * 3 + j;
                  const inside = s.query ? index >= s.query[0] && index <= s.query[1] : false;
                  return (
                    <div
                      key={j}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 8,
                        background: inside ? C.gold : "#d5dde8",
                        color: "#10141a",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                        opacity: s.query ? layer(inside, local) : 1,
                      }}
                    >
                      {value}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24, fontSize: 22 }}>
          {s.parts.map((part) => `${part.label} ${part.value}`).join("    ")}
          {s.answer !== null ? `    →  ${s.answer}` : ""}
        </div>
      </div>
    )}
  />
);

export const BracketMatch: React.FC = () => (
  <Film
    kicker="专题 · 括号序列"
    title="栈判断合法性"
    steps={BRACKETS}
    render={(s, local) => (
      <Columns>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {s.text.split("").map((ch, i) => (
            <div
              key={i}
              style={{
                width: 54,
                height: 64,
                borderRadius: 10,
                background: i === s.i ? C.gold : "#d5dde8",
                color: "#10141a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 700,
                opacity: s.i >= 0 ? layer(i === s.i, local) : 1,
              }}
            >
              {ch}
            </div>
          ))}
        </div>
        <Panel>
          <div>栈顶在右边</div>
          <div style={{ display: "flex", gap: 8, marginTop: 12, minHeight: 64 }}>
            {s.stack.map((ch, i) => (
              <div
                key={i}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 8,
                  background: C.blue,
                  color: "#10141a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 24,
                  fontWeight: 700,
                }}
              >
                {ch}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, color: s.ok === false ? C.red : C.green }}>
            {s.ok === null ? "扫描中" : s.ok ? "合法" : "不合法"}
          </div>
        </Panel>
      </Columns>
    )}
  />
);

const slot = (l: number, r: number) => {
  const table: Record<string, { x: number; y: number }> = {
    "1-4": { x: 360, y: 20 },
    "1-2": { x: 160, y: 130 },
    "3-4": { x: 560, y: 130 },
    "1-1": { x: 60, y: 260 },
    "2-2": { x: 250, y: 260 },
    "3-3": { x: 470, y: 260 },
    "4-4": { x: 660, y: 260 },
  };
  return table[`${l}-${r}`] ?? { x: 0, y: 0 };
};

export const SegmentTreeDivide: React.FC = () => (
  <Film
    kicker="专题 · 线段树分治"
    title="按时间挂对象，再撤销"
    steps={SEGMENT}
    render={(s, local) => (
      <svg width={860} height={420}>
        {s.nodes.map((node) => {
          const p = slot(node.l, node.r);
          const hot = s.focus === `${node.l}-${node.r}`;
          return (
            <g key={`${node.l}-${node.r}`} opacity={layer(hot, local)}>
              <rect x={p.x} y={p.y} width={140} height={72} rx={12} fill={hot ? "#3a3424" : "#1b222c"} stroke={hot ? C.gold : "#314052"} strokeWidth={hot ? 2 : 1} />
              <text x={p.x + 12} y={p.y + 24} fill="#93a0b4" fontSize={14}>
                [{node.l}, {node.r}] {s.leaf === node.l && node.l === node.r ? "叶子" : ""}
              </text>
              <text x={p.x + 12} y={p.y + 50} fill="#e7eef7" fontSize={18}>
                {node.bag.join(" ") || "—"}
              </text>
            </g>
          );
        })}
        <text x={20} y={400} fill="#f0c36a" fontSize={18}>
          当前信息并 {s.active.join(" + ") || "空"}
        </text>
      </svg>
    )}
  />
);

export const DsuConnectivity: React.FC = () => (
  <Film
    kicker="专题 · 并查集"
    title="按操作时刻统计连通贡献"
    steps={DSU}
    render={(s) => {
      const pos = [
        { x: 80, y: 80 },
        { x: 280, y: 80 },
        { x: 80, y: 260 },
        { x: 280, y: 260 },
      ];
      const root = (x: number) => {
        let v = x;
        while (s.parent[v] !== v) v = s.parent[v];
        return v;
      };
      const colors = [C.gold, C.blue, C.green, C.red];
      return (
        <Columns>
          <svg width={420} height={400}>
            {s.edge ? (
              <line
                x1={pos[s.edge[0] - 1].x + 28}
                y1={pos[s.edge[0] - 1].y + 28}
                x2={pos[s.edge[1] - 1].x + 28}
                y2={pos[s.edge[1] - 1].y + 28}
                stroke={s.merged ? C.green : C.red}
                strokeWidth={4}
              />
            ) : null}
            {pos.map((p, i) => (
              <g key={i}>
                <circle cx={p.x + 28} cy={p.y + 28} r={28} fill={colors[root(i + 1) - 1]} />
                <text x={p.x + 28} y={p.y + 34} textAnchor="middle" fontSize={18} fill="#10141a">
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>
          <Panel>
            <div>第 {s.time} 次操作</div>
            <div style={{ marginTop: 8 }}>本次贡献 {s.contrib}</div>
            <div style={{ marginTop: 8, color: C.gold }}>总和 {s.sum}</div>
            <div style={{ marginTop: 12 }}>子树大小 {s.size.slice(1).join("、")}</div>
            <div style={{ marginTop: 16, color: C.muted }}>只有分属两棵子树时才合并。贡献是两棵大小的乘积再乘操作编号。</div>
          </Panel>
        </Columns>
      );
    }}
  />
);
