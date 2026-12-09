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
        vivid={legend.includes("prune") ? ["prune"] : undefined}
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
  for (const [id, point] of pos) pos.set(id, {x: (point.x - mid) * 1.05, y: point.y + 1.4});
  const missing = nodes.filter((node) => !pos.has(node.id));
  // A flat list (tournament "取出优胜者") has no edges from the root.
  // Lay those nodes in one row instead of stacking them on the origin.
  if (missing.length > 0 && missing.length >= nodes.length - 1) {
    nodes.forEach((node, index) => {
      pos.set(node.id, {
        x: (index - (nodes.length - 1) / 2) * 1.15,
        y: 0.15,
      });
    });
  }
  return pos;
}

type PlacedNode = {
  id: string;
  label: string;
  role: Role;
  x: number;
  y: number;
  childIds: string[];
};

function placeTree(step: TreeStep): PlacedNode[] {
  const at = layoutTree(step.nodes, step.root);
  return step.nodes.map((node) => {
    const point = at.get(node.id) ?? {x: 0, y: 0};
    return {id: node.id, label: node.label, role: node.role, x: point.x, y: point.y, childIds: node.children};
  });
}

function blendTree(prev: PlacedNode[], next: PlacedNode[], t: number): {
  nodes: {
    key: string;
    label: string;
    role: Role;
    fromRole: Role;
    x: number;
    y: number;
    opacity: number;
    colorT: number;
  }[];
  edges: {key: string; x1: number; y1: number; x2: number; y2: number; opacity: number}[];
} {
  const used = new Set<number>();
  const prevById = new Map(prev.map((node, index) => [node.id, index]));
  const matchOfNext: Array<number | null> = next.map(() => null);
  next.forEach((node, index) => {
    const byId = prevById.get(node.id);
    if (byId !== undefined && !used.has(byId)) {
      used.add(byId);
      matchOfNext[index] = byId;
    }
  });
  const nextLeaves = next
    .map((node, index) => index)
    .filter((index) => matchOfNext[index] === null && next[index].childIds.length === 0);
  const prevLeaves = prev
    .map((node, index) => index)
    .filter((index) => !used.has(index) && prev[index].childIds.length === 0);
  for (let k = 0; k < Math.min(nextLeaves.length, prevLeaves.length); k++) {
    matchOfNext[nextLeaves[k]] = prevLeaves[k];
    used.add(prevLeaves[k]);
  }
  next.forEach((node, index) => {
    if (matchOfNext[index] !== null) return;
    const byLabel = prev.findIndex((item, itemIndex) => !used.has(itemIndex) && item.label === node.label);
    if (byLabel >= 0) {
      used.add(byLabel);
      matchOfNext[index] = byLabel;
    }
  });

  const nodes: {
    key: string;
    label: string;
    role: Role;
    fromRole: Role;
    x: number;
    y: number;
    opacity: number;
    colorT: number;
  }[] = [];
  const posByNext = new Map<string, {x: number; y: number}>();
  const posByPrev = new Map<string, {x: number; y: number}>();
  const prevIdOfNext = new Map<string, string>();

  next.forEach((node, index) => {
    const matched = matchOfNext[index];
    if (matched !== null) {
      const from = prev[matched];
      const x = from.x + (node.x - from.x) * t;
      const y = from.y + (node.y - from.y) * t;
      posByNext.set(node.id, {x, y});
      posByPrev.set(from.id, {x, y});
      prevIdOfNext.set(node.id, from.id);
      nodes.push({
        key: node.id,
        label: t < 0.5 && from.label !== node.label ? from.label : node.label,
        role: node.role,
        fromRole: from.role,
        x,
        y,
        opacity: 1,
        colorT: t,
      });
    } else {
      posByNext.set(node.id, {x: node.x, y: node.y});
      nodes.push({
        key: node.id,
        label: node.label,
        role: node.role,
        fromRole: node.role,
        x: node.x,
        y: node.y,
        opacity: t,
        colorT: 1,
      });
    }
  });
  prev.forEach((node, index) => {
    if (used.has(index)) return;
    posByPrev.set(node.id, {x: node.x, y: node.y});
    nodes.push({
      key: `out-${node.id}`,
      label: node.label,
      role: node.role,
      fromRole: node.role,
      x: node.x,
      y: node.y,
      opacity: Math.max(0, 1 - t * 1.8),
      colorT: 1,
    });
  });

  const edges: {key: string; x1: number; y1: number; x2: number; y2: number; opacity: number}[] = [];
  const reused = new Set<string>();
  for (const node of next) {
    for (const child of node.childIds) {
      const a = posByNext.get(node.id);
      const b = posByNext.get(child);
      if (!a || !b) continue;
      const parentPrev = prevIdOfNext.get(node.id);
      const childPrev = prevIdOfNext.get(child);
      const existed =
        parentPrev !== undefined &&
        childPrev !== undefined &&
        prev.some((item) => item.id === parentPrev && item.childIds.includes(childPrev));
      if (existed && parentPrev && childPrev) reused.add(`${parentPrev}>${childPrev}`);
      edges.push({
        key: `${node.id}>${child}`,
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        opacity: existed ? 1 : t,
      });
    }
  }
  for (const node of prev) {
    for (const child of node.childIds) {
      const key = `${node.id}>${child}`;
      if (reused.has(key)) continue;
      const a = posByPrev.get(node.id);
      const b = posByPrev.get(child);
      if (!a || !b) continue;
      edges.push({key: `out-${key}`, x1: a.x, y1: a.y, x2: b.x, y2: b.y, opacity: Math.max(0, 1 - t * 1.8)});
    }
  }
  return {
    nodes: nodes.filter((node) => node.opacity > 0.02),
    edges: edges.filter((edge) => edge.opacity > 0.02),
  };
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
  const placed = placeTree(step);
  const previous = index === 0 ? placed : placeTree(steps[index - 1]);
  const t = index === 0 ? 1 : settle(frame, index, pace);
  const blended = blendTree(previous, placed, t);
  return (
    <AbsoluteFill style={canvasStyle}>
      <Header kicker={kicker} title={step.title} step={index + 1} total={steps.length} source={source} />
      <div style={{position: "absolute", top: 84, left: 0, width: 1280, height: 450}}>
        <ThreeCanvas width={1280} height={450} camera={{position: cameras.tree.position, fov: cameras.tree.fov}}>
          <SceneLights />
          <LookAt target={cameras.tree.look} />
          <Tokens nodes={blended.nodes} edges={blended.edges} />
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
