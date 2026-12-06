"""Create the shared bar / cell / token meshes and export glTF.

Run (no display required):

    blender --background --python viz/shared/blender/create_primitives.py -- \
        --blend viz/shared/blender/primitives.blend \
        --out-dir viz/public/assets

The meshes match viz/shared/blender/write-gltf.mjs:

- Bar: cube, 1 x 1 x 1, centered at the origin (Blender Z-up; glTF export converts to Y-up)
- Cell: tile, 1 x 1 x 0.22 before axis conversion, so the glTF box is flat on Y
- Token: octahedron, bounding radius 0.5

Remotion loads the glTF files and does not invoke Blender.
"""

from __future__ import annotations

import argparse
import os
import sys

import bpy


def args_after_double_dash() -> argparse.Namespace:
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    parser = argparse.ArgumentParser()
    parser.add_argument("--blend", default=os.environ.get("VIZ_BLEND", "viz/shared/blender/primitives.blend"))
    parser.add_argument("--out-dir", default=os.environ.get("VIZ_OUT", "viz/public/assets"))
    return parser.parse_args(argv)


def reset() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def shade(obj: bpy.types.Object) -> None:
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_smooth()


def add_cube(name: str, scale: tuple[float, float, float]) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.0))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    shade(obj)
    return obj


def add_octahedron(name: str, radius: float) -> bpy.types.Object:
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=radius, location=(0.0, 0.0, 0.0))
    obj = bpy.context.active_object
    obj.name = name
    # 1 subdivision of an icosphere is not an octahedron. Build an octahedron from a cone pair
    # by using the bmesh API if available; primitive_ico_sphere subdivisions=0 is an octahedron
    # in some versions and a tetrahedron-like mesh in others. Replace with explicit coords.
    mesh = obj.data
    verts = [
        (0.0, 0.0, radius),
        (radius, 0.0, 0.0),
        (0.0, radius, 0.0),
        (-radius, 0.0, 0.0),
        (0.0, -radius, 0.0),
        (0.0, 0.0, -radius),
    ]
    faces = [
        (0, 1, 2),
        (0, 2, 3),
        (0, 3, 4),
        (0, 4, 1),
        (5, 2, 1),
        (5, 3, 2),
        (5, 4, 3),
        (5, 1, 4),
    ]
    mesh.clear_geometry()
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    shade(obj)
    return obj


def export_one(obj: bpy.types.Object, path: str) -> None:
    for other in bpy.context.scene.objects:
        other.select_set(other == obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLTF_SEPARATE",
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )


def main() -> None:
    opts = args_after_double_dash()
    reset()
    bar = add_cube("Bar", (1.0, 1.0, 1.0))
    cell = add_cube("Cell", (1.0, 1.0, 0.22))
    token = add_octahedron("Token", 0.5)

    blend_path = os.path.abspath(opts.blend)
    os.makedirs(os.path.dirname(blend_path), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)

    out_dir = os.path.abspath(opts.out_dir)
    os.makedirs(out_dir, exist_ok=True)
    export_one(bar, os.path.join(out_dir, "bar.gltf"))
    export_one(cell, os.path.join(out_dir, "cell.gltf"))
    export_one(token, os.path.join(out_dir, "token.gltf"))
    print(f"saved {blend_path}")
    print(f"exported glTF into {out_dir}")


if __name__ == "__main__":
    main()
