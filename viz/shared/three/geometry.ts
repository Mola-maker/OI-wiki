import * as THREE from "three";
import barGltf from "../../public/assets/bar.gltf";
import cellGltf from "../../public/assets/cell.gltf";
import tokenGltf from "../../public/assets/token.gltf";

interface GltfAccessor {
  bufferView: number;
  byteOffset?: number;
  componentType: number;
  count: number;
  type: string;
}

interface GltfJson {
  buffers: {uri: string}[];
  bufferViews: {byteOffset?: number; byteLength: number}[];
  accessors: GltfAccessor[];
  meshes: {
    primitives: {
      attributes: {POSITION: number; NORMAL?: number};
      indices?: number;
    }[];
  }[];
}

function decodeDataUri(uri: string): Uint8Array {
  const comma = uri.indexOf(",");
  const binary = atob(uri.slice(comma + 1));
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function viewBytes(bin: Uint8Array, doc: GltfJson, accessorIndex: number): Uint8Array {
  const accessor = doc.accessors[accessorIndex];
  const view = doc.bufferViews[accessor.bufferView];
  const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  return bin.subarray(start, start + view.byteLength);
}

function geometryFrom(doc: GltfJson): THREE.BufferGeometry {
  const bin = decodeDataUri(doc.buffers[0].uri);
  const prim = doc.meshes[0].primitives[0];
  const geo = new THREE.BufferGeometry();
  const posAcc = doc.accessors[prim.attributes.POSITION];
  const posRaw = viewBytes(bin, doc, prim.attributes.POSITION);
  const positions = new Float32Array(posRaw.buffer, posRaw.byteOffset, posAcc.count * 3).slice();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  if (prim.attributes.NORMAL !== undefined) {
    const norAcc = doc.accessors[prim.attributes.NORMAL];
    const norRaw = viewBytes(bin, doc, prim.attributes.NORMAL);
    const normals = new Float32Array(norRaw.buffer, norRaw.byteOffset, norAcc.count * 3).slice();
    geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  } else {
    geo.computeVertexNormals();
  }
  if (prim.indices !== undefined) {
    const idxAcc = doc.accessors[prim.indices];
    const idxRaw = viewBytes(bin, doc, prim.indices);
    const indices =
      idxAcc.componentType === 5125
        ? Uint32Array.from(new Uint32Array(idxRaw.buffer, idxRaw.byteOffset, idxAcc.count))
        : Uint16Array.from(new Uint16Array(idxRaw.buffer, idxRaw.byteOffset, idxAcc.count));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
  }
  return geo;
}

export const barGeometry = geometryFrom(barGltf as GltfJson);
export const cellGeometry = geometryFrom(cellGltf as GltfJson);
export const tokenGeometry = geometryFrom(tokenGltf as GltfJson);
