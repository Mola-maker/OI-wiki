"""没有上司的舞会那棵树，坐标与 src/algorithms/tree.ts 的 PARTY_POS 一致。

运行时的 Remotion 画面不读取这里导出的模型，Three.js 按同一组坐标自己画。
本脚本只在安装了 Blender 时用来生成 .blend 和 glTF：

blender --background --python viz/dp/blender/party_tree.py -- \
  --blend viz/dp/blender/party-tree.blend \
  --gltf viz/dp/blender/party-tree.glb
"""

import sys

import bpy
from mathutils import Vector

PARTY = {
    1: (0.0, 2.2, 0.0),
    2: (-1.8, 0.4, 0.2),
    3: (1.8, 0.4, -0.2),
    4: (-2.6, -1.5, 0.5),
    5: (-0.9, -1.5, -0.3),
    6: (1.8, -1.5, 0.2),
}
HAPPY = {1: 10, 2: 1, 3: 8, 4: 4, 5: 5, 6: 2}
EDGES = [(1, 2), (1, 3), (2, 4), (2, 5), (3, 6)]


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


def sphere(name: str, location: tuple[float, float, float], color: tuple[float, float, float, float]) -> None:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.22, location=location, segments=24, ring_count=12)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(material(name + "_mat", color))


def edge(name: str, start: tuple[float, float, float], end: tuple[float, float, float]) -> None:
    a = Vector(start)
    b = Vector(end)
    diff = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=diff.length, location=(a + b) / 2)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = diff.normalized().to_track_quat("Z", "Y")
    obj.data.materials.append(material(name + "_mat", (0.58, 0.64, 0.72, 1.0)))


def main() -> None:
    blend = argument("--blend", "viz/dp/blender/party-tree.blend")
    gltf = argument("--gltf", "viz/dp/blender/party-tree.glb")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for node, location in PARTY.items():
        sphere(f"staff_{node}_a{HAPPY[node]}", location, (0.15, 0.39, 0.92, 1.0))
    for index, (parent, child) in enumerate(EDGES):
        edge(f"boss_{index}", PARTY[parent], PARTY[child])
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    bpy.ops.export_scene.gltf(filepath=gltf, export_format="GLB")


if __name__ == "__main__":
    main()
