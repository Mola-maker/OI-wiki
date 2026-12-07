import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {HOLD, stepIndex} from "../frames";
import {settle, stepProgress} from "../motion";
import {cameras, theme} from "../theme";
import type {ArrayStep, GridStep, Role, RowsStep, TreeNode, TreeStep} from "../types";
import {Chip, Footer, Header, IndexStrip, SideCard} from "./chrome";
import {Bars, Cells, LookAt, SceneLights, Tokens} from "../three/scene";

const canvasStyle = {background: theme.bg};

function rolesOf(stepsRoles: Role[][]): Role[] {
  return stepsRoles.flat();
}

export const ArrayFilm: React.FC<{
  steps: ArrayStep[];
  kicker: string;
  source: string;
  hold?: number;
}> = ({steps, kicker, source, hold}) => {
  const frame = useCurrentFrame();
  const pace = hold ?? HOLD;
  const index = stepIndex(frame, steps.length, pace);
  const step = steps[index];
  const prev = steps[Math.max(0, index - 1)];
  const t = settle(frame, index, pace);
  return (
    <AbsoluteFill style={canvasStyle}>
      <Header kicker={kicker} title={step.title} step={index + 1} total={steps.length} source={source} />
      <div style={{position: "absolute", top: 84, left: 0, width: 1280, height: 390}}>
        <ThreeCanvas width={1280} height={390} camera={{position: cameras.bars.position, fov: cameras.bars.fov}}>
          <SceneLights />
          <LookAt target={cameras.bars.look} />
          <Bars
            values={step.values}
            roles={step.roles}
            prevValues={prev.values}
            prevRoles={prev.roles}
            t={index === 0 ? 1 : t}
          />
        </ThreeCanvas>
      </div>
      <IndexStrip
        values={step.values}
        roles={step.roles}
        indexBase={step.indexBase ?? 0}
        pointers={step.pointers}
      />
      <Footer
        caption={step.caption}
        note={step.note}
        roles={step.roles}
        progress={stepProgress(frame, index, steps.length, pace)}
      />
    </AbsoluteFill>
  );
};

export const RowsFilm: React.FC<{
  steps: RowsStep[];
  kicker: string;
  source: string;
  hold?: number;
}> = ({steps, kicker, source, hold}) => {
  const frame = useCurrentFrame();
  const pace = hold ?? HOLD;
  const index = stepIndex(frame, steps.length, pace);
  const step = steps[index];
  const prev = steps[Math.max(0, index - 1)];
  const bars = step.bars ?? [];
  const prevBars = prev.bars ?? [];
  const legend = [
    ...bars.map((bar) => bar.role),
    ...step.rows.flatMap((row) => row.cells.map((cell) => cell.role)),
  ];
  return (
    <AbsoluteFill style={canvasStyle}>
      <Header kicker={kicker} title={step.title} step={index + 1} total={steps.length} source={source} />
      {bars.length > 0 ? (
        <div style={{position: "absolute", top: 84, left: 0, width: 1280, height: 230}}>
          <ThreeCanvas width={1280} height={230} camera={{position: cameras.rows.position, fov: cameras.rows.fov}}>
            <SceneLights />
            <LookAt target={cameras.rows.look} />
            <Bars
              values={bars.map((bar) => bar.value)}
              roles={bars.map((bar) => bar.role)}
              prevValues={prevBars.map((bar) => bar.value)}
              prevRoles={prevBars.map((bar) => bar.role)}
              t={index === 0 ? 1 : settle(frame, index, pace)}
            />
          </ThreeCanvas>
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          top: bars.length > 0 ? 318 : 108,
          left: 32,
          right: 32,
          bottom: 156,
          overflow: "hidden",
          fontFamily: theme.font,
          color: theme.ink,
        }}
      >
        {step.rows.map((row) => (
          <div key={row.label} style={{display: "flex", gap: 8, alignItems: "center", marginBottom: 8}}>
            <div style={{width: 92, flex: "0 0 92px", fontSize: 13, color: theme.muted}}>{row.label}</div>
            <div style={{display: "flex", gap: 6, flexWrap: "wrap"}}>
              {row.cells.map((cell, cellIndex) => (
                <Chip key={cellIndex} text={cell.text} role={cell.role} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <Footer
        caption={step.caption}
        note={step.note}
        roles={legend}
        progress={stepProgress(frame, index, steps.length, pace)}
      />
    </AbsoluteFill>
  );
};

export const GridFilm: React.FC<{
  steps: GridStep[];
  kicker: string;
  source: string;
  hold?: number;
}> = ({steps, kicker, source, hold}) => {
  const frame = useCurrentFrame();
  const pace = hold ?? HOLD;
  const index = stepIndex(frame, steps.length, pace);
  const step = steps[index];
  const prev = steps[Math.max(0, index - 1)];
  const legend = step.grid.flat().map((cell) => cell.role);
  return (
    <AbsoluteFill style={canvasStyle}>
      <Header kicker={kicker} title={step.title} step={index + 1} total={steps.length} source={source} />
      <div style={{position: "absolute", top: 84, left: 0, width: 920, height: 460}}>
        <ThreeCanvas width={920} height={460} camera={{position: cameras.grid.position, fov: cameras.grid.fov}}>
          <SceneLights />
          <LookAt target={cameras.grid.look} />
          <Cells grid={step.grid} prev={prev.grid} t={index === 0 ? 1 : settle(frame, index, pace)} />
        </ThreeCanvas>
      </div>
      <SideCard>
        {(step.side ?? []).map((list) => (
          <div key={list.label} style={{marginBottom: 16}}>
            <div style={{fontSize: 12, letterSpacing: 0.6, color: theme.accent, fontWeight: 700}}>{list.label}</div>
            <div style={{fontSize: 18, lineHeight: 1.5, marginTop: 6, fontVariantNumeric: "tabular-nums"}}>
              {list.items.length ? list.items.join("   ") : "（空）"}
            </div>
          </div>
        ))}
      </SideCard>
      <Footer
        caption={step.caption}
        note={step.note}
        roles={legend}
        progress={stepProgress(frame, index, steps.length, pace)}
      />
    </AbsoluteFill>
  );
};

function layoutTree(nodes: TreeNode[], root: string): Map<string, {x: number; y: number}> {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const width = new Map<string, number>();
  const measure = (id: string): number => {
    const node = byId.get(id);
    if (!node || node.children.length === 0) {
      width.set(id, 1);
      return 1;
    }
    const sum = node.children.reduce((acc, child) => acc + measure(child), 0);
    width.set(id, sum);
    return sum;
  };
  measure(root);
  const pos = new Map<string, {x: number; y: number}>();
  const place = (id: string, depth: number, left: number) => {
    const node = byId.get(id);
    if (!node) return;
    if (node.children.length === 0) {
      pos.set(id, {x: left, y: -depth * 1.55});
      return;
    }
    let cursor = left;
    for (const child of node.children) {
      place(child, depth + 1, cursor);
      cursor += width.get(child) ?? 1;
    }
    const first = pos.get(node.children[0]);
    const last = pos.get(node.children[node.children.length - 1]);
    const x = first && last ? (first.x + last.x) / 2 : left;
    pos.set(id, {x, y: -depth * 1.55});
  };
  place(root, 0, 0);
  let minX = Infinity;
  let maxX = -Infinity;
  for (const point of pos.values()) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
  }
  const mid = (minX + maxX) / 2;
  for (const [id, point] of pos) pos.set(id, {x: (point.x - mid) * 1.35, y: point.y + 1.4});
  return pos;
}

export const TreeFilm: React.FC<{
  steps: TreeStep[];
  kicker: string;
  source: string;
  hold?: number;
}> = ({steps, kicker, source, hold}) => {
  const frame = useCurrentFrame();
  const pace = hold ?? HOLD;
  const index = stepIndex(frame, steps.length, pace);
  const step = steps[index];
  const at = layoutTree(step.nodes, step.root);
  const placed = step.nodes.map((node) => {
    const point = at.get(node.id) ?? {x: 0, y: 0};
    return {...node, x: point.x, y: point.y};
  });
  const edges = step.nodes.flatMap((node) => node.children.map((child) => ({a: node.id, b: child})));
  return (
    <AbsoluteFill style={canvasStyle}>
      <Header kicker={kicker} title={step.title} step={index + 1} total={steps.length} source={source} />
      <div style={{position: "absolute", top: 84, left: 0, width: 1280, height: 450}}>
        <ThreeCanvas width={1280} height={450} camera={{position: cameras.tree.position, fov: cameras.tree.fov}}>
          <SceneLights />
          <LookAt target={cameras.tree.look} />
          <Tokens nodes={placed} edges={edges} at={at} />
        </ThreeCanvas>
      </div>
      <Footer
        caption={step.caption}
        note={step.note}
        roles={rolesOf([step.nodes.map((node) => node.role)])}
        progress={stepProgress(frame, index, steps.length, pace)}
      />
    </AbsoluteFill>
  );
};
