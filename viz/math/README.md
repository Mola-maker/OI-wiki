# 数学过程可视化

用 Remotion 把 `docs/math` 里若干算法按页面写成的步骤播出来。播放器是 React，不修改仓库根目录的 `package.json`。

## 运行

```bash
cd viz/math
npm install
npm run check      # 对照页面里的数值
npm run preview    # http://localhost:5210 ，带进度条
npm run studio     # http://localhost:3210 ，Remotion Studio
npm run typecheck
```

导出静帧：

```bash
npx remotion still src/index.ts Eratosthenes out.png --frame=48
```

## 怎么加一页

1. 在 `src/algo.ts` 里按文档的循环写出 `Step[]`，并在 `selfCheck` 里对上已知结果。
2. 在 `src/scenes.tsx` 里用 `Film` 把当前步画出来。
3. 在 `src/catalog.ts` 注册合成 id。
4. 在对应的 markdown 里加一条 `过程可视化` 注记，不要改原来的正文。
5. 更新 [INVENTORY.md](./INVENTORY.md)。

每步默认 `22` 帧、`30` fps，分辨率 `1280×720`。`src/kit.tsx` 里的 `HOLD` 和 `src/catalog.ts` 里的 `HOLD` 要保持一致。

已完成与未做的页面见 [INVENTORY.md](./INVENTORY.md)。
