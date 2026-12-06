/**
 * Writes the glTF primitives that Three.js / Remotion load at runtime.
 * Dimensions match viz/shared/blender/create_primitives.py so a later
 * Blender export can replace these files without changing the player.
 *
 *   node viz/shared/blender/write-gltf.mjs
 */
import {mkdirSync, writeFileSync} from "node:fs";
import {dirname, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, "../../public/assets");

function meshGltf(name, positions, normals, indices) {
  const pos = new Float32Array(positions);
  const nor = new Float32Array(normals);
  const idx = new Uint16Array(indices);
  const parts = [pos.buffer, nor.buffer, idx.buffer].map((buf) => Buffer.from(buf));
  const bin = Buffer.concat(parts);
  let offset = 0;
  const views = parts.map((part) => {
    const view = {buffer: 0, byteOffset: offset, byteLength: part.byteLength};
    offset += part.byteLength;
    return view;
  });
  const gltf = {
    asset: {version: "2.0", generator: "oi-wiki-viz write-gltf.mjs"},
    scene: 0,
    scenes: [{nodes: [0]}],
    nodes: [{mesh: 0, name}],
    meshes: [
      {
        name,
        primitives: [
          {
            attributes: {POSITION: 0, NORMAL: 1},
            indices: 2,
            material: 0,
          },
        ],
      },
    ],
    materials: [
      {
        name: `${name}Mat`,
        pbrMetallicRoughness: {
          baseColorFactor: [0.45, 0.75, 0.95, 1],
          metallicFactor: 0.04,
          roughnessFactor: 0.42,
        },
      },
    ],
    buffers: [
      {
        byteLength: bin.byteLength,
        uri: `data:application/octet-stream;base64,${bin.toString("base64")}`,
      },
    ],
    bufferViews: views,
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: pos.length / 3,
        type: "VEC3",
        max: extent(pos, 1),
        min: extent(pos, -1),
      },
      {
        bufferView: 1,
        componentType: 5126,
        count: nor.length / 3,
        type: "VEC3",
      },
      {
        bufferView: 2,
        componentType: 5123,
        count: idx.length,
        type: "SCALAR",
      },
    ],
  };
  return JSON.stringify(gltf);
}

function extent(arr, sign) {
  const out = [sign < 0 ? Infinity : -Infinity, sign < 0 ? Infinity : -Infinity, sign < 0 ? Infinity : -Infinity];
  for (let i = 0; i < arr.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      out[k] = sign < 0 ? Math.min(out[k], arr[i + k]) : Math.max(out[k], arr[i + k]);
    }
  }
  return out;
}

function box(sx, sy, sz) {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const faces = [
    {n: [0, 0, 1], v: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]]},
    {n: [0, 0, -1], v: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]]},
    {n: [0, 1, 0], v: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]]},
    {n: [0, -1, 0], v: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]]},
    {n: [1, 0, 0], v: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]]},
    {n: [-1, 0, 0], v: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]]},
  ];
  const positions = [];
  const normals = [];
  const indices = [];
  for (const face of faces) {
    const base = positions.length / 3;
    for (const v of face.v) {
      positions.push(...v);
      normals.push(...face.n);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return {positions, normals, indices};
}

function octahedron(radius) {
  const verts = [
    [0, radius, 0],
    [radius, 0, 0],
    [0, 0, radius],
    [-radius, 0, 0],
    [0, 0, -radius],
    [0, -radius, 0],
  ];
  const faces = [
    [0, 1, 2],
    [0, 2, 3],
    [0, 3, 4],
    [0, 4, 1],
    [5, 2, 1],
    [5, 3, 2],
    [5, 4, 3],
    [5, 1, 4],
  ];
  const positions = [];
  const normals = [];
  const indices = [];
  for (const face of faces) {
    const tri = face.map((i) => verts[i]);
    const ax = tri[1][0] - tri[0][0];
    const ay = tri[1][1] - tri[0][1];
    const az = tri[1][2] - tri[0][2];
    const bx = tri[2][0] - tri[0][0];
    const by = tri[2][1] - tri[0][1];
    const bz = tri[2][2] - tri[0][2];
    let nx = ay * bz - az * by;
    let ny = az * bx - ax * bz;
    let nz = ax * by - ay * bx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;
    const base = positions.length / 3;
    for (const v of tri) {
      positions.push(...v);
      normals.push(nx, ny, nz);
    }
    indices.push(base, base + 1, base + 2);
  }
  return {positions, normals, indices};
}

mkdirSync(outDir, {recursive: true});
const bar = box(1, 1, 1);
const cell = box(1, 0.22, 1);
const token = octahedron(0.5);
writeFileSync(resolve(outDir, "bar.gltf"), meshGltf("Bar", bar.positions, bar.normals, bar.indices));
writeFileSync(resolve(outDir, "cell.gltf"), meshGltf("Cell", cell.positions, cell.normals, cell.indices));
writeFileSync(resolve(outDir, "token.gltf"), meshGltf("Token", token.positions, token.normals, token.indices));
console.log(`wrote glTF primitives to ${outDir}`);
