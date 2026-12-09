import * as THREE from "three";
import { ARROW_GLB, NODE_GLB } from "./glb";

interface GltfAccessor {
  bufferView: number;
  componentType: number;
  count: number;
  type: string;
}

interface GltfJson {
  meshes: {
    primitives: {
      attributes: { POSITION: number; NORMAL?: number };
      indices: number;
    }[];
  }[];
  accessors: GltfAccessor[];
  bufferViews: { byteOffset?: number; byteLength: number }[];
}

/** 同步读 glTF，避免 Remotion 在首帧之前等待异步 Loader。 */
function geometryFromGlb(b64: string): THREE.BufferGeometry {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const view = new DataView(bytes.buffer);
  const jsonLen = view.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLen))) as GltfJson;
  const binHeader = 20 + jsonLen;
  const binLen = view.getUint32(binHeader, true);
  const binData = bytes.subarray(binHeader + 8, binHeader + 8 + binLen);
  const prim = json.meshes[0].primitives[0];
  const geom = new THREE.BufferGeometry();

  const take = (accessorIndex: number, itemSize: number, arrayType: "f32" | "u16") => {
    const acc = json.accessors[accessorIndex];
    const bufView = json.bufferViews[acc.bufferView];
    const start = bufView.byteOffset ?? 0;
    if (arrayType === "f32") {
      return new Float32Array(binData.buffer, binData.byteOffset + start, acc.count * itemSize);
    }
    return new Uint16Array(binData.buffer, binData.byteOffset + start, acc.count);
  };

  geom.setAttribute("position", new THREE.BufferAttribute(take(prim.attributes.POSITION, 3, "f32"), 3));
  if (prim.attributes.NORMAL !== undefined) {
    geom.setAttribute("normal", new THREE.BufferAttribute(take(prim.attributes.NORMAL, 3, "f32"), 3));
  }
  geom.setIndex(new THREE.BufferAttribute(take(prim.indices, 1, "u16"), 1));
  geom.computeBoundingSphere();
  return geom;
}

export const nodeGeometry = geometryFromGlb(NODE_GLB);
export const arrowGeometry = geometryFromGlb(ARROW_GLB);
