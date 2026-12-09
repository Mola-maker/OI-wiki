"""Author the cell and node meshes used by the data-structure player.

Run via blender/export.sh. The Three.js scene still renders if these files
are missing: Walkthrough falls back to box and sphere geometry.
"""

import bpy
import os
import sys


def argv_after_dd() -> list[str]:
    if "--" not in sys.argv:
        return []
    return sys.argv[sys.argv.index("--") + 1 :]


def reset() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def principled(name: str, rgba: tuple[float, float, float, float]) -> bpy.types.Material:
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    bsdf = material.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = 0.32
    bsdf.inputs["Metallic"].default_value = 0.18
    return material


def select_only(obj: bpy.types.Object) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def export_glb(obj: bpy.types.Object, path: str) -> None:
    saved = obj.location.copy()
    obj.location = (0.0, 0.0, 0.0)
    bpy.context.view_layer.update()
    select_only(obj)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )
    obj.location = saved


def main() -> None:
    extra = argv_after_dd()
    root = extra[0] if extra else os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    model_dir = os.path.join(root, "public", "models")
    os.makedirs(model_dir, exist_ok=True)
    blend_path = os.path.join(root, "blender", "ds-tokens.blend")

    reset()
    material = principled("Token", (0.30, 0.58, 0.95, 1.0))

    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    cell = bpy.context.active_object
    cell.name = "Cell"
    bevel = cell.modifiers.new("Bevel", "BEVEL")
    bevel.width = 0.08
    bevel.segments = 3
    select_only(cell)
    bpy.ops.object.modifier_apply(modifier="Bevel")
    cell.data.materials.append(material)

    bpy.ops.mesh.primitive_uv_sphere_add(
        radius=0.5, segments=48, ring_count=24, location=(2.4, 0, 0)
    )
    node = bpy.context.active_object
    node.name = "Node"
    select_only(node)
    bpy.ops.object.shade_smooth()
    node.data.materials.append(material)

    export_glb(cell, os.path.join(model_dir, "cell.glb"))
    export_glb(node, os.path.join(model_dir, "node.glb"))
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print("wrote", blend_path)


if __name__ == "__main__":
    main()
