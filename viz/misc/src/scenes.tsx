import React from "react";
import { ANNEAL, CDQ, ENERGY, HILL, JOSEPHUS, MAJORITY, MO, TWO } from "./algo";
import { C, Columns, Film, Panel, layer } from "./kit";

export const Josephus: React.FC = () => (
  <Film
    kicker="杂项 · 约瑟夫问题"
    title="环形枚举"
    steps={JOSEPHUS.steps}
    render={(s) => {
      const n = 8;
      const alive = new Set(s.alive);
      return (
        <svg width={640} height={430}>
          {Array.from({ length: n }, (_, i) => {
            const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
            const x = 250 + 150 * Math.cos(ang);
            const y = 210 + 150 * Math.sin(ang);
            const out = !alive.has(i);
            const just = s.out === i;
            return (
              <g key={i} opacity={out && !just ? 0.32 : 1}>
                <circle cx={x} cy={y} r={28} fill={just ? C.red : out ? "#3a4454" : C.gold} />
                <text x={x} y={y + 6} textAnchor="middle" fontSize={18} fill="#10141a">
                  {i}
                </text>
              </g>
            );
          })}
          <text x={500} y={40} fill="#e7eef7" fontSize={18}>
            出局 {s.order.join(" → ") || "还没有"}
          </text>
        </svg>
      );
    }}
  />
);

export const TwoPointers: React.FC = () => (
  <Film
    kicker="杂项 · 双指针"
    title="乘积小于 k 的子数组"
    steps={TWO}
    render={(s, local) => (
      <div>
        <div style={{ display: "flex", gap: 12 }}>
          {s.nums.map((value, i) => {
            const inside = i >= s.l && i <= s.r;
            const edge = inside && (i === s.l || i === s.r);
            return (
              <div
                key={i}
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: 12,
                  background: inside ? C.gold : "#3a4454",
                  color: inside ? "#10141a" : "#e7eef7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28,
                  fontWeight: 700,
                  opacity: layer(inside, local),
                  boxShadow: edge ? "0 0 0 2px #e8eef6" : "none",
                }}
              >
                {value}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 28, fontSize: 24 }}>
          l = {s.l}，r = {s.r}，乘积 {s.prod}，答案 {s.ans}
        </div>
        <div style={{ marginTop: 8, color: C.muted }}>k = {s.k}。乘积一旦 ≥ k，就把左端除掉，直到重新小于 k。</div>
      </div>
    )}
  />
);

export const MoAlgorithm: React.FC = () => (
  <Film
    kicker="杂项 · 莫队"
    title="块排序后移动区间"
    steps={MO}
    render={(s, local) => {
      const q = s.active === null ? null : s.queries[s.active];
      return (
        <div>
          <div style={{ display: "flex", gap: 8 }}>
            {s.a.map((value, i) => {
              const inside = s.r >= s.l && i >= s.l && i <= s.r;
              const edge = inside && (i === s.l || i === s.r);
              return (
                <div
                  key={i}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 12,
                    background: inside ? C.gold : "#d5dde8",
                    color: "#10141a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: 22,
                    opacity: s.r >= s.l ? layer(inside, local) : 1,
                    boxShadow: edge ? "0 0 0 2px #e8eef6" : "none",
                  }}
                >
                  {value}
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 22, fontSize: 22 }}>
            窗口 [{s.l}, {s.r}] ，和 = {s.sum}
          </div>
          <div style={{ marginTop: 10, color: C.muted }}>
            排序后的询问：
            {s.order.map((id) => ` #${s.queries[id].id}[${s.queries[id].l},${s.queries[id].r}]`).join("")}
          </div>
          <div style={{ marginTop: 8 }}>
            已得到{" "}
            {s.answers.map((ans, id) => (ans === null ? "" : `#${id}=${ans}`)).filter(Boolean).join("  ") || "还没有"}
          </div>
          <div style={{ marginTop: 8, color: C.muted }}>{q ? `正在服务询问 ${q.id}` : "先排序"}</div>
        </div>
      );
    }}
  />
);

export const CdqDivide: React.FC = () => (
  <Film
    kicker="杂项 · CDQ 分治"
    title="三维偏序的跨中点点对"
    steps={CDQ}
    render={(s, local) => (
      <Columns>
        <div>
          {s.rows.map((row) => (
            <div
              key={row.name}
              style={{
                display: "flex",
                gap: 16,
                padding: "8px 12px",
                marginBottom: 8,
                borderRadius: 10,
                background: row.name === s.focus ? "#3a3424" : "#1b222c",
                opacity: s.focus ? layer(row.name === s.focus, local) : 1,
              }}
            >
              <div style={{ width: 48 }}>{row.name}</div>
              <div style={{ width: 70 }}>a={row.a}</div>
              <div style={{ width: 70 }}>b={row.b}</div>
              <div style={{ width: 70 }}>c={row.c}</div>
              <div style={{ color: row.side === "L" ? C.blue : C.gold }}>{row.side === "L" ? "左" : row.side === "R" ? "右" : ""}</div>
            </div>
          ))}
        </div>
        <Panel>
          <div>树状数组 c = 1…4</div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            {s.bit.slice(1).map((value, i) => (
              <div
                key={i}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 8,
                  background: "#d5dde8",
                  color: "#10141a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                }}
              >
                {value}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12 }}>已插入 {s.inserted.join("、") || "无"}</div>
          <div style={{ marginTop: 8, color: C.gold }}>点对 {s.count}</div>
        </Panel>
      </Columns>
    )}
  />
);

export const Majority: React.FC = () => (
  <Film
    kicker="杂项 · 主元素"
    title="多数投票"
    steps={MAJORITY}
    render={(s) => (
      <div>
        <div style={{ display: "flex", gap: 8 }}>
          {s.seq.map((value, i) => (
            <div
              key={i}
              style={{
                width: 64,
                height: 64,
                borderRadius: 10,
                background: i < s.seen ? (value === s.val ? C.gold : "#d5dde8") : "#3a4454",
                color: i < s.seen ? "#10141a" : "#93a0b4",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 22,
              }}
            >
              {value}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 28, fontSize: 28 }}>
          候选 {s.val ?? "无"} ，cnt = {s.cnt}
        </div>
      </div>
    )}
  />
);

function EnergyChart({ x, trial, local }: { x: number; trial: number | null; local: number }) {
  const max = Math.max(...ENERGY);
  const col = 72;
  const shift = (4.5 - x) * col;
  return (
    <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "flex-end",
          height: 340,
          transform: `translateX(${shift}px) scale(1.28)`,
          transformOrigin: "center bottom",
        }}
      >
        {ENERGY.map((value, i) => {
          const hot = i === x;
          const looking = trial !== null && i === trial;
          const near = Math.abs(i - x) <= 1 || looking;
          return (
            <div key={i} style={{ width: 60, textAlign: "center", opacity: layer(hot || near, local) }}>
              <div
                style={{
                  height: 300 * (value / max),
                  background: hot ? C.green : looking ? C.gold : "#7eb6ff",
                  borderRadius: 8,
                }}
              />
              <div style={{ marginTop: 6 }}>{i}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const HillClimbing: React.FC = () => (
  <Film
    kicker="杂项 · 爬山"
    title="只接受更优的邻居"
    steps={HILL}
    render={(s, local) => (
      <Columns>
        <EnergyChart x={s.x} trial={s.trial} local={local} />
        <Panel>
          <div>当前位置 x = {s.x}</div>
          <div style={{ marginTop: 8 }}>能量 {ENERGY[s.x]}</div>
          <div style={{ marginTop: 8 }}>{s.note}</div>
          <div style={{ marginTop: 16, color: C.muted }}>绿色是当前解，金色是试探的邻居。全局最低在 x = 7，爬山停在 x = 2。</div>
        </Panel>
      </Columns>
    )}
  />
);

export const SimulatedAnnealing: React.FC = () => (
  <Film
    kicker="杂项 · 模拟退火"
    title="按温度接受更差的跳动"
    steps={ANNEAL.steps}
    render={(s, local) => (
      <Columns>
        <EnergyChart x={s.x} trial={s.accept ? null : s.trial} local={local} />
        <Panel>
          <div>温度 T = {s.temp.toFixed(2)}</div>
          <div style={{ marginTop: 8 }}>试探 x = {s.trial}</div>
          <div style={{ marginTop: 8 }}>接受概率 {s.prob.toFixed(2)}</div>
          <div style={{ marginTop: 8 }}>{s.accept ? "接受" : "拒绝"}{s.better ? "，这次更优" : "，这次更差"}</div>
          <div style={{ marginTop: 8, color: C.gold }}>目前最好 x = {s.best}</div>
          <div style={{ marginTop: 16, color: C.muted }}>降温系数 0.82。答案记的是过程中见过的最优，而不只是最后停住的位置。</div>
        </Panel>
      </Columns>
    )}
  />
);
