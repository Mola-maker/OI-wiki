import { useMemo } from 'react';
import * as THREE from 'three';
import { FONT } from '../theme';

export function useLabelTexture(title: string, sub?: string): THREE.CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    const wide = title.length > 3 || (sub?.length ?? 0) > 8;
    canvas.width = wide ? 640 : 384;
    canvas.height = sub ? 220 : 160;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.CanvasTexture(canvas);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const draw = (text: string, y: number, font: string, fill: string) => {
      ctx.font = font;
      ctx.lineWidth = 14;
      ctx.strokeStyle = 'rgba(8, 12, 20, 0.82)';
      ctx.strokeText(text, canvas.width / 2, y);
      ctx.fillStyle = fill;
      ctx.fillText(text, canvas.width / 2, y);
    };
    draw(title, sub ? 78 : canvas.height / 2, `700 ${wide ? 78 : 92}px ${FONT}`, '#f8fafc');
    if (sub) draw(sub, 156, `560 40px ${FONT}`, '#d5deea');
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [title, sub]);
}
