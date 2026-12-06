import { type ReactElement } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Scene3D } from "./Scene3D";
import { FONT, INK, PAGE_BG, TONE_COLOR } from "./theme";
import { FRAMES_PER_STEP } from "./timing";
import type { Ribbon, TableView, Walkthrough } from "./types";

function Ribbons({ ribbons }: { ribbons: Ribbon[] }): ReactElement {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {ribbons.map((ribbon) => (
        <div key={ribbon.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 148, fontSize: 16, opacity: 0.78, flexShrink: 0 }}>{ribbon.label}</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {ribbon.items.map((item, index) => (
              <div
                key={`${item.text}-${index}`}
                style={{
                  minWidth: 36,
                  padding: "5px 8px",
                  borderRadius: 8,
                  background: TONE_COLOR[item.tone ?? "idle"],
                  textAlign: "center",
                  lineHeight: 1.15,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 18 }}>{item.text}</div>
                {item.sub ? <div style={{ fontSize: 12, opacity: 0.85 }}>{item.sub}</div> : null}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function DpTable({ table }: { table: TableView }): ReactElement {
  return (
    <table style={{ borderCollapse: "separate", borderSpacing: 5, fontSize: 18 }}>
      <thead>
        <tr>
          <th style={{ width: 92 }} />
          {table.colLabels.map((label) => (
            <th key={label} style={{ fontWeight: 600, opacity: 0.8, padding: "0 4px" }}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.cells.map((row, rowIndex) => (
          <tr key={table.rowLabels[rowIndex]}>
            <th style={{ textAlign: "right", paddingRight: 8, fontWeight: 600, opacity: 0.85, whiteSpace: "nowrap" }}>
              {table.rowLabels[rowIndex]}
            </th>
            {row.map((cell, colIndex) => (
              <td
                key={`${rowIndex}-${colIndex}`}
                style={{
                  background: TONE_COLOR[cell.tone],
                  minWidth: 48,
                  height: 40,
                  textAlign: "center",
                  borderRadius: 8,
                  fontWeight: 700,
                  color: cell.text === "" ? "transparent" : "#f8fafc",
                  boxShadow: cell.tone === "active" || cell.tone === "written" ? "0 0 0 3px #fde68a" : undefined,
                }}
              >
                {cell.text === "" ? "·" : cell.text}
              </td>
            ))}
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
  const opacity = interpolate(local, [0, 8], [0.45, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hasGraph = step.graph?.mode === "3d";
  const canvasWidth = step.table ? 560 : 1080;
  const canvasHeight = step.table ? 430 : 460;

  return (
    <AbsoluteFill style={{ background: PAGE_BG, color: INK, fontFamily: FONT }}>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "28px 36px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 24, alignItems: "flex-end" }}>
          <div>
            <div style={{ opacity: 0.62, fontSize: 16 }}>{data.doc}</div>
            <div style={{ fontSize: 32, fontWeight: 760, marginTop: 2 }}>{data.title}</div>
          </div>
          <div style={{ textAlign: "right", opacity: 0.85 }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{step.title}</div>
            <div style={{ fontSize: 14, opacity: 0.7 }}>
              {stepIndex + 1} / {data.steps.length}
            </div>
          </div>
        </div>
        {step.formula ? (
          <div
            style={{
              marginTop: 12,
              background: "#172033",
              borderRadius: 10,
              padding: "8px 14px",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
              fontSize: 18,
            }}
          >
            {step.formula}
          </div>
        ) : null}
        <div style={{ marginTop: 14, opacity, display: "flex", flexDirection: "column", gap: 12, flex: 1, minHeight: 0 }}>
          {step.ribbons && step.ribbons.length > 0 ? <Ribbons ribbons={step.ribbons} /> : null}
          <div style={{ display: "flex", gap: 18, flex: 1, minHeight: 0, alignItems: "center" }}>
            {step.table ? <DpTable table={step.table} /> : null}
            {hasGraph && step.graph ? (
              <Scene3D graph={step.graph} width={canvasWidth} height={canvasHeight} />
            ) : null}
          </div>
        </div>
        <div style={{ marginTop: 8, fontSize: 20, lineHeight: 1.45, minHeight: 64 }}>{step.caption}</div>
        <div style={{ height: 6, borderRadius: 99, background: "#243044", overflow: "hidden" }}>
          <div
            style={{
              width: `${((stepIndex + 1) / data.steps.length) * 100}%`,
              height: "100%",
              background: "#38bdf8",
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
}
