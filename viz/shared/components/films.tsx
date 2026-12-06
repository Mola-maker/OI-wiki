import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {stepIndex} from "../frames";
import {ROLE_COLOR, theme} from "../theme";
import type {ArrayStep, GridStep, Role, RowsStep, TreeNode, TreeStep} from "../types";
import {Footer, Header, IndexStrip} from "./chrome";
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
  const index = stepIndex(frame, steps.length, hold);
  const step = steps[index];
  return (
    <AbsoluteFill style={canvasStyle}>
      <Header kicker={kicker} title={step.title} step={index + 1} total={steps.length} source={source} />
      <div style={{position: "absolute", top: 78, left: 0, width: 1280, height: 390}}>
        <ThreeCanvas width={1280} height={390} camera={{position: [0, 2.5, 8.2], fov: 32}}>
          <SceneLights />
          <LookAt target={[0, 1.15, 0]} />
          <Bars values={step.values} roles={step.roles} />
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
        progress={(index + 1) / steps.length}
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
  const index = stepIndex(frame, steps.length, hold);
  const step = steps[index];
  const bars = step.bars ?? [];
  const legend = [
    ...bars.map((bar) => bar.role),
    ...step.rows.flatMap((row) => row.cells.map((cell) => cell.role)),
  ];
  return (
    <AbsoluteFill style={canvasStyle}>
      <Header kicker={kicker} title={step.title} step={index + 1} total={steps.length} source={source} />
      {bars.length > 0 ? (
        <div style={{position: "absolute", top: 78, left: 0, width: 1280, height: 250}}>
          <ThreeCanvas width={1280} height={250} camera={{position: [0, 2.2, 7.4], fov: 32}}>
            <SceneLights />
            <LookAt target={[0, 0.9, 0]} />
            <Bars values={bars.map((bar) => bar.value)} roles={bars.map((bar) => bar.role)} />
          </ThreeCanvas>
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          top: bars.length > 0 ? 330 : 100,
          left: 28,
          right: 28,
          bottom: 150,
          overflow: "hidden",
          fontFamily: theme.font,
          color: theme.ink,
        }}
      >
        {step.rows.map((row) => (
          <div key={row.label} style={{display: "flex", gap: 8, alignItems: "center", marginBottom: 8}}>
            <div style={{width: 88, fontSize: 14, color: theme.muted}}>{row.label}</div>
            <div style={{display: "flex", gap: 6, flexWrap: "wrap"}}>
              {row.cells.map((cell, cellIndex) => (
                <div
                  key={cellIndex}
                  style={{
                    minWidth: 42,
                    padding: "4px 6px",
                    borderRadius: 8,
                    textAlign: "center",
                    background: "#111827",
                    border: `2px solid ${roleColor(cell.role)}`,
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  {cell.text}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Footer caption={step.caption} note={step.note} roles={legend} progress={(index + 1) / steps.length} />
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
  const index = stepIndex(frame, steps.length, hold);
  const step = steps[index];
  const legend = step.grid.flat().map((cell) => cell.role);
  return (
    <AbsoluteFill style={canvasStyle}>
      <Header kicker={kicker} title={step.title} step={index + 1} total={steps.length} source={source} />
      <div style={{position: "absolute", top: 78, left: 0, width: 860, height: 460}}>
        <ThreeCanvas width={860} height={460} camera={{position: [4.2, 6.4, 7.2], fov: 36}}>
          <SceneLights />
          <LookAt target={[0, 0, 0]} />
          <Cells grid={step.grid} />
        </ThreeCanvas>
      </div>
      <div
        style={{
          position: "absolute",
          top: 96,
          right: 24,
          width: 380,
          bottom: 168,
          fontFamily: theme.font,
          color: theme.ink,
        }}
      >
        {(step.side ?? []).map((list) => (
          <div key={list.label} style={{marginBottom: 14}}>
            <div style={{fontSize: 13, color: theme.accent, fontWeight: 700}}>{list.label}</div>
            <div style={{fontSize: 16, lineHeight: 1.45, marginTop: 4}}>
              {list.items.length ? list.items.join("  ") : "（空）"}
            </div>
          </div>
        ))}
      </div>
      <Footer caption={step.caption} note={step.note} roles={legend} progress={(index + 1) / steps.length} />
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
  const index = stepIndex(frame, steps.length, hold);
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
      <div style={{position: "absolute", top: 78, left: 0, width: 1280, height: 460}}>
        <ThreeCanvas width={1280} height={460} camera={{position: [0, 0.2, 8.5], fov: 35}}>
          <SceneLights />
          <LookAt target={[0, 0.2, 0]} />
          <Tokens nodes={placed} edges={edges} at={at} />
        </ThreeCanvas>
      </div>
      <Footer
        caption={step.caption}
        note={step.note}
        roles={rolesOf([step.nodes.map((node) => node.role)])}
        progress={(index + 1) / steps.length}
      />
    </AbsoluteFill>
  );
};

function roleColor(role: Role): string {
  return ROLE_COLOR[role];
}
