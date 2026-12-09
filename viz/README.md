# OI Wiki 过程可视化

这一目录用 **Remotion** 把词条里的算法过程做成可暂停的画面，用 **Three.js** 画柱子、棋盘和搜索树，用 **Blender CLI** 产出这些网格的 glTF。播放时只读已经导出的 glTF，不要求机器上装着 Blender。

词条正文仍在 `docs/`。这里只增加演练，不改算法叙述。

## 安装

在 `viz/` 下单独安装，不会改仓库根目录的 `yarn.lock`。

```bash
cd viz
yarn install
```

需要 Node.js 20 及以上。第一次导出画面时，Remotion 会下载 Headless Chrome：

```bash
yarn remotion browser ensure
```

## 打开一个合成

```bash
cd viz
yarn studio
```

浏览器里的 Studio 列出全部合成。例如：

| 合成 id | 对应词条 |
| --- | --- |
| `BubbleSort` | `docs/basic/bubble-sort.md` |
| `BinarySearch` | `docs/basic/binary.md` |
| `PrefixSum` | `docs/basic/prefix-sum.md` |
| `BfsMaze` | `docs/search/bfs.md` |
| `DfsPartition` | `docs/search/dfs.md` |
| `AlphaBeta` | `docs/search/alpha-beta.md` |

完整对照见 [basic/INVENTORY.md](basic/INVENTORY.md) 和 [search/INVENTORY.md](search/INVENTORY.md)。

只列出合成、不打开界面：

```bash
yarn compositions
```

## 导出预览

静帧（下面的 `--frame` 是从 0 开始的帧号）：

```bash
cd viz
yarn still src/index.ts BubbleSort out/bubble.png --frame=48
```

整段视频（需要本机有 ffmpeg）：

```bash
yarn render src/index.ts BubbleSort out/bubble.mp4
```

校验轨迹是否按词条实现走通（不启动浏览器）：

```bash
yarn run check
yarn typecheck
```

## 目录

```text
viz/
  src/                 Remotion 入口。新章节只在 Root.tsx 里追加一行 catalog
  shared/              主题、步进、React 组件、Three.js、Blender 脚本
  public/assets/       运行时 glTF（bar、cell、token）
  basic/               docs/basic 的轨迹、合成、array-stage.blend
  search/              docs/search 的轨迹、合成、grid-stage.blend
```

其它章节沿用同一套组件，把场景放在自己的 `viz/<章节>/` 里，不要改 `viz/basic` 和 `viz/search`。在 `src/Root.tsx` 增加：

```tsx
import {dsCatalog} from "../ds/films";
```

并把 `dsCatalog` 拼进 `Composition` 列表。`films.tsx` 导出的每一项需要 `id`、`component`、`durationInFrames`。时长用 `framesFor(步数, hold)`，组件把同一个 `hold` 传给 `ArrayFilm` / `RowsFilm` / `GridFilm` / `TreeFilm`。

## Blender

运行时不调用 Blender。网格来自 `public/assets/*.gltf`。

重新生成 `.blend` 和 glTF：

```bash
cd viz
# 已在 PATH 中就不用设置
export BLENDER=/path/to/blender
yarn blender
```

等价的三条命令：

```bash
blender --background --python shared/blender/create_primitives.py -- \
  --blend shared/blender/primitives.blend --out-dir public/assets
blender --background --python basic/blender/array_stage.py -- \
  --blend basic/blender/array-stage.blend
blender --background --python search/blender/grid_stage.py -- \
  --blend search/blender/grid-stage.blend
node shared/blender/inline-gltf.mjs
```

Blender 4.2 只提供 `GLB` 和 `GLTF_SEPARATE`。脚本先导出 json + `.bin`，再把二进制折进 glTF 的 data URI，这样 Three.js 端可以同步读网格。没有 Blender 时，`node shared/blender/write-gltf.mjs` 会写出同一尺寸的立方体、扁平格子和八面体。

已入库的源文件：

- `shared/blender/primitives.blend`
- `basic/blender/array-stage.blend`
- `search/blender/grid-stage.blend`

## 画面里有什么

- `ArrayFilm`：三维柱（`bar.gltf`）加上下标纸条。排序、二分查找用它。
- `RowsFilm`：辅助数组（计数、桶、前缀和）配一排柱。
- `GridFilm`：`cell.gltf` 铺成的棋盘，旁边是队列或方案。
- `TreeFilm`：`token.gltf` 摆成的树。分治调用栈以外的搜索树、Minimax 用它。

柱和格子的颜色含义写在每一帧底部。轨迹代码在 `basic/algorithms` 和 `search/algorithms`，不依赖 Remotion，方便对照词条里的循环。

## 视觉约定

后来的章节请沿用 `shared/theme.ts` 和 `shared/motion.ts`，不要另起一套颜色或镜头。

- 底色 `theme.bg`（`#0c1220`），强调色 `theme.accent`（青绿）。角色色在 `ROLE_COLOR`。非当前角色用 `displayColor` 混向底色，当前动作保持饱和。
- 字用文泉驿微米黑，数字用 `tabular-nums`。标题、步骤胶囊、说明卡片和格子纸条都走 `shared/components/chrome.tsx`。
- 灯光在 `SceneLights`：暖色主光、冷色辅光、半球光。材质粗糙度见 `materials`，不要再加弹跳或闪烁。
- 镜头常量在 `cameras`（柱、表格、棋盘、树）。镜头在一步之内保持不动。
- 一步开始后的 6 帧用 `settle()` 做三次缓出，只插值高度、颜色和树结点的位置。算法步骤的顺序和 `stepIndex` 不变。树结点先按 id 对齐，对不上再按文字对齐；对不上的结点和边淡入淡出。棋盘上的「剪枝」格用当前步的珊瑚色画，避免冲突格沉进背景。多行标签锚在结点外侧的空白里，避免贴着连线或画幅边缘。
- 柱子很多时，间距按 `12.4 / n` 缩小，避免被画幅裁掉。运行时仍只读 `public/assets` 里的 glTF。
