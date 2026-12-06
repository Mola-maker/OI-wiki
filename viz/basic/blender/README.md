# 基础算法舞台

`array_stage.py` 用 Blender 摆八根柱子，存成 `array-stage.blend`。

Remotion 不加载整座舞台，而是把 `viz/public/assets/bar.gltf` 按轨迹里的数值逐根缩放。两边的间距都是 1.15 左右，柱宽约 0.72。

```bash
blender --background --python viz/basic/blender/array_stage.py -- \
  --blend viz/basic/blender/array-stage.blend
```

在 `viz/` 目录里也可以走 `yarn blender`。
