#!/usr/bin/env bash
# Export viz/graph/public/models/*.glb and refresh graph-primitives.blend.
# Runtime playback does not call Blender; it only reads the glTF.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if ! command -v blender >/dev/null 2>&1; then
  echo "blender CLI not found. Install Blender, then re-run:" >&2
  echo "  blender --background --python \"$ROOT/blender/make_assets.py\" -- \"$ROOT\"" >&2
  exit 1
fi
blender --background --python "$ROOT/blender/make_assets.py" -- "$ROOT"
