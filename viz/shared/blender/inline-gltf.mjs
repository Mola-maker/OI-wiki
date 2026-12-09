/**
 * Blender 4.2 exports GLTF_SEPARATE (json + .bin). The Remotion loader reads a
 * single glTF with a data-URI buffer, so fold each .bin into its .gltf and
 * delete the sidecar. Runtime still does not launch Blender.
 */
import {readFileSync, writeFileSync, unlinkSync, existsSync} from "node:fs";
import {dirname, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const dir = resolve(dirname(fileURLToPath(import.meta.url)), "../../public/assets");
for (const name of ["bar", "cell", "token"]) {
  const gltfPath = resolve(dir, `${name}.gltf`);
  const binPath = resolve(dir, `${name}.bin`);
  if (!existsSync(gltfPath) || !existsSync(binPath)) continue;
  const doc = JSON.parse(readFileSync(gltfPath, "utf8"));
  const bin = readFileSync(binPath);
  doc.buffers[0].uri = `data:application/octet-stream;base64,${bin.toString("base64")}`;
  doc.buffers[0].byteLength = bin.byteLength;
  writeFileSync(gltfPath, JSON.stringify(doc));
  unlinkSync(binPath);
  console.log(`inlined ${name}.gltf (${bin.byteLength} bytes)`);
}
