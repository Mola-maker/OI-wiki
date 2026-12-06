# Blender 源

这些脚本生成舞会树和换根树的 `.blend` / `.glb`。坐标与 `src/algorithms/tree.ts` 里的 `PARTY_POS`、`REROOT_POS` 相同。

Remotion 播放时不加载模型。`src/engine/Scene3D.tsx` 用 Three.js 按同一组坐标画球体和圆柱，没有 Blender 也能预览。

在仓库根目录执行：

```bash
blender --background --python viz/dp/blender/party_tree.py -- \
  --blend viz/dp/blender/party-tree.blend \
  --gltf viz/dp/blender/party-tree.glb

blender --background --python viz/dp/blender/reroot_tree.py -- \
  --blend viz/dp/blender/reroot-tree.blend \
  --gltf viz/dp/blender/reroot-tree.glb
```

当前环境若没有 `blender` 命令，就只保留这些 Python 源。装好 Blender 后再运行上面的命令，会在本目录写出 `.blend` 和 `.glb`。
