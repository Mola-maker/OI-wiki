# viz/dp

用 Remotion 按 `docs/dp` 里写明的转移，逐步播放动态规划过程。树上的结点用 Three.js 画。播放时不读取 Blender 模型。

这一份播放器只属于 `viz/dp`，没有依赖 `viz/shared` 或其他 `viz/<area>`。

## 运行

```bash
cd viz/dp
npm install
npm run check
npm run previews
npm run studio
```

`npm run studio` 打开 Remotion Studio。左侧构图名称与文档页里的「过程可视化」一致。

`npm run check` 用页面上的例子核对最终答案，例如数字三角形的路径 `7 → 3 → 8 → 7 → 5`、LCS 长度 4、0-1 背包答案 7。

`npm run previews` 把每个构图的最后一帧写成 `previews/*.svg`，不需要浏览器。`previews/Triangle.png` 和 `previews/TreeParty.png` 是 Remotion 抽出的中间帧。

`npm run stills` 用 Remotion 把最后一帧渲成 `out/*.png`。第一次会下载 Chrome。

## 重复这个模式

1. 在 `src/algorithms/` 里写一个函数，按文档里的循环生成 `Walkthrough`。每一步只含标题、公式、说明，以及表、色带或三维图。
2. 把结果放进 `src/algorithms/index.ts` 的 `walkthroughs`。
3. `src/Root.tsx` 会为每个 `id` 注册一个构图。30 fps，每步 48 帧，高亮用缓出，镜头按当前图的包围盒缓慢对准。
4. 在对应的 `docs/dp` 页面加一段 `过程可视化`，写上构图名称，不要改原来的正文。
5. 跑 `npm run check` 和 `npm run previews`。

三维图把 `graph.mode` 设为 `"3d"`。`src/engine/Scene3D.tsx` 用 `@remotion/three` 画球和圆柱。

## Blender

`blender/` 里的 Python 脚本和 TypeScript 使用同一组坐标。导出命令见 `blender/README.md`。没有 Blender 时，Studio 里的树仍然是完整的。
