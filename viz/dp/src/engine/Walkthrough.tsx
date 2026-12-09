import { type ReactElement } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Scene3D } from "./Scene3D";
import {
  ACCENT,
  CARD_BG,
  FONT,
  INK,
  isFocusTone,
  LINE,
  MONO,
  MUTED,
  PAGE_BG,
  TONE_COLOR,
} from "./theme";
import { FRAMES_PER_STEP } from "./timing";
import type { GraphView, Ribbon, TableView, Tone, Walkthrough } from "./types";

function fitGraphCanvas(graph: GraphView | undefined, withTable: boolean): { width: number; height: number } {
  if (withTable) {
    return { width: 500, height: 390 };
  }
  const height = 420;
  if (!graph || graph.nodes.length === 0) {
    return { width: 860, height };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const node of graph.nodes) {
    minX = Math.min(minX, node.x);
    maxX = Math.max(maxX, node.x);
    minY = Math.min(minY, node.y);
    maxY = Math.max(maxY, node.y);
  }
  const spanX = Math.max(maxX - minX, 1) + 1.2;
  const spanY = Math.max(maxY - minY, 1) + 1.5;
  const width = Math.round(Math.min(1100, Math.max(680, height * (spanX / spanY))));
  return { width, height };
}

function cellShadow(tone: Tone, enter: number): string {
  if (!isFocusTone(tone)) {
    return "inset 0 0 0 1px rgba(255,255,255,0.04)";
  }
  const color = TONE_COLOR[tone];
  const spread = 10 + 8 * enter;
  return `0 0 0 2px ${color}, 0 0 ${spread}px ${color}66`;
}

function Ribbons({ ribbons, enter }: { ribbons: Ribbon[]; enter: number }): ReactElement {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {ribbons.map((ribbon) => (
        <div key={ribbon.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 132, fontSize: 14, color: MUTED, flexShrink: 0 }}>{ribbon.label}</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {ribbon.items.map((item, index) => {
              const tone = item.tone ?? "idle";
              const focus = isFocusTone(tone);
              return (
                <div
                  key={`${item.text}-${index}`}
                  style={{
                    minWidth: 34,
                    padding: "6px 8px 5px",
                    borderRadius: 9,
                    background: TONE_COLOR[tone],
                    textAlign: "center",
                    lineHeight: 1.15,
                    boxShadow: cellShadow(tone, enter),
                    opacity: focus ? 0.82 + 0.18 * enter : 0.88,
                  }}
                >
                  <div style={{ fontWeight: 680, fontSize: 17, color: "#f7fafc" }}>{item.text}</div>
                  {item.sub ? <div style={{ fontSize: 11, color: "#d5deea", marginTop: 1 }}>{item.sub}</div> : null}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function DpTable({ table, enter }: { table: TableView; enter: number }): ReactElement {
  return (
    <table style={{ borderCollapse: "separate", borderSpacing: 6, fontSize: 17 }}>
      <thead>
        <tr>
          <th style={{ width: 96 }} />
          {table.colLabels.map((label) => (
            <th key={label} style={{ fontWeight: 600, color: MUTED, fontSize: 13, padding: "0 2px" }}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.cells.map((row, rowIndex) => (
          <tr key={table.rowLabels[rowIndex]}>
            <th
              style={{
                textAlign: "right",
                paddingRight: 8,
                fontWeight: 600,
                color: row.some((cell) => isFocusTone(cell.tone)) ? ACCENT : MUTED,
                fontSize: 13,
                whiteSpace: "nowrap",
              }}
            >
              {table.rowLabels[rowIndex]}
            </th>
            {row.map((cell, colIndex) => {
              const empty = cell.text === "";
              const focus = isFocusTone(cell.tone);
              return (
                <td
                  key={`${rowIndex}-${colIndex}`}
                  style={{
                    background: empty ? "#10161f" : TONE_COLOR[cell.tone],
                    minWidth: 46,
                    height: 40,
                    textAlign: "center",
                    borderRadius: 10,
                    fontWeight: 700,
                    color: empty ? "transparent" : "#f7fafc",
                    opacity: empty ? 0.55 : focus ? 0.78 + 0.22 * enter : 1,
                    boxShadow: empty ? "inset 0 0 0 1px rgba(255,255,255,0.03)" : cellShadow(cell.tone, enter),
                  }}
                >
                  {empty ? "" : cell.text}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function WalkthroughView({ data }: { data: Walkthrough }): ReactElement {
  const frame = useCurrentFrame();
  const stepIndex = Math.min(data.steps.length - 1, Math.floor(frame / FRAMES_PER_STEP));
  const step = data.steps[stepIndex];
  const local = frame % FRAMES_PER_STEP;
  const enter = interpolate(local, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const progress = interpolate(
    frame,
    [stepIndex * FRAMES_PER_STEP, stepIndex * FRAMES_PER_STEP + 16],
    [stepIndex / data.steps.length, (stepIndex + 1) / data.steps.length],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  const hasGraph = step.graph?.mode === "3d";
  const previousGraph = data.steps[stepIndex - 1]?.graph;
  const fitted = fitGraphCanvas(step.graph, Boolean(step.table));
  const canvasWidth = fitted.width;
  const canvasHeight = fitted.height;

  return (
    <AbsoluteFill style={{ background: PAGE_BG, color: INK, fontFamily: FONT }}>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "26px 36px 22px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 24, alignItems: "flex-end" }}>
          <div>
            <div style={{ color: MUTED, fontSize: 13, letterSpacing: "0.04em" }}>{data.doc}</div>
            <div style={{ fontSize: 30, fontWeight: 680, marginTop: 4, letterSpacing: "0.01em" }}>{data.title}</div>
            <div style={{ width: 36, height: 3, borderRadius: 99, background: ACCENT, marginTop: 8 }} />
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 16, fontWeight: 650 }}>{step.title}</div>
            <div
              style={{
                marginTop: 6,
                display: "inline-block",
                padding: "3px 8px",
                borderRadius: 999,
                background: CARD_BG,
                color: MUTED,
                fontSize: 12,
                fontFamily: MONO,
              }}
            >
              {stepIndex + 1} / {data.steps.length}
            </div>
          </div>
        </div>
        {step.formula ? (
          <div
            style={{
              marginTop: 14,
              background: CARD_BG,
              borderRadius: 10,
              border: `1px solid ${LINE}`,
              padding: "8px 14px",
              fontFamily: MONO,
              fontSize: 15,
              lineHeight: 1.4,
              color: "#d5e2f0",
            }}
          >
            {step.formula}
          </div>
        ) : null}
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 14, flex: 1, minHeight: 0 }}>
          {step.ribbons && step.ribbons.length > 0 ? <Ribbons ribbons={step.ribbons} enter={enter} /> : null}
          <div style={{ display: "flex", gap: 20, flex: 1, minHeight: 0, alignItems: "center" }}>
            {step.table ? <DpTable table={step.table} enter={enter} /> : null}
            {hasGraph && step.graph ? (
              <div
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  border: `1px solid ${LINE}`,
                  boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
                  flex: "0 0 auto",
                }}
              >
                <Scene3D
                  graph={step.graph}
                  previous={previousGraph?.mode === "3d" ? previousGraph : undefined}
                  blend={enter}
                  width={canvasWidth}
                  height={canvasHeight}
                />
              </div>
            ) : null}
          </div>
        </div>
        <div style={{ marginTop: 8, fontSize: 18, lineHeight: 1.45, minHeight: 52, color: "#d5deea" }}>{step.caption}</div>
        <div style={{ height: 4, borderRadius: 99, background: "#1c2733", overflow: "hidden" }}>
          <div style={{ width: `${progress * 100}%`, height: "100%", background: ACCENT }} />
        </div>
      </div>
    </AbsoluteFill>
  );
}
