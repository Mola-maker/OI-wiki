import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

export const HOLD = 28;
export const FPS = 30;
export const W = 1280;
export const H = 720;

export const C = {
  bg: "#0e131a",
  panel: "#171e28",
  line: "#2c3a4c",
  text: "#e8eef6",
  muted: "#8b9bb0",
  gold: "#e4b15a",
  green: "#3cbe86",
  red: "#e06b5c",
  blue: "#6aa8f5",
  violet: "#b6a4f5",
  ink: "#0e131a",
  paper: "#d7e0ea",
};

export const font =
  '"WenQuanYi Micro Hei", "Droid Sans Fallback", "Noto Sans CJK SC", sans-serif';

export type Step<T> = { title: string; detail: string; state: T };

export function enter(local: number) {
  return interpolate(local, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
}

/** Active pieces ease up to full strength. Everything else stays quiet. */
export function layer(active: boolean, local: number) {
  const t = enter(local);
  return active ? 0.58 + 0.42 * t : 0.34;
}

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
  const frame = useCurrentFrame();
  const local = frame % HOLD;
  const caption = interpolate(local, [0, 9], [0.62, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const glide = interpolate(local, [0, HOLD - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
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
          padding: "26px 40px 6px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 24,
        }}
      >
        <div>
          <div style={{ color: C.gold, fontSize: 13, letterSpacing: 1.6 }}>{kicker}</div>
          <div style={{ fontSize: 30, fontWeight: 700, marginTop: 4, letterSpacing: 0.2 }}>{title}</div>
        </div>
        <div
          style={{
            flex: "none",
            color: C.gold,
            fontSize: 15,
            fontVariantNumeric: "tabular-nums",
            background: "#243140",
            borderRadius: 999,
            padding: "6px 12px",
          }}
        >
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, padding: "10px 40px 12px" }}>{children}</div>
      <div
        style={{
          margin: "0 40px 22px",
          background: C.panel,
          borderRadius: 16,
          padding: "14px 18px 12px",
          opacity: caption,
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 700 }}>{step}</div>
        <div style={{ marginTop: 4, color: C.muted, fontSize: 15, lineHeight: 1.5 }}>{detail}</div>
        <div style={{ marginTop: 10, height: 3, background: C.line, borderRadius: 99 }}>
          <div
            style={{
              width: `${((index + glide) / total) * 100}%`,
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
  <div style={{ display: "flex", gap: 18, height: "100%", alignItems: "stretch" }}>{children}</div>
);

export const Panel: React.FC<{ children: React.ReactNode; width?: number }> = ({
  children,
  width = 300,
}) => (
  <div
    style={{
      width,
      flex: "none",
      background: C.panel,
      borderRadius: 16,
      padding: "16px 16px",
      overflow: "auto",
      fontSize: 15,
      lineHeight: 1.55,
    }}
  >
    {children}
  </div>
);

export const Muted: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ color: C.muted }}>{children}</div>
);
