import React from "react";
import * as THREE from "three";
import {
  ANDREW,
  CALIPERS,
  CLOSEST,
  DELAUNAY,
  GRAHAM,
  HALF,
  MEC,
  PICK,
  PLANE,
  SWEEP,
  type HullState,
} from "./algo";
import { C, Columns, Film, Muted, Panel, layer } from "./kit";
import { Arrow, Dot, Fill, fit, Ring, Rod, Stage2D, Stage3D } from "./world";

function chain(stack: number[], points: { x: number; y: number }[], color: string, radius = 0.04) {
  const rods = [];
  for (let i = 0; i + 1 < stack.length; i++) {
    const a = points[stack[i]];
    const b = points[stack[i + 1]];
    rods.push(<Rod key={`${i}-${color}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} color={color} r={radius} />);
  }
  return rods;
}

function HullView({ state, local }: { state: HullState; local: number }) {
  const view = fit(state.points);
  const tone = (i: number) => {
    if (state.popped.includes(i)) return C.red;
    if (i === state.current) return C.gold;
    if (state.stack.includes(i)) return C.green;
    return "#d5dde8";
  };
  const hot = (i: number) =>
    state.popped.includes(i) || i === state.current || state.stack.slice(-2).includes(i);
  return (
    <Columns>
      <Stage2D cx={view.cx} cy={view.cy} zoom={view.zoom}>
        {chain(state.stack, state.points, C.green, 0.045)}
        {state.points.map((p, i) => (
          <Dot
            key={p.name}
            x={p.x}
            y={p.y}
            color={tone(i)}
            r={i === state.current ? 0.16 : 0.12}
            opacity={layer(hot(i), local)}
          />
        ))}
      </Stage2D>
      <Panel>
        <div>栈</div>
        <div style={{ fontSize: 22, color: C.gold, margin: "6px 0 12px" }}>
          {state.stack.map((i) => state.points[i].name).join("  ")}
        </div>
        <Muted>当前 {state.current >= 0 ? state.points[state.current].name : "—"}</Muted>
        <div style={{ marginTop: 8 }}>
          弹出 {state.popped.length ? state.popped.map((i) => state.points[i].name).join("、") : "无"}
        </div>
        <div style={{ marginTop: 16, color: C.muted }}>绿点在栈上，金色是正在检查的点，红色是这一步被弹出的点。</div>
      </Panel>
    </Columns>
  );
}

export const Andrew: React.FC = () => (
  <Film
    kicker="计算几何 · 凸包"
    title="Andrew 单调链"
    steps={ANDREW}
    render={(state, local) => <HullView state={state} local={local} />}
  />
);

export const Graham: React.FC = () => (
  <Film
    kicker="计算几何 · 凸包"
    title="Graham 扫描"
    steps={GRAHAM}
    render={(state, local) => <HullView state={state} local={local} />}
  />
);

export const RotatingCalipers: React.FC = () => (
  <Film
    kicker="计算几何 · 旋转卡壳"
    title="凸包直径"
    steps={CALIPERS}
    render={(s, local) => {
      const view = fit(s.hull);
      const n = s.hull.length;
      const a = s.hull[s.edge];
      const b = s.hull[(s.edge + 1) % n];
      const j = s.hull[s.j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = (dx / len) * 0.38;
      const uy = (dy / len) * 0.38;
      return (
        <Columns>
          <Stage2D cx={view.cx} cy={view.cy} zoom={view.zoom}>
            {s.hull.map((p, i) => {
              const q = s.hull[(i + 1) % n];
              const edgeHot = i === s.edge;
              return (
                <Rod
                  key={p.name}
                  x1={p.x}
                  y1={p.y}
                  x2={q.x}
                  y2={q.y}
                  color={edgeHot ? C.gold : "#9aa8ba"}
                  r={edgeHot ? 0.055 : 0.03}
                  opacity={layer(edgeHot, local)}
                />
              );
            })}
            <Rod x1={j.x - ux} y1={j.y - uy} x2={j.x + ux} y2={j.y + uy} color={C.blue} r={0.04} opacity={layer(true, local)} />
            <Rod
              x1={s.hull[s.best[0]].x}
              y1={s.hull[s.best[0]].y}
              x2={s.hull[s.best[1]].x}
              y2={s.hull[s.best[1]].y}
              color={C.green}
              r={0.028}
            />
            {s.hull.map((p, i) => {
              const focus = i === s.j || i === s.edge || i === (s.edge + 1) % n;
              return (
                <Dot
                  key={p.name}
                  x={p.x}
                  y={p.y}
                  color={i === s.j ? C.blue : focus ? C.gold : "#d5dde8"}
                  opacity={layer(focus, local)}
                />
              );
            })}
          </Stage2D>
          <Panel>
            <div>当前边 {a.name}{b.name}</div>
            <div style={{ marginTop: 8 }}>对踵点 {j.name}</div>
            <div style={{ marginTop: 8 }}>
              直径候选 {s.hull[s.best[0]].name}
              {s.hull[s.best[1]].name}
            </div>
            <div style={{ marginTop: 8, color: C.gold }}>距离 {Math.sqrt(s.bestD).toFixed(3)}</div>
            <div style={{ marginTop: 16, color: C.muted }}>金色边是正在枚举的边，蓝色线过对踵点并与它平行。比较的是同底三角形的面积。</div>
          </Panel>
        </Columns>
      );
    }}
  />
);

export const SweepLine: React.FC = () => (
  <Film
    kicker="计算几何 · 扫描线"
    title="矩形面积并"
    steps={SWEEP}
    render={(s) => {
      const view = fit(
        s.rects.flatMap((r) => [
          { x: r.x0, y: r.y0 },
          { x: r.x1, y: r.y1 },
        ]),
      );
      return (
        <Columns>
          <Stage2D cx={view.cx} cy={view.cy} zoom={view.zoom}>
            {s.rects.map((r) => (
              <Fill
                key={r.name}
                pts={[
                  { x: r.x0, y: r.y0 },
                  { x: r.x1, y: r.y0 },
                  { x: r.x1, y: r.y1 },
                  { x: r.x0, y: r.y1 },
                ]}
                color={r.color}
                opacity={s.active.includes(r.name) ? 0.45 : 0.12}
              />
            ))}
            {s.covered.map(([x0, x1]) => (
              <Fill
                key={`${x0}-${x1}`}
                pts={[
                  { x: x0, y: s.y0 },
                  { x: x1, y: s.y0 },
                  { x: x1, y: s.y1 },
                  { x: x0, y: s.y1 },
                ]}
                color="#f0c36a"
                opacity={0.35}
              />
            ))}
            <Rod x1={-0.2} y1={s.y1} x2={6.2} y2={s.y1} color={C.gold} r={0.045} />
          </Stage2D>
          <Panel>
            <div>事件 {s.event}</div>
            <div style={{ marginTop: 8 }}>扫描线 y = {s.y1}</div>
            <div style={{ marginTop: 8 }}>仍盖住 {s.active.join("、") || "没有矩形"}</div>
            <div style={{ marginTop: 8, color: C.gold }}>累计面积 {s.area.toFixed(0)}</div>
            <div style={{ marginTop: 16, color: C.muted }}>下边 +1，上边 −1。宽度是数轴上覆盖次数大于 0 的总长度。</div>
          </Panel>
        </Columns>
      );
    }}
  />
);

export const ClosestPair: React.FC = () => (
  <Film
    kicker="计算几何 · 最近点对"
    title="分治合并"
    steps={CLOSEST.steps}
    render={(s, local) => {
      const view = fit(s.points);
      const strip = new Set(s.strip);
      const pair = new Set(s.pair ?? []);
      return (
        <Columns>
          <Stage2D cx={view.cx} cy={view.cy} zoom={view.zoom}>
            {s.mid !== null ? (
              <Rod
                x1={s.points[s.mid].x}
                y1={view.cy - 3}
                x2={s.points[s.mid].x}
                y2={view.cy + 3}
                color="#314052"
                r={0.02}
              />
            ) : null}
            {s.pair ? (
              <Rod
                x1={s.points[s.pair[0]].x}
                y1={s.points[s.pair[0]].y}
                x2={s.points[s.pair[1]].x}
                y2={s.points[s.pair[1]].y}
                color={C.green}
                r={0.04}
              />
            ) : null}
            {s.points.map((p, i) => {
              const focus = pair.has(i) || strip.has(i) || i === s.focus;
              return (
                <Dot
                  key={p.name}
                  x={p.x}
                  y={p.y}
                  color={pair.has(i) ? C.green : strip.has(i) ? C.gold : "#d5dde8"}
                  opacity={layer(focus || s.strip.length === 0, local)}
                />
              );
            })}
          </Stage2D>
          <Panel>
            <div>
              区间 [{s.range[0]}, {s.range[1]})
            </div>
            <div style={{ marginTop: 8 }}>当前 h = {Number.isFinite(s.h) ? s.h.toFixed(3) : "∞"}</div>
            <div style={{ marginTop: 8 }}>窄带 {s.strip.map((i) => s.points[i].name).join("、") || "空"}</div>
            <div style={{ marginTop: 8 }}>
              最近点 {s.pair ? `${s.points[s.pair[0]].name} ${s.points[s.pair[1]].name}` : "还没有"}
            </div>
            <div style={{ marginTop: 16, color: C.muted }}>
              m = ⌊n/2⌋，A1 含下标 0…m。竖线是分界点的横坐标，金色点落在宽为 2h 的窄带里。
            </div>
          </Panel>
        </Columns>
      );
    }}
  />
);

export const HalfPlane: React.FC = () => (
  <Film
    kicker="计算几何 · 半平面交"
    title="S&I 单调队列"
    steps={HALF}
    render={(s, local) => {
      const view = fit(
        s.polygon.length >= 3 ? s.polygon : [{ x: 0, y: 0 }, { x: 6, y: 6 }],
        860,
        460,
        0.86,
      );
      const draw = (a: { x: number; y: number }, b: { x: number; y: number }, span: number) => {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const ux = (dx / len) * span;
        const uy = (dy / len) * span;
        return { x1: mx - ux, y1: my - uy, x2: mx + ux, y2: my + uy };
      };
      return (
        <Columns>
          <Stage2D cx={view.cx} cy={view.cy} zoom={view.zoom}>
            {s.polygon.length >= 3 ? <Fill pts={s.polygon} color={C.green} opacity={0.4} /> : null}
            {s.lines.map((line) => {
              const hot = line.name === s.current;
              const queued = s.queue.some((q) => q.name === line.name);
              const len = Math.hypot(line.b.x - line.a.x, line.b.y - line.a.y);
              const e = hot ? draw(line.a, line.b, len / 2 + 0.28) : draw(line.a, line.b, 0.42);
              return (
                <Rod
                  key={line.name}
                  {...e}
                  color={hot ? C.gold : "#6a7888"}
                  r={hot ? 0.06 : 0.014}
                  opacity={hot ? layer(true, local) : queued ? 0.2 : 0.1}
                />
              );
            })}
            {s.polygon.map((p, i) => (
              <Dot key={i} x={p.x} y={p.y} color={C.green} r={0.1} />
            ))}
          </Stage2D>
          <Panel>
            <div>队列</div>
            <div style={{ color: C.gold, fontSize: 22, margin: "6px 0 12px" }}>{s.queue.map((q) => q.name).join("  ") || "空"}</div>
            <div>本步弹出 {s.popped.join("、") || "无"}</div>
            <div style={{ marginTop: 8 }}>顶点数 {s.polygon.length}</div>
            <div style={{ marginTop: 16, color: C.muted }}>极角排序后，交点若在新向量右侧就先删队尾、再删队首。留下的是向量左侧。</div>
          </Panel>
        </Columns>
      );
    }}
  />
);

export const MinimumCircle: React.FC = () => (
  <Film
    kicker="计算几何 · 最小覆盖圆"
    title="Welzl 随机增量"
    steps={MEC}
    render={(s, local) => {
      const view = fit(s.points);
      const fixed = new Set(s.fixed);
      return (
        <Columns>
          <Stage2D cx={view.cx} cy={view.cy} zoom={view.zoom}>
            {s.circle ? <Ring x={s.circle.x} y={s.circle.y} radius={s.circle.r} color={C.blue} /> : null}
            {s.circle ? <Dot x={s.circle.x} y={s.circle.y} color={C.blue} r={0.08} /> : null}
            {s.points.map((p, i) => {
              const focus = p.name === s.focus || fixed.has(p.name);
              return (
                <Dot
                  key={p.name}
                  x={p.x}
                  y={p.y}
                  color={fixed.has(p.name) ? C.gold : i < s.seen ? "#d5dde8" : "#5c6b7e"}
                  r={p.name === s.focus ? 0.16 : 0.12}
                  opacity={i < s.seen ? layer(focus, local) : 0.28}
                />
              );
            })}
          </Stage2D>
          <Panel>
            <div>已处理前 {s.seen} 个点</div>
            <div style={{ marginTop: 8 }}>固定在圆周上 {s.fixed.join("、") || "无"}</div>
            <div style={{ marginTop: 8 }}>
              {s.circle
                ? `圆心 (${s.circle.x.toFixed(3)}, ${s.circle.y.toFixed(3)})，半径 ${s.circle.r.toFixed(3)}`
                : "还没有圆"}
            </div>
            <div style={{ marginTop: 16, color: C.muted }}>点按页面示例的顺序加入。圆外的新点一定落在新的最小圆上，于是进入下一层循环。</div>
          </Panel>
        </Columns>
      );
    }}
  />
);

export const Delaunay: React.FC = () => (
  <Film
    kicker="计算几何 · 三角剖分"
    title="分治合并 Delaunay"
    steps={DELAUNAY}
    render={(s, local) => {
      const view = fit(s.points);
      const hot = new Set(s.hot);
      const color = { LL: "#9aa8ba", RR: "#ef6b5a", LR: "#7eb6ff" };
      return (
        <Columns>
          <Stage2D cx={view.cx} cy={view.cy} zoom={view.zoom}>
            {s.circle ? <Ring x={s.circle.x} y={s.circle.y} radius={s.circle.r} color={C.violet} /> : null}
            {s.edges.map((e) => (
              <Rod
                key={`${e.kind}-${e.a}-${e.b}`}
                x1={s.points[e.a].x}
                y1={s.points[e.a].y}
                x2={s.points[e.b].x}
                y2={s.points[e.b].y}
                color={color[e.kind]}
                r={e.kind === "LR" ? 0.05 : 0.032}
              />
            ))}
            {s.points.map((p, i) => (
              <Dot
                key={p.name}
                x={p.x}
                y={p.y}
                color={hot.has(i) ? C.gold : "#e7eef7"}
                opacity={hot.size ? layer(hot.has(i), local) : 1}
              />
            ))}
          </Stage2D>
          <Panel>
            <div>灰边在左侧，红边在右侧，蓝边跨过中线。</div>
            <div style={{ marginTop: 12 }}>边数 {s.edges.length}</div>
            <div style={{ marginTop: 16, color: C.muted }}>
              先连下公切线。候选点的下一个邻点若落在外接圆内，就删掉那条边。左右候选再用一次外接圆比较。
            </div>
          </Panel>
        </Columns>
      );
    }}
  />
);

export const PickTheorem: React.FC = () => (
  <Film
    kicker="计算几何 · Pick 定理"
    title="格点与面积"
    steps={PICK}
    render={(s) => {
      const view = fit([...s.poly, { x: 0, y: 0 }, { x: 5, y: 3 }]);
      const boundary = new Set(s.boundary.map((p) => `${p.x},${p.y}`));
      const interior = new Set(s.interior.map((p) => `${p.x},${p.y}`));
      const dots = [];
      for (let x = 0; x <= 5; x++) {
        for (let y = 0; y <= 3; y++) {
          const key = `${x},${y}`;
          let color = "#5c6b7e";
          if (s.show !== "poly" && boundary.has(key)) color = C.green;
          if ((s.show === "interior" || s.show === "formula") && interior.has(key)) color = C.gold;
          dots.push(<Dot key={key} x={x} y={y} color={color} r={0.08} />);
        }
      }
      return (
        <Columns>
          <Stage2D cx={view.cx} cy={view.cy} zoom={view.zoom}>
            <Fill pts={s.poly} color={C.blue} opacity={0.25} />
            {s.poly.map((p, i) => {
              const q = s.poly[(i + 1) % s.poly.length];
              return <Rod key={p.name} x1={p.x} y1={p.y} x2={q.x} y2={q.y} color="#e7eef7" r={0.03} />;
            })}
            {dots}
          </Stage2D>
          <Panel>
            <div>面积 A = {s.area}</div>
            <div style={{ marginTop: 8 }}>边界格点 b = {s.boundary.length}</div>
            <div style={{ marginTop: 8 }}>内部格点 i = {s.interior.length}</div>
            <div style={{ marginTop: 12, color: C.gold }}>i + b/2 − 1 = {s.interior.length + s.boundary.length / 2 - 1}</div>
            <div style={{ marginTop: 16, color: C.muted }}>一条边贡献 gcd(dx, dy) 个边界格点。绿色在边上，金色在内部。</div>
          </Panel>
        </Columns>
      );
    }}
  />
);

export const Plane: React.FC = () => (
  <Film
    kicker="计算几何 · 三维"
    title="点法式平面"
    steps={PLANE}
    render={(s) => {
      const q = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(1, 1, 1).normalize(),
      );
      return (
        <Columns>
          <Stage3D>
            {(s.phase === "plane" || s.phase === "on" || s.phase === "off") && (
              <mesh quaternion={q}>
                <planeGeometry args={[3.2, 3.2]} />
                <meshStandardMaterial
                  color="#6aa8f5"
                  roughness={0.62}
                  metalness={0.02}
                  transparent
                  opacity={0.5}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
            <Arrow dir={[1, 1, 1]} len={1.7} color={C.gold} />
            <mesh>
              <sphereGeometry args={[0.08, 20, 20]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            {(s.phase === "on" || s.phase === "off") && (
              <mesh position={[1, -1, 0]}>
                <sphereGeometry args={[0.09, 20, 20]} />
                <meshStandardMaterial color={C.green} />
              </mesh>
            )}
            {s.phase === "off" && (
              <mesh position={[1, 0, 0]}>
                <sphereGeometry args={[0.09, 20, 20]} />
                <meshStandardMaterial color={C.red} />
              </mesh>
            )}
          </Stage3D>
          <Panel>
            <div>P0 = (0, 0, 0)</div>
            <div style={{ marginTop: 8 }}>n = (1, 1, 1)</div>
            <div style={{ marginTop: 8 }}>平面 x + y + z = 0</div>
            <div style={{ marginTop: 8, color: C.green }}>R = (1, −1, 0)，点积 0</div>
            <div style={{ marginTop: 8, color: C.red }}>Q = (1, 0, 0)，点积 1</div>
            <div style={{ marginTop: 16, color: C.muted }}>金色箭头是法向量。点在平面上当且仅当它和 P0 的连线与法向量垂直。</div>
          </Panel>
        </Columns>
      );
    }}
  />
);
