# 数据结构过程动画

`docs/ds` 仍是正文．这里用 Remotion、React 和 Three.js 把其中若干核心过程做成可播放的合成，镜头里的格子和结点默认使用 Blender 导出的 glTF．

## 预览

```bash
cd viz/ds
yarn install
yarn test          # 用文档里的递推和参考代码核对关键状态
yarn preview       # Remotion Studio，左侧选合成 id
```

渲染某一条：

```bash
yarn render DsStack out/stack.mp4
yarn still src/index.ts DsSegmentTree ../../docs/ds/images/viz/DsSegmentTree.png --frame=120
```

把每条合成的海报帧写回百科插图：

```bash
yarn stills
```

无 GPU 时 `remotion.config.ts` 使用 `swangle`（ANGLE + SwiftShader）．本机有显卡可以改成 `angle`．

## 模型

播放不依赖 Blender．网格来自 `public/models/*.glb`．若文件不在，场景改用 Three.js 自带的盒子和球体．

重新建模：

```bash
bash blender/export.sh
```

等价命令：

```bash
blender --background --python blender/author_tokens.py -- .
```

源文件是 `blender/ds-tokens.blend`（倒角立方体 `Cell`、球体 `Node`）和 `blender/author_tokens.py`．

## 怎样加下一条

1. 在 `src/sim/` 写一个纯函数，按对应 markdown 里的循环生成 `VizStep[]`．不要另起一套操作顺序．
2. 结点用稳定 `id`，这样相邻步骤会插值移动；换场景时把该步的 `move` 设为 `0`．
3. 在 `src/sim/catalog.ts` 注册，`src/sim/selftest.ts` 里用独立实现核对一两个结果．
4. 在 `docs/ds` 对应页加一节「过程动画」，链到合成 id，并放 `yarn stills` 写出的海报．
5. 把页面记进 `INVENTORY.md`．

步骤字段：`title`、`body`、`code`、`nodes`、`edges`．`role` 决定颜色（`focus` 当前结点，`accept` 命中，`reject` 不相交，`tag` 懒标记，`stale` 逻辑上已出队但仍留在数组里的值）．
