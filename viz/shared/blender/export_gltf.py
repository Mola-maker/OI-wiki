"""Export every mesh in an existing .blend to a glTF file.

    blender --background viz/shared/blender/primitives.blend \
        --python viz/shared/blender/export_gltf.py -- \
        --out viz/public/assets/primitives.gltf

Selection is the whole scene. Axis conversion is Y-up, which Three.js expects.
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
    parser.add_argument("--out", required=True)
    opts = parser.parse_args(argv)
    out = os.path.abspath(opts.out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    for obj in bpy.context.scene.objects:
        obj.select_set(obj.type == "MESH")
    bpy.ops.export_scene.gltf(
        filepath=out,
        export_format="GLTF_SEPARATE",
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )
    print(f"exported {out}")


if __name__ == "__main__":
    main()
