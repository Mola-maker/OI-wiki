import { CARD_BG, edgeStroke, INK, isFocusTone, MUTED, PAGE_BG, TONE_COLOR } from "./theme";
import type { Walkthrough } from "./types";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function walkthroughToSvg(data: Walkthrough, stepIndex: number): string {
  const step = data.steps[Math.max(0, Math.min(data.steps.length - 1, stepIndex))];
  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">`,
    `<rect width="1280" height="720" fill="${PAGE_BG}"/>`,
    `<text x="36" y="46" fill="${MUTED}" font-size="16" font-family="WenQuanYi Micro Hei, sans-serif">${esc(data.doc)}</text>`,
    `<text x="36" y="84" fill="${INK}" font-size="30" font-weight="700" font-family="WenQuanYi Micro Hei, sans-serif">${esc(data.title)}</text>`,
    `<rect x="36" y="96" width="36" height="3" rx="2" fill="#e0a11a"/>`,
    `<text x="1244" y="78" fill="${INK}" font-size="18" text-anchor="end" font-family="WenQuanYi Micro Hei, sans-serif">${esc(step.title)}  ${stepIndex + 1}/${data.steps.length}</text>`,
  );
  let y = 118;
  if (step.formula) {
    parts.push(
      `<rect x="36" y="${y}" width="1208" height="40" rx="8" fill="${CARD_BG}"/>`,
      `<text x="52" y="${y + 26}" fill="#e7eef8" font-size="18" font-family="ui-monospace, Menlo, Consolas, monospace">${esc(step.formula)}</text>`,
    );
    y += 54;
  }
  for (const ribbon of step.ribbons ?? []) {
    parts.push(
      `<text x="36" y="${y + 22}" fill="${MUTED}" font-size="15" font-family="WenQuanYi Micro Hei, sans-serif">${esc(ribbon.label)}</text>`,
    );
    let x = 190;
    for (const item of ribbon.items) {
      const color = TONE_COLOR[item.tone ?? "idle"];
      const opacity = isFocusTone(item.tone) ? 1 : 0.88;
      const w = Math.max(36, item.text.length * 16 + 16);
      parts.push(
        `<rect x="${x}" y="${y}" width="${w}" height="36" rx="8" fill="${color}" opacity="${opacity}"/>`,
        `<text x="${x + w / 2}" y="${y + 24}" fill="#f8fafc" font-size="16" text-anchor="middle" font-family="WenQuanYi Micro Hei, sans-serif">${esc(item.text)}</text>`,
      );
      x += w + 6;
      if (x > 1220) {
        break;
      }
    }
    y += 48;
  }
  if (step.table) {
    const colW = 52;
    const rowH = 40;
    let x0 = 150;
    step.table.colLabels.forEach((label, index) => {
      parts.push(
        `<text x="${x0 + index * colW + colW / 2}" y="${y + 16}" fill="${MUTED}" font-size="13" text-anchor="middle" font-family="WenQuanYi Micro Hei, sans-serif">${esc(label)}</text>`,
      );
    });
    y += 24;
    step.table.cells.forEach((row, rowIndex) => {
      parts.push(
        `<text x="140" y="${y + 26}" fill="${MUTED}" font-size="14" text-anchor="end" font-family="WenQuanYi Micro Hei, sans-serif">${esc(step.table?.rowLabels[rowIndex] ?? "")}</text>`,
      );
      row.forEach((cell, colIndex) => {
        const x = x0 + colIndex * colW;
        const fill = cell.text === "" ? "#10161f" : TONE_COLOR[cell.tone];
        const opacity = cell.text === "" ? 0.55 : isFocusTone(cell.tone) ? 1 : 0.92;
        parts.push(
          `<rect x="${x}" y="${y}" width="46" height="34" rx="7" fill="${fill}" opacity="${opacity}"/>`,
          `<text x="${x + 23}" y="${y + 23}" fill="#f8fafc" font-size="16" text-anchor="middle" font-family="WenQuanYi Micro Hei, sans-serif">${esc(cell.text)}</text>`,
        );
      });
      y += rowH;
    });
  }
  if (step.graph) {
    const nodes = step.graph.nodes;
    const xs = nodes.map((node) => node.x);
    const ys = nodes.map((node) => node.y);
    const minX = Math.min(...xs, -1);
    const maxX = Math.max(...xs, 1);
    const minY = Math.min(...ys, -1);
    const maxY = Math.max(...ys, 1);
    const left = step.table ? 760 : 80;
    const top = 160;
    const width = step.table ? 460 : 1120;
    const height = 380;
    const sx = (value: number) => left + ((value - minX) / (maxX - minX || 1)) * width;
    const sy = (value: number) => top + (1 - (value - minY) / (maxY - minY || 1)) * height;
    const byId = new Map(nodes.map((node) => [node.id, node]));
    for (const edge of step.graph.edges) {
      const from = byId.get(edge.from);
      const to = byId.get(edge.to);
      if (!from || !to) {
        continue;
      }
      const color = edgeStroke(edge);
      const x1 = sx(from.x);
      const y1 = sy(from.y);
      const x2 = sx(to.x);
      const y2 = sy(to.y);
      if (edge.kind === "fail") {
        let slot = 0;
        const key = `${edge.from}>${edge.to}`;
        for (let i = 0; i < key.length; i++) {
          slot = (slot + key.charCodeAt(i) * (i + 3)) % 7;
        }
        const lane = slot - 3;
        const mx = (x1 + x2) / 2 + lane * 34;
        const my = Math.min(y1, y2) - (22 + Math.abs(lane) * 14);
        const hot = edge.tone === "active" || edge.tone === "written";
        parts.push(
          `<path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${hot ? 3 : 1.4}" opacity="${hot ? 1 : 0.35}"/>`,
        );
      } else {
        parts.push(
          `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="3"/>`,
        );
      }
      if (edge.label && edge.kind !== "fail") {
        parts.push(
          `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 8}" fill="#e2e8f0" font-size="13" text-anchor="middle" font-family="WenQuanYi Micro Hei, sans-serif">${esc(edge.label)}</text>`,
        );
      }
    }
    for (const node of nodes) {
      parts.push(
        `<circle cx="${sx(node.x)}" cy="${sy(node.y)}" r="${isFocusTone(node.tone) ? 18 : 13}" fill="${TONE_COLOR[node.tone ?? "base"]}" opacity="${isFocusTone(node.tone) ? 1 : 0.78}"/>`,
        `<text x="${sx(node.x)}" y="${sy(node.y) - 22}" fill="#f8fafc" font-size="14" text-anchor="middle" font-family="WenQuanYi Micro Hei, sans-serif">${esc(node.label)}</text>`,
      );
    }
    y = Math.max(y, top + height + 10);
  }
  const captionY = Math.min(680, Math.max(y + 28, 640));
  parts.push(
    `<text x="36" y="${captionY}" fill="${INK}" font-size="18" font-family="WenQuanYi Micro Hei, sans-serif">${esc(step.caption.slice(0, 78))}</text>`,
    `</svg>`,
  );
  return parts.join("");
}
