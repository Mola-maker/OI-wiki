import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { continueRender, delayRender, staticFile } from 'remotion';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BG, HOT_ROLES, ROLE_COLOR } from '../theme';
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

function Fit({ distance, children }: { distance: number; children: ReactNode }) {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    camera.position.set(distance * 0.14, distance * 0.2, distance);
    camera.lookAt(0, -0.15, 0);
    camera.updateProjectionMatrix();
  }, [camera, distance]);
  return <group rotation={[0.28, 0, 0]}>{children}</group>;
}

function Token({
  node,
  quiet,
  cellGeometry,
  nodeGeometry,
}: {
  node: DrawnNode;
  quiet: boolean;
  cellGeometry: THREE.BufferGeometry | null;
  nodeGeometry: THREE.BufferGeometry | null;
}) {
  const texture = useLabelTexture(node.label, node.sub);
  const role = (node.role ?? 'normal') as Role;
  const base = ROLE_COLOR[role];
  const color = quiet ? '#7d91ad' : base;
  const shape = node.shape ?? 'cell';
  const w = node.w ?? (shape === 'node' || shape === 'pin' ? 0.78 : 1.0);
  const h = node.h ?? (shape === 'bar' ? 0.46 : shape === 'pin' ? 0.58 : 0.66);
  const d = node.d ?? (shape === 'node' ? 0.78 : 0.42);
  const geometry = shape === 'node' ? nodeGeometry : shape === 'pin' ? null : cellGeometry;
  const wide = (node.sub?.length ?? 0) > 8 || node.label.length > 3;
  const glow = role === 'focus' || role === 'new' ? 0.34 : role === 'accept' || role === 'result' ? 0.2 : 0.06;
  const opacity = node.opacity * (quiet ? 0.9 : 1);
  return (
    <group position={[node.x, node.y, node.z ?? 0]}>
      {shape === 'pin' ? (
        <mesh position={[0, 0.02, 0]}>
          <coneGeometry args={[0.22, 0.48, 16]} />
          <meshStandardMaterial
            color={color}
            emissive={quiet ? '#000000' : color}
            emissiveIntensity={quiet ? 0 : 0.18}
            roughness={quiet ? 0.58 : 0.42}
            metalness={0.06}
            transparent
            opacity={opacity}
          />
        </mesh>
      ) : (
        <mesh geometry={geometry ?? undefined} scale={geometry ? [w, h, d] : undefined}>
          {geometry ? null : shape === 'node' ? (
            <sphereGeometry args={[0.38, 32, 20]} />
          ) : (
            <boxGeometry args={[w, h, d]} />
          )}
          <meshStandardMaterial
            color={color}
            emissive={quiet ? '#000000' : color}
            emissiveIntensity={quiet ? 0 : glow}
            roughness={quiet ? 0.58 : 0.38}
            metalness={0.06}
            transparent
            opacity={opacity}
          />
        </mesh>
      )}
      <sprite
        position={[0, h / 2 + 0.34, 0.15]}
        scale={[wide ? 1.55 : 0.92, wide ? 0.52 : 0.4, 1]}
        renderOrder={2}
      >
        <spriteMaterial map={texture} transparent depthTest={false} opacity={opacity} />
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
      return { quaternion: new THREE.Quaternion(), mid: start, shaft: 0, tip: end };
    }
    const normal = direction.normalize();
    const pad = (node: DrawnNode) => {
      const shape = node.shape ?? 'cell';
      if (shape === 'bar') return Math.min(0.55, (node.w ?? 1) * 0.45);
      return shape === 'node' || shape === 'pin' ? 0.46 : 0.5;
    };
    const p0 = start.clone().add(normal.clone().multiplyScalar(pad(a)));
    const p1 = end.clone().add(normal.clone().multiplyScalar(-pad(b)));
    const shaftLength = Math.max(0.05, p0.distanceTo(p1) - 0.18);
    return {
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal),
      mid: p0.clone().add(p1).multiplyScalar(0.5),
      shaft: shaftLength,
      tip: p1,
    };
  }, [a, b]);
  if (shaft <= 0) return null;
  return (
    <group>
      <mesh position={mid} quaternion={quaternion}>
        <cylinderGeometry args={[0.028, 0.028, shaft, 8]} />
        <meshStandardMaterial color={color} transparent opacity={opacity} roughness={0.5} metalness={0.04} />
      </mesh>
      <mesh position={tip} quaternion={quaternion}>
        <coneGeometry args={[0.09, 0.2, 12]} />
        <meshStandardMaterial color={color} transparent opacity={opacity} roughness={0.45} metalness={0.04} />
      </mesh>
    </group>
  );
}

function isHot(role: Role | undefined): boolean {
  return HOT_ROLES.has(role ?? 'normal');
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
  const emphasize = nodes.some((node) => isHot(node.role));
  const bounds = useMemo(() => {
    if (nodes.length === 0) return { cx: 0, cy: 0, spanX: 4, spanY: 3, distance: 8 };
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const node of nodes) {
      const hw = Math.abs(node.w ?? 1.05) / 2 + 0.35;
      const hh = Math.abs(node.h ?? 0.75) / 2 + 0.55;
      minX = Math.min(minX, node.x - hw);
      maxX = Math.max(maxX, node.x + hw);
      minY = Math.min(minY, node.y - hh);
      maxY = Math.max(maxY, node.y + hh);
    }
    const spanX = Math.max(2.4, maxX - minX);
    const spanY = Math.max(2.2, maxY - minY);
    const aspect = width / height;
    const fov = (36 * Math.PI) / 180;
    const tan = Math.tan(fov / 2);
    const distance = Math.max(spanY * 0.78 / tan, spanX * 0.7 / (tan * aspect), 8) * 1.06;
    return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, spanX, spanY, distance };
  }, [nodes, width, height]);

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov: 36, position: [0, 1.2, 12], near: 0.1, far: 500 }}
      gl={{ antialias: true, alpha: false }}
      style={{ backgroundColor: BG }}
    >
      <color attach="background" args={[BG]} />
      <hemisphereLight args={['#e7eefc', '#1c140e', 0.42]} />
      <ambientLight intensity={0.22} />
      <directionalLight position={[9, 14, 8]} intensity={1.45} color="#fff4e4" />
      <directionalLight position={[-8, 5, 3]} intensity={0.38} color="#b9ccff" />
      <directionalLight position={[0, 3, -12]} intensity={0.28} color="#ffffff" />
      <Fit distance={bounds.distance}>
        <group position={[-bounds.cx, -bounds.cy + 0.22, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -bounds.spanY * 0.5 - 1.15, 0]}>
            <circleGeometry args={[Math.max(bounds.spanX, bounds.spanY) * 0.28, 64]} />
            <meshStandardMaterial color="#182233" roughness={1} metalness={0} transparent opacity={0.55} />
          </mesh>
          {edges.map((edge) => {
            const a = byId.get(edge.from);
            const b = byId.get(edge.to);
            if (!a || !b) return null;
            const hot = isHot(a.role) || isHot(b.role) || isHot(edge.role);
            const quiet = emphasize && !hot;
            const painted = edge.role && edge.role !== 'normal' ? edge.role : hot ? 'focus' : 'normal';
            return (
              <ArrowMesh
                key={`${edge.from}->${edge.to}`}
                a={a}
                b={b}
                color={quiet ? '#6a7d96' : ROLE_COLOR[painted]}
                opacity={Math.min(a.opacity, b.opacity, edge.opacity) * (quiet ? 0.62 : 0.95)}
              />
            );
          })}
          {nodes.map((node) => (
            <Token
              key={node.id}
              node={node}
              quiet={emphasize && !isHot(node.role)}
              cellGeometry={cellGeometry}
              nodeGeometry={nodeGeometry}
            />
          ))}
        </group>
      </Fit>
    </ThreeCanvas>
  );
}
