import {useMemo} from "react";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import type {Role} from "../types";
import {displayColor, materials, mixHex, theme} from "../theme";
import {barGeometry, cellGeometry, tokenGeometry} from "./geometry";

export const SceneLights: React.FC = () => (
  <>
    <color attach="background" args={[theme.bg]} />
    <hemisphereLight args={["#e2e8f0", "#0f172a", 0.42]} />
    <ambientLight intensity={0.28} />
    <directionalLight position={[7, 11, 5]} intensity={1.2} color="#fff7ed" />
    <directionalLight position={[-6, 4, -3]} intensity={0.32} color="#99f6e4" />
  </>
);

export const LookAt: React.FC<{target: [number, number, number]}> = ({target}) => {
  const {camera} = useThree();
  camera.lookAt(target[0], target[1], target[2]);
  return null;
};

function heightFor(value: number, maxV: number): number {
  return 0.22 + (Math.abs(value) / maxV) * 3.05;
}

export const Bars: React.FC<{
  values: number[];
  roles: Role[];
  prevValues?: number[];
  prevRoles?: Role[];
  t?: number;
}> = ({values, roles, prevValues, prevRoles, t = 1}) => {
  const maxV = Math.max(1, ...values.map((value) => Math.abs(value)), ...(prevValues ?? []).map((value) => Math.abs(value)));
  const gap = Math.min(1.16, 12.4 / Math.max(values.length, 1));
  const width = Math.min(0.7, gap * 0.62);
  const origin = -((values.length - 1) * gap) / 2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]}>
        <planeGeometry args={[16, 9]} />
        <meshStandardMaterial color="#10182a" roughness={1} metalness={0} />
      </mesh>
      <gridHelper args={[12, 12, "#1e293b", "#172033"]} position={[0, 0, 0]} />
      {values.map((value, index) => {
        const from = prevValues && prevValues.length === values.length ? prevValues[index] : value;
        const height = heightFor(from, maxV) + (heightFor(value, maxV) - heightFor(from, maxV)) * t;
        const fromRole = prevRoles && prevRoles.length === roles.length ? prevRoles[index] : roles[index];
        const color = mixHex(displayColor(fromRole ?? "idle"), displayColor(roles[index] ?? "idle"), t);
        const x = origin + index * gap;
        return (
          <mesh key={index} geometry={barGeometry} position={[x, height / 2, 0]} scale={[width, height, width]}>
            <meshStandardMaterial
              color={color}
              roughness={materials.roughness}
              metalness={materials.metalness}
              emissive={color}
              emissiveIntensity={materials.restEmissive + (materials.focusEmissive - materials.restEmissive) * t * (roles[index] === "idle" ? 0.2 : 1)}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export const Cells: React.FC<{
  grid: {role: Role; text?: string}[][];
  prev?: {role: Role; text?: string}[][];
  t?: number;
}> = ({grid, prev, t = 1}) => {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const pitch = 1.28;
  const x0 = -((cols - 1) * pitch) / 2;
  const z0 = ((rows - 1) * pitch) / 2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#10182a" roughness={1} metalness={0} />
      </mesh>
      {grid.map((row, r) =>
        row.map((cell, c) => {
          const before = prev?.[r]?.[c];
          const shown = (role: Role) => (role === "prune" ? "current" : role);
          const color = mixHex(displayColor(shown(before?.role ?? cell.role)), displayColor(shown(cell.role)), t);
          const focus =
            cell.role === "current" ||
            cell.role === "found" ||
            cell.role === "collision" ||
            cell.role === "take" ||
            cell.role === "prune";
          const wasFocus =
            before?.role === "current" ||
            before?.role === "found" ||
            before?.role === "collision" ||
            before?.role === "take" ||
            before?.role === "prune";
          const lift = (wasFocus ? 1 : 0) + ((focus ? 1 : 0) - (wasFocus ? 1 : 0)) * t;
          const wall = cell.role === "wall";
          return (
            <group key={`${r}-${c}`} position={[x0 + c * pitch, 0, z0 - r * pitch]}>
              <mesh geometry={cellGeometry} position={[0, 0.1 + lift * 0.07, 0]} scale={[0.92, wall ? 0.55 : 1, 0.92]}>
                <meshStandardMaterial
                  color={color}
                  roughness={materials.roughness}
                  metalness={materials.metalness}
                  emissive={color}
                  emissiveIntensity={focus ? materials.focusEmissive : materials.restEmissive}
                />
              </mesh>
              {cell.text ? <LabelSprite text={cell.text} position={[0, 0.46 + lift * 0.07, 0]} scale={[0.72, 0.32, 1]} /> : null}
            </group>
          );
        }),
      )}
    </group>
  );
};

export const Tokens: React.FC<{
  nodes: {
    key: string;
    label: string;
    role: Role;
    fromRole: Role;
    x: number;
    y: number;
    opacity: number;
    colorT: number;
  }[];
  edges: {key: string; x1: number; y1: number; x2: number; y2: number; opacity: number}[];
}> = ({nodes, edges}) => {
  const lines = useMemo(() => {
    return edges.map((edge) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(edge.x1, edge.y1, 0),
        new THREE.Vector3(edge.x2, edge.y2, 0),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: "#94a3b8",
        transparent: true,
        opacity: 0.55 * edge.opacity,
      });
      return new THREE.Line(geo, mat);
    });
  }, [edges]);

  return (
    <group>
      {lines.map((line, index) => (
        <primitive key={edges[index]?.key ?? index} object={line} />
      ))}
      {nodes.map((node) => {
        const color = mixHex(displayColor(node.fromRole), displayColor(node.role), node.colorT);
        const multiline = node.label.includes("\n");
        return (
          <group key={node.key} position={[node.x, node.y, 0]}>
            <mesh geometry={tokenGeometry} scale={[0.58, 0.58, 0.58]}>
              <meshStandardMaterial
                color={color}
                transparent
                opacity={node.opacity}
                roughness={materials.roughness}
                metalness={materials.metalness}
                emissive={color}
                emissiveIntensity={node.role === "idle" || node.role === "prune" ? materials.restEmissive : materials.focusEmissive}
              />
            </mesh>
            {node.opacity > 0.55 ? (
              <LabelSprite
                text={node.label}
                position={[multiline ? (node.x < -0.2 ? -0.42 : node.x > 0.2 ? 0.42 : 0) : 0, multiline ? -0.72 : -0.52, 0]}
                scale={multiline ? [0.88, 0.46, 1] : [0.48, 0.24, 1]}
                opacity={node.opacity}
              />
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

const LabelSprite: React.FC<{
  text: string;
  position: [number, number, number];
  scale?: [number, number, number];
  opacity?: number;
}> = ({text, position, scale = [0.95, 0.42, 1], opacity = 1}) => {
  const texture = useMemo(() => {
    const lines = text.split("\n");
    const fontSize = lines.length > 2 ? 42 : lines.length > 1 ? 46 : lines[0].length > 4 ? 48 : 64;
    const measure = document.createElement("canvas").getContext("2d");
    if (!measure) return null;
    measure.font = `700 ${fontSize}px "WenQuanYi Micro Hei", "Droid Sans Fallback", sans-serif`;
    const textWidth = Math.max(...lines.map((line) => measure.measureText(line).width), 28);
    const padX = 18;
    const lineH = fontSize + 8;
    const boxW = Math.ceil(textWidth + padX * 2);
    const boxH = Math.ceil(lines.length * lineH + 20);
    const canvas = document.createElement("canvas");
    canvas.width = boxW;
    canvas.height = boxH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    roundRect(ctx, 1, 1, boxW - 2, boxH - 2, 12);
    ctx.fillStyle = "rgba(8, 12, 20, 0.86)";
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${fontSize}px "WenQuanYi Micro Hei", "Droid Sans Fallback", sans-serif`;
    lines.forEach((line, index) => {
      const y = boxH / 2 + (index - (lines.length - 1) / 2) * lineH;
      ctx.fillText(line, boxW / 2, y);
    });
    const map = new THREE.CanvasTexture(canvas);
    map.needsUpdate = true;
    return map;
  }, [text]);
  if (!texture) return null;
  return (
    <sprite position={position} scale={scale}>
      <spriteMaterial map={texture} transparent depthTest={false} opacity={opacity} />
    </sprite>
  );
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
