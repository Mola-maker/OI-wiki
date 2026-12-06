import { useMemo } from 'react';
import * as THREE from 'three';
import { FONT } from '../theme';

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

export function useLabelTexture(title: string, sub?: string): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    const wide = title.length > 3 || (sub?.length ?? 0) > 10;
    canvas.width = wide ? 512 : 256;
    canvas.height = sub ? 180 : 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return new THREE.CanvasTexture(canvas);
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(7, 11, 18, 0.78)';
    roundRect(ctx, 6, 6, canvas.width - 12, canvas.height - 12, 28);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 ${wide ? 68 : 76}px ${FONT}`;
    ctx.fillText(title, canvas.width / 2, sub ? 68 : canvas.height / 2);
    if (sub) {
      ctx.fillStyle = '#dbe4f0';
      ctx.font = `500 36px ${FONT}`;
      ctx.fillText(sub, canvas.width / 2, 128);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [title, sub]);
}
