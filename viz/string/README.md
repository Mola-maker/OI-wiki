# viz/string

用 Remotion 按 `docs/string` 里写明的过程，逐步播放字符串算法。Trie、AC 自动机和后缀自动机用 Three.js 画。播放时不读取 Blender 模型。

这一份播放器只属于 `viz/string`。引擎文件是从同一套写法复制来的，不引用 `viz/dp` 或 `viz/shared`。

## 运行

```bash
cd viz/string
npm install
npm run check
npm run previews
npm run studio
```

`npm run studio` 打开 Remotion Studio。构图名称写在对应文档页的「过程可视化」里。

`npm run check` 核对页面给出的结果，例如 `abcabcd` 的前缀函数、`aaabaab` 的 Z 函数、`banana` 的后缀数组、`abababc` 的 `d1[3] = 3`。

`npm run previews` 把每个构图的最后一帧写成 `previews/*.svg`。`previews/KmpPi.png` 和 `previews/AcBuild.png` 是 Remotion 抽出的中间帧。

`npm run stills` 用 Remotion 输出 `out/*.png`。第一次会下载 Chrome。

## 重复这个模式

1. 在 `src/algorithms/` 里按文档中的循环生成 `Walkthrough`。
2. 放进 `src/algorithms/index.ts`。
3. 根组件会按 `id` 注册构图。30 fps，每步 48 帧，高亮用缓出，镜头按当前图的包围盒缓慢对准。
4. 在 `docs/string` 对应页加上构图名称，保留原文。
5. 跑 `npm run check` 和 `npm run previews`。

`graph.mode = "3d"` 的步骤由 `src/engine/Scene3D.tsx` 绘制。

## Blender

`blender/build_structures.py` 用与 TypeScript 相同的布局导出字典树、AC 自动机和 `abcbc` 的后缀自动机。命令见 `blender/README.md`。
