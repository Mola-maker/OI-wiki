# Blender 资产

`author_tokens.py` 用 Blender 做出两种网格：

- `Cell`：倒角立方体，数组格子、树状数组的块、队列元素用它．
- `Node`：光滑球体，树结点用它．

导出命令（在仓库里也可执行 `yarn blender`，工作目录是 `viz/ds`）：

```bash
blender --background --python viz/ds/blender/author_tokens.py -- viz/ds
```

或：

```bash
bash viz/ds/blender/export.sh
```

产物：

- `viz/ds/blender/ds-tokens.blend`：两个物体都在这个文件里．
- `viz/ds/public/models/cell.glb`
- `viz/ds/public/models/node.glb`

Remotion 播放时只读 glTF．glTF 缺失时，场景改用 Three.js 的 `boxGeometry` / `sphereGeometry`，过程动画仍然能跑．
