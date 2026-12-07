import { useThree } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { EdgeVis, GEdge, Graph, NodeVis, Step } from "../types";
import {
  EDGE_COLOR,
  edgeFocus,
  lerp,
  mixHex,
  nodeColor,
  nodeFocus,
  toneDown,
} from "../theme";
import { useLabelTexture } from "./labels";
import { arrowGeometry, nodeGeometry } from "./meshes";

const NODE_Y = 0.28;

function NodeLabel({
  text,
  sub,
  position,
  opacity,
}: {
  text: string;
  sub: string;
  position: [number, number, number];
  opacity: number;
}) {
  const map = useLabelTexture(text, sub);
  const scale = sub ? 0.92 : 0.72;
  return (
    <sprite position={position} scale={[scale, scale * 0.5, 1]}>
      <spriteMaterial map={map} transparent opacity={opacity} depthWrite={false} />
    </sprite>
  );
}

function hasOpposite(graph: Graph, edge: GEdge): boolean {
  return graph.edges.some((other) => other.id !== edge.id && other.u === edge.v && other.v === edge.u);
}

function edgeEnds(graph: Graph, edge: GEdge, y: number): { a: THREE.Vector3; b: THREE.Vector3; n: THREE.Vector3 } | null {
  const [x1, z1] = graph.pos[edge.u];
  const [x2, z2] = graph.pos[edge.v];
  const start = new THREE.Vector3(x1, y, z1);
  const end = new THREE.Vector3(x2, y, z2);
  const dir = end.clone().sub(start);
  const len = dir.length();
  if (len < 1e-4) return null;
  const n = dir.normalize();
  if (graph.directed && hasOpposite(graph, edge)) {
    const side = new THREE.Vector3(-n.z, 0, n.x).multiplyScalar(0.16);
    start.add(side);
    end.add(side);
  }
  return { a: start, b: end, n };
}

function EdgeMesh({
  graph,
  edge,
  prevVis,
  vis,
  blend,
}: {
  graph: Graph;
  edge: GEdge;
  prevVis: EdgeVis;
  vis: EdgeVis;
  blend: number;
}) {
  if (prevVis === "hidden" && vis === "hidden") return null;
  const ends = edgeEnds(graph, edge, NODE_Y);
  if (!ends) return null;
  const focus = lerp(edgeFocus(prevVis), edgeFocus(vis), blend);
  const appear =
    prevVis === "hidden" ? blend : vis === "hidden" ? 1 - blend : 1;
  if (appear < 0.04) return null;
  const color = toneDown(mixEdge(prevVis, vis, blend), focus);
  const trim = 0.5;
  const head = graph.directed ? 0.7 : 0.5;
  const a = ends.a.clone().add(ends.n.clone().multiplyScalar(trim));
  const b = ends.b.clone().add(ends.n.clone().multiplyScalar(-head));
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const span = Math.max(a.distanceTo(b), 0.04);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ends.n);
  const radius = lerp(0.02, 0.048, focus) * appear;
  return (
    <mesh position={mid} quaternion={quat} scale={[radius, span, radius]}>
      <cylinderGeometry args={[1, 1, 1, 12]} />
      <meshStandardMaterial color={color} roughness={0.42} metalness={0.02} />
    </mesh>
  );
}

function ArrowHead({
  graph,
  edge,
  prevVis,
  vis,
  blend,
}: {
  graph: Graph;
  edge: GEdge;
  prevVis: EdgeVis;
  vis: EdgeVis;
  blend: number;
}) {
  if (prevVis === "hidden" && vis === "hidden") return null;
  const ends = edgeEnds(graph, edge, NODE_Y);
  if (!ends) return null;
  const focus = lerp(edgeFocus(prevVis), edgeFocus(vis), blend);
  const appear = prevVis === "hidden" ? blend : vis === "hidden" ? 1 - blend : 1;
  if (appear < 0.04) return null;
  const color = toneDown(mixEdge(prevVis, vis, blend), focus);
  const tip = ends.b.clone().add(ends.n.clone().multiplyScalar(-0.58));
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), ends.n);
  const scale = 0.5 * lerp(0.82, 1.04, focus) * appear;
  return (
    <mesh geometry={arrowGeometry} position={tip} quaternion={quat} scale={scale}>
      <meshStandardMaterial color={color} roughness={0.38} metalness={0.04} />
    </mesh>
  );
}

function mixEdge(prev: EdgeVis, next: EdgeVis, blend: number): string {
  const a = prev === "hidden" ? EDGE_COLOR[next] : EDGE_COLOR[prev];
  const b = next === "hidden" ? EDGE_COLOR[prev] : EDGE_COLOR[next];
  return mixHex(a, b, prev === "hidden" ? 1 : next === "hidden" ? 0 : blend);
}

function focusPoint(graph: Graph, step: Step): [number, number] {
  let x = 0;
  let z = 0;
  let w = 0;
  for (const node of graph.nodes) {
    const weight = nodeFocus(step.nodeVis[node.id] ?? "idle");
    if (weight < 0.8) continue;
    const [px, pz] = graph.pos[node.id];
    x += px * weight;
    z += pz * weight;
    w += weight;
  }
  if (w < 0.01) return [0, 0];
  return [(x / w) * 0.42, (z / w) * 0.42];
}

function graphRadius(graph: Graph): number {
  let max = 1;
  for (const [x, z] of Object.values(graph.pos)) max = Math.max(max, Math.hypot(x, z));
  return max;
}

function CameraRig({
  graph,
  step,
  prev,
  blend,
}: {
  graph: Graph;
  step: Step;
  prev: Step;
  blend: number;
}) {
  const camera = useThree((s) => s.camera);
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const radius = graphRadius(graph);
  const dist = Math.min(13.4, Math.max(9.8, 7.8 + radius * 1.12));
  const turn = lerp(-0.05, 0.09, frame / Math.max(1, durationInFrames - 1));
  const from = focusPoint(graph, prev);
  const to = focusPoint(graph, step);
  const lookX = lerp(from[0], to[0], blend);
  const lookZ = lerp(from[1], to[1], blend);
  camera.position.set(Math.sin(turn) * dist * 0.22, dist * 0.7, Math.cos(turn) * dist * 0.96);
  camera.lookAt(lookX, 0.12, lookZ);
  return null;
}

function NodeBody({
  graph,
  id,
  prevVis,
  vis,
  prevComp,
  comp,
  prevTag,
  tag,
  blend,
}: {
  graph: Graph;
  id: string;
  prevVis: NodeVis;
  vis: NodeVis;
  prevComp: number;
  comp: number;
  prevTag: string;
  tag: string;
  blend: number;
}) {
  const [x, z] = graph.pos[id];
  const focus = lerp(nodeFocus(prevVis), nodeFocus(vis), blend);
  const color = toneDown(mixHex(nodeColor(prevVis, prevComp), nodeColor(vis, comp), blend), focus);
  const scale = lerp(0.9, 1.07, focus);
  const shownTag = blend > 0.55 ? tag : prevTag;
  return (
    <group position={[x, 0, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.36 * scale, 24]} />
        <meshBasicMaterial color="#94a3b8" transparent opacity={0.16 + focus * 0.08} depthWrite={false} />
      </mesh>
      {focus > 0.72 ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.5 * scale, 0.58 * scale, 32]} />
          <meshBasicMaterial color={color} transparent opacity={(focus - 0.72) * 0.7} depthWrite={false} />
        </mesh>
      ) : null}
      <mesh geometry={nodeGeometry} position={[0, NODE_Y, 0]} scale={[0.46 * scale, 0.92 * scale, 0.46 * scale]}>
        <meshStandardMaterial
          color={color}
          roughness={lerp(0.55, 0.32, focus)}
          metalness={0.06}
          emissive={color}
          emissiveIntensity={0.02 + focus * 0.14}
        />
      </mesh>
      <NodeLabel
        text={id}
        sub={shownTag}
        position={[0, 0.86 + scale * 0.08, 0]}
        opacity={lerp(0.58, 1, focus)}
      />
    </group>
  );
}

export function GraphScene({
  graph,
  step,
  prev,
  blend,
}: {
  graph: Graph;
  step: Step;
  prev: Step;
  blend: number;
}) {
  return (
    <group>
      <hemisphereLight args={["#f8fafc", "#c5d0dc", 0.62]} />
      <directionalLight position={[5, 9, 6]} intensity={1.05} />
      <directionalLight position={[-6, 4, -3]} intensity={0.28} color="#e0e7ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[9.2, 64]} />
        <meshStandardMaterial color="#f8fafc" roughness={1} />
      </mesh>
      <gridHelper args={[14, 14, "#d5dee8", "#e7edf3"]} position={[0, 0, 0]} />
      <CameraRig graph={graph} step={step} prev={prev} blend={blend} />
      {graph.nodes.map((node) => (
        <NodeBody
          key={node.id}
          graph={graph}
          id={node.id}
          prevVis={prev.nodeVis[node.id] ?? "idle"}
          vis={step.nodeVis[node.id] ?? "idle"}
          prevComp={prev.comp[node.id] ?? 0}
          comp={step.comp[node.id] ?? 0}
          prevTag={prev.nodeTag[node.id] ?? ""}
          tag={step.nodeTag[node.id] ?? ""}
          blend={blend}
        />
      ))}
      {graph.edges.map((edge) => (
        <EdgeMesh
          key={edge.id}
          graph={graph}
          edge={edge}
          prevVis={prev.edgeVis[edge.id] ?? "idle"}
          vis={step.edgeVis[edge.id] ?? "idle"}
          blend={blend}
        />
      ))}
      {graph.directed
        ? graph.edges.map((edge) => (
            <ArrowHead
              key={`a-${edge.id}`}
              graph={graph}
              edge={edge}
              prevVis={prev.edgeVis[edge.id] ?? "idle"}
              vis={step.edgeVis[edge.id] ?? "idle"}
              blend={blend}
            />
          ))
        : null}
    </group>
  );
}
