import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { walkById } from "../catalog";
import { STEP_FRAMES } from "../theme";
import { GraphScene } from "./GraphScene";

const FONT =
  '"Noto Sans CJK SC", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", sans-serif';

export const WalkFilm: React.FC<{ walkId: string }> = ({ walkId }) => {
  const walk = walkById(walkId);
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const idx = Math.min(walk.steps.length - 1, Math.floor(frame / STEP_FRAMES));
  const step = walk.steps[idx];
  const local = frame % STEP_FRAMES;
  const appear = Math.min(1, local / 8);

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        background: "#e8eef5",
        fontFamily: FONT,
        color: "#0f172a",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 38, position: [0.2, 7.8, 10.4], near: 0.1, far: 80 }}
        style={{ width: "100%", height: "100%" }}
      >
        <color attach="background" args={["#e8eef5"]} />
        <CameraLook />
        <GraphScene graph={walk.graph} step={step} />
      </ThreeCanvas>
      <div
        style={{
          position: "absolute",
          left: 28,
          right: 28,
          top: 22,
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            background: "rgba(255,255,255,0.92)",
            borderRadius: 16,
            padding: "14px 18px",
            maxWidth: 760,
            boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
          }}
        >
          <div style={{ fontSize: 13, letterSpacing: 0.4, color: "#64748b" }}>
            {walk.group} · {walk.title}
          </div>
          <div style={{ fontSize: 28, fontWeight: 760, marginTop: 2 }}>{step.title}</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          {step.panels.map((p) => (
            <div
              key={p.title}
              style={{
                background: "rgba(255,255,255,0.92)",
                borderRadius: 16,
                padding: "12px 14px",
                minWidth: 180,
                maxWidth: 280,
                boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
              }}
            >
              <div style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>{p.title}</div>
              {p.lines.map((line, lineIndex) => (
                <div key={`${p.title}-${lineIndex}`} style={{ fontSize: 15, lineHeight: 1.45, fontVariantNumeric: "tabular-nums" }}>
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
          left: 28,
          right: 28,
          bottom: 22,
          background: "rgba(255,255,255,0.94)",
          borderRadius: 16,
          padding: "14px 18px 12px",
          boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
          opacity: appear,
          pointerEvents: "none",
        }}
      >
        <div style={{ fontSize: 18, lineHeight: 1.55 }}>{step.narration}</div>
        <div style={{ marginTop: 10, height: 6, borderRadius: 99, background: "#e2e8f0" }}>
          <div
            style={{
              width: `${((idx + 1) / walk.steps.length) * 100}%`,
              height: "100%",
              borderRadius: 99,
              background: "#2563eb",
            }}
          />
        </div>
        <div style={{ marginTop: 6, fontSize: 12, color: "#64748b" }}>
          第 {idx + 1} / {walk.steps.length} 步
        </div>
      </div>
    </div>
  );
};

function CameraLook() {
  const camera = useThree((s) => s.camera);
  camera.lookAt(0, 0.15, 0);
  return null;
}
