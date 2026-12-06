import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ROLE_COLOR } from '../theme';
import type { Role } from '../types';
import type { DrawnEdge, DrawnNode } from './mix';
import { useLabelTexture } from './labels';

function useGltf(file: string): THREE.BufferGeometry | null {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
  useLayoutEffect(() => {
    let settled = false;
    const handle = delayRender(`gltf:${file}`);
    const finish = () => {
      if (settled) return;
      settled = true;
      continueRender(handle);
    };
    const loader = new GLTFLoader();
    loader.load(
      staticFile(file),
      (gltf) => {
        let found: THREE.BufferGeometry | null = null;
        gltf.scene.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (!found && mesh.isMesh) found = mesh.geometry;
        });
        if (found) setGeometry(found);
        finish();
      },
      undefined,
      () => finish(),
    );
    return finish;
  }, [file]);
  return geometry;
}

function Fit({
  distance,
  children,
}: {
  distance: number;
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    const yaw = Math.sin(frame / 120) * 0.28;
    camera.position.set(Math.sin(yaw) * distance * 0.42, distance * 0.16, Math.cos(yaw) * distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, distance, frame]);
  return (
    <group rotation={[0.42, 0, 0]}>
      {children}
    </group>
  );
}

function Token({
  node,
  cellGeometry,
  nodeGeometry,
}: {
  node: DrawnNode;
  cellGeometry: THREE.BufferGeometry | null;
  nodeGeometry: THREE.BufferGeometry | null;
}) {
  const frame = useCurrentFrame();
  const texture = useLabelTexture(node.label, node.sub);
  const role = (node.role ?? 'normal') as Role;
  const color = ROLE_COLOR[role];
  const pulse = role === 'focus' || role === 'new' ? 1 + Math.sin(frame / 5) * 0.045 : 1;
  const shape = node.shape ?? 'cell';
  const w = node.w ?? (shape === 'node' || shape === 'pin' ? 0.82 : 1.02);
  const h = node.h ?? (shape === 'bar' ? 0.48 : shape === 'pin' ? 0.62 : 0.7);
  const d = node.d ?? (shape === 'node' ? 0.82 : 0.46);
  const geometry = shape === 'node' ? nodeGeometry : shape === 'pin' ? null : cellGeometry;
  const wide = (node.sub?.length ?? 0) > 10 || node.label.length > 3;
  return (
    <group position={[node.x, node.y, node.z ?? 0]} scale={pulse}>
      {shape === 'pin' ? (
        <mesh position={[0, 0.05, 0]}>
          <coneGeometry args={[0.26, 0.55, 14]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.25}
            roughness={0.35}
            metalness={0.12}
            transparent
            opacity={node.opacity}
          />
        </mesh>
      ) : (
        <mesh
          geometry={geometry ?? undefined}
          scale={geometry ? [w, h, d] : undefined}
          castShadow
        >
          {geometry ? null : shape === 'node' ? (
            <sphereGeometry args={[0.4, 28, 18]} />
          ) : (
            <boxGeometry args={[w, h, d]} />
          )}
          <meshStandardMaterial
            color={color}
            emissive={role === 'focus' || role === 'accept' || role === 'result' ? color : '#000000'}
            emissiveIntensity={role === 'focus' ? 0.38 : 0.16}
            roughness={0.38}
            metalness={0.16}
            transparent
            opacity={node.opacity}
          />
        </mesh>
      )}
      <sprite position={[0, h / 2 + 0.42, 0.2]} scale={[wide ? 1.85 : 1.15, 0.62, 1]} renderOrder={2}>
        <spriteMaterial map={texture} transparent depthTest={false} opacity={node.opacity} />
      </sprite>
    </group>
  );
}

function ArrowMesh({
  a,
  b,
  color,
  opacity,
}: {
  a: DrawnNode;
  b: DrawnNode;
  color: string;
  opacity: number;
}) {
  const { quaternion, mid, shaft, tip } = useMemo(() => {
    const start = new THREE.Vector3(a.x, a.y, a.z ?? 0);
    const end = new THREE.Vector3(b.x, b.y, b.z ?? 0);
    const direction = end.clone().sub(start);
    const length = direction.length();
    if (length < 0.2) {
      return {
        quaternion: new THREE.Quaternion(),
        mid: start,
        shaft: 0,
        tip: end,
      };
    }
    const normal = direction.normalize();
    const gap = 0.5;
    const p0 = start.clone().add(normal.clone().multiplyScalar(gap));
    const p1 = end.clone().add(normal.clone().multiplyScalar(-gap));
    const shaftLength = Math.max(0.08, p0.distanceTo(p1) - 0.16);
    return {
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal),
      mid: p0.clone().add(p1).multiplyScalar(0.5),
      shaft: shaftLength,
      tip: p1,
    };
  }, [a.x, a.y, a.z, b.x, b.y, b.z]);
  if (shaft <= 0) return null;
  return (
    <group>
      <mesh position={mid} quaternion={quaternion}>
        <cylinderGeometry args={[0.035, 0.035, shaft, 8]} />
        <meshStandardMaterial color={color} transparent opacity={opacity} roughness={0.45} />
      </mesh>
      <mesh position={tip} quaternion={quaternion}>
        <coneGeometry args={[0.11, 0.24, 10]} />
        <meshStandardMaterial color={color} transparent opacity={opacity} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function Stage({
  width,
  height,
  nodes,
  edges,
}: {
  width: number;
  height: number;
  nodes: DrawnNode[];
  edges: DrawnEdge[];
}) {
  const cellGeometry = useGltf('models/cell.glb');
  const nodeGeometry = useGltf('models/node.glb');
  const byId = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);
  const bounds = useMemo(() => {
    if (nodes.length === 0) return { cx: 0, cy: 0, span: 6 };
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const node of nodes) {
      const hw = Math.abs(node.w ?? 1.1) / 2 + 0.4;
      const hh = Math.abs(node.h ?? 0.8) / 2 + 0.7;
      minX = Math.min(minX, node.x - hw);
      maxX = Math.max(maxX, node.x + hw);
      minY = Math.min(minY, node.y - hh);
      maxY = Math.max(maxY, node.y + hh);
    }
    const spanX = Math.max(2, maxX - minX);
    const spanY = Math.max(2, maxY - minY);
    const aspect = width / height;
    const fov = (38 * Math.PI) / 180;
    const tan = Math.tan(fov / 2);
    const distance = Math.max(spanY * 0.72 / tan, spanX * 0.62 / (tan * aspect), 7.5);
    return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, span: distance };
  }, [nodes, width, height]);

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov: 38, position: [0, 1, 12], near: 0.1, far: 400 }}
      gl={{ antialias: true, alpha: false }}
      style={{ backgroundColor: '#0b1220' }}
    >
      <color attach="background" args={['#0b1220']} />
      <ambientLight intensity={0.62} />
      <directionalLight position={[7, 12, 8]} intensity={1.25} />
      <directionalLight position={[-6, 3, -4]} intensity={0.4} />
      <Fit distance={bounds.span}>
        <group position={[-bounds.cx, -bounds.cy + bounds.span * 0.04, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -bounds.span * 0.22, 0]}>
            <circleGeometry args={[Math.max(6, bounds.span * 0.55), 48]} />
            <meshStandardMaterial color="#10192a" roughness={1} metalness={0} />
          </mesh>
          {edges.map((edge) => {
            const a = byId.get(edge.from);
            const b = byId.get(edge.to);
            if (!a || !b) return null;
            return (
              <ArrowMesh
                key={`${edge.from}->${edge.to}`}
                a={a}
                b={b}
                color={ROLE_COLOR[edge.role ?? 'normal']}
                opacity={Math.min(a.opacity, b.opacity, edge.opacity) * 0.95}
              />
            );
          })}
          {nodes.map((node) => (
            <Token
              key={node.id}
              node={node}
              cellGeometry={cellGeometry}
              nodeGeometry={nodeGeometry}
            />
          ))}
        </group>
      </Fit>
    </ThreeCanvas>
  );
}
