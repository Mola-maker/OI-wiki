"""换根 DP 示例树，坐标与 src/algorithms/tree.ts 的 REROOT_POS 一致。

blender --background --python viz/dp/blender/reroot_tree.py -- \
  --blend viz/dp/blender/reroot-tree.blend \
  --gltf viz/dp/blender/reroot-tree.glb
"""

import sys

import bpy
from mathutils import Vector

POS = {
    1: (0.0, 1.7, 0.0),
    2: (-1.6, 0.0, 0.25),
    3: (1.6, 0.0, -0.2),
    4: (-2.5, -1.7, 0.15),
}
EDGES = [(1, 2), (1, 3), (2, 4)]


def argument(name: str, default: str) -> str:
    if "--" not in sys.argv or name not in sys.argv:
        return default
    return sys.argv[sys.argv.index(name) + 1]


def material(name: str, color: tuple[float, float, float, float]) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get("Principled BSDF")
    if node is not None:
        node.inputs["Base Color"].default_value = color
    return mat


def main() -> None:
    blend = argument("--blend", "viz/dp/blender/reroot-tree.blend")
    gltf = argument("--gltf", "viz/dp/blender/reroot-tree.glb")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for node, location in POS.items():
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.22, location=location, segments=24, ring_count=12)
        obj = bpy.context.active_object
        obj.name = f"node_{node}"
        obj.data.materials.append(material(obj.name + "_mat", (0.05, 0.59, 0.41, 1.0)))
    for index, (parent, child) in enumerate(EDGES):
        a = Vector(POS[parent])
        b = Vector(POS[child])
        diff = b - a
        bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=diff.length, location=(a + b) / 2)
        obj = bpy.context.active_object
        obj.name = f"edge_{index}"
        obj.rotation_mode = "QUATERNION"
        obj.rotation_quaternion = diff.normalized().to_track_quat("Z", "Y")
        obj.data.materials.append(material(obj.name + "_mat", (0.58, 0.64, 0.72, 1.0)))
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    bpy.ops.export_scene.gltf(filepath=gltf, export_format="GLB")


if __name__ == "__main__":
    main()
