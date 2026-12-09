import React from "react";
import {
  CATALAN,
  CRT,
  ERATOSTHENES,
  EUCLID,
  FAST,
  FFT,
  GAUSS,
  GRAY,
  INCLUSION,
  LINEAR,
  NIM,
  PASCAL,
  PHI,
  POLLARD,
  STERN,
  type Cplx,
  type SieveState,
} from "./algo";
import { C, Columns, Film, Panel, layer } from "./kit";

const cell = (bg: string, text: React.ReactNode, size = 58, opacity = 1, hot = false) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 12,
      background: bg,
      color: "#10141a",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: 700,
      fontSize: size > 50 ? 18 : 15,
      opacity,
      boxShadow: hot ? "0 0 0 2px #e4b15a" : "none",
    }}
  >
    {text}
  </div>
);

function sieveColor(kind: SieveState["kind"][number]) {
  if (kind === "prime") return C.green;
  if (kind === "comp") return C.red;
  if (kind === "off") return "#3a4454";
  return "#d5dde8";
}

export const Eratosthenes: React.FC = () => (
  <Film
    kicker="数论 · 素数筛"
    title="埃拉托斯特尼筛"
    steps={ERATOSTHENES}
    render={(s, local) => (
      <Columns>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 64px)", gap: 8, alignContent: "start" }}>
          {Array.from({ length: s.n }, (_, i) => i + 1).map((i) => {
            const hot = s.struck.includes(i) || i === s.current;
            const dim = s.current > 0;
            return (
              <div key={i}>
                {cell(s.struck.includes(i) ? C.gold : sieveColor(s.kind[i]), i, 64, dim ? layer(hot, local) : 1, hot)}
              </div>
            );
          })}
        </div>
        <Panel>
          <div>当前 i = {s.current > 0 ? s.current : "—"}</div>
          <div style={{ marginTop: 10 }}>本步划掉 {s.struck.join("、") || "无"}</div>
          <div style={{ marginTop: 10 }}>素数 {s.primes.join("、") || "还在筛选"}</div>
          <div style={{ marginTop: 16, color: C.muted }}>金色是这一步新划掉的倍数。从 i² 开始，避免重复检查更小的倍数。</div>
        </Panel>
      </Columns>
    )}
  />
);

export const LinearSieve: React.FC = () => (
  <Film
    kicker="数论 · 素数筛"
    title="线性筛"
    steps={LINEAR}
    render={(s, local) => (
      <Columns>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 64px)", gap: 8, alignContent: "start" }}>
          {Array.from({ length: s.n - 1 }, (_, k) => k + 2).map((i) => {
            const marked = s.marked.includes(i);
            const prime = s.primes.includes(i);
            const hot = marked || i === s.i;
            const bg = marked ? C.gold : prime ? C.green : s.notPrime[i] ? C.red : "#d5dde8";
            return <div key={i}>{cell(bg, i, 64, layer(hot, local), hot)}</div>;
          })}
        </div>
        <Panel>
          <div>i = {s.i}{s.added ? "，新素数" : ""}</div>
          <div style={{ marginTop: 10 }}>质数表 {s.primes.join("、")}</div>
          <div style={{ marginTop: 10 }}>标记 {s.marked.join("、") || "无"}</div>
          <div style={{ marginTop: 10 }}>{s.broke ? `在质因子 ${s.broke} 处 break` : "没有提前 break"}</div>
          <div style={{ marginTop: 16, color: C.muted }}>每个合数只被它的最小质因子标记一次。i 能被 p 整除时就停止。</div>
        </Panel>
      </Columns>
    )}
  />
);

function Bar({
  label,
  value,
  max,
  color,
  emphasis = 1,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  emphasis?: number;
}) {
  return (
    <div style={{ width: 180, opacity: emphasis }}>
      <div style={{ marginBottom: 8 }}>{label}</div>
      <div style={{ height: 280, display: "flex", alignItems: "flex-end", background: "#171d26", borderRadius: 12 }}>
        <div style={{ width: "100%", height: `${Math.max(0, value) / max * 100}%`, background: color, borderRadius: 12 }} />
      </div>
    </div>
  );
}

export const Euclid: React.FC = () => (
  <Film
    kicker="数论 · 最大公约数"
    title="欧几里得算法"
    steps={EUCLID}
    render={(s) => (
      <Columns>
        <div style={{ display: "flex", alignItems: "center", height: "100%" }}>
          <div style={{ display: "flex", gap: 28, alignItems: "flex-end" }}>
            <Bar label={`a = ${s.a}`} value={s.a} max={48} color={s.done ? C.green : C.blue} emphasis={1} />
            <Bar label={`b = ${s.b}`} value={Math.max(s.b, 0)} max={48} color={C.gold} emphasis={s.done || s.b === 0 ? 0.32 : 0.7} />
          </div>
        </div>
        <Panel>
          {s.done ? (
            <div style={{ fontSize: 28, color: C.green }}>gcd = {s.a}</div>
          ) : (
            <div style={{ fontSize: 22 }}>
              {s.a} = {s.b} × {s.q} + {s.r}
            </div>
          )}
          <div style={{ marginTop: 16, color: C.muted }}>用带余除法把问题换成更小的一对。余数为 0 时，除数就是答案。</div>
        </Panel>
      </Columns>
    )}
  />
);

export const FastPow: React.FC = () => (
  <Film
    kicker="数学 · 二进制取幂"
    title="FastPow(3, 13)"
    steps={FAST}
    render={(s) => (
      <Columns>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
          <div style={{ fontSize: 18, color: C.muted }}>13 的二进制是 1101，从低位乘起</div>
          <div style={{ fontSize: 42 }}>result = {s.result.toLocaleString("en-US")}</div>
          <div style={{ fontSize: 28, color: C.gold }}>下一次使用的底数 a = {s.base.toLocaleString("en-US")}</div>
          <div style={{ fontSize: 24 }}>剩下的指数 n = {s.exp}</div>
        </div>
        <Panel>
          <div>这一位 {s.multiplied ? "是 1，乘进 result" : s.exp === 13 ? "还没开始" : "是 0，只平方"}</div>
          <div style={{ marginTop: 16, color: C.muted }}>
            伪代码先看 n mod 2，再把 a 平方，再把 n 除以 2。3¹³ = 1594323，乘法次数是 Θ(log n)。
          </div>
        </Panel>
      </Columns>
    )}
  />
);

export const Crt: React.FC = () => (
  <Film
    kicker="数论 · 中国剩余定理"
    title="物不知数"
    steps={CRT}
    render={(s) => (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", height: "100%", gap: 14 }}>
        {s.lines.map((line) => (
          <div key={line} style={{ fontSize: 32, background: "#1b222c", borderRadius: 12, padding: "12px 18px" }}>
            {line}
          </div>
        ))}
      </div>
    )}
  />
);

export const EulerPhi: React.FC = () => (
  <Film
    kicker="数论 · 欧拉函数"
    title="试除求 φ(12)"
    steps={PHI}
    render={(s) => (
      <Columns>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
          <div style={{ fontSize: 22, color: C.muted }}>正在处理的 n</div>
          <div style={{ fontSize: 64 }}>{s.n}</div>
          <div style={{ fontSize: 22, color: C.muted }}>当前 ans</div>
          <div style={{ fontSize: 64, color: C.gold }}>{s.ans}</div>
        </div>
        <Panel>
          <div>质因子 {s.i}</div>
          <div style={{ marginTop: 12 }}>{s.note}</div>
          <div style={{ marginTop: 16, color: C.muted }}>每找到一个质因子 p，就做 ans ← ans / p × (p − 1)，并把 p 的幂除干净。</div>
        </Panel>
      </Columns>
    )}
  />
);

export const PollardRho: React.FC = () => (
  <Film
    kicker="数论 · 因数分解"
    title="Pollard Rho"
    steps={POLLARD}
    render={(s) => (
      <div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {s.seq.map((x, i) => (
            <div key={`${x}-${i}`} style={{ textAlign: "center" }}>
              {cell(s.mark.includes(i) ? C.gold : "#d5dde8", x, 64)}
              <div style={{ color: C.muted, marginTop: 6 }}>x{i}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 28, fontSize: 28 }}>
          {s.tortoise !== null ? `乌龟 ${s.tortoise}，兔子 ${s.hare}` : "沿 f(x) = (x² + 6) mod 50 迭代"}
        </div>
        <div style={{ marginTop: 12, fontSize: 28, color: C.green }}>{s.gcd ? `gcd = ${s.gcd}` : ""}</div>
      </div>
    )}
  />
);

const frac = (a: number, b: number) => (b === 0 ? "1/0" : `${a}/${b}`);

export const SternBrocot: React.FC = () => (
  <Film
    kicker="数论 · Stern–Brocot 树"
    title="逐层插入中位数"
    steps={STERN}
    render={(s) => (
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignContent: "center", height: "100%" }}>
        {s.seq.map((f, i) => (
          <div key={`${frac(f.a, f.b)}-${i}`}>{cell(s.fresh[i] ? C.gold : "#d5dde8", frac(f.a, f.b), 72)}</div>
        ))}
      </div>
    )}
  />
);

export const Catalan: React.FC = () => (
  <Film
    kicker="组合 · Catalan 数"
    title="不越过对角线的路径"
    steps={CATALAN}
    render={(s) => {
      const n = 4;
      const S = 78;
      const X = (x: number) => 36 + x * S;
      const Y = (y: number) => 36 + (n - y) * S;
      const d = s.path.map((p) => `${X(p.x)},${Y(p.y)}`).join(" ");
      return (
        <svg width={S * n + 72} height={S * n + 72}>
          <polygon
            points={`${X(0)},${Y(0)} ${X(n)},${Y(n)} ${X(0)},${Y(n)}`}
            fill="#ef6b5a"
            opacity={0.18}
          />
          {Array.from({ length: n + 1 }, (_, i) => (
            <g key={i}>
              <line x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(n)} stroke="#314052" />
              <line x1={X(0)} y1={Y(i)} x2={X(n)} y2={Y(i)} stroke="#314052" />
            </g>
          ))}
          <polyline points={d} fill="none" stroke="#f0c36a" strokeWidth={6} />
          {s.ghost ? <circle cx={X(s.ghost.x)} cy={Y(s.ghost.y)} r={10} fill="#ef6b5a" /> : null}
          {s.path.map((p, i) => (
            <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={7} fill={s.split && p.x === 2 && p.y === 2 ? "#3ecf8e" : "#e7eef7"} />
          ))}
        </svg>
      );
    }}
  />
);

export const Pascal: React.FC = () => (
  <Film
    kicker="组合 · 组合数"
    title="杨辉三角"
    steps={PASCAL}
    render={(s, local) => {
      const focusRow = s.hi ? s.hi[0] : s.rows.length - 1;
      return (
        <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: "scale(1.28)", transformOrigin: "center center" }}>
            {s.rows.map((row, i) => {
              const near = Math.abs(i - focusRow) <= (s.hi ? 1 : 0);
              return (
                <div key={i} style={{ display: "flex", gap: 8, opacity: layer(near, local) }}>
                  {row.map((value, j) => {
                    const hot = Boolean(s.hi && s.hi[0] === i && s.hi[1] === j);
                    const parent = s.parents.some(([a, b]) => a === i && b === j);
                    const bg = hot ? C.gold : parent ? C.green : "#d5dde8";
                    const size = i === focusRow ? 68 : 46;
                    return <div key={j}>{cell(bg, value, size, 1, hot || parent)}</div>;
                  })}
                </div>
              );
            })}
          </div>
        </div>
      );
    }}
  />
);

const people = [
  { id: 1, x: 150, y: 150, sets: "A" },
  { id: 2, x: 120, y: 210, sets: "A" },
  { id: 3, x: 230, y: 140, sets: "AB" },
  { id: 4, x: 250, y: 230, sets: "ABC" },
  { id: 5, x: 360, y: 150, sets: "B" },
  { id: 6, x: 340, y: 210, sets: "B" },
  { id: 7, x: 310, y: 290, sets: "BC" },
  { id: 8, x: 190, y: 330, sets: "C" },
  { id: 9, x: 270, y: 350, sets: "C" },
];

export const InclusionExclusion: React.FC = () => (
  <Film
    kicker="组合 · 容斥原理"
    title="三个集合的并"
    steps={INCLUSION}
    render={(s) => {
      const on = (sets: string) => {
        if (s.phase === 0) return true;
        if (s.phase === 1) return true;
        if (s.phase === 2) return sets.length >= 2;
        return sets === "ABC";
      };
      return (
        <Columns>
          <svg width={520} height={430}>
            <circle cx={190} cy={190} r={120} fill="#7eb6ff" opacity={0.28} stroke="#7eb6ff" />
            <circle cx={320} cy={190} r={120} fill="#f0c36a" opacity={0.28} stroke="#f0c36a" />
            <circle cx={255} cy={290} r={120} fill="#3ecf8e" opacity={0.25} stroke="#3ecf8e" />
            {people.map((p) => (
              <g key={p.id} opacity={on(p.sets) ? 1 : 0.25}>
                <circle cx={p.x} cy={p.y} r={16} fill={on(p.sets) ? "#e7eef7" : "#3a4454"} />
                <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize={16} fill="#10141a">
                  {p.id}
                </text>
              </g>
            ))}
          </svg>
          <Panel>
            <div style={{ fontSize: 28, color: C.gold }}>{s.formula}</div>
            <div style={{ marginTop: 12, fontSize: 22 }}>当前值 {s.value}</div>
            <div style={{ marginTop: 16, color: C.muted }}>蓝圈是数学，黄圈是语文，绿圈是编程。并集公式先加、再减两两交、最后加回三重交。</div>
          </Panel>
        </Columns>
      );
    }}
  />
);

export const GrayCode: React.FC = () => (
  <Film
    kicker="进制 · 格雷码"
    title="镜像构造"
    steps={GRAY}
    render={(s, local) => {
      const fresh = s.rows.map((row, i) => ({ row, i, fresh: s.fresh[i] })).filter((item) => item.fresh);
      const kept = s.rows.map((row, i) => ({ row, i, fresh: s.fresh[i] })).filter((item) => !item.fresh);
      const zoom = fresh.length > 0;
      return (
        <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, overflow: "hidden" }}>
          {zoom ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", maxWidth: 920, opacity: 0.32 }}>
              {kept.map((item) => (
                <div key={`k-${item.i}`} style={{ textAlign: "center" }}>
                  {cell("#d5dde8", item.row, 44)}
                </div>
              ))}
            </div>
          ) : null}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", transform: zoom ? "scale(1.18)" : "scale(1.45)" }}>
            {(zoom ? fresh : s.rows.map((row, i) => ({ row, i, fresh: false }))).map((item) => (
              <div key={`f-${item.i}`} style={{ textAlign: "center", opacity: layer(true, local) }}>
                {cell(zoom ? C.gold : "#d5dde8", item.row, zoom ? 86 : 96, 1, zoom)}
                <div style={{ color: C.muted, marginTop: 6 }}>{item.i}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }}
  />
);

const fmt = (c: Cplx) => {
  if (Math.abs(c.im) < 0.05) return c.re.toFixed(1);
  const sign = c.im < 0 ? "−" : "+";
  return `${c.re.toFixed(1)} ${sign} ${Math.abs(c.im).toFixed(1)}i`;
};

export const Fft: React.FC = () => (
  <Film
    kicker="多项式 · FFT"
    title="分治与蝶形运算"
    steps={FFT}
    render={(s, local) => {
      const col = 104;
      const focus = s.active ? (s.active[0] + s.active[1]) / 2 : (s.values.length - 1) / 2;
      const shift = ((s.values.length - 1) / 2 - focus) * col;
      const scale = s.active ? 1.62 : 1.22;
      return (
        <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <div style={{ position: "relative", transform: `translateX(${shift}px) scale(${scale})`, transformOrigin: "center center" }}>
            <div style={{ display: "flex", gap: 8 }}>
              {s.values.map((v, i) => {
                const hot = Boolean(s.active && (s.active[0] === i || s.active[1] === i));
                return (
                  <div key={i} style={{ width: 96, textAlign: "center" }}>
                    <div style={{ color: C.muted, marginBottom: 8, opacity: s.active ? layer(hot, local) : 1 }}>{s.labels[i]}</div>
                    {cell(hot ? C.gold : "#d5dde8", fmt(v), 84, s.active ? layer(hot, local) : 1, hot)}
                  </div>
                );
              })}
            </div>
            {s.active ? (
              <div
                style={{
                  position: "absolute",
                  top: 118,
                  left: Math.min(s.active[0], s.active[1]) * col + 48,
                  width: Math.abs(s.active[1] - s.active[0]) * col,
                  height: 4,
                  borderRadius: 2,
                  background: C.gold,
                  opacity: layer(true, local),
                }}
              />
            ) : null}
          </div>
        </div>
      );
    }}
  />
);

export const Gauss: React.FC = () => (
  <Film
    kicker="数值 · 高斯消元"
    title="二元方程组"
    steps={GAUSS}
    render={(s) => (
      <Columns>
        <div>
          {s.rows.map((row, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
              {row.map((value, j) => (
                <div key={j}>{cell(j === 2 ? C.gold : "#d5dde8", value, 72)}</div>
              ))}
            </div>
          ))}
        </div>
        <Panel>
          <div style={{ fontSize: 24 }}>{s.note}</div>
          <div style={{ marginTop: 16, color: C.muted }}>列依次是 x、y 和常数项。相加、倍乘都是初等行变换，解不变。</div>
        </Panel>
      </Columns>
    )}
  />
);

export const Nim: React.FC = () => (
  <Film
    kicker="博弈论 · Nim"
    title="Nim 和"
    steps={NIM}
    render={(s, local, index) => {
      const focusPile = index >= 2 || s.moved ? 0 : -1;
      return (
      <Columns>
        <div style={{ display: "flex", gap: 42, alignItems: "flex-end", height: "100%", justifyContent: "center", paddingBottom: 12 }}>
          {s.piles.map((pile, i) => {
            const hot = focusPile < 0 || i === focusPile;
            return (
            <div key={i} style={{ textAlign: "center", opacity: layer(hot, local) }}>
              <div style={{ display: "flex", flexDirection: "column-reverse", gap: 8 }}>
                {Array.from({ length: pile }, (_, k) => (
                  <div key={k} style={{ width: hot ? 64 : 36, height: hot ? 32 : 20, borderRadius: 8, background: s.moved && i === 0 ? C.green : C.gold }} />
                ))}
              </div>
              <div style={{ marginTop: 10, fontSize: hot ? 20 : 15 }}>{pile} 枚</div>
              <div style={{ color: C.muted, fontSize: hot ? 18 : 14 }}>{s.bits[i]}</div>
            </div>
            );
          })}
        </div>
        <Panel>
          <div style={{ fontSize: 28 }}>异或 = {s.xor}</div>
          <div style={{ marginTop: 12 }}>{s.xor === 0 ? "P 局面，先手必败" : "N 局面，先手必胜"}</div>
          <div style={{ marginTop: 16, color: C.muted }}>二进制从低到高排了三位。把第一堆从 2 改成 1 之后，三堆的 Nim 和变成 0。</div>
        </Panel>
      </Columns>
      );
    }}
  />
);
