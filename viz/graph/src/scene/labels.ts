import { useMemo } from "react";
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function makeLabel(text: string, sub: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const h = sub ? 188 : 132;
  const y = sub ? 34 : 62;
  ctx.fillStyle = "rgba(255,255,255,0.96)";
  roundRect(ctx, 36, y, 440, h, 28);
  ctx.fill();
  ctx.strokeStyle = "rgba(15,23,42,0.10)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#0f172a";
  ctx.font = "700 78px sans-serif";
  ctx.fillText(text, 256, sub ? 96 : y + h / 2);
  if (sub) {
    ctx.fillStyle = "#475569";
    ctx.font = "600 40px sans-serif";
    ctx.fillText(sub, 256, 168);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function useLabelTexture(text: string, sub: string): THREE.CanvasTexture {
  return useMemo(() => {
    const key = `${text}\n${sub}`;
    const hit = cache.get(key);
    if (hit) return hit;
    const tex = makeLabel(text, sub);
    cache.set(key, tex);
    return tex;
  }, [text, sub]);
}
