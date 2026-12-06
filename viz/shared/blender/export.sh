#!/usr/bin/env bash
# Regenerate .blend sources and glTF. Safe to run when Blender is absent:
# the checked-in glTF (from write-gltf.mjs) keeps Remotion working.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

BLENDER_BIN="${BLENDER:-}"
if [[ -z "$BLENDER_BIN" ]]; then
  if command -v blender >/dev/null 2>&1; then
    BLENDER_BIN="$(command -v blender)"
  fi
fi

if [[ -z "$BLENDER_BIN" ]]; then
  echo "Blender CLI was not found. Runtime assets stay at public/assets/*.gltf."
  echo "Install Blender, or set BLENDER=/path/to/blender, then rerun: yarn blender"
  echo "Exact command once Blender is available:"
  echo "  blender --background --python shared/blender/create_primitives.py -- --blend shared/blender/primitives.blend --out-dir public/assets"
  echo "  blender --background --python basic/blender/array_stage.py -- --blend basic/blender/array-stage.blend"
  echo "  blender --background --python search/blender/grid_stage.py -- --blend search/blender/grid-stage.blend"
  exit 0
fi

"$BLENDER_BIN" --background --python shared/blender/create_primitives.py -- \
  --blend shared/blender/primitives.blend \
  --out-dir public/assets
"$BLENDER_BIN" --background --python basic/blender/array_stage.py -- \
  --blend basic/blender/array-stage.blend
"$BLENDER_BIN" --background --python search/blender/grid_stage.py -- \
  --blend search/blender/grid-stage.blend
node shared/blender/inline-gltf.mjs
echo "Blender export finished."
