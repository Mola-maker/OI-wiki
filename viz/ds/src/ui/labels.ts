import { useMemo } from 'react';
import * as THREE from 'three';
import { FONT } from '../theme';

function textWidth(text: string, fontPx: number): number {
  let units = 0;
  for (const ch of text) units += ch.charCodeAt(0) > 255 ? 1 : 0.58;
  return Math.ceil(units * fontPx + fontPx * 0.8);
}

function drawPlate(text: string, fontPx: number, fill: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(128, textWidth(text, fontPx));
  canvas.height = Math.ceil(fontPx * 1.45);
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  if (!ctx) return texture;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fontPx}px ${FONT}`;
  ctx.lineWidth = Math.max(8, fontPx * 0.14);
  ctx.strokeStyle = 'rgba(8, 12, 20, 0.88)';
  ctx.strokeText(text, canvas.width / 2, canvas.height / 2);
  ctx.fillStyle = fill;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  texture.needsUpdate = true;
  return texture;
}

/** World size that keeps glyph height about the same for values and notes. */
export function labelScale(texture: THREE.Texture, worldHeight: number): [number, number, number] {
  const image = texture.image as { width?: number; height?: number } | undefined;
  const w = image?.width ?? 128;
  const h = image?.height ?? 128;
  return [worldHeight * (w / h), worldHeight, 1];
}

export function useValueTexture(text: string): THREE.CanvasTexture {
  return useMemo(() => drawPlate(text, 104, '#f8fafc'), [text]);
}

export function useNoteTexture(text: string): THREE.CanvasTexture {
  return useMemo(() => drawPlate(text || ' ', 96, '#eef3f8'), [text]);
}
