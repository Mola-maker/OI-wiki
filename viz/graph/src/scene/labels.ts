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
  ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
  roundRect(ctx, 16, 28, 480, sub ? 200 : 160, 36);
  ctx.fill();
  ctx.fillStyle = "#f8fafc";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 92px sans-serif";
  ctx.fillText(text, 256, sub ? 100 : 128);
  if (sub) {
    ctx.font = "54px sans-serif";
    ctx.fillStyle = "#fde68a";
    ctx.fillText(sub, 256, 176);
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
