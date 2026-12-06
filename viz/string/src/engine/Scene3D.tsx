import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useMemo, type ReactElement } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { TONE_COLOR } from "./theme";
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
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("无法创建文字画布");
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = TONE_COLOR[tone];
  roundRect(ctx, 24, 48, 464, 168, 32);
  ctx.fill();
  ctx.fillStyle = "#f8fafc";
  ctx.textAlign = "center";
  ctx.font = "bold 68px 'WenQuanYi Micro Hei', sans-serif";
  ctx.fillText(text, 256, sub ? 128 : 155);
  if (sub) {
    ctx.font = "40px 'WenQuanYi Micro Hei', sans-serif";
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(sub, 256, 180);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  labelCache.set(key, texture);
  return texture;
}

function edgeColor(edge: GraphEdge): string {
  if (edge.tone === "active" || edge.tone === "written") {
    return "#fde68a";
  }
  if (edge.kind === "fail") {
    return "#fb923c";
  }
  if (edge.kind === "trans") {
    return "#38bdf8";
  }
  return "#94a3b8";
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
  const geometry = useMemo(() => {
    const start = new THREE.Vector3(from.x, from.y, from.z ?? 0);
    const end = new THREE.Vector3(to.x, to.y, to.z ?? 0);
    if (edge.kind === "fail") {
      start.y += 0.08;
      end.y += 0.08;
      start.z += 0.12;
      end.z += 0.12;
    }
    const direction = end.clone().sub(start);
    const length = direction.length();
    if (length < 1e-4) {
      return null;
    }
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize(),
    );
    return { mid, quaternion, length };
  }, [edge.kind, from.x, from.y, from.z, to.x, to.y, to.z]);

  if (!geometry) {
    return null;
  }
  const radius = edge.kind === "fail" ? 0.035 : 0.055;
  return (
    <mesh position={geometry.mid} quaternion={geometry.quaternion}>
      <cylinderGeometry args={[radius, radius, geometry.length, 8]} />
      <meshStandardMaterial color={edgeColor(edge)} />
    </mesh>
  );
}

function NodeMesh({ node }: { node: GraphNode }): ReactElement {
  const tone = node.tone ?? "base";
  const texture = labelTexture(node.label, node.sub, tone);
  return (
    <group position={[node.x, node.y, node.z ?? 0]}>
      <mesh>
        <sphereGeometry args={[0.22, 24, 16]} />
        <meshStandardMaterial color={TONE_COLOR[tone]} />
      </mesh>
      <sprite position={[0, 0.62, 0]} scale={[1.7, 0.85, 1]}>
        <spriteMaterial map={texture} transparent depthWrite={false} />
      </sprite>
    </group>
  );
}

function Rig(): null {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const angle = 0.55 + frame * 0.01;
  camera.position.set(Math.sin(angle) * 9.2, 4.4, Math.cos(angle) * 9.2);
  camera.lookAt(0, 0.2, 0);
  return null;
}

export function Scene3D({
  graph,
  width,
  height,
}: {
  graph: GraphView;
  width: number;
  height: number;
}): ReactElement {
  const byId = new Map(graph.nodes.map((node) => [node.id, node]));
  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [6, 4, 8], fov: 42 }}
      style={{ borderRadius: 16 }}
    >
      <color attach="background" args={["#0b1220"]} />
      <ambientLight intensity={0.72} />
      <directionalLight position={[6, 9, 5]} intensity={1.15} />
      <Rig />
      {graph.edges.map((edge, index) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!from || !to) {
          return null;
        }
        return <EdgeMesh key={`${edge.from}-${edge.to}-${index}`} from={from} to={to} edge={edge} />;
      })}
      {graph.nodes.map((node) => (
        <NodeMesh key={node.id} node={node} />
      ))}
    </ThreeCanvas>
  );
}
