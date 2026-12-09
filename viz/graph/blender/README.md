# Blender 资源

`graph-primitives.blend` 里有两样东西：圆片结点 `GraphNode`，以及沿 +X 的箭头 `EdgeArrow`。

在仓库根目录导出 glTF（不需要把 Blender 装进运行时）：

```bash
blender --background --python viz/graph/blender/make_assets.py -- viz/graph
```

脚本会覆盖：

-   `viz/graph/blender/graph-primitives.blend`
-   `viz/graph/public/models/node.glb`
-   `viz/graph/public/models/arrow.glb`

脚本还会把这两个 glb 写成 `src/scene/glb.ts`。播放时同步解析这份数据，不再启动 Blender，也不依赖静态文件服务器。没有 Blender 时直接用仓库里已经导出的 glb 和 `glb.ts`。
