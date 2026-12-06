import {useMemo} from "react";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import type {Role} from "../types";
import {ROLE_COLOR} from "../theme";
import {barGeometry, cellGeometry, tokenGeometry} from "./geometry";

export const SceneLights: React.FC = () => (
  <>
    <color attach="background" args={["#0b1220"]} />
    <ambientLight intensity={0.62} />
    <directionalLight position={[5, 9, 6]} intensity={1.15} />
    <directionalLight position={[-6, 4, -3]} intensity={0.35} color="#93c5fd" />
  </>
);

export const LookAt: React.FC<{target: [number, number, number]}> = ({target}) => {
  const {camera} = useThree();
  camera.lookAt(target[0], target[1], target[2]);
  return null;
};

function colorOf(role: Role): string {
  return ROLE_COLOR[role] ?? ROLE_COLOR.idle;
}

export const Bars: React.FC<{values: number[]; roles: Role[]}> = ({values, roles}) => {
  const maxV = Math.max(1, ...values.map((value) => Math.abs(value)));
  const gap = 1.2;
  const origin = -((values.length - 1) * gap) / 2;
  return (
    <group>
      <gridHelper args={[14, 14, "#1e293b", "#162033"]} position={[0, 0, 0]} />
      {values.map((value, index) => {
        const height = 0.28 + (Math.abs(value) / maxV) * 3.15;
        const x = origin + index * gap;
        return (
          <mesh
            key={index}
            geometry={barGeometry}
            position={[x, height / 2, 0]}
            scale={[0.72, height, 0.72]}
            castShadow
          >
            <meshStandardMaterial
              color={colorOf(roles[index] ?? "idle")}
              roughness={0.38}
              metalness={0.06}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export const Cells: React.FC<{
  grid: {role: Role; text?: string}[][];
}> = ({grid}) => {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const pitch = 1.28;
  const x0 = -((cols - 1) * pitch) / 2;
  const z0 = ((rows - 1) * pitch) / 2;
  return (
    <group>
      {grid.map((row, r) =>
        row.map((cell, c) => {
          const wall = cell.role === "wall";
          return (
            <group key={`${r}-${c}`} position={[x0 + c * pitch, 0, z0 - r * pitch]}>
              <mesh
                geometry={cellGeometry}
                position={[0, wall ? 0.08 : 0.12, 0]}
                scale={[0.94, wall ? 0.7 : 1, 0.94]}
              >
                <meshStandardMaterial
                  color={colorOf(cell.role)}
                  roughness={0.45}
                  metalness={0.05}
                  emissive={colorOf(cell.role)}
                  emissiveIntensity={cell.role === "current" || cell.role === "found" ? 0.25 : 0.05}
                />
              </mesh>
              {cell.text ? (
                <LabelSprite text={cell.text} position={[0, 0.55, 0]} />
              ) : null}
            </group>
          );
        }),
      )}
    </group>
  );
};

export const Tokens: React.FC<{
  nodes: {id: string; label: string; role: Role; x: number; y: number}[];
  edges: {a: string; b: string}[];
  at: Map<string, {x: number; y: number}>;
}> = ({nodes, edges, at}) => {
  const lines = useMemo(() => {
    return edges.map((edge) => {
      const p = at.get(edge.a);
      const q = at.get(edge.b);
      if (!p || !q) return null;
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(p.x, p.y, 0),
        new THREE.Vector3(q.x, q.y, 0),
      ]);
      const mat = new THREE.LineBasicMaterial({color: "#64748b"});
      return new THREE.Line(geo, mat);
    });
  }, [at, edges]);

  return (
    <group>
      {lines.map((line, index) => (line ? <primitive key={index} object={line} /> : null))}
      {nodes.map((node) => (
        <group key={node.id} position={[node.x, node.y, 0]}>
          <mesh geometry={tokenGeometry} scale={[0.72, 0.72, 0.72]}>
            <meshStandardMaterial
              color={colorOf(node.role)}
              roughness={0.35}
              metalness={0.08}
              emissive={colorOf(node.role)}
              emissiveIntensity={0.12}
            />
          </mesh>
          <LabelSprite text={node.label} position={[0, -0.7, 0]} scale={[1.5, 0.7, 1]} />
        </group>
      ))}
    </group>
  );
};

const LabelSprite: React.FC<{
  text: string;
  position: [number, number, number];
  scale?: [number, number, number];
}> = ({text, position, scale = [0.95, 0.42, 1]}) => {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lines = text.split("\n");
    const fontSize = lines.length > 2 ? 48 : lines.length > 1 ? 58 : 84;
    ctx.font = `700 ${fontSize}px "WenQuanYi Micro Hei", "Droid Sans Fallback", sans-serif`;
    lines.forEach((line, index) => {
      const y = canvas.height / 2 + (index - (lines.length - 1) / 2) * (fontSize + 8);
      ctx.fillText(line, canvas.width / 2, y);
    });
    const map = new THREE.CanvasTexture(canvas);
    map.needsUpdate = true;
    return map;
  }, [text]);
  if (!texture) return null;
  return (
    <sprite position={position} scale={scale}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
};
