import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export const HOLD = 22;
export const FPS = 30;
export const W = 1280;
export const H = 720;

export const C = {
  bg: "#10141a",
  panel: "#1b222c",
  line: "#314052",
  text: "#e7eef7",
  muted: "#93a0b4",
  gold: "#f0c36a",
  green: "#3ecf8e",
  red: "#ef6b5a",
  blue: "#7eb6ff",
  violet: "#c4b5fd",
  ink: "#10141a",
};

export const font =
  '"WenQuanYi Micro Hei", "Droid Sans Fallback", "Noto Sans CJK SC", sans-serif';

export type Step<T> = { title: string; detail: string; state: T };

export function useStep(count: number) {
  const frame = useCurrentFrame();
  const index = Math.min(Math.max(count - 1, 0), Math.floor(frame / HOLD));
  const local = frame - index * HOLD;
  return { index, local };
}

export const Stage: React.FC<{
  kicker: string;
  title: string;
  step: string;
  detail: string;
  index: number;
  total: number;
  children: React.ReactNode;
}> = ({ kicker, title, step, detail, index, total, children }) => {
  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        color: C.text,
        fontFamily: font,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          padding: "28px 40px 8px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 24,
        }}
      >
        <div>
          <div style={{ color: C.gold, fontSize: 15, letterSpacing: 1.4 }}>{kicker}</div>
          <div style={{ fontSize: 32, fontWeight: 700, marginTop: 2 }}>{title}</div>
        </div>
        <div style={{ color: C.muted, fontSize: 18, flex: "none" }}>
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, padding: "8px 40px 12px" }}>{children}</div>
      <div
        style={{
          margin: "0 40px 24px",
          background: C.panel,
          borderRadius: 14,
          padding: "14px 18px 12px",
        }}
      >
        <div style={{ fontSize: 20, fontWeight: 700 }}>{step}</div>
        <div style={{ marginTop: 4, color: C.muted, fontSize: 16, lineHeight: 1.45 }}>{detail}</div>
        <div style={{ marginTop: 10, height: 4, background: "#2c3644", borderRadius: 99 }}>
          <div
            style={{
              width: `${((index + 1) / total) * 100}%`,
              height: "100%",
              background: C.gold,
              borderRadius: 99,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export function Film<T>({
  kicker,
  title,
  steps,
  render,
}: {
  kicker: string;
  title: string;
  steps: Step<T>[];
  render: (state: T, local: number, index: number) => React.ReactNode;
}) {
  const { index, local } = useStep(steps.length);
  const step = steps[index];
  return (
    <Stage
      kicker={kicker}
      title={title}
      step={step.title}
      detail={step.detail}
      index={index}
      total={steps.length}
    >
      {render(step.state, local, index)}
    </Stage>
  );
}

export const Columns: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: "flex", gap: 16, height: "100%", alignItems: "stretch" }}>{children}</div>
);

export const Panel: React.FC<{ children: React.ReactNode; width?: number }> = ({
  children,
  width = 320,
}) => (
  <div
    style={{
      width,
      flex: "none",
      background: C.panel,
      borderRadius: 14,
      padding: "14px 16px",
      overflow: "auto",
      fontSize: 16,
      lineHeight: 1.5,
    }}
  >
    {children}
  </div>
);

export const Muted: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ color: C.muted }}>{children}</div>
);
