import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { walkById } from "../catalog";
import { BLEND_FRAMES, INK, MUTED, PAPER, STEP_FRAMES, easeOutCubic } from "../theme";
import { GraphScene } from "./GraphScene";

const FONT =
  '"Noto Sans CJK SC", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", sans-serif';

const card: React.CSSProperties = {
  background: "rgba(255,255,255,0.94)",
  border: "1px solid rgba(15,23,42,0.06)",
  borderRadius: 14,
  boxShadow: "0 8px 24px rgba(15,23,42,0.06)",
};

export const WalkFilm: React.FC<{ walkId: string }> = ({ walkId }) => {
  const walk = walkById(walkId);
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const index = Math.min(walk.steps.length - 1, Math.floor(frame / STEP_FRAMES));
  const local = frame - index * STEP_FRAMES;
  const blend = index === 0 ? 1 : easeOutCubic(Math.min(1, local / BLEND_FRAMES));
  const step = walk.steps[index];
  const prev = walk.steps[Math.max(0, index - 1)];
  const progress = (index + Math.min(1, local / STEP_FRAMES)) / walk.steps.length;

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        background: PAPER,
        fontFamily: FONT,
        color: INK,
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 36, position: [0.2, 8, 11], near: 0.1, far: 80 }}
        style={{ width: "100%", height: "100%" }}
      >
        <color attach="background" args={[PAPER]} />
        <GraphScene graph={walk.graph} step={step} prev={prev} blend={blend} />
      </ThreeCanvas>
      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          top: 20,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 12,
          pointerEvents: "none",
        }}
      >
        <div style={{ ...card, padding: "12px 16px", maxWidth: 460 }}>
          <div style={{ fontSize: 12, letterSpacing: 0.6, color: MUTED }}>
            {walk.group} · {walk.title}
          </div>
          <div style={{ marginTop: 2, fontSize: 22, fontWeight: 650, letterSpacing: -0.2 }}>{step.title}</div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start", justifyContent: "flex-end", flexWrap: "wrap", maxWidth: 560 }}>
          {step.panels.map((panel) => (
            <div key={panel.title} style={{ ...card, padding: "10px 12px", minWidth: 148, maxWidth: 220 }}>
              <div style={{ fontSize: 11, letterSpacing: 0.4, color: MUTED, marginBottom: 4 }}>{panel.title}</div>
              {panel.lines.map((line, lineIndex) => (
                <div
                  key={`${panel.title}-${lineIndex}`}
                  style={{ fontSize: 13, lineHeight: 1.4, fontVariantNumeric: "tabular-nums", color: INK }}
                >
                  {line}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          bottom: 18,
          ...card,
          padding: "12px 16px 10px",
          pointerEvents: "none",
        }}
      >
        <div style={{ fontSize: 16, lineHeight: 1.55, color: "#1e293b" }}>{step.narration}</div>
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ flex: 1, height: 4, borderRadius: 99, background: "#e2e8f0" }}>
            <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 99, background: "#1d4ed8" }} />
          </div>
          <div style={{ fontSize: 12, color: MUTED, fontVariantNumeric: "tabular-nums", minWidth: 72, textAlign: "right" }}>
            {index + 1} / {walk.steps.length}
          </div>
        </div>
      </div>
    </div>
  );
};

