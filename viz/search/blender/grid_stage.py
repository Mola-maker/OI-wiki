"""Search stage: a 4x4 grid of Cell tiles, saved as a .blend source.

Three.js places public/assets/cell.gltf on the same 1.2 spacing. Walls in a
particular maze are a Remotion concern; this blend only freezes the stage.

    blender --background --python viz/search/blender/grid_stage.py -- \
        --blend viz/search/blender/grid-stage.blend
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
    parser.add_argument("--blend", default="viz/search/blender/grid-stage.blend")
    opts = parser.parse_args(argv)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    pitch = 1.2
    n = 4
    origin = -((n - 1) * pitch) / 2.0
    for r in range(n):
        for c in range(n):
            bpy.ops.mesh.primitive_cube_add(
                size=1.0,
                location=(origin + c * pitch, origin + (n - 1 - r) * pitch, 0.11),
            )
            cell = bpy.context.active_object
            cell.name = f"Cell.{r}.{c}"
            cell.scale = (0.92, 0.92, 0.22)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    path = os.path.abspath(opts.blend)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=path)
    print(f"saved {path}")


if __name__ == "__main__":
    main()
