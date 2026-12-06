import { Player } from "@remotion/player";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { catalog, FPS, H, HOLD, TITLE, W } from "./catalog";

const PreviewApp: React.FC = () => {
  const [id, setId] = useState(catalog[0].id);
  const item = catalog.find((entry) => entry.id === id) ?? catalog[0];
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#10141a",
        color: "#e7eef7",
        fontFamily: '"WenQuanYi Micro Hei", "Droid Sans Fallback", sans-serif',
      }}
    >
      <aside style={{ width: 260, padding: 20, borderRight: "1px solid #314052" }}>
        <div style={{ color: "#f0c36a", marginBottom: 8 }}>OI Wiki · {TITLE}</div>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>过程可视化</div>
        {catalog.map((entry) => (
          <button
            key={entry.id}
            onClick={() => setId(entry.id)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              marginBottom: 8,
              padding: "10px 12px",
              borderRadius: 10,
              border: entry.id === item.id ? "1px solid #f0c36a" : "1px solid #314052",
              background: entry.id === item.id ? "#3a3424" : "#1b222c",
              color: "#e7eef7",
              cursor: "pointer",
            }}
          >
            {entry.title}
          </button>
        ))}
      </aside>
      <main style={{ flex: 1, padding: 24 }}>
        <div style={{ width: "min(1100px, 100%)", aspectRatio: "16 / 9", background: "#000", borderRadius: 12, overflow: "hidden" }}>
          <Player
            key={item.id}
            component={item.component}
            durationInFrames={item.steps * HOLD}
            compositionWidth={W}
            compositionHeight={H}
            fps={FPS}
            controls
            autoPlay
            loop
            muted
            acknowledgeRemotionLicense
            style={{ width: "100%" }}
          />
        </div>
        <p style={{ color: "#93a0b4", maxWidth: 860 }}>
          合成 {item.id}。也可以在本目录运行 npm run studio，用 Remotion Studio 逐帧查看。画面按对应文档里的过程计算，运行时不需要 Blender。
        </p>
      </main>
    </div>
  );
};

createRoot(document.getElementById("root")!).render(<PreviewApp />);
