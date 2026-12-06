# 几何过程可视化

凸包、旋转卡壳、扫描线、最近点对、半平面交、最小覆盖圆、Delaunay 合并、Pick 定理和点法式平面。画面在运行时只用 Remotion、React 和 Three.js。

## 运行

```bash
cd viz/geometry
npm install
npm run check
npm run preview    # http://localhost:5211
npm run studio     # http://localhost:3211
```

## Blender

`blender/build_scenes.py` 用与动画相同的点集和 Andrew 判据生成静态施工场景。播放器不读取这些文件。

```bash
blender --background --python viz/geometry/blender/build_scenes.py
```

在仓库根目录执行。脚本会在 `viz/geometry/blender/` 写出：

- `convex-hull.blend` / `.glb`
- `rotating-calipers.blend` / `.glb`
- `sweep-rectangles.blend` / `.glb`
- `plane-normal.blend` / `.glb`

本机若没有 Blender，保留上述 `.blend` 即可；Three.js 合成不依赖它们。

新增一页的步骤与 `viz/math` 相同：`src/algo.ts` 产步骤，`src/scenes.tsx` 用 Three.js 画，`src/catalog.ts` 注册。清单见 [../math/INVENTORY.md](../math/INVENTORY.md)。
