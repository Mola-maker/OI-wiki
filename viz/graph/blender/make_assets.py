"""Build graph-node primitives and export glTF.

Run (from anywhere):

  blender --background --python viz/graph/blender/make_assets.py -- viz/graph

The argument after ``--`` is the viz/graph directory. This script writes:

  blender/graph-primitives.blend
  public/models/node.glb
  public/models/arrow.glb

Remotion loads the glTF at runtime and does not invoke Blender.
"""

from __future__ import annotations

import base64
import json
import os
import sys

import bpy


def arg_root() -> str:
    argv = sys.argv
    if "--" in argv:
        return os.path.abspath(argv[argv.index("--") + 1])
    return os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for block in (
        bpy.data.meshes,
        bpy.data.materials,
        bpy.data.objects,
        bpy.data.cameras,
        bpy.data.lights,
    ):
        for item in list(block):
            block.remove(item)


def principled(name: str, color: tuple[float, float, float, float], rough: float, metal: float):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    return mat


def apply_modifiers(obj) -> None:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.select_set(False)


def export_selected(path: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )


def main() -> None:
    root = arg_root()
    clear_scene()

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=40, radius=1.0, depth=0.62, location=(0.0, 0.0, 0.0)
    )
    puck = bpy.context.active_object
    puck.name = "GraphNode"
    bevel = puck.modifiers.new("Bevel", "BEVEL")
    bevel.width = 0.08
    bevel.segments = 3
    apply_modifiers(puck)
    puck.data.materials.append(
        principled("NodeMat", (0.12, 0.45, 0.86, 1.0), 0.32, 0.12)
    )
    bpy.ops.object.shade_smooth()

    bpy.ops.mesh.primitive_cone_add(
        vertices=28, radius1=0.34, radius2=0.0, depth=0.7, location=(2.4, 0.0, 0.0)
    )
    arrow = bpy.context.active_object
    arrow.name = "EdgeArrow"
    arrow.rotation_euler = (0.0, 1.5707963, 0.0)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    arrow.data.materials.append(
        principled("ArrowMat", (0.85, 0.35, 0.12, 1.0), 0.4, 0.05)
    )

    blend_path = os.path.join(root, "blender", "graph-primitives.blend")
    os.makedirs(os.path.dirname(blend_path), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)

    bpy.ops.object.select_all(action="DESELECT")
    puck.select_set(True)
    bpy.context.view_layer.objects.active = puck
    export_selected(os.path.join(root, "public", "models", "node.glb"))

    bpy.ops.object.select_all(action="DESELECT")
    arrow.select_set(True)
    bpy.context.view_layer.objects.active = arrow
    export_selected(os.path.join(root, "public", "models", "arrow.glb"))
    write_embedded_ts(root)
    print("wrote", blend_path)


def write_embedded_ts(root: str) -> None:
    """Keep the runtime copy in sync. Remotion parses this synchronously."""
    node = open(os.path.join(root, "public", "models", "node.glb"), "rb").read()
    arrow = open(os.path.join(root, "public", "models", "arrow.glb"), "rb").read()
    text = (
        "// Generated from public/models/*.glb by blender/make_assets.py. Do not edit.\n"
        f"export const NODE_GLB = {json.dumps(base64.b64encode(node).decode())};\n"
        f"export const ARROW_GLB = {json.dumps(base64.b64encode(arrow).decode())};\n"
    )
    path = os.path.join(root, "src", "scene", "glb.ts")
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(text)
    print("wrote", path)


if __name__ == "__main__":
    main()
