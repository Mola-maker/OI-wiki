import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { GEdge, Graph, Step } from "../types";
import { EDGE_COLOR, nodeColor } from "../theme";
import { useLabelTexture } from "./labels";
import { arrowGeometry, nodeGeometry } from "./meshes";

const NODE_Y = 0.3;

function NodeLabel({
  text,
  sub,
  position,
}: {
  text: string;
  sub: string;
  position: [number, number, number];
}) {
  const map = useLabelTexture(text, sub);
  return (
    <sprite position={position} scale={sub ? [1.15, 0.58, 1] : [0.86, 0.43, 1]}>
      <spriteMaterial map={map} transparent depthWrite={false} />
    </sprite>
  );
}

function hasOpposite(graph: Graph, e: GEdge): boolean {
  return graph.edges.some((o) => o.id !== e.id && o.u === e.v && o.v === e.u);
}

function EdgeMesh({
  graph,
  edge,
  step,
  directed,
}: {
  graph: Graph;
  edge: GEdge;
  step: Step;
  directed: boolean;
}) {
  const vis = step.edgeVis[edge.id] ?? "idle";
  if (vis === "hidden") return null;
  const [x1, z1] = graph.pos[edge.u];
  const [x2, z2] = graph.pos[edge.v];
  const start = new THREE.Vector3(x1, NODE_Y, z1);
  const end = new THREE.Vector3(x2, NODE_Y, z2);
  const dir = end.clone().sub(start);
  const len = dir.length();
  if (len < 1e-4) return null;
  const n = dir.clone().normalize();
  if (graph.directed && hasOpposite(graph, edge)) {
    const side = new THREE.Vector3(-n.z, 0, n.x).multiplyScalar(0.12);
    start.add(side);
    end.add(side);
  }
  const trimStart = 0.5;
  const trimEnd = directed ? 0.72 : 0.5;
  const a = start.clone().add(n.clone().multiplyScalar(trimStart));
  const b = end.clone().add(n.clone().multiplyScalar(-trimEnd));
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const span = a.distanceTo(b);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
  return (
    <mesh position={mid} quaternion={quat} scale={[0.045, Math.max(span, 0.05), 0.045]}>
      <cylinderGeometry args={[1, 1, 1, 10]} />
      <meshStandardMaterial color={EDGE_COLOR[vis]} roughness={0.45} />
    </mesh>
  );
}

function ArrowHead({ graph, edge, step }: { graph: Graph; edge: GEdge; step: Step }) {
  const vis = step.edgeVis[edge.id] ?? "idle";
  if (vis === "hidden") return null;
  const [x1, z1] = graph.pos[edge.u];
  const [x2, z2] = graph.pos[edge.v];
  const start = new THREE.Vector3(x1, NODE_Y, z1);
  const end = new THREE.Vector3(x2, NODE_Y, z2);
  const dir = end.clone().sub(start);
  if (dir.length() < 1e-4) return null;
  const n = dir.normalize();
  if (hasOpposite(graph, edge)) {
    end.add(new THREE.Vector3(-n.z, 0, n.x).multiplyScalar(0.12));
  }
  const tip = end.clone().add(n.clone().multiplyScalar(-0.62));
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), n);
  return (
    <mesh geometry={arrowGeometry} position={tip} quaternion={quat} scale={0.55}>
      <meshStandardMaterial color={EDGE_COLOR[vis]} roughness={0.4} />
    </mesh>
  );
}

export function GraphScene({ graph, step }: { graph: Graph; step: Step }) {
  const frame = useCurrentFrame();
  const yaw = Math.sin(frame / 38) * 0.38;

  return (
    <group>
      <ambientLight intensity={0.72} />
      <directionalLight position={[6, 11, 5]} intensity={1.15} />
      <directionalLight position={[-5, 4, -3]} intensity={0.35} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[8.2, 64]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <gridHelper args={[12, 12, "#cbd5e1", "#e2e8f0"]} position={[0, 0, 0]} />
      <group rotation={[0, yaw, 0]}>
        {graph.nodes.map((node) => {
          const [x, z] = graph.pos[node.id];
          const vis = step.nodeVis[node.id] ?? "idle";
          const color = nodeColor(vis, step.comp[node.id] ?? 0);
          return (
            <group key={node.id}>
              <mesh geometry={nodeGeometry} position={[x, NODE_Y, z]} scale={[0.48, 0.95, 0.48]}>
                <meshStandardMaterial
                  color={color}
                  roughness={0.35}
                  metalness={0.08}
                  emissive={color}
                  emissiveIntensity={0.1}
                />
              </mesh>
              <NodeLabel text={node.id} sub={step.nodeTag[node.id] ?? ""} position={[x, 0.92, z]} />
            </group>
          );
        })}
        {graph.edges.map((edge) => (
          <EdgeMesh key={edge.id} graph={graph} edge={edge} step={step} directed={graph.directed} />
        ))}
        {graph.directed
          ? graph.edges.map((edge) => <ArrowHead key={`a-${edge.id}`} graph={graph} edge={edge} step={step} />)
          : null}
      </group>
    </group>
  );
}
