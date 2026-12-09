"""Sorting stage: eight Bar meshes on a floor, saved as a .blend source.

The Remotion scene rebuilds this layout in Three.js from public/assets/bar.gltf
(one mesh, instanced and scaled). This file is the Blender-side source of that
stage, not a runtime dependency.

    blender --background --python viz/basic/blender/array_stage.py -- \
        --blend viz/basic/blender/array-stage.blend
"""

from __future__ import annotations

import argparse
import os
import sys

import bpy


def main() -> None:
    argv = sys.argv
    argv = argv[argv.index("--") + 1 :] if "--" in argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--blend", default="viz/basic/blender/array-stage.blend")
    opts = parser.parse_args(argv)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.mesh.primitive_plane_add(size=14, location=(0.0, 0.0, 0.0))
    floor = bpy.context.active_object
    floor.name = "Floor"

    gap = 1.15
    count = 8
    origin = -((count - 1) * gap) / 2.0
    for i in range(count):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(origin + i * gap, 0.0, 0.55))
        bar = bpy.context.active_object
        bar.name = f"Bar.{i:02d}"
        bar.scale = (0.72, 0.72, 0.4 + (i % 5) * 0.35)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    path = os.path.abspath(opts.blend)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=path)
    print(f"saved {path}")


if __name__ == "__main__":
    main()
