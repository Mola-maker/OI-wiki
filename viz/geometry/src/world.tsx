import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import * as THREE from "three";

const mat = (color: string, opacity = 1) => (
  <meshStandardMaterial
    color={color}
    roughness={0.4}
    metalness={0.05}
    transparent={opacity < 0.999}
    opacity={opacity}
  />
);

export const Dot: React.FC<{ x: number; y: number; color: string; r?: number; opacity?: number }> = ({
  x,
  y,
  color,
  r = 0.12,
  opacity = 1,
}) => (
  <mesh position={[x, y, 0.2]}>
    <sphereGeometry args={[r, 28, 28]} />
    {mat(color, opacity)}
  </mesh>
);

export const Rod: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  r?: number;
  opacity?: number;
}> = ({ x1, y1, x2, y2, color, r = 0.035, opacity = 1 }) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return null;
  return (
    <mesh position={[(x1 + x2) / 2, (y1 + y2) / 2, 0]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}>
      <cylinderGeometry args={[r, r, len, 12]} />
      {mat(color, opacity)}
    </mesh>
  );
};

export const Ring: React.FC<{ x: number; y: number; radius: number; color: string }> = ({ x, y, radius, color }) => {
  if (radius < 0.02) return null;
  return (
    <mesh position={[x, y, 0.05]}>
      <ringGeometry args={[Math.max(0.01, radius - 0.03), radius + 0.02, 80]} />
      <meshBasicMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const Fill: React.FC<{ pts: { x: number; y: number }[]; color: string; opacity?: number }> = ({
  pts,
  color,
  opacity = 0.28,
}) => {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    if (pts.length) {
      shape.moveTo(pts[0].x, pts[0].y);
      for (const p of pts.slice(1)) shape.lineTo(p.x, p.y);
      shape.closePath();
    }
    return new THREE.ShapeGeometry(shape);
  }, [pts]);
  if (pts.length < 3) return null;
  return (
    <mesh geometry={geometry} position={[0, 0, -0.2]}>
      <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} />
    </mesh>
  );
};

export function fit(pts: { x: number; y: number }[], w = 860, h = 460, fill = 0.8) {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    zoom: fill * Math.min(w / spanX, h / spanY),
  };
}

export const Stage2D: React.FC<{
  cx: number;
  cy: number;
  zoom: number;
  children: React.ReactNode;
}> = ({ cx, cy, zoom, children }) => (
  <div style={{ width: 860, height: 460, borderRadius: 16, overflow: "hidden", background: "#171d26" }}>
    <ThreeCanvas width={860} height={460} orthographic camera={{ zoom, position: [0, 0, 30], near: 0.1, far: 80 }}>
      <ambientLight intensity={0.48} />
      <hemisphereLight args={["#d7e6f6", "#2a2118", 0.42]} />
      <directionalLight position={[8, 14, 12]} intensity={0.72} />
      <group position={[-cx, -cy, 0]}>{children}</group>
    </ThreeCanvas>
  </div>
);

const Aim: React.FC = () => {
  const camera = useThree((s) => s.camera);
  camera.lookAt(0, 0, 0);
  return null;
};

export const Arrow: React.FC<{ dir: [number, number, number]; len: number; color: string }> = ({ dir, len, color }) => {
  const q = useMemo(() => {
    const d = new THREE.Vector3(...dir).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  }, [dir, len]);
  return (
    <group quaternion={q}>
      <mesh position={[0, len * 0.38, 0]}>
        <cylinderGeometry args={[0.035, 0.035, len * 0.76, 12]} />
        {mat(color)}
      </mesh>
      <mesh position={[0, len * 0.86, 0]}>
        <coneGeometry args={[0.1, len * 0.24, 16]} />
        {mat(color)}
      </mesh>
    </group>
  );
};

export const Stage3D: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ width: 860, height: 460, borderRadius: 16, overflow: "hidden", background: "#171d26" }}>
    <ThreeCanvas width={860} height={460} camera={{ fov: 42, position: [3.6, -2.2, 2.1], near: 0.1, far: 40 }}>
      <Aim />
      <ambientLight intensity={0.42} />
      <hemisphereLight args={["#e4eef8", "#2a2118", 0.38]} />
      <directionalLight position={[5, 7, 4]} intensity={0.95} />
      <directionalLight position={[-4, 2, -3]} intensity={0.28} />
      {children}
    </ThreeCanvas>
  </div>
);
