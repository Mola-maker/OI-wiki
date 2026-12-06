import { Player } from "@remotion/player";
import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { WALKS } from "../catalog";
import { WalkFilm } from "../scene/WalkFilm";
import { FPS, STEP_FRAMES } from "../theme";

const FONT =
  '"Noto Sans CJK SC", "Noto Sans SC", "Source Han Sans SC", sans-serif';

function Gallery() {
  const groups = useMemo(() => {
    const order: string[] = [];
    for (const walk of WALKS) if (!order.includes(walk.group)) order.push(walk.group);
    return order;
  }, []);
  const initial = new URLSearchParams(window.location.search).get("id") ?? WALKS[0].id;
  const [id, setId] = useState(WALKS.some((w) => w.id === initial) ? initial : WALKS[0].id);
  const walk = WALKS.find((w) => w.id === id) ?? WALKS[0];

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("id", walk.id);
    window.history.replaceState(null, "", url);
  }, [walk.id]);

  return (
    <div style={{ fontFamily: FONT, background: "#f1f5f9", minHeight: "100vh", color: "#0f172a" }}>
      <header style={{ padding: "28px 32px 8px" }}>
        <div style={{ fontSize: 13, color: "#64748b" }}>OI Wiki · docs/graph</div>
        <h1 style={{ margin: "4px 0 8px", fontSize: 32 }}>图论过程可视化</h1>
        <p style={{ margin: 0, maxWidth: 820, lineHeight: 1.6, color: "#334155" }}>
          每段动画按对应文档里的过程逐步演示。结点网格由 Blender 导出为 glTF，播放时只使用 Three.js，不再调用 Blender。
        </p>
      </header>
      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 20, padding: 24 }}>
        <nav style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {groups.map((group) => (
            <div key={group}>
              <div style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>{group}</div>
              {WALKS.filter((w) => w.group === group).map((w) => (
                <button
                  key={w.id}
                  onClick={() => setId(w.id)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    marginBottom: 6,
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: w.id === walk.id ? "1px solid #2563eb" : "1px solid transparent",
                    background: w.id === walk.id ? "#dbeafe" : "#fff",
                    cursor: "pointer",
                    fontFamily: FONT,
                  }}
                >
                  <div style={{ fontWeight: 700 }}>{w.title}</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{w.steps.length} 步</div>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <main>
          <Player
            key={walk.id}
            component={WalkFilm}
            inputProps={{ walkId: walk.id }}
            durationInFrames={walk.steps.length * STEP_FRAMES}
            fps={FPS}
            compositionWidth={1280}
            compositionHeight={720}
            controls
            autoPlay
            loop
            acknowledgeRemotionLicense
            style={{ width: "100%", borderRadius: 16, overflow: "hidden", background: "#e8eef5" }}
          />
          <p style={{ lineHeight: 1.65, color: "#334155" }}>{walk.summary}</p>
          <p style={{ color: "#64748b" }}>
            文档：<code>{walk.doc}</code>
            {" · "}
            构图 id：<code>{walk.id}</code>
          </p>
        </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Gallery />);
