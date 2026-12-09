# 搜索舞台

`grid_stage.py` 用 Blender 摆 4×4 的格子，间距 1.2，存成 `grid-stage.blend`。

迷宫里哪些格子是墙，由 Remotion 轨迹决定。运行时用的是 `viz/public/assets/cell.gltf`。

```bash
blender --background --python viz/search/blender/grid_stage.py -- \
  --blend viz/search/blender/grid-stage.blend
```
