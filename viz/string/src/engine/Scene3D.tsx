import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useMemo, type ReactElement } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { edgeStroke, isFocusTone, PAGE_BG, TONE_COLOR } from "./theme";
import type { GraphEdge, GraphNode, GraphView, Tone } from "./types";

const labelCache = new Map<string, THREE.CanvasTexture>();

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

function labelTexture(text: string, sub: string | undefined, tone: Tone): THREE.CanvasTexture {
  const key = `${text}|${sub ?? ""}|${tone}`;
  const cached = labelCache.get(key);
  if (cached) {
    return cached;
  }
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("无法创建文字画布");
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = isFocusTone(tone) ? TONE_COLOR[tone] : "#2c3b4e";
  roundRect(ctx, 16, 28, 352, 108, 22);
  ctx.fill();
  ctx.fillStyle = "#f4f7fb";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 78px 'WenQuanYi Micro Hei', sans-serif";
  ctx.fillText(text, 192, sub ? 64 : 80);
  if (sub) {
    ctx.font = "500 26px 'WenQuanYi Micro Hei', sans-serif";
    ctx.fillStyle = "#d5deea";
    ctx.fillText(sub, 192, 104);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  labelCache.set(key, texture);
  return texture;
}

type Frame = { cx: number; cy: number; cz: number; dist: number };

function frameOf(graph: GraphView | undefined, width: number, height: number): Frame {
  if (!graph || graph.nodes.length === 0) {
    return { cx: 0, cy: 0.4, cz: 0, dist: 8 };
  }
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const node of graph.nodes) {
    const z = node.z ?? 0;
    minX = Math.min(minX, node.x);
    maxX = Math.max(maxX, node.x);
    minY = Math.min(minY, node.y);
    maxY = Math.max(maxY, node.y);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }
  const aspect = Math.max(width / Math.max(height, 1), 0.4);
  const tan = Math.tan((38 * Math.PI) / 180 / 2);
  const spanX = Math.max(maxX - minX, 1) + 1.1;
  const spanY = Math.max(maxY - minY, 1) + 1.45;
  const distY = spanY / (2 * tan * 0.9);
  const distX = spanX / (2 * tan * aspect * 0.9);
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    cz: (minZ + maxZ) / 2,
    dist: Math.max(distX, distY, 4.2),
  };
}

function mixFrame(from: Frame, to: Frame, t: number): Frame {
  return {
    cx: from.cx + (to.cx - from.cx) * t,
    cy: from.cy + (to.cy - from.cy) * t,
    cz: from.cz + (to.cz - from.cz) * t,
    dist: from.dist + (to.dist - from.dist) * t,
  };
}

function nodePoint(node: GraphNode): THREE.Vector3 {
  return new THREE.Vector3(node.x, node.y, node.z ?? 0);
}

function arcSlot(fromId: string, toId: string): number {
  let hash = 0;
  const key = `${fromId}>${toId}`;
  for (let i = 0; i < key.length; i++) {
    hash = (hash + key.charCodeAt(i) * (i + 3)) % 7;
  }
  return hash - 3;
}

function EdgeMesh({
  from,
  to,
  edge,
}: {
  from: GraphNode;
  to: GraphNode;
  edge: GraphEdge;
}): ReactElement | null {
  const focus = edge.tone === "active" || edge.tone === "written";
  const color = edgeStroke(edge);
  const arc = edge.kind === "fail";
  const geometry = useMemo(() => {
    const start = nodePoint(from);
    const end = nodePoint(to);
    const direction = end.clone().sub(start);
    const length = direction.length();
    if (length < 1e-4) {
      return null;
    }
    if (arc) {
      const slot = arcSlot(from.id, to.id);
      const control = start.clone().add(end).multiplyScalar(0.5);
      const side = end.clone().sub(start);
      const lateral = new THREE.Vector3(-side.y, side.x, 0);
      if (lateral.lengthSq() > 1e-6) {
        lateral.normalize().multiplyScalar(slot * 0.62);
        control.add(lateral);
      }
      control.z += 0.4 + Math.abs(slot) * 0.28;
      const curve = new THREE.QuadraticBezierCurve3(start, control, end);
      const points = curve.getPoints(28).slice(2, -2);
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 20, focus ? 0.028 : 0.014, 6, false);
    }
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return { mid, quaternion, length: Math.max(0.05, length - 0.42) };
  }, [arc, focus, from.id, from.x, from.y, from.z, to.id, to.x, to.y, to.z]);

  if (!geometry) {
    return null;
  }
  const material = (
    <meshStandardMaterial
      color={color}
      roughness={0.4}
      metalness={0.05}
      emissive={color}
      emissiveIntensity={focus ? 0.55 : arc ? 0.08 : 0.05}
      transparent={arc && !focus}
      opacity={arc && !focus ? 0.28 : 1}
      depthWrite={!arc || focus}
    />
  );
  if (geometry instanceof THREE.TubeGeometry) {
    return (
      <mesh geometry={geometry}>
        {material}
      </mesh>
    );
  }
  return (
    <mesh position={geometry.mid} quaternion={geometry.quaternion}>
      <cylinderGeometry args={[0.038, 0.038, geometry.length, 10]} />
      {material}
    </mesh>
  );
}

function NodeMesh({ node }: { node: GraphNode }): ReactElement {
  const tone = node.tone ?? "base";
  const focus = isFocusTone(tone);
  const texture = labelTexture(node.label, node.sub, tone);
  const color = TONE_COLOR[tone];
  return (
    <group position={[node.x, node.y, node.z ?? 0]}>
      <mesh>
        <sphereGeometry args={[focus ? 0.23 : 0.2, 28, 18]} />
        <meshStandardMaterial
          color={color}
          roughness={focus ? 0.32 : 0.55}
          metalness={0.06}
          emissive={color}
          emissiveIntensity={focus ? 0.32 : 0.06}
        />
      </mesh>
      {tone === "active" || tone === "written" ? (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.34, 0.014, 8, 40]} />
          <meshStandardMaterial color="#f3d48a" emissive="#f3d48a" emissiveIntensity={0.45} roughness={0.35} />
        </mesh>
      ) : null}
      <sprite position={[0, 0.68, 0.12]} scale={[0.96, 0.44, 1]}>
        <spriteMaterial map={texture} transparent depthWrite={false} opacity={1} />
      </sprite>
    </group>
  );
}

function Rig({ target }: { target: Frame }): null {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const angle = 0.66 + Math.sin(frame / 110) * 0.045;
  const dist = target.dist;
  camera.position.set(
    target.cx + Math.sin(angle) * dist,
    target.cy + dist * 0.36,
    target.cz + Math.cos(angle) * dist,
  );
  camera.lookAt(target.cx, target.cy, target.cz);
  return null;
}

export function Scene3D({
  graph,
  previous,
  blend,
  width,
  height,
}: {
  graph: GraphView;
  previous?: GraphView;
  blend: number;
  width: number;
  height: number;
}): ReactElement {
  const byId = new Map(graph.nodes.map((node) => [node.id, node]));
  const target = mixFrame(
    frameOf(previous ?? graph, width, height),
    frameOf(graph, width, height),
    previous ? blend : 1,
  );
  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [6, 4, 8], fov: 38 }}>
      <color attach="background" args={[PAGE_BG]} />
      <ambientLight intensity={0.38} />
      <hemisphereLight args={["#d5e2f2", "#1a140f", 0.45]} />
      <directionalLight position={[5, 8, 4]} intensity={1.25} color={"#fff6ea"} />
      <directionalLight position={[-6, 2, -3]} intensity={0.38} color={"#b9cbe0"} />
      <Rig target={target} />
      {graph.edges.map((edge, index) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!from || !to) {
          return null;
        }
        return <EdgeMesh key={`${edge.from}-${edge.to}-${edge.kind ?? ""}-${index}`} from={from} to={to} edge={edge} />;
      })}
      {graph.nodes.map((node) => (
        <NodeMesh key={node.id} node={node} />
      ))}
    </ThreeCanvas>
  );
}
