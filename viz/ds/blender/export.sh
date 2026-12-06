#!/usr/bin/env bash
# Rebuild viz/ds/blender/ds-tokens.blend and the glTF files Three.js loads.
# Runtime preview does not need Blender; this script is only for re-authoring.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if ! command -v blender >/dev/null 2>&1; then
  echo "blender is not on PATH." >&2
  echo "Install it, then run:" >&2
  echo "  blender --background --python \"$ROOT/blender/author_tokens.py\" -- \"$ROOT\"" >&2
  exit 1
fi
blender --background --python "$ROOT/blender/author_tokens.py" -- "$ROOT"
